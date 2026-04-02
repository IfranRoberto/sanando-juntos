'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, AlertTriangle, X } from 'lucide-react';
import { cn, formatTime } from '@/lib/utils';
import type { ChatMessage } from '@/stores/chat.store';

interface ChatBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
}

export function ChatBubble({ message, isOwn }: ChatBubbleProps) {
  const isSystem = message.senderRole === 'system';
  const isUrgent = message.isUrgent;

  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <div className="px-4 py-2 bg-white/10 rounded-2xl text-sm text-white/60 italic max-w-[80%] text-center">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex mb-4', isOwn ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[75%] px-4 py-3 rounded-2xl',
          isOwn
            ? 'bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white rounded-br-md'
            : 'bg-white/10 border border-white/20 text-white rounded-bl-md',
          isUrgent && 'border-2 border-[#ffd93d]'
        )}
      >
        {isUrgent && (
          <div className="flex items-center gap-1 text-[#ffd93d] text-xs mb-1">
            <AlertTriangle className="w-3 h-3" />
            <span>Palabra clave detectada</span>
          </div>
        )}
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
        <p
          className={cn(
            'text-xs mt-1',
            isOwn ? 'text-white/70' : 'text-white/50'
          )}
        >
          {formatTime(message.createdAt)}
        </p>
      </div>
    </div>
  );
}

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3 p-4 bg-[#1a1a2e] border-t border-white/10">
      <textarea
        ref={inputRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || 'Escribe tu mensaje...'}
        disabled={disabled}
        rows={1}
        className="flex-1 px-4 py-3 bg-white/10 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-[#e94560]/50 text-white placeholder-white/40 disabled:opacity-50"
        style={{ maxHeight: '120px' }}
      />
      <button
        type="submit"
        disabled={!message.trim() || disabled}
        className={cn(
          'p-3 rounded-full transition-all',
          message.trim() && !disabled
            ? 'bg-gradient-to-r from-[#e94560] to-[#ff6b6b] text-white hover:shadow-lg hover:shadow-[#e94560]/50'
            : 'bg-white/10 text-white/40'
        )}
      >
        <Send className="w-5 h-5" />
      </button>
    </form>
  );
}

interface ChatAlertProps {
  type: 'high' | 'critical';
  message: string;
  onClose: () => void;
}

export function ChatAlert({ type, message, onClose }: ChatAlertProps) {
  const bgColor = type === 'critical' ? 'bg-[#e94560]' : 'bg-[#ffd93d]';
  const textColor = type === 'critical' ? 'text-white' : 'text-[#1a1a2e]';

  return (
    <div className={cn('px-4 py-3 rounded-xl flex items-center gap-3', bgColor)}>
      <AlertTriangle className={cn('w-5 h-5 flex-shrink-0', textColor)} />
      <p className={cn('flex-1 text-sm font-medium', textColor)}>{message}</p>
      <button onClick={onClose} className={cn('p-1', textColor)}>
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

interface TypingIndicatorProps {
  name?: string;
}

export function TypingIndicator({ name }: TypingIndicatorProps) {
  return (
    <div className="flex items-center gap-2 text-white/50 text-sm">
      <div className="flex gap-1">
        <span className="w-2 h-2 bg-[#e94560] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 bg-[#e94560] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-2 h-2 bg-[#e94560] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span>{name ? `${name} está` : 'Está'} escribiendo...</span>
    </div>
  );
}
