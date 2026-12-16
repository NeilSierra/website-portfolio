'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';

const GRID_SIZE = 12;
const SAMPLE_DIM = 96;
const REVEAL_DURATION_MS = 1350;
const TWO_PI = Math.PI * 2;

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

interface DotCell {
  x: number;
  y: number;
  threshold: number;
  maxRadius: number;
}

export function PortraitReveal({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'glowing' | 'sharpening' | 'done'>('glowing');
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true
  );

  useEffect(() => {
    if (prefersReducedMotion) return;

    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let rafId: number | null = null;

    const img = new window.Image();
    img.src = src;

    const startReveal = () => {
      if (cancelled) return;
      const rect = wrapper.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width === 0 || height === 0) {
        setPhase('done');
        return;
      }

      // Use 1x backing store for fast, lag-free reveal canvas
      canvas.width = Math.floor(width);
      canvas.height = Math.floor(height);

      // Sample alpha on a tiny 96x96 offscreen canvas (60x faster than full-res)
      const offscreen = document.createElement('canvas');
      offscreen.width = SAMPLE_DIM;
      offscreen.height = SAMPLE_DIM;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) {
        setPhase('done');
        return;
      }

      offCtx.drawImage(img, 0, 0, SAMPLE_DIM, SAMPLE_DIM);
      const imageData = offCtx.getImageData(0, 0, SAMPLE_DIM, SAMPLE_DIM).data;

      const isDark = document.documentElement.classList.contains('dark');
      const revealDotColor = isDark ? '#FFFFFF' : '#0A0B0B';

      const cells: DotCell[] = [];
      for (let y = GRID_SIZE / 2; y < height; y += GRID_SIZE) {
        const normFromBottom = 1 - y / height;
        const sy = Math.min(SAMPLE_DIM - 1, Math.floor((y / height) * SAMPLE_DIM));
        for (let x = GRID_SIZE / 2; x < width; x += GRID_SIZE) {
          const sx = Math.min(SAMPLE_DIM - 1, Math.floor((x / width) * SAMPLE_DIM));
          const alpha = imageData[(sy * SAMPLE_DIM + sx) * 4 + 3];

          if (alpha > 40) {
            const waveOffset =
              (Math.sin(x * 0.035) * 0.5 + Math.cos(x * 0.08 + y * 0.02) * 0.5 + 1) * 0.06;
            const jitter = Math.random() * 0.14;
            const threshold = Math.min(0.72, normFromBottom * 0.46 + waveOffset + jitter);

            cells.push({
              x,
              y,
              threshold,
              maxRadius: 1.55 + Math.random() * 0.6,
            });
          }
        }
      }

      setPhase('sharpening');
      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const rawProgress = Math.min(1, elapsed / REVEAL_DURATION_MS);

        if (rawProgress >= 1) {
          ctx.clearRect(0, 0, width, height);
          setPhase('done');
          return;
        }

        const eased = 1 - Math.pow(1 - rawProgress, 2.2);
        const sweep = eased * 1.02;

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = revealDotColor;

        // Pass 1: Waiting dots
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          if (sweep < cell.threshold) {
            ctx.moveTo(cell.x + cell.maxRadius, cell.y);
            ctx.arc(cell.x, cell.y, cell.maxRadius, 0, TWO_PI);
          }
        }
        ctx.fill();

        // Pass 2: Active wavefront halos & cores
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          const delta = sweep - cell.threshold;
          if (delta >= 0 && delta < 0.28) {
            const t = delta / 0.28;
            const haloR = cell.maxRadius * 2.1 * (1 - t);
            if (haloR > 0.3) {
              ctx.moveTo(cell.x + haloR, cell.y);
              ctx.arc(cell.x, cell.y, haloR, 0, TWO_PI);
            }
          }
        }
        ctx.fill();

        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          const delta = sweep - cell.threshold;
          if (delta >= 0 && delta < 0.28) {
            const t = delta / 0.28;
            const r = cell.maxRadius * (1 + Math.sin(t * Math.PI) * 0.35) * (1 - t);
            if (r > 0.2) {
              ctx.moveTo(cell.x + r, cell.y);
              ctx.arc(cell.x, cell.y, r, 0, TWO_PI);
            }
          }
        }
        ctx.fill();

        ctx.globalAlpha = 1;
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleStart = () => {
      rafId = window.requestAnimationFrame(startReveal);
    };

    if (img.complete && img.naturalWidth > 0) {
      scheduleStart();
    } else {
      img.onload = scheduleStart;
      img.onerror = () => setPhase('done');
    }

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, src]);

  const effectivePhase = prefersReducedMotion ? 'done' : phase;

  // Pure compositor properties only (opacity + transform — no expensive CSS blur filter)
  const imageVisualClass =
    effectivePhase === 'done'
      ? 'opacity-100 scale-100'
      : effectivePhase === 'sharpening'
        ? 'opacity-100 scale-100 transition-[opacity,transform] duration-[1150ms] ease-[var(--ease-out)]'
        : 'opacity-10 scale-[1.01]';

  return (
    <div
      ref={wrapperRef}
      style={{
        maskImage:
          'linear-gradient(to top, transparent 0%, rgba(0, 0, 0, 0.25) 14%, black 36%)',
        WebkitMaskImage:
          'linear-gradient(to top, transparent 0%, rgba(0, 0, 0, 0.25) 14%, black 36%)',
      }}
      className="relative"
    >
      <Image
        src={src}
        alt={alt}
        width={800}
        height={800}
        priority
        sizes="(max-width: 640px) 90vw, 800px"
        className={cn(imageVisualClass, className)}
      />
      {effectivePhase !== 'done' ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      ) : null}
    </div>
  );
}
