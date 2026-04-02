'use client';

import { useState } from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface EmergencyButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  className?: string;
}

export function EmergencyButton({ onClick, isLoading, className }: EmergencyButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={cn(
        'group relative flex items-center gap-3 px-8 py-5',
        'bg-[#E76F51] text-white font-semibold text-lg rounded-full',
        'shadow-lg shadow-[#E76F51]/30',
        'transition-all duration-300',
        'hover:shadow-xl hover:shadow-[#E76F51]/40 hover:scale-105',
        'active:scale-95',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F6F3]',
        'animate-pulse-soft',
        className
      )}
    >
      <div className="absolute inset-0 rounded-full bg-white/20 animate-ping" />
      <MessageCircle className="w-6 h-6 relative z-10" />
      <span className="relative z-10">
        {isLoading ? 'Conectando...' : 'Necesito hablar ahora'}
      </span>
      <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-bounce" />
    </button>
  );
}

export function CrisisHotlines() {
  const hotlines = [
    { name: 'Línea de Crisis', phone: '917 99 37 77', description: '24/7' },
    { name: 'Teléfonos de la Esperanza', phone: '717 00 37 17', description: 'Apoyo emocional' },
    { name: 'Cruz Roja', phone: '900 10 22 22', description: 'Emergencias' },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#4A90A4]/10">
      <h3 className="font-['Nunito'] font-bold text-lg text-[#2D3436] mb-4 flex items-center gap-2">
        <Phone className="w-5 h-5 text-[#E76F51]" />
        Líneas de Crisis
      </h3>
      <div className="space-y-3">
        {hotlines.map((line) => (
          <div
            key={line.phone}
            className="flex items-center justify-between p-3 bg-[#F8F6F3] rounded-xl"
          >
            <div>
              <p className="font-medium text-[#2D3436]">{line.name}</p>
              <p className="text-sm text-[#636E72]">{line.description}</p>
            </div>
            <a
              href={`tel:${line.phone.replace(/\s/g, '')}`}
              className="px-4 py-2 bg-[#4A90A4] text-white rounded-full text-sm font-medium hover:bg-[#3d7a8c] transition-colors"
            >
              {line.phone}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
