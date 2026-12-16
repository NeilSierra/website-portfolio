'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { AlertCircle, Check, Info } from 'lucide-react';
import { Toaster } from 'sonner';

export const TOAST_DURATION_MS = 3500;

const emptySubscribe = () => () => {};

export function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const sonnerTheme = mounted && resolvedTheme === 'dark' ? 'dark' : 'light';

  return (
    <Toaster
      theme={sonnerTheme}
      position="bottom-right"
      duration={TOAST_DURATION_MS}
      visibleToasts={2}
      expand={false}
      gap={10}
      closeButton
      icons={{
        success: <Check aria-hidden="true" strokeWidth={2.5} className="h-3.5 w-3.5" />,
        error: <AlertCircle aria-hidden="true" strokeWidth={2.25} className="h-3.5 w-3.5" />,
        info: <Info aria-hidden="true" strokeWidth={2.25} className="h-3.5 w-3.5" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            'swiss-toast !rounded-[10px] !border !border-[var(--border-hairline)] dark:!border-[var(--border-strong)] !bg-[var(--bg-surface)] !text-[var(--fg-primary)] !shadow-[0_12px_32px_-10px_rgba(0,0,0,0.16)] dark:!shadow-[0_16px_40px_-12px_rgba(0,0,0,0.45)] backdrop-blur-md !font-sans',
          title: '!text-sm !font-semibold !tracking-[-0.01em]',
          description: '!font-mono !text-xs !text-[var(--fg-secondary)]',
          closeButton:
            '!rounded-[8px] !border-0 !bg-transparent !text-[var(--fg-muted)] hover:!bg-[var(--bg-subtle)] hover:!text-[var(--fg-primary)]',
          actionButton:
            '!rounded-[6px] !bg-[var(--accent)] !text-[var(--accent-fg)] !font-mono !text-xs',
          cancelButton:
            '!rounded-[6px] !border !border-[var(--border-hairline)] !bg-[var(--bg-subtle)] !text-[var(--fg-secondary)] !font-mono !text-xs',
        },
      }}
    />
  );
}
