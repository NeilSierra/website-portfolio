'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';

const emptySubscribe = () => () => {};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const isDark = mounted && resolvedTheme === 'dark';

  const handleToggle = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as DocumentWithViewTransition;

    if (!prefersReducedMotion && typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(() => {
        setTheme(nextTheme);
      });
      return;
    }

    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'relative inline-flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-primary)] cursor-pointer transition-[transform,background-color,border-color,color] duration-[120ms] ease-[var(--ease-out)] hover:bg-[var(--bg-subtle)] active:scale-[0.97]',
        className ?? 'h-11 w-11 rounded-[6px]'
      )}
    >
      <Sun
        aria-hidden="true"
        strokeWidth={1.75}
        className={cn(
          'h-4 w-4 transition-[opacity,transform,filter] duration-200 ease-out',
          isDark
            ? 'scale-75 opacity-0 blur-[2px] absolute'
            : 'scale-100 opacity-100 blur-0'
        )}
      />
      <Moon
        aria-hidden="true"
        strokeWidth={1.75}
        className={cn(
          'h-4 w-4 transition-[opacity,transform,filter] duration-200 ease-out',
          isDark
            ? 'scale-100 opacity-100 blur-0'
            : 'scale-75 opacity-0 blur-[2px] absolute'
        )}
      />
    </button>
  );
}
