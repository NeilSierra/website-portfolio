'use client';

import { useEffect, type ReactNode } from 'react';
import { consumeRestoreState, saveReturnState } from '@/lib/scroll-return';

export function ArchiveReturnTracker({ children }: { children: ReactNode }) {
  useEffect(() => {
    const saved = consumeRestoreState('/projects');
    if (!saved) return;

    const raf1 = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: saved.scrollY, behavior: 'instant' as ScrollBehavior });
      });
    });
    return () => window.cancelAnimationFrame(raf1);
  }, []);

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a[href]')) {
      saveReturnState('/projects', { scrollY: window.scrollY });
    }
  };

  return (
    <div onClickCapture={handleClickCapture}>
      {children}
    </div>
  );
}
