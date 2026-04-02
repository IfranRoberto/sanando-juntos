import { create } from 'zustand';

export interface ChatMessage {
  id: string;
  sessionId: string;
  senderId: string;
  senderRole: 'user' | 'volunteer' | 'professional' | 'system';
  content: string;
  type: 'text' | 'system' | 'alert';
  isUrgent: boolean;
  keywords: string[];
  createdAt: Date;
}

export interface ChatSession {
  id: string;
  volunteerId?: string;
  volunteer?: {
    displayName: string;
    reputationScore: number;
  };
  status: 'WAITING' | 'ACTIVE' | 'COMPLETED' | 'ABANDONED';
  priority: 'NORMAL' | 'HIGH' | 'CRITICAL';
  queuePosition?: number;
}

interface ChatState {
  currentSession: ChatSession | null;
  messages: ChatMessage[];
  isConnected: boolean;
  isTyping: boolean;
  otherTyping: boolean;
  setSession: (session: ChatSession | null) => void;
  addMessage: (message: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  setConnected: (connected: boolean) => void;
  setTyping: (typing: boolean) => void;
  setOtherTyping: (typing: boolean) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  currentSession: null,
  messages: [],
  isConnected: false,
  isTyping: false,
  otherTyping: false,
  setSession: (session) => set({ currentSession: session }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages }),
  setConnected: (connected) => set({ isConnected: connected }),
  setTyping: (typing) => set({ isTyping: typing }),
  setOtherTyping: (typing) => set({ otherTyping: typing }),
  clearChat: () => set({ currentSession: null, messages: [] }),
}));
