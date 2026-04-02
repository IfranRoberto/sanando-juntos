import { UserRole, SessionStatus, SessionPriority } from '@prisma/client';

export interface JWTPayload {
  sub: string;
  role: UserRole;
  iat: number;
  exp: number;
  jti: string;
}

export interface AuthenticatedRequest extends Express.Request {
  user?: JWTPayload;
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
  createdAt: Date;
}

export interface CrisisDetection {
  isCrisis: boolean;
  level: 'none' | 'high' | 'critical';
  keywords: string[];
  category: 'suicide' | 'self_harm' | 'violence' | 'none';
}

export interface VolunteerStatus {
  id: string;
  status: 'available' | 'busy' | 'away';
  currentSession?: string;
  startedAt?: Date;
  reputation: number;
}

export interface QueueEntry {
  userId: string;
  position: number;
  priority: SessionPriority;
  waitingSince: Date;
  estimatedWait?: number;
}

export interface MatchingResult {
  success: boolean;
  sessionId?: string;
  volunteerId?: string;
  queuePosition?: number;
  message?: string;
}

export interface SocketUser {
  id: string;
  role: UserRole;
  sessionId?: string;
}

export interface CrisisKeywords {
  suicide: string[];
  self_harm: string[];
  violence: string[];
}

export interface HighPriorityKeywords {
  crisis: string[];
  addiction: string[];
}
