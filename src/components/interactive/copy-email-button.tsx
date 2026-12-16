'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { profile } from '@/data/profile';
import { cn } from '@/lib/cn';

interface CopyEmailButtonProps {
  className?: string;
  variant?: 'default' | 'compact';
  fullWidth?: boolean;
}

export function CopyEmailButton({
  className,
  variant = 'default',
  fullWidth = false,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const clickSeqRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      clickSeqRef.current += 1;
      const seq = clickSeqRef.current;
      const toastId = `copy-email-${seq}`;
      toast.success('Email copied to clipboard', {
        id: toastId,
        description: (
          <>
            <span>{profile.email}</span>
            <span key={seq} aria-hidden="true" className="swiss-toast-line" />
          </>
        ),
        duration: 3500,
      });
      window.setTimeout(() => {
        toast.dismiss(toastId);
      }, 3500);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Unable to copy automatically', {
        description: `Please copy ${profile.email} manually.`,
      });
    }
  };

  return (
    <div className={cn('inline-flex items-center', fullWidth && 'w-full')}>
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          'inline-flex min-h-11 items-center gap-2.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 pl-[14px] text-sm font-medium text-[var(--fg-primary)] cursor-pointer transition-[transform,background-color,border-color] duration-[120ms] ease-[var(--ease-out)] hover:bg-[var(--bg-subtle)] active:scale-[0.97]',
          variant === 'compact' && 'min-h-10 px-3 pl-[10px] text-xs',
          fullWidth && 'w-full',
          className
        )}
      >
        <span className="relative inline-flex h-4 w-4 items-center justify-center">
          <Copy
            aria-hidden="true"
            strokeWidth={1.75}
            className={cn(
              'h-4 w-4 transition-[opacity,transform,filter] duration-[180ms] ease-out',
              copied ? 'scale-75 opacity-0 blur-[2px] absolute' : 'scale-100 opacity-100 blur-0'
            )}
          />
          <Check
            aria-hidden="true"
            strokeWidth={2}
            className={cn(
              'h-4 w-4 text-[var(--status-live)] transition-[opacity,transform,filter] duration-[180ms] ease-out',
              copied ? 'scale-100 opacity-100 blur-0' : 'scale-75 opacity-0 blur-[2px] absolute'
            )}
          />
        </span>
        <span className="grid items-center font-mono text-xs sm:text-sm">
          <span
            className={cn(
              '[grid-area:1/1] transition-opacity duration-150',
              copied ? 'invisible opacity-0' : 'opacity-100'
            )}
          >
            {profile.email}
          </span>
          <span
            aria-hidden={!copied}
            className={cn(
              '[grid-area:1/1] text-center transition-opacity duration-150',
              copied ? 'opacity-100' : 'invisible opacity-0'
            )}
          >
            Copied!
          </span>
        </span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `${profile.email} copied to clipboard` : ''}
      </span>
    </div>
  );
}
