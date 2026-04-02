import prisma from '../config/database.js';
import redis from '../config/redis.js';
import { crisisService } from './crisis.service.js';
import type { MatchingResult, QueueEntry } from '../types/index.js';
import type { SessionPriority } from '@prisma/client';

const QUEUE_KEY = 'user_queue';
const VOLUNTEERS_AVAILABLE_KEY = 'volunteer_available';

export class MatchingService {
  async startSession(userId: string, initialMessage?: string): Promise<MatchingResult> {
    let priority: SessionPriority = 'NORMAL';
    const keywordsDetected: string[] = [];

    if (initialMessage) {
      const detection = crisisService.detect(initialMessage);
      if (detection.isCrisis) {
        priority = detection.level === 'critical' ? 'CRITICAL' : 'HIGH';
        keywordsDetected.push(...detection.keywords);
      }
    }

    const session = await prisma.chatSession.create({
      data: {
        userId,
        priority,
        keywordsDetected,
        status: 'WAITING',
      },
    });

    await redis.set(`session:${session.id}`, JSON.stringify({
      userId,
      priority,
      startedAt: new Date().toISOString(),
    }));

    const volunteerId = await this.findAvailableVolunteer();

    if (volunteerId) {
      await this.assignVolunteerToSession(session.id, volunteerId);
      return {
        success: true,
        sessionId: session.id,
        volunteerId,
        message: 'Volunteer assigned successfully',
      };
    }

    const position = await this.addToQueue(userId, priority);
    return {
      success: true,
      sessionId: session.id,
      message: 'Added to queue',
      queuePosition: position,
    };
  }

  async findAvailableVolunteer(): Promise<string | null> {
    const volunteers = await redis.smembers(VOLUNTEERS_AVAILABLE_KEY);
    
    if (volunteers.length === 0) {
      return null;
    }

    const volunteerStats = await Promise.all(
      volunteers.map(async (vId) => {
        const status = await redis.hgetall(`volunteer_status:${vId}`);
        const user = await prisma.user.findUnique({
          where: { id: vId },
          select: { reputationScore: true },
        });
        return {
          id: vId,
          reputation: user?.reputationScore ? parseFloat(user.reputationScore.toString()) : 5.0,
          currentSessionDuration: status.started_at 
            ? Date.now() - new Date(status.started_at).getTime()
            : 0,
          isOverloaded: !!status.current_session,
        };
      })
    );

    volunteerStats.sort((a, b) => {
      if (a.isOverloaded !== b.isOverloaded) return a.isOverloaded ? 1 : -1;
      if (b.reputation !== a.reputation) return b.reputation - a.reputation;
      return a.currentSessionDuration - b.currentSessionDuration;
    });

    return volunteerStats[0]?.id || null;
  }

  async assignVolunteerToSession(sessionId: string, volunteerId: string): Promise<void> {
    await prisma.chatSession.update({
      where: { id: sessionId },
      data: {
        volunteerId,
        status: 'ACTIVE',
        startedAt: new Date(),
      },
    });

    await redis.srem(VOLUNTEERS_AVAILABLE_KEY, volunteerId);
    await redis.hset(`volunteer_status:${volunteerId}`, {
      status: 'busy',
      current_session: sessionId,
      started_at: new Date().toISOString(),
    });

    await redis.set(`session_volunteer:${sessionId}`, volunteerId);
  }

  async addToQueue(userId: string, priority: SessionPriority): Promise<number> {
    const queueEntry: QueueEntry = {
      userId,
      position: 0,
      priority,
      waitingSince: new Date(),
    };

    const position = await redis.zadd(
      QUEUE_KEY,
      priority === 'CRITICAL' ? 1 : priority === 'HIGH' ? 2 : 3,
      JSON.stringify(queueEntry)
    );

    await redis.set(`queue_entry:${userId}`, JSON.stringify({ sessionId: queueEntry }));

    return position;
  }

  async getQueuePosition(userId: string): Promise<QueueEntry | null> {
    const entries = await redis.zrange(QUEUE_KEY, 0, -1, 'WITHSCORES');
    
    for (let i = 0; i < entries.length; i += 2) {
      const entry = JSON.parse(entries[i]) as QueueEntry;
      if (entry.userId === userId) {
        return {
          ...entry,
          position: Math.floor(i / 2) + 1,
          estimatedWait: this.calculateEstimatedWait(Math.floor(i / 2) + 1),
        };
      }
    }

    return null;
  }

  async processQueue(): Promise<void> {
    const entries = await redis.zrange(QUEUE_KEY, 0, -1);
    
    if (entries.length === 0) return;

    const volunteerId = await this.findAvailableVolunteer();
    if (!volunteerId) return;

    const firstEntry = JSON.parse(entries[0]) as QueueEntry;
    await redis.zrem(QUEUE_KEY, entries[0]);
    await redis.del(`queue_entry:${firstEntry.userId}`);

    await this.assignVolunteerToSession(firstEntry.userId, volunteerId);
  }

  async setVolunteerAvailable(volunteerId: string): Promise<void> {
    await redis.sadd(VOLUNTEERS_AVAILABLE_KEY, volunteerId);
    await redis.hset(`volunteer_status:${volunteerId}`, {
      status: 'available',
      current_session: '',
      started_at: '',
    });

    await prisma.user.update({
      where: { id: volunteerId },
      data: { isAvailable: true, lastActive: new Date() },
    });

    this.processQueue();
  }

  async setVolunteerUnavailable(volunteerId: string): Promise<void> {
    await redis.srem(VOLUNTEERS_AVAILABLE_KEY, volunteerId);
    await redis.del(`volunteer_status:${volunteerId}`);

    await prisma.user.update({
      where: { id: volunteerId },
      data: { isAvailable: false },
    });
  }

  async endSession(sessionId: string): Promise<void> {
    const session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) return;

    if (session.volunteerId) {
      await redis.sadd(VOLUNTEERS_AVAILABLE_KEY, session.volunteerId);
      await redis.del(`volunteer_status:${session.volunteerId}`);
      await redis.del(`session_volunteer:${sessionId}`);

      await prisma.user.update({
        where: { id: session.volunteerId },
        data: { 
          isAvailable: true,
          totalSessions: { increment: 1 },
        },
      });
    }

    await prisma.chatSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        endedAt: new Date(),
      },
    });

    await redis.del(`session:${sessionId}`);
  }

  private calculateEstimatedWait(position: number): number {
    const avgSessionMinutes = 15;
    return position * avgSessionMinutes * 60 * 1000;
  }
}

export const matchingService = new MatchingService();
