'use client';

import { forwardRef, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-[#2D3436] mb-2">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={cn(
            'w-full px-4 py-3 bg-[#F8F6F3] border border-transparent rounded-2xl',
            'text-[#2D3436] placeholder-[#636E72]',
            'transition-all duration-200 resize-none',
            'focus:outline-none focus:border-[#4A90A4] focus:ring-2 focus:ring-[#4A90A4]/20',
            error && 'border-[#E76F51] focus:border-[#E76F51] focus:ring-[#E76F51]/20',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-2 text-sm text-[#E76F51]">{error}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
