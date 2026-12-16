'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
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
const COL_STEP = 10;
const DOT_STEP = 6;

interface Ripple {
  x: number;
  age: number;
}

export function FooterSpectrumBg({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let isVisible = true;
    let time = 0;
    let colCount = 0;
    let levels = new Float32Array(0);
    const ripples: Ripple[] = [];

    let pointerActive = false;
    let pointerClientX = 0;
    let pointerClientY = 0;
    let localPtrX = -9999;
    let localPtrY = -9999;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerClientX = e.clientX;
      pointerClientY = e.clientY;
      pointerActive = true;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        ripples.push({ x: e.clientX - rect.left, age: 0 });
        if (ripples.length > 6) ripples.shift();
      }
    };

    const clearPointer = () => {
      pointerActive = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('blur', clearPointer);
    document.documentElement.addEventListener('mouseleave', clearPointer);

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.floor(width * dpr));
      const nextH = Math.max(1, Math.floor(height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextCols = Math.max(1, Math.floor(width / COL_STEP));
      if (nextCols !== colCount) {
        colCount = nextCols;
        levels = new Float32Array(colCount);
      }
    };

    syncSize();

    const computeBaseLevel = (c: number, t: number) => {
      const n = c / Math.max(1, colCount);
      const env = Math.sin(n * Math.PI); // taper slightly at far edges
      const wave1 = Math.sin(c * 0.24 + t * 0.55) * 0.5 + 0.5;
      const wave2 = Math.sin(c * 0.61 - t * 0.85) * 0.5 + 0.5;
      const wave3 = Math.cos(c * 1.13 + t * 0.45) * 0.5 + 0.5;
      const spike = Math.pow(wave1 * 0.55 + wave2 * 0.3 + wave3 * 0.15, 1.55);
      return Math.max(0.06, (0.06 + spike * 0.52) * (0.45 + 0.55 * env));
    };

    const renderScene = () => {
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0 || colCount <= 0) return;

      const isDark = document.documentElement.classList.contains('dark');
      const baseColor = isDark ? 'rgba(244, 244, 245, 0.09)' : 'rgba(24, 24, 27, 0.075)';
      const peakColor = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(63, 63, 70, 0.13)';

      const maxDots = Math.max(2, Math.floor((height - 8) / DOT_STEP));
      const startX = (width - (colCount - 1) * COL_STEP) * 0.5;
      const baseY = height - 4;

      ctx.fillStyle = baseColor;
      ctx.beginPath();
      for (let c = 0; c < colCount; c++) {
        const lvl = prefersReducedMotion ? computeBaseLevel(c, 0) : levels[c];
        const dotCount = Math.max(1, Math.round(lvl * maxDots));
        const x = startX + c * COL_STEP;
        for (let d = 0; d < dotCount - 1; d++) {
          const y = baseY - d * DOT_STEP;
          ctx.moveTo(x + 1.2, y);
          ctx.arc(x, y, 1.2, 0, TWO_PI);
        }
      }
      ctx.fill();

      // Accent cap dot at top of each column
      ctx.fillStyle = peakColor;
      ctx.beginPath();
      for (let c = 0; c < colCount; c++) {
        const lvl = prefersReducedMotion ? computeBaseLevel(c, 0) : levels[c];
        const dotCount = Math.max(1, Math.round(lvl * maxDots));
        const x = startX + c * COL_STEP;
        const y = baseY - (dotCount - 1) * DOT_STEP;
        ctx.moveTo(x + 1.35, y);
        ctx.arc(x, y, 1.35, 0, TWO_PI);
      }
      ctx.fill();
    };

    const drawFrame = () => {
      if (!isVisible && !prefersReducedMotion) {
        rafId = null;
        return;
      }

      if (pointerActive) {
        const rect = container.getBoundingClientRect();
        localPtrX = pointerClientX - rect.left;
        localPtrY = pointerClientY - rect.top;
      }

      if (!prefersReducedMotion) {
        time += 0.011;

        for (let r = ripples.length - 1; r >= 0; r--) {
          ripples[r].age += 1;
          if (ripples[r].age > 110) ripples.splice(r, 1);
        }

        const startX = (width - (colCount - 1) * COL_STEP) * 0.5;
        const ptrInside =
          pointerActive &&
          localPtrX >= -120 &&
          localPtrX <= width + 120 &&
          localPtrY >= -20 &&
          localPtrY <= height + 20;

        for (let c = 0; c < colCount; c++) {
          let target = computeBaseLevel(c, time);
          const x = startX + c * COL_STEP;

          if (ptrInside) {
            const dx = Math.abs(x - localPtrX);
            if (dx < 120) {
              const boost = Math.pow(1 - dx / 120, 1.6) * 0.35;
              target = Math.min(0.92, target + boost);
            }
          }

          for (let r = 0; r < ripples.length; r++) {
            const rip = ripples[r];
            const ringRadius = rip.age * 4.2;
            const distFromRing = Math.abs(Math.abs(x - rip.x) - ringRadius);
            if (distFromRing < 38) {
              const fade = 1 - rip.age / 110;
              target = Math.min(0.94, target + (1 - distFromRing / 38) * fade * 0.34);
            }
          }

          levels[c] += (target - levels[c]) * 0.08;
        }
      }

      renderScene();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
        if (isVisible && rafId === null && !prefersReducedMotion) {
          rafId = window.requestAnimationFrame(drawFrame);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      renderScene();
    });
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      renderScene();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', clearPointer);
      document.documentElement.removeEventListener('mouseleave', clearPointer);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 z-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_25%,black_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_25%,black_100%)]',
        className
      )}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
