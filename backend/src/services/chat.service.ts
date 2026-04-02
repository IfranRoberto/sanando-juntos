import prisma from '../config/database.js';
import { crisisService } from './crisis.service.js';
import type { ChatMessage } from '../types/index.js';

export class ChatService {
  async sendMessage(
    sessionId: string,
    senderId: string,
    senderRole: 'user' | 'volunteer' | 'professional',
    content: string
  ): Promise<ChatMessage> {
    const detection = crisisService.detect(content);
    
    const message = await prisma.message.create({
      data: {
        sessionId,
        senderId,
        senderRole,
        content,
        type: 'text',
        isUrgent: detection.isCrisis,
        keywords: detection.keywords,
      },
    });

    if (detection.isCrisis) {
      await prisma.chatSession.update({
        where: { id: sessionId },
        data: {
          priority: detection.level === 'critical' ? 'CRITICAL' : 'HIGH',
          keywordsDetected: {
            push: detection.keywords,
          },
        },
      });
    }

    return {
      id: message.id,
      sessionId: message.sessionId,
      senderId: message.senderId,
      senderRole: message.senderRole as ChatMessage['senderRole'],
      content: message.content,
      type: message.type as ChatMessage['type'],
      isUrgent: message.isUrgent,
      keywords: message.keywords,
      createdAt: message.createdAt,
    };
  }

  async getMessages(sessionId: string, limit = 50, offset = 0): Promise<ChatMessage[]> {
    const messages = await prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      take: limit,
      skip: offset,
    });

    return messages.map((msg) => ({
      id: msg.id,
      sessionId: msg.sessionId,
      senderId: msg.senderId,
      senderRole: msg.senderRole as ChatMessage['senderRole'],
      content: msg.content,
      type: msg.type as ChatMessage['type'],
      isUrgent: msg.isUrgent,
      keywords: msg.keywords,
      createdAt: msg.createdAt,
    }));
  }

  async sendSystemMessage(sessionId: string, content: string): Promise<ChatMessage> {
    const message = await prisma.message.create({
      data: {
        sessionId,
        senderId: 'system',
        senderRole: 'system',
        content,
        type: 'system',
        isUrgent: false,
        keywords: [],
      },
    });

    return {
      id: message.id,
      sessionId: message.sessionId,
      senderId: message.senderId,
      senderRole: 'system',
      content: message.content,
      type: 'system',
      isUrgent: false,
      keywords: [],
      createdAt: message.createdAt,
    };
  }

  async getSession(sessionId: string) {
    return prisma.chatSession.findUnique({
      where: { id: sessionId },
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
          },
        },
        volunteer: {
          select: {
            id: true,
            displayName: true,
            reputationScore: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  async getVolunteerSessions(volunteerId: string, limit = 20, offset = 0) {
    return prisma.chatSession.findMany({
      where: { volunteerId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
          },
        },
        _count: {
          select: { messages: true },
        },
      },
    });
  }

  async rateSession(sessionId: string, rating: number) {
    const session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
    });

    if (!session?.volunteerId) {
      throw new Error('Session not found or no volunteer assigned');
    }

    const user = await prisma.user.findUnique({
      where: { id: session.volunteerId },
    });

    if (!user) {
      throw new Error('Volunteer not found');
    }

    const currentReputation = parseFloat(user.reputationScore.toString());
    const totalSessions = user.totalSessions;
    const newReputation = ((currentReputation * totalSessions) + rating) / (totalSessions + 1);

    await prisma.user.update({
      where: { id: session.volunteerId },
      data: {
        reputationScore: newReputation,
      },
    });

    return { newReputation };
  }
}

export const chatService = new ChatService();
