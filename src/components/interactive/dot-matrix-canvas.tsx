'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { cn } from '@/lib/cn';

const DOT_SPACING = 12;
const BASE_RADIUS = 0.95;
const INFLUENCE_RADIUS = 150;
const CUTOFF_RADIUS = 56;
const LINE_COUNT = 10;

interface WaveLine {
  yFactor: number;
  freq1: number;
  freq2: number;
  amp1: number;
  amp2: number;
  speed: number;
  phase: number;
  alpha: number;
}

function createWaveLines(): WaveLine[] {
  return Array.from({ length: LINE_COUNT }, (_, idx) => {
    const base = 0.14 + (idx / (LINE_COUNT - 1)) * 0.76;
    return {
      yFactor: base + (Math.random() - 0.5) * 0.04,
      freq1: 0.0032 + Math.random() * 0.0038,
      freq2: 0.0075 + Math.random() * 0.0065,
      amp1: 16 + Math.random() * 28,
      amp2: 7 + Math.random() * 12,
      speed: 0.0035 + Math.random() * 0.0045,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.05 + Math.random() * 0.08,
    };
  });
}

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

export function DotMatrixCanvas({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const lines = createWaveLines();

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let isVisible = true;
    let frame = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    const smoothPointer = { x: -9999, y: -9999 };

    let dotColor = '#FFFFFF';
    let accentColor = '#012162';
    let isDarkTheme = true;

    const readThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      isDarkTheme = document.documentElement.classList.contains('dark');
      dotColor = isDarkTheme ? '#FFFFFF' : '#0F1115';
      accentColor = styles.getPropertyValue('--accent').trim() || '#012162';
    };

    readThemeColors();

    const themeObserver = new MutationObserver(readThemeColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const handlePointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        if (!pointer.active) {
          smoothPointer.x = x;
          smoothPointer.y = y;
        }
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    if (finePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('pointerleave', handlePointerLeave);
    }

    const render = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      frame += 1;

      if (pointer.active) {
        smoothPointer.x += (pointer.x - smoothPointer.x) * 0.16;
        smoothPointer.y += (pointer.y - smoothPointer.y) * 0.16;
      }

      ctx.clearRect(0, 0, width, height);

      for (const line of lines) {
        const baseY = height * line.yFactor;
        const t = frame * line.speed + line.phase;

        for (let x = DOT_SPACING / 2; x <= width; x += DOT_SPACING) {
          let dotX = x;
          let dotY =
            baseY +
            Math.sin(x * line.freq1 + t) * line.amp1 +
            Math.cos(x * line.freq2 - t * 0.65) * line.amp2;

          let radius = BASE_RADIUS;
          let alpha = isDarkTheme ? line.alpha : Math.min(0.24, line.alpha * 1.8);
          let useAccent = false;

          if (pointer.active) {
            const dx = x - smoothPointer.x;
            const dy = dotY - smoothPointer.y;
            const distSq = dx * dx + dy * dy;

            // Inner core completely cuts off / erases the line
            if (distSq < CUTOFF_RADIUS * CUTOFF_RADIUS) {
              continue;
            }

            // Outer ring radially disrupts, scatters, and fades out toward the cut edge
            if (distSq < INFLUENCE_RADIUS * INFLUENCE_RADIUS) {
              const dist = Math.sqrt(distSq);
              const edgeT = (dist - CUTOFF_RADIUS) / (INFLUENCE_RADIUS - CUTOFF_RADIUS);
              const invT = 1 - edgeT;
              const push = invT * invT * 26;
              const jitter = Math.sin(x * 0.25 + frame * 0.14) * 10 * invT;

              dotX += (dx / dist) * push * 0.45;
              dotY += (dy / dist) * push + jitter;
              radius = BASE_RADIUS * (0.55 + edgeT * 0.75);
              alpha = line.alpha * edgeT + invT * 0.22;
              useAccent = invT > 0.35;
            }
          }

          ctx.globalAlpha = alpha;
          ctx.fillStyle = useAccent ? accentColor : dotColor;
          ctx.beginPath();
          ctx.arc(dotX, dotY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
        if (isVisible && rafId === null) {
          rafId = window.requestAnimationFrame(render);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      if (finePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('pointerleave', handlePointerLeave);
      }
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-[56%] h-px border-t border-dotted border-[var(--border-strong)] opacity-30',
          className
        )}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
