const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface User {
  id: string;
  email?: string;
  role: 'USER' | 'VOLUNTEER' | 'PROFESSIONAL' | 'ADMIN';
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  reputationScore?: number;
  totalSessions?: number;
  isAvailable?: boolean;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ChatStartResponse {
  success: boolean;
  sessionId: string;
  volunteerId?: string;
  message?: string;
  queuePosition?: number;
}

export interface QueuePosition {
  userId: string;
  position: number;
  priority: string;
  waitingSince: string;
  estimatedWait?: number;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  senderId: string;
  senderRole: 'user' | 'volunteer' | 'professional' | 'system';
  content: string;
  type: 'text' | 'system' | 'alert';
  isUrgent: boolean;
  keywords: string[];
  createdAt: string;
}

export interface VolunteerDashboard {
  user: {
    displayName: string;
    reputationScore: number;
    totalSessions: number;
    isAvailable: boolean;
  };
  todaySessions: number;
  recentSessions: {
    id: string;
    createdAt: string;
    status: string;
    priority: string;
    user: { displayName: string };
    _count: { messages: number };
  }[];
  queueLength: number;
  totalSessions: number;
}

interface FetchOptions extends RequestInit {
  token?: string;
}

async function fetchApi<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { token, ...fetchOptions } = options;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  auth: {
    login: (email: string, password: string): Promise<AuthResponse> =>
      fetchApi('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (data: any): Promise<AuthResponse> =>
      fetchApi('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    anonymous: (): Promise<AuthResponse> =>
      fetchApi('/api/auth/anonymous', { method: 'POST' }),
    refresh: (refreshToken: string): Promise<AuthResponse> =>
      fetchApi('/api/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }),
    me: (token: string): Promise<User> =>
      fetchApi('/api/auth/me', { token }),
    google: (): Promise<AuthResponse> =>
      fetchApi('/api/auth/google', { method: 'POST' }),
  },
  chat: {
    start: (token: string, initialMessage?: string): Promise<ChatStartResponse> =>
      fetchApi('/api/chat/start', { method: 'POST', token, body: JSON.stringify({ initialMessage }) }),
    sendMessage: (token: string, sessionId: string, content: string): Promise<ChatMessage> =>
      fetchApi('/api/chat/message', { method: 'POST', token, body: JSON.stringify({ sessionId, content }) }),
    getMessages: (token: string, sessionId: string): Promise<ChatMessage[]> =>
      fetchApi(`/api/chat/sessions/${sessionId}/messages`, { token }),
    endChat: (token: string, sessionId: string): Promise<{ message: string }> =>
      fetchApi(`/api/chat/sessions/${sessionId}/end`, { method: 'PATCH', token }),
    getQueuePosition: (token: string): Promise<QueuePosition | null> =>
      fetchApi('/api/chat/queue-position', { token }),
  },
  volunteer: {
    dashboard: (token: string): Promise<VolunteerDashboard> =>
      fetchApi('/api/volunteer/dashboard', { token }),
    setStatus: (token: string, status: 'available' | 'unavailable'): Promise<{ message: string }> =>
      fetchApi('/api/volunteer/status', { method: 'PATCH', token, body: JSON.stringify({ status }) }),
    history: (token: string): Promise<any[]> =>
      fetchApi('/api/volunteer/history', { token }),
  },
};

export default api;
