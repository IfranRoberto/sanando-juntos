import { Server, Socket } from 'socket.io';
import { authService } from '../services/auth.service.js';
import { matchingService } from '../services/matching.service.js';
import { chatService } from '../services/chat.service.js';
import { crisisService } from '../services/crisis.service.js';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

export function setupChatHandlers(io: Server) {
  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log('Client connected:', socket.id);

    socket.on('authenticate', async (token: string) => {
      try {
        const payload = authService.verifyToken(token);
        socket.userId = payload.sub;
        socket.userRole = payload.role;
        socket.join(`user:${payload.sub}`);
        socket.emit('authenticated', { userId: payload.sub });
      } catch (error) {
        socket.emit('auth_error', { error: 'Invalid token' });
      }
    });

    socket.on('chat:join', async ({ sessionId }: { sessionId: string }) => {
      if (!socket.userId) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      socket.join(`chat:${sessionId}`);
      socket.emit('chat:joined', { sessionId });

      const messages = await chatService.getMessages(sessionId);
      socket.emit('chat:messages', { sessionId, messages });
    });

    socket.on('chat:message', async ({ sessionId, content }: { sessionId: string; content: string }) => {
      if (!socket.userId || !socket.userRole) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      const senderRole = socket.userRole.toLowerCase() as 'user' | 'volunteer' | 'professional';
      const message = await chatService.sendMessage(sessionId, socket.userId, senderRole, content);

      io.to(`chat:${sessionId}`).emit('chat:message', message);

      const detection = crisisService.detect(content);
      if (detection.isCrisis && detection.level !== 'none') {
        io.to(`chat:${sessionId}`).emit('chat:alert', {
          type: detection.level,
          message: crisisService.getContainmentMessage(detection.level as 'high' | 'critical'),
        });

        if (detection.level === 'critical') {
          io.to('admin').emit('crisis:critical', {
            sessionId,
            userId: socket.userId,
            keywords: detection.keywords,
            category: detection.category,
          });
        }
      }
    });

    socket.on('chat:typing', ({ sessionId, isTyping }: { sessionId: string; isTyping: boolean }) => {
      socket.to(`chat:${sessionId}`).emit('chat:typing', {
        userId: socket.userId,
        isTyping,
      });
    });

    socket.on('chat:end', async ({ sessionId }: { sessionId: string }) => {
      if (!socket.userId) return;

      await matchingService.endSession(sessionId);

      const systemMessage = await chatService.sendSystemMessage(
        sessionId,
        'Esta conversación ha terminado. Gracias por confiar en nosotros.'
      );

      io.to(`chat:${sessionId}`).emit('chat:message', systemMessage);
      io.to(`chat:${sessionId}`).emit('chat:ended', { sessionId });
    });

    socket.on('volunteer:status', async ({ status }: { status: 'available' | 'unavailable' }) => {
      if (!socket.userId || socket.userRole !== 'VOLUNTEER') return;

      if (status === 'available') {
        await matchingService.setVolunteerAvailable(socket.userId);
        socket.emit('volunteer:status_update', { status: 'available' });
      } else {
        await matchingService.setVolunteerUnavailable(socket.userId);
        socket.emit('volunteer:status_update', { status: 'unavailable' });
      }
    });

    socket.on('queue:status', async () => {
      if (!socket.userId) return;

      const position = await matchingService.getQueuePosition(socket.userId);
      socket.emit('queue:position', position);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  io.on('admin:alert', ({ sessionId, type }: { sessionId: string; type: string }) => {
    io.to(`chat:${sessionId}`).emit('chat:alert', {
      type,
      message: crisisService.getContainmentMessage(type as 'high' | 'critical'),
    });
  });
}
