'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Phone, AlertTriangle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChatBubble, ChatInput, ChatAlert, TypingIndicator } from '@/components/chat/chat-components';
import { useSocket } from '@/components/chat/use-socket';
import { useAuthStore } from '@/stores/auth.store';
import { useChatStore } from '@/stores/chat.store';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

export default function ChatPage() {
  const router = useRouter();
  const { user, accessToken, setAuth, isAuthenticated } = useAuthStore();
  const { currentSession, messages, otherTyping, setSession, clearChat } = useChatStore();
  const { joinChat, sendMessage, endChat } = useSocket();
  
  const [isConnecting, setIsConnecting] = useState(false);
  const [showAlert, setShowAlert] = useState<{ type: 'high' | 'critical'; message: string } | null>(null);
  const [queuePosition, setQueuePosition] = useState<number | null>(null);
  const [estimatedWait, setEstimatedWait] = useState<number | null>(null);

  useEffect(() => {
    const initChat = async () => {
      setIsConnecting(true);
      
      try {
        let token = accessToken;
        
        if (!isAuthenticated || !user) {
          const result = await api.auth.anonymous();
          setAuth({
            id: result.user.id,
            role: result.user.role,
            displayName: result.user.displayName,
          }, result.accessToken, result.refreshToken);
          token = result.accessToken;
        }

        if (!token) {
          throw new Error('No token available');
        }

        const session = await api.chat.start(token);
        
        if (session.volunteerId) {
          setSession({
            id: session.sessionId,
            volunteerId: session.volunteerId,
            status: 'ACTIVE',
            priority: 'NORMAL',
          });
          joinChat(session.sessionId);
        } else {
          setSession({
            id: session.sessionId,
            status: 'WAITING',
            priority: 'NORMAL',
            queuePosition: session.queuePosition,
          });
          setQueuePosition(session.queuePosition || null);
        }
      } catch (error) {
        console.error('Error starting chat:', error);
        router.push('/');
      } finally {
        setIsConnecting(false);
      }
    };

    initChat();

    return () => {
      clearChat();
    };
  }, []);

  useEffect(() => {
    if (!currentSession?.id) return;

    const pollQueue = async () => {
      if (currentSession.status !== 'WAITING') return;
      
      try {
        const position = await api.chat.getQueuePosition(accessToken!);
        setQueuePosition(position?.position || null);
        setEstimatedWait(position?.estimatedWait || null);

        if (position?.position === 0) {
          const session = await api.chat.start(accessToken!);
          if (session.volunteerId) {
            setSession({
              id: session.sessionId,
              volunteerId: session.volunteerId,
              status: 'ACTIVE',
              priority: 'NORMAL',
            });
            joinChat(session.sessionId);
          }
        }
      } catch (error) {
        console.error('Error polling queue:', error);
      }
    };

    const interval = setInterval(pollQueue, 5000);
    return () => clearInterval(interval);
  }, [currentSession?.id, currentSession?.status]);

  const handleSendMessage = (content: string) => {
    if (currentSession?.id) {
      sendMessage(currentSession.id, content);
    }
  };

  const handleEndChat = () => {
    if (currentSession?.id) {
      endChat(currentSession.id);
    }
    router.push('/');
  };

  if (isConnecting || !currentSession) {
    return (
      <div className="min-h-screen bg-[#F8F6F3] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#4A90A4]/20 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-[#4A90A4] border-t-transparent rounded-full animate-spin" />
          </div>
          <h2 className="font-['Nunito'] font-bold text-xl text-[#2D3436] mb-2">
            Conectándote...
          </h2>
          <p className="text-[#636E72]">
            Estamos encontrando a alguien disponible para ti
          </p>
        </div>
      </div>
    );
  }

  if (currentSession.status === 'WAITING') {
    return (
      <div className="min-h-screen bg-[#F8F6F3] flex flex-col">
        <header className="bg-white border-b border-[#4A90A4]/10 px-4 py-4">
          <div className="max-w-lg mx-auto flex items-center gap-4">
            <Link href="/" className="p-2 -ml-2 hover:bg-[#F8F6F3] rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-[#636E72]" />
            </Link>
            <h1 className="font-['Nunito'] font-bold text-lg text-[#2D3436]">
              Esperando acompañante
            </h1>
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-lg text-center">
            <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-[#4A90A4]/10 flex items-center justify-center animate-float">
              <svg className="w-12 h-12 text-[#4A90A4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>

            <h2 className="font-['Nunito'] font-bold text-2xl text-[#2D3436] mb-4">
              Tu acompañante está en camino
            </h2>
            
            <p className="text-[#636E72] mb-8">
              No estás solo/a. Cuando alguien esté disponible,
              será dirigido/a a ti automáticamente.
            </p>

            {queuePosition !== null && (
              <Card className="mb-8">
                <div className="flex items-center justify-center gap-3">
                  <Clock className="w-5 h-5 text-[#4A90A4]" />
                  <div>
                    <p className="font-medium text-[#2D3436]">
                      Posición en cola: <span className="text-[#4A90A4]">#{queuePosition}</span>
                    </p>
                    {estimatedWait && (
                      <p className="text-sm text-[#636E72]">
                        Tiempo estimado: ~{Math.ceil(estimatedWait / 60000)} min
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            )}

            <div className="bg-[#4A90A4]/5 rounded-2xl p-6 mb-8">
              <h3 className="font-semibold text-[#2D3436] mb-3">
                Mientras esperas...
              </h3>
              <ul className="text-left text-[#636E72] space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-[#4A90A4]">•</span>
                  Respira profundamente: inhala 4 segundos, mantén 4, exhala 4
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#4A90A4]">•</span>
                  Recuerda que buscar ayuda es un signo de fuerza
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#4A90A4]">•</span>
                  Estate tranquilo/a, alguien te escuchará pronto
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="tel:917993777">
                <Button variant="outline" className="w-full">
                  <Phone className="w-4 h-4 mr-2" />
                  Llamar a línea de crisis
                </Button>
              </a>
              <Button variant="ghost" onClick={handleEndChat}>
                Cancelar y volver
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F3] flex flex-col">
      <header className="bg-white border-b border-[#4A90A4]/10 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 -ml-2 hover:bg-[#F8F6F3] rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-[#636E72]" />
            </Link>
            <div>
              <h1 className="font-['Nunito'] font-bold text-lg text-[#2D3436]">
                Chat de contención
              </h1>
              {currentSession.volunteer && (
                <p className="text-sm text-[#636E72]">
                  con {currentSession.volunteer.displayName}
                </p>
              )}
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleEndChat}>
            Finalizar
          </Button>
        </div>
      </header>

      {showAlert && (
        <div className="max-w-lg mx-auto w-full px-4 pt-4">
          <ChatAlert
            type={showAlert.type}
            message={showAlert.message}
            onClose={() => setShowAlert(null)}
          />
        </div>
      )}

      <main className="flex-1 overflow-auto">
        <div className="max-w-lg mx-auto p-4">
          <div className="mb-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#7CB8A6]/10 rounded-full text-[#7CB8A6] text-sm mb-4">
              <span className="w-2 h-2 bg-[#7CB8A6] rounded-full animate-pulse" />
              <span>Conectado</span>
            </div>
          </div>

          <div className="space-y-2">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-[#636E72]">
                  La conversación ha comenzado. Escribe tu primer mensaje...
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <ChatBubble
                  key={msg.id}
                  message={msg}
                  isOwn={msg.senderRole === 'user'}
                />
              ))
            )}
          </div>

          {otherTyping && (
            <div className="my-4">
              <TypingIndicator name={currentSession.volunteer?.displayName} />
            </div>
          )}
        </div>
      </main>

      <ChatInput onSend={handleSendMessage} />
    </div>
  );
}
