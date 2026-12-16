'use client';

import { cn } from '@/lib/cn';

/**
 * Full-bleed stretched isometric triangular lattice background
 * with top and bottom edge fades.
 */
export function IsometricGridBackground({ className }: { className?: string }) {
  // Wide low-slung triangular tile
  const w = 240;
  const h = 128;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)]',
        className
      )}
    >
      <svg
        className="h-full w-full text-[var(--fg-muted)] opacity-[0.18] dark:opacity-[0.14]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="iso-tri-grid"
            width={w}
            height={h}
            patternUnits="userSpaceOnUse"
          >
            {/* Stretched diagonal lattice forming wide triangles */}
            <path
              d={`M 0 0 L ${w / 2} ${h / 2} L 0 ${h} M ${w / 2} ${h / 2} L ${w} 0 M ${w / 2} ${h / 2} L ${w} ${h} M 0 ${h / 2} L ${w / 2} 0 M 0 ${h / 2} L ${w / 2} ${h} M ${w} ${h / 2} L ${w / 2} 0 M ${w} ${h / 2} L ${w / 2} ${h}`}
              stroke="currentColor"
              strokeWidth="0.85"
              fill="none"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#iso-tri-grid)" />
      </svg>
    </div>
  );
}
