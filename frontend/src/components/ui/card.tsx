'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, className, hover = false, padding = 'md' }: CardProps) {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={cn(
        'bg-[#16213e] rounded-2xl shadow-lg border border-white/10',
        paddingStyles[padding],
        hover && 'transition-all duration-200 hover:shadow-xl hover:-translate-y-1 hover:border-[#e94560]/50',
        className
      )}
    >
      {children}
    </div>
  );
}
