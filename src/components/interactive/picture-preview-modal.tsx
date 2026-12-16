'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { DotMatrixPhotoReveal } from '@/components/interactive/dot-matrix-photo-reveal';

const emptySubscribe = () => () => {};

export interface PreviewPictureItem {
  id: string;
  caption: string;
}

interface PicturePreviewModalProps {
  photos: PreviewPictureItem[];
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
}

export function PicturePreviewModal({
  photos,
  selectedId,
  onSelectId,
}: PicturePreviewModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const selectedIndex = selectedId
    ? photos.findIndex((p) => p.id === selectedId)
    : -1;
  const selectedPhoto = selectedIndex >= 0 ? photos[selectedIndex] : null;

  useEffect(() => {
    if (selectedPhoto) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const raf = window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [selectedPhoto]);

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSelectId(null);
      } else if (e.key === 'ArrowRight') {
        onSelectId(photos[(selectedIndex + 1) % photos.length].id);
      } else if (e.key === 'ArrowLeft') {
        onSelectId(photos[(selectedIndex - 1 + photos.length) % photos.length].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPhoto, selectedIndex, photos, onSelectId]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {selectedPhoto ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${selectedPhoto.caption}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => onSelectId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden overscroll-contain bg-black/65 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            style={{
              width: 'min(92vw, 56rem, calc(82dvh * 1.6))',
            }}
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : { type: 'spring', bounce: 0, duration: 0.28 }
            }
            onClick={(e) => e.stopPropagation()}
            className="card-surface-gradient relative overflow-hidden rounded-[10px] border border-[var(--border-hairline)] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.5)]"
          >
            {/* Floating Controls Overlay */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 p-3 sm:p-4">
              <span className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-2.5 py-1 font-mono text-xs tracking-[0.04em] text-[var(--fg-primary)] backdrop-blur-xs">
                {selectedPhoto.caption}
              </span>
              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onSelectId(
                      photos[(selectedIndex - 1 + photos.length) % photos.length].id
                    )
                  }
                  aria-label="Previous picture"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 text-[var(--fg-primary)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSelectId(photos[(selectedIndex + 1) % photos.length].id)
                  }
                  aria-label="Next picture"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 text-[var(--fg-primary)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <ArrowRight aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
                </button>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => onSelectId(null)}
                  aria-label="Close preview"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 text-[var(--fg-primary)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <X aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Full-Bleed Image Frame (uniform 16:10 preview size with dot-matrix reveal) */}
            <DotMatrixPhotoReveal
              key={selectedPhoto.id}
              className="aspect-[16/10]"
              iconClassName="h-10 w-10"
              showPlaceholderLabel
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
