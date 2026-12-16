'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/+-*#';
const SCRAMBLE_DURATION_MS = 520;
const GLYPH_STEP_MS = 60;

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getReducedMotion() {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface ScrambleTextProps {
  text: string;
  className?: string;
}

export function ScrambleText({ text, className }: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    let rafId: number | null = null;
    let hasPlayed = false;
    let startTime = 0;
    let lastStepTime = -GLYPH_STEP_MS;

    const runScramble = () => {
      if (hasPlayed) return;
      hasPlayed = true;
      startTime = performance.now();
      lastStepTime = -GLYPH_STEP_MS;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / SCRAMBLE_DURATION_MS);

        if (progress >= 1) {
          el.textContent = text;
          rafId = null;
          return;
        }

        if (now - lastStepTime >= GLYPH_STEP_MS) {
          lastStepTime = now;
          const lockedCount = Math.floor(progress * text.length);

          let next = '';
          for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (ch === ' ' || i < lockedCount) {
              next += ch;
            } else {
              next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }
          }

          el.textContent = next;
        }

        rafId = window.requestAnimationFrame(step);
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          runScramble();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      el.textContent = text;
    };
  }, [text, prefersReducedMotion]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
