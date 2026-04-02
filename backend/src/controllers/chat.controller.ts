import { Request, Response } from 'express';
import { matchingService } from '../services/matching.service.js';
import { chatService } from '../services/chat.service.js';

export const startChat = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.sub;
    const { initialMessage } = req.body;

    const result = await matchingService.startSession(userId, initialMessage);

    res.status(201).json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getQueuePosition = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.sub;
    const position = await matchingService.getQueuePosition(userId);

    if (!position) {
      return res.status(404).json({ error: 'No estás en la cola de espera' });
    }

    res.json(position);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { sessionId, content } = req.body;
    const senderId = req.user!.sub;
    const senderRole = req.user!.role.toLowerCase() as 'user' | 'volunteer' | 'professional';

    if (!sessionId || !content) {
      return res.status(400).json({ error: 'SessionId y contenido son requeridos' });
    }

    const message = await chatService.sendMessage(sessionId, senderId, senderRole, content);
    res.status(201).json(message);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getMessages = async (req: Request, res: Response) => {
  try {
    const sessionId = req.params.sessionId as string;
    const limit = parseInt(req.query.limit as string || '50');
    const offset = parseInt(req.query.offset as string || '0');

    const messages = await chatService.getMessages(
      sessionId,
      limit,
      offset
    );

    res.json(messages);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const endChat = async (req: Request, res: Response) => {
  try {
    const sessionId = req.params.sessionId as string;
    await matchingService.endSession(sessionId);

    res.json({ message: 'Chat finalizado' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getSession = async (req: Request, res: Response) => {
  try {
    const sessionId = req.params.sessionId as string;
    const session = await chatService.getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Sesión no encontrada' });
    }

    res.json(session);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const rateChat = async (req: Request, res: Response) => {
  try {
    const sessionId = req.params.sessionId as string;
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating debe ser entre 1 y 5' });
    }

    const result = await chatService.rateSession(sessionId, rating);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
