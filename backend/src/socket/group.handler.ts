import { Server, Socket } from 'socket.io';
import prisma from '../config/database.js';

interface GroupSocket extends Socket {
  groupId?: string;
  userId?: string;
}

export function setupGroupHandlers(io: Server) {
  io.on('connection', (socket: GroupSocket) => {
    console.log('Group client connected:', socket.id);

    socket.on('group:join', async ({ groupId, token }: { groupId: string; token: string }) => {
      try {
        const group = await prisma.supportGroup.findUnique({
          where: { id: groupId },
          include: { _count: { select: { members: true } } },
        });

        if (!group) {
          socket.emit('group:error', { message: 'Grupo no encontrado' });
          return;
        }

        if (group._count.members >= group.maxParticipants) {
          socket.emit('group:error', { message: 'El grupo está lleno' });
          return;
        }

        socket.groupId = groupId;
        socket.join(`group:${groupId}`);
        
        socket.emit('group:joined', { 
          groupId, 
          name: group.name,
          category: group.category,
        });

        socket.to(`group:${groupId}`).emit('group:member_joined', {
          userId: socket.userId,
        });
      } catch (error) {
        socket.emit('group:error', { message: 'Error al unirse al grupo' });
      }
    });

    socket.on('group:message', async ({ content, type = 'text' }: { content: string; type?: string }) => {
      if (!socket.groupId) return;

      io.to(`group:${socket.groupId}`).emit('group:message', {
        groupId: socket.groupId,
        userId: socket.userId,
        content,
        type,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('group:typing', ({ isTyping }: { isTyping: boolean }) => {
      if (!socket.groupId) return;

      socket.to(`group:${socket.groupId}`).emit('group:typing', {
        userId: socket.userId,
        isTyping,
      });
    });

    socket.on('group:leave', () => {
      if (!socket.groupId) return;

      socket.to(`group:${socket.groupId}`).emit('group:member_left', {
        userId: socket.userId,
      });

      socket.leave(`group:${socket.groupId}`);
      socket.groupId = undefined;
    });

    socket.on('disconnect', () => {
      if (socket.groupId) {
        socket.to(`group:${socket.groupId}`).emit('group:member_left', {
          userId: socket.userId,
        });
      }
    });
  });
}
