import { Request, Response } from 'express';
import { matchingService } from '../services/matching.service.js';
import { chatService } from '../services/chat.service.js';
import prisma from '../config/database.js';

export const setStatus = async (req: Request, res: Response) => {
  try {
    const volunteerId = req.user!.sub;
    const { status } = req.body;

    if (status === 'available') {
      await matchingService.setVolunteerAvailable(volunteerId);
    } else {
      await matchingService.setVolunteerUnavailable(volunteerId);
    }

    res.json({ message: `Estado actualizado a ${status}` });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDashboard = async (req: Request, res: Response) => {
  try {
    const volunteerId = req.user!.sub;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [user, todaySessions, recentSessions, stats] = await Promise.all([
      prisma.user.findUnique({
        where: { id: volunteerId },
        select: {
          displayName: true,
          reputationScore: true,
          totalSessions: true,
          isAvailable: true,
        },
      }),
      prisma.chatSession.count({
        where: {
          volunteerId,
          createdAt: { gte: today },
        },
      }),
      chatService.getVolunteerSessions(volunteerId, 10),
      prisma.chatSession.count({
        where: { volunteerId },
      }),
    ]);

    const queueLength = await prisma.chatSession.count({
      where: { status: 'WAITING' },
    });

    res.json({
      user,
      todaySessions,
      recentSessions,
      queueLength,
      totalSessions: stats,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getHistory = async (req: Request, res: Response) => {
  try {
    const volunteerId = req.user!.sub;
    const limit = parseInt(req.query.limit as string || '20');
    const offset = parseInt(req.query.offset as string || '0');

    const sessions = await chatService.getVolunteerSessions(
      volunteerId,
      limit,
      offset
    );

    res.json(sessions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
