'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Heart, MessageCircle, Users, Clock, Star, 
  LogOut, Menu, X, Bell 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChatBubble, ChatInput, TypingIndicator } from '@/components/chat/chat-components';
import { useSocket } from '@/components/chat/use-socket';
import { useAuthStore } from '@/stores/auth.store';
import { useChatStore } from '@/stores/chat.store';
import api from '@/lib/api';
import { cn, formatTime } from '@/lib/utils';

interface DashboardStats {
  todaySessions: number;
  totalSessions: number;
  reputation: number;
  queueLength: number;
}

interface RecentSession {
  id: string;
  createdAt: string;
  status: string;
  priority: string;
  user: { displayName: string };
  _count: { messages: number };
}

export default function VolunteerDashboard() {
  const { user, accessToken, logout } = useAuthStore();
  const { currentSession, messages, otherTyping, setSession } = useChatStore();
  const { joinChat, sendMessage, endChat } = useSocket();
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [status, setStatus] = useState<'available' | 'unavailable'>('unavailable');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      if (!accessToken) return;
      
      try {
        const data = await api.volunteer.dashboard(accessToken);
        setStats({
          todaySessions: data.todaySessions,
          totalSessions: data.totalSessions,
          reputation: data.user.reputationScore || 5,
          queueLength: data.queueLength,
        });
        setRecentSessions(data.recentSessions || []);
        setStatus(data.user.isAvailable ? 'available' : 'unavailable');
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, [accessToken]);

  const handleStatusChange = async () => {
    if (!accessToken) return;
    
    const newStatus = status === 'available' ? 'unavailable' : 'available';
    
    try {
      await api.volunteer.setStatus(accessToken, newStatus);
      setStatus(newStatus);
    } catch (error) {
      console.error('Error changing status:', error);
    }
  };

  const handleSendMessage = (content: string) => {
    if (currentSession?.id) {
      sendMessage(currentSession.id, content);
    }
  };

  const handleEndChat = () => {
    if (currentSession?.id) {
      endChat(currentSession.id);
    }
    setSession(null);
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/volunteer';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 border-4 border-[#e94560] border-t-transparent rounded-full animate-spin" />
          <p className="text-white/60">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
      <header className="bg-[#1a1a2e]/80 backdrop-blur-md border-b border-white/10 px-4 py-3 sm:py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-[#e94560] to-[#ff6b6b] flex items-center justify-center">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="white" />
            </div>
            <span className="font-['Nunito'] font-bold text-lg sm:text-xl text-white">
              Panel de Voluntario
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2">
              <div className={cn(
                'w-2 h-2 sm:w-3 sm:h-3 rounded-full',
                status === 'available' ? 'bg-[#6bcb77]' : 'bg-[#636E72]'
              )} />
              <span className="text-sm text-white/60">
                {status === 'available' ? 'Disponible' : 'No disponible'}
              </span>
            </div>
            
            {stats?.queueLength && stats.queueLength > 0 && (
              <div className="flex items-center gap-1 px-3 py-1 bg-[#e94560] rounded-full text-white text-sm">
                <Bell className="w-4 h-4" />
                {stats.queueLength}
              </div>
            )}

            <Button
              variant={status === 'available' ? 'ghost' : 'primary'}
              size="sm"
              onClick={handleStatusChange}
              className={status === 'available' ? 'text-[#6bcb77]' : ''}
            >
              {status === 'available' ? 'Desconectarse' : 'Conectarse'}
            </Button>

            <button onClick={handleLogout} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
              <LogOut className="w-5 h-5 text-white/60" />
            </button>
          </div>

          <button 
            className="md:hidden p-2 text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-[#1a1a2e] border-b border-white/10 p-4 space-y-4">
            <div className="flex items-center gap-2">
              <div className={cn(
                'w-3 h-3 rounded-full',
                status === 'available' ? 'bg-[#6bcb77]' : 'bg-[#636E72]'
              )} />
              <span className="text-white/60">
                {status === 'available' ? 'Disponible' : 'No disponible'}
              </span>
            </div>
            <Button
              variant={status === 'available' ? 'ghost' : 'primary'}
              className="w-full"
              onClick={handleStatusChange}
            >
              {status === 'available' ? 'Desconectarse' : 'Conectarse'}
            </Button>
            <Button variant="ghost" className="w-full" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar sesión
            </Button>
          </div>
        )}
      </header> 

      <main className="max-w-7xl mx-auto p-4 sm:p-6">
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {currentSession ? (
              <Card padding="none" className="overflow-hidden">
                <div className="bg-gradient-to-r from-[#e94560] to-[#ff6b6b] p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-['Nunito'] font-bold text-lg">
                        Chat activo
                      </h2>
                      <p className="text-white/80 text-sm">
                        {currentSession.volunteer?.displayName || 'Usuario anónimo'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {currentSession.priority !== 'NORMAL' && (
                        <span className={cn(
                          'px-2 sm:px-3 py-1 rounded-full text-xs font-medium',
                          currentSession.priority === 'CRITICAL' 
                            ? 'bg-white text-[#e94560]' 
                            : 'bg-[#ffd93d] text-[#1a1a2e]'
                        )}>
                          {currentSession.priority === 'CRITICAL' ? 'CRÍTICO' : 'ALTA'}
                        </span>
                      )}
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-white hover:bg-white/20 text-sm"
                        onClick={handleEndChat}
                      >
                        Finalizar
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="h-[300px] sm:h-[400px] overflow-y-auto p-4 bg-[#0f0f1a]">
                  {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                      <p className="text-white/40">
                        La conversación está a punto de comenzar...
                      </p>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <ChatBubble
                        key={msg.id}
                        message={msg}
                        isOwn={msg.senderRole === 'volunteer'}
                      />
                    ))
                  )}
                  {otherTyping && <TypingIndicator />}
                </div>

                <ChatInput 
                  onSend={handleSendMessage}
                  placeholder="Escribe tu respuesta..."
                />
              </Card>
            ) : status === 'available' ? (
              <Card className="text-center py-8 sm:py-12">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-[#e94560]/20 flex items-center justify-center">
                  <MessageCircle className="w-8 h-8 sm:w-10 sm:h-10 text-[#e94560]" />
                </div>
                <h2 className="font-['Nunito'] font-bold text-xl sm:text-2xl text-white mb-2">
                  Esperando usuarios
                </h2>
                <p className="text-white/60 max-w-md mx-auto px-4">
                  Estás conectado y disponible. Cuando un usuario necesite ayuda, aparecerá aquí.
                </p>
              </Card>
            ) : (
              <Card className="text-center py-8 sm:py-12">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-white/10 flex items-center justify-center">
                  <Clock className="w-8 h-8 sm:w-10 sm:h-10 text-white/60" />
                </div>
                <h2 className="font-['Nunito'] font-bold text-xl sm:text-2xl text-white mb-2">
                  No estás disponible
                </h2>
                <p className="text-white/60 max-w-md mx-auto px-4 mb-6">
                  Para recibir usuarios, cambia tu estado a "Disponible".
                </p>
                <Button variant="primary" onClick={handleStatusChange}>
                  Ponerme disponible
                </Button>
              </Card>
            )}

            {recentSessions.length > 0 && (
              <Card>
                <h3 className="font-['Nunito'] font-bold text-lg text-white mb-4">
                  Sesiones recientes
                </h3>
                <div className="space-y-2 sm:space-y-3">
                  {recentSessions.slice(0, 5).map((session) => (
                    <div 
                      key={session.id}
                      className="flex items-center justify-between p-3 bg-white/5 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#e94560]/20 flex items-center justify-center">
                          <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#e94560]" />
                        </div>
                        <div>
                          <p className="font-medium text-white text-sm sm:text-base">
                            {session.user.displayName}
                          </p>
                          <p className="text-xs sm:text-sm text-white/50">
                            {session._count.messages} mensajes • {formatTime(session.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span className={cn(
                        'px-2 sm:px-3 py-1 rounded-full text-xs font-medium',
                        session.status === 'COMPLETED' ? 'bg-[#6bcb77]/20 text-[#6bcb77]' : 'bg-white/10 text-white/60'
                      )}>
                        {session.status === 'COMPLETED' ? 'Completada' : session.status}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="space-y-4 sm:space-y-6">
            <Card>
              <h3 className="font-['Nunito'] font-bold text-lg text-white mb-4">
                Estadísticas
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="text-center p-3 sm:p-4 bg-white/5 rounded-xl">
                  <p className="text-2xl sm:text-3xl font-bold text-[#e94560]">
                    {stats?.todaySessions || 0}
                  </p>
                  <p className="text-xs sm:text-sm text-white/60">Hoy</p>
                </div>
                <div className="text-center p-3 sm:p-4 bg-white/5 rounded-xl">
                  <p className="text-2xl sm:text-3xl font-bold text-[#7CB8A6]">
                    {stats?.totalSessions || 0}
                  </p>
                  <p className="text-xs sm:text-sm text-white/60">Total</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center gap-2">
                <Star className="w-4 h-4 sm:w-5 sm:h-5 text-[#ffd93d]" fill="#ffd93d" />
                <span className="font-bold text-white">
                  {typeof stats?.reputation === 'number' ? stats.reputation.toFixed(1) : '5.0'}
                </span>
                <span className="text-white/60 text-sm">puntuación</span>
              </div>
            </Card>

            <Card>
              <h3 className="font-['Nunito'] font-bold text-lg text-white mb-4">
                Cola de espera
              </h3>
              <div className="flex items-center justify-center py-4 sm:py-6">
                <div className="text-center">
                  <p className="text-4xl sm:text-5xl font-bold text-[#e94560]">
                    {stats?.queueLength || 0}
                  </p>
                  <p className="text-white/60 text-sm">usuarios esperando</p>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="font-['Nunito'] font-bold text-lg text-white mb-4">
                Recursos
              </h3>
              <div className="space-y-2">
                <button className="w-full p-3 text-left bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                  <p className="font-medium text-white text-sm">Guía de contención</p>
                  <p className="text-xs text-white/50">Protocolos básicos</p>
                </button>
                <button className="w-full p-3 text-left bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                  <p className="font-medium text-white text-sm">Manejo de crisis</p>
                  <p className="text-xs text-white/50">Actuación en emergencias</p>
                </button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
