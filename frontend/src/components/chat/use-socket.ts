'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useChatStore, type ChatMessage } from '@/stores/chat.store';
import { useAuthStore } from '@/stores/auth.store';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

let socket: Socket | null = null;

export function useSocket() {
  const { accessToken } = useAuthStore();
  const { 
    currentSession, 
    setSession, 
    addMessage, 
    setMessages,
    setConnected,
    setOtherTyping,
  } = useChatStore();

  useEffect(() => {
    if (!socket) {
      socket = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        autoConnect: false,
      });
    }

    socket.on('connect', () => {
      console.log('Socket connected');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setConnected(false);
    });

    socket.on('chat:message', (message: ChatMessage) => {
      addMessage({
        ...message,
        createdAt: new Date(message.createdAt),
      });
    });

    socket.on('chat:messages', ({ messages }: { messages: ChatMessage[] }) => {
      setMessages(messages.map(m => ({
        ...m,
        createdAt: new Date(m.createdAt),
      })));
    });

    socket.on('chat:typing', ({ isTyping }: { isTyping: boolean; userId: string }) => {
      setOtherTyping(isTyping);
    });

    socket.on('chat:alert', (alert: { type: string; message: string }) => {
      console.log('Alert received:', alert);
    });

    return () => {
      socket?.off('connect');
      socket?.off('disconnect');
      socket?.off('chat:message');
      socket?.off('chat:messages');
      socket?.off('chat:typing');
      socket?.off('chat:alert');
    };
  }, [setConnected, addMessage, setMessages, setOtherTyping]);

  useEffect(() => {
    if (accessToken && !socket?.connected) {
      socket?.connect();
      socket?.emit('authenticate', accessToken);
    }
  }, [accessToken]);

  const joinChat = useCallback((sessionId: string) => {
    if (socket?.connected) {
      socket.emit('chat:join', { sessionId });
    }
  }, []);

  const sendMessage = useCallback((sessionId: string, content: string) => {
    if (socket?.connected) {
      socket.emit('chat:message', { sessionId, content });
    }
  }, []);

  const sendTyping = useCallback((sessionId: string, isTyping: boolean) => {
    if (socket?.connected) {
      socket.emit('chat:typing', { sessionId, isTyping });
    }
  }, []);

  const endChat = useCallback((sessionId: string) => {
    if (socket?.connected) {
      socket.emit('chat:end', { sessionId });
    }
  }, []);

  return {
    socket,
    joinChat,
    sendMessage,
    sendTyping,
    endChat,
  };
}
