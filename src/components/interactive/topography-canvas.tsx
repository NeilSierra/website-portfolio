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

const LEVELS = [-1.0, -0.8, -0.6, -0.4, -0.2, 0.0, 0.2, 0.4, 0.6, 0.8, 1.0];
const CELL_PX = 14;
const DOT_RADIUS = 0.9;
const TWO_PI = Math.PI * 2;

// Marching Squares edge lookup (4-bit mask -> pairs of edges: 0=top, 1=right, 2=bottom, 3=left)
const MS_TABLE: readonly (readonly [number, number][])[] = [
  [],
  [[3, 2]],
  [[2, 1]],
  [[3, 1]],
  [[0, 1]],
  [[3, 0], [2, 1]],
  [[0, 2]],
  [[3, 0]],
  [[3, 0]],
  [[0, 2]],
  [[3, 2], [0, 1]],
  [[0, 1]],
  [[3, 1]],
  [[2, 1]],
  [[3, 2]],
  [],
];

export function TopographyCanvas({ className }: { className?: string }) {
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

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const pointer = { x: -9999, y: -9999, active: false };
    const smoothPointer = { x: -9999, y: -9999 };

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let grid = new Float32Array(0);
    let dpr = 1;
    let rafId: number | null = null;
    let isVisible = true;
    let time = 0;

    let dotColor = 'rgba(255, 255, 255, 0.11)';

    const readThemeColors = () => {
      const isDark = document.documentElement.classList.contains('dark');
      dotColor = isDark
        ? 'rgba(255, 255, 255, 0.11)'
        : 'rgba(10, 11, 11, 0.12)';
    };

    readThemeColors();

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(2, Math.ceil(width / CELL_PX) + 1);
      rows = Math.max(2, Math.ceil(height / CELL_PX) + 1);
      grid = new Float32Array(cols * rows);
    };

    syncSize();

    const evalField = (x: number, y: number, t: number) => {
      const nx = x * 0.0055;
      const ny = y * 0.0055;
      // Bias toward sweeping, flowing wave contours rather than isolated circular peaks
      let v =
        Math.sin(nx * 1.15 + ny * 0.65 + t * 0.4) * 0.55 +
        Math.sin(ny * 1.6 - nx * 0.45 - t * 0.3) * 0.42 +
        Math.cos(nx * 0.75 - ny * 1.05 + t * 0.22) * 0.28 +
        (ny * 0.22 - nx * 0.14);

      if (pointer.active && !prefersReducedMotion) {
        const dx = x - smoothPointer.x;
        const dy = y - smoothPointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 260 * 260) {
          v += Math.exp(-distSq / (125 * 125)) * 0.38;
        }
      }
      return v;
    };

    const drawFrame = () => {
      if (!isVisible && !prefersReducedMotion) {
        rafId = null;
        return;
      }

      if (!prefersReducedMotion) {
        time += 0.0025;
        if (pointer.active) {
          smoothPointer.x += (pointer.x - smoothPointer.x) * 0.1;
          smoothPointer.y += (pointer.y - smoothPointer.y) * 0.1;
        }
      }

      // Populate heightfield
      for (let r = 0; r < rows; r++) {
        const y = r * CELL_PX;
        const rowOffset = r * cols;
        for (let c = 0; c < cols; c++) {
          grid[rowOffset + c] = evalField(c * CELL_PX, y, time);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const edgePos = (
        edge: number,
        x0: number,
        y0: number,
        v0: number,
        v1: number,
        v2: number,
        v3: number,
        iso: number
      ): [number, number] => {
        const interp = (a: number, b: number) => {
          const denom = b - a;
          if (Math.abs(denom) < 1e-5) return 0.5;
          return Math.max(0, Math.min(1, (iso - a) / denom));
        };
        if (edge === 0) return [x0 + interp(v0, v1) * CELL_PX, y0];
        if (edge === 1) return [x0 + CELL_PX, y0 + interp(v1, v2) * CELL_PX];
        if (edge === 2) return [x0 + interp(v3, v2) * CELL_PX, y0 + CELL_PX];
        return [x0, y0 + interp(v0, v3) * CELL_PX];
      };

      ctx.fillStyle = dotColor;
      ctx.beginPath();

      for (let l = 0; l < LEVELS.length; l++) {
        const iso = LEVELS[l];

        for (let r = 0; r < rows - 1; r++) {
          const y0 = r * CELL_PX;
          const row0 = r * cols;
          const row1 = (r + 1) * cols;

          for (let c = 0; c < cols - 1; c++) {
            const v0 = grid[row0 + c];
            const v1 = grid[row0 + c + 1];
            const v2 = grid[row1 + c + 1];
            const v3 = grid[row1 + c];

            const mask =
              (v0 >= iso ? 8 : 0) |
              (v1 >= iso ? 4 : 0) |
              (v2 >= iso ? 2 : 0) |
              (v3 >= iso ? 1 : 0);

            const segments = MS_TABLE[mask];
            if (segments.length === 0) continue;

            const x0 = c * CELL_PX;
            for (let s = 0; s < segments.length; s++) {
              const [eA, eB] = segments[s];
              const [ax, ay] = edgePos(eA, x0, y0, v0, v1, v2, v3, iso);
              const [bx, by] = edgePos(eB, x0, y0, v0, v1, v2, v3, iso);
              const mx = (ax + bx) * 0.5;
              const my = (ay + by) * 0.5;
              ctx.moveTo(mx + DOT_RADIUS, my);
              ctx.arc(mx, my, DOT_RADIUS, 0, TWO_PI);
            }
          }
        }
      }
      ctx.fill();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (!pointer.active) {
        smoothPointer.x = x;
        smoothPointer.y = y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    if (finePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      container.addEventListener('pointerleave', handlePointerLeave);
    }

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
      if (prefersReducedMotion) drawFrame();
    });
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      readThemeColors();
      if (prefersReducedMotion) drawFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      if (finePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerleave', handlePointerLeave);
      }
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
