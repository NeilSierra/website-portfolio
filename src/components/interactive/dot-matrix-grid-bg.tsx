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
const CELL = 80;
const STEP = 8;

interface GridDots {
  count: number;
  baseX: Float32Array;
  baseY: Float32Array;
  isCross: Uint8Array;
  dispX: Float32Array;
  dispY: Float32Array;
  velX: Float32Array;
  velY: Float32Array;
}

function buildGridDots(width: number, height: number): GridDots {
  const xs: number[] = [];
  const ys: number[] = [];
  const cross: number[] = [];

  const cols = Math.ceil(width / CELL) + 1;
  const rows = Math.ceil(height / CELL) + 1;

  for (let r = 0; r < rows; r++) {
    const gy = r * CELL;
    for (let x = 0; x <= width; x += STEP) {
      xs.push(x);
      ys.push(gy);
      cross.push(x % CELL === 0 ? 1 : 0);
    }
  }

  for (let c = 0; c < cols; c++) {
    const gx = c * CELL;
    for (let y = 0; y <= height; y += STEP) {
      if (y % CELL === 0) continue; // already added as intersection
      xs.push(gx);
      ys.push(y);
      cross.push(0);
    }
  }

  const count = xs.length;
  return {
    count,
    baseX: new Float32Array(xs),
    baseY: new Float32Array(ys),
    isCross: new Uint8Array(cross),
    dispX: new Float32Array(count),
    dispY: new Float32Array(count),
    velX: new Float32Array(count),
    velY: new Float32Array(count),
  };
}

/**
 * Full-bleed dynamic, cursor-disruptable dot-matrix square grid background
 * with top and bottom edge fades.
 */
export function DotMatrixGridBackground({ className }: { className?: string }) {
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
    let dots: GridDots = buildGridDots(0, 0);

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

    const clearPointer = () => {
      pointerActive = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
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
      dots = buildGridDots(width, height);
    };

    syncSize();

    const renderScene = () => {
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0 || dots.count === 0) return;

      const isDark = document.documentElement.classList.contains('dark');
      ctx.fillStyle = isDark ? 'rgba(212, 212, 216, 0.24)' : 'rgba(82, 82, 91, 0.28)';

      const { count, baseX, baseY, isCross, dispX, dispY, velX } = dots;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const bx = baseX[i];
        const by = baseY[i];
        const wave = prefersReducedMotion
          ? 0
          : Math.sin(bx * 0.014 + by * 0.012 + time) * 0.24;
        const sx = bx + (prefersReducedMotion ? 0 : dispX[i]);
        const sy = by + (prefersReducedMotion ? 0 : dispY[i]);
        // velX[i] stores normalized sink depth [0..1] for perspective shrink
        const sinkScale = prefersReducedMotion ? 1 : 1 - velX[i] * 0.52;
        const baseR = isCross[i] ? 1.5 : 1.05;
        const r = Math.max(0.4, (baseR + wave) * sinkScale);
        ctx.moveTo(sx + r, sy);
        ctx.arc(sx, sy, r, 0, TWO_PI);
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
        time += 0.024;
        const { count, baseX, baseY, dispX, dispY, velX } = dots;
        const sinkR = 135;
        const sinkR2 = sinkR * sinkR;
        const ptrInBounds =
          pointerActive &&
          localPtrX >= -sinkR &&
          localPtrX <= width + sinkR &&
          localPtrY >= -sinkR &&
          localPtrY <= height + sinkR;

        for (let i = 0; i < count; i++) {
          let targetX = 0;
          let targetY = 0;
          let targetDepth = 0;

          if (ptrInBounds) {
            const dx = localPtrX - baseX[i];
            const dy = localPtrY - baseY[i];
            const d2 = dx * dx + dy * dy;

            if (d2 < sinkR2 && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const t = d / sinkR;
              // Smooth dimple funnel: 0 at center, peaks around t=0.4, 0 at edge
              const pull = t * Math.pow(1 - t, 1.4) * 38;
              targetX = (dx / d) * pull;
              targetY = (dy / d) * pull;
              targetDepth = Math.pow(1 - t, 1.6);
            }
          }

          if (
            Math.abs(targetX - dispX[i]) > 0.02 ||
            Math.abs(targetY - dispY[i]) > 0.02 ||
            Math.abs(targetDepth - velX[i]) > 0.005
          ) {
            dispX[i] += (targetX - dispX[i]) * 0.16;
            dispY[i] += (targetY - dispY[i]) * 0.16;
            velX[i] += (targetDepth - velX[i]) * 0.16;
          } else {
            dispX[i] = targetX;
            dispY[i] = targetY;
            velX[i] = targetDepth;
          }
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
        'pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)]',
        className
      )}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
