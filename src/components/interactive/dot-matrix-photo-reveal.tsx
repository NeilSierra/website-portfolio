'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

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

const TWO_PI = Math.PI * 2;

export type RevealDirection = 'bottom-up' | 'left-to-right' | 'right-to-left';

export function DotMatrixPhotoReveal({
  label,
  direction = 'bottom-up',
  className,
  iconClassName,
  showPlaceholderLabel = false,
}: {
  label?: string;
  direction?: RevealDirection;
  className?: string;
  iconClassName?: string;
  showPlaceholderLabel?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealDone, setRevealDone] = useState(false);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true
  );

  useEffect(() => {
    if (prefersReducedMotion) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark');
    const dotColor = isDark ? '#FFFFFF' : '#0A0B0B';
    const accentColor =
      getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() ||
      '#3B82F6';

    const spacing = Math.max(6, Math.min(10, Math.round(width / 28)));
    const cols = Math.ceil(width / spacing);
    const rows = Math.ceil(height / spacing);

    const dots: {
      x: number;
      y: number;
      axis: number;
      jitter: number;
      accent: boolean;
    }[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c + 0.5) * spacing;
        const y = (r + 0.5) * spacing;
        const nx = x / width;
        const ny = y / height;
        const axis =
          direction === 'left-to-right'
            ? 1 - nx
            : direction === 'right-to-left'
              ? nx
              : ny;
        // Organic non-uniform directional reveal threshold
        const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const rand = hash - Math.floor(hash);
        dots.push({
          x,
          y,
          axis,
          jitter: (rand - 0.5) * 0.42,
          accent: rand > 0.84,
        });
      }
    }

    const durationMs = 720;
    const startTime = performance.now();
    let rafId: number | null = null;

    const draw = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1.45, (elapsed / durationMs) * 1.45);

      ctx.clearRect(0, 0, width, height);

      if (progress >= 1.45) {
        setRevealDone(true);
        return;
      }

      // Fade underlying veil slightly at start, then let dots dissolve upward
      const revealFront = 1.15 - progress; // 1.15 (bottom) -> -0.3 (above top)

      // Pass 1: Base dots
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (d.accent) continue;
        const threshold = d.axis + d.jitter;
        // Dissolve along directional front as it sweeps across
        const delta = revealFront - threshold;
        if (delta <= -0.18) continue;

        const r =
          delta > 0.12
            ? spacing * 0.24
            : Math.max(0.4, spacing * 0.24 * ((delta + 0.18) / 0.3));
        ctx.moveTo(d.x + r, d.y);
        ctx.arc(d.x, d.y, r, 0, TWO_PI);
      }
      ctx.globalAlpha = 0.78;
      ctx.fill();

      // Pass 2: Leading-edge accent shimmer dots
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (!d.accent) continue;
        const threshold = d.axis + d.jitter;
        const delta = revealFront - threshold;
        if (delta <= -0.16) continue;

        const r =
          delta > 0.12
            ? spacing * 0.28
            : Math.max(0.45, spacing * 0.28 * ((delta + 0.16) / 0.28));
        ctx.moveTo(d.x + r, d.y);
        ctx.arc(d.x, d.y, r, 0, TWO_PI);
      }
      ctx.globalAlpha = 0.92;
      ctx.fill();
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [direction, prefersReducedMotion]);

  const showCanvas = !prefersReducedMotion && !revealDone;

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden bg-[var(--bg-subtle)]/70',
        className
      )}
    >
      <ImageIcon
        aria-hidden="true"
        strokeWidth={1.35}
        className={cn(
          'h-5 w-5 text-[var(--fg-muted)]/60 transition-opacity duration-300',
          showCanvas ? 'opacity-35' : 'opacity-100',
          iconClassName
        )}
      />
      {showPlaceholderLabel ? (
        <span
          className={cn(
            'font-mono text-[11px] text-[var(--fg-muted)] transition-opacity duration-300',
            showCanvas ? 'opacity-35' : 'opacity-100'
          )}
        >
          {label || 'Photo placeholder'}
        </span>
      ) : null}

      {showCanvas ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      ) : null}
    </div>
  );
}
