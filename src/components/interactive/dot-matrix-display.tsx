'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import type { GitHubActivityData } from '@/lib/github';
import { cn } from '@/lib/cn';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function getWeekMonthLabel(
  weeks: GitHubActivityData['weeks'],
  wIdx: number
): string {
  const firstDate = weeks[wIdx]?.[0]?.date;
  if (!firstDate) return '';
  const monthIdx = Number(firstDate.slice(5, 7)) - 1;
  if (monthIdx < 0 || monthIdx > 11) return '';
  const prevDate = weeks[wIdx - 1]?.[0]?.date;
  const prevMonthIdx = prevDate ? Number(prevDate.slice(5, 7)) - 1 : -1;
  if (monthIdx === prevMonthIdx) return '';
  if (wIdx === 0) {
    for (let k = 1; k <= 2; k++) {
      const nextDate = weeks[k]?.[0]?.date;
      if (nextDate && Number(nextDate.slice(5, 7)) - 1 !== monthIdx) return '';
    }
  }
  return MONTH_NAMES[monthIdx];
}

const SHAPE_LABELS: Record<MatrixShapeId, string> = {
  bio: 'Monogram',
  location: 'Cavite, Philippines',
  gaming: 'Gaming',
  'table-tennis': 'Table tennis',
  coding: 'Coding',
  'manga-anime': 'Manga & manhwa',
  github: 'GitHub contributions',
};

export type MatrixShapeId =
  | 'bio'
  | 'location'
  | 'gaming'
  | 'table-tennis'
  | 'coding'
  | 'manga-anime'
  | 'github';

const SAMPLE_W = 240;
const SAMPLE_H = 150;
const MAX_PARTICLES = 2600;
const BASE_DOT_RADIUS = 1.1;
const TWO_PI = Math.PI * 2;
const CUTOFF_RADIUS = 28;
const DISRUPT_RADIUS = 92;

interface SamplePoint {
  nx: number; // 0..1 normalized X
  ny: number; // 0..1 normalized Y
  nz: number; // depth in px (-45..+45)
  rFactor: number; // 0.6..1.35
  alpha: number; // 0.35..1
  accent: boolean;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  r: number;
  tr: number;
  alpha: number;
  tAlpha: number;
  accent: number;
  tAccent: number;
  randAngle: number;
  randAmp: number;
  randSpeed: number;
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

function drawVectorShape(
  ctx: CanvasRenderingContext2D,
  shape: Exclude<MatrixShapeId, 'github'>
) {
  ctx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
  ctx.save();

  // Draw base shape in white (#FFFFFF); accent focal regions in #0055FF (blue channel > red)
  if (shape === 'bio') {
    // Exact geometric monogram from website-logo.svg (64x64) scaled & centered
    const scale = 1.95;
    ctx.translate((SAMPLE_W - 64 * scale) / 2, (SAMPLE_H - 64 * scale) / 2);
    ctx.scale(scale, scale);
    const p = new Path2D(
      'M58.4 16.8V39.7637L51.6257 35.8627V20.7002L32 9.40039L15.5712 18.8592L38.7743 32.2082V16.6784L45.5485 20.579V36.1059L58.4 43.4998V47.2L32 62.4L5.59998 47.2V24.6581L12.3743 28.5591V43.2994L32 54.5992L48.0612 45.3515L25.2257 32.2132V47.3208L18.4514 43.4202V28.3159L5.59998 20.922V16.8L32 1.6L58.4 16.8Z'
    );
    ctx.fillStyle = '#FFFFFF';
    ctx.fill(p);
  } else if (shape === 'location') {
    // Exact Cavite Province silhouette traced from reference map
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    // Sangley Point / Cavite City thin top hook
    ctx.moveTo(134, 24);
    ctx.lineTo(138, 16);
    ctx.lineTo(146, 14);
    ctx.lineTo(148, 18);
    ctx.lineTo(142, 20);
    ctx.lineTo(145, 23);
    ctx.lineTo(139, 25);
    ctx.lineTo(137, 30);
    // Bacoor Bay concave curve -> Bacoor NE corner
    ctx.quadraticCurveTo(146, 32, 156, 24);
    ctx.lineTo(159, 32);
    // East border down to Carmona arm
    ctx.lineTo(166, 44);
    ctx.lineTo(171, 58);
    // Prominent Carmona east-pointing arm
    ctx.lineTo(186, 52);
    ctx.lineTo(194, 53);
    ctx.lineTo(192, 58);
    ctx.lineTo(183, 66);
    ctx.lineTo(178, 76);
    // Silang SE border
    ctx.lineTo(181, 86);
    ctx.lineTo(175, 95);
    ctx.lineTo(181, 108);
    // Tagaytay -> Alfonso -> Southernmost tip
    ctx.lineTo(144, 128);
    ctx.lineTo(132, 131);
    ctx.lineTo(131, 127);
    ctx.lineTo(120, 138);
    ctx.lineTo(118, 131);
    ctx.lineTo(106, 126);
    ctx.lineTo(94, 125);
    ctx.lineTo(74, 114);
    ctx.lineTo(66, 105);
    ctx.lineTo(56, 102);
    ctx.lineTo(62, 95);
    // Western Ternate / Maragondon headland
    ctx.lineTo(44, 92);
    ctx.lineTo(43, 84);
    ctx.lineTo(50, 77);
    ctx.lineTo(64, 75);
    // Long 45-degree NW Manila Bay coastline back up to Cavite City
    ctx.lineTo(80, 66);
    ctx.lineTo(96, 53);
    ctx.lineTo(114, 39);
    ctx.lineTo(128, 28);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'gaming') {
    // Compact, ergonomic 3D Gamepad with bumpers, D-pad well, 3D thumbsticks & ABXY buttons
    // Top shoulder bumpers (L1 / R1)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.roundRect(70, 32, 28, 9, 4.5);
    ctx.roundRect(142, 32, 28, 9, 4.5);
    ctx.fill();

    // Main sculpted controller body (compact ~128px width)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.moveTo(90, 38);
    ctx.lineTo(150, 38);
    ctx.quadraticCurveTo(174, 38, 180, 64);
    ctx.lineTo(184, 98);
    ctx.quadraticCurveTo(183, 118, 167, 116);
    ctx.quadraticCurveTo(155, 114, 146, 94);
    ctx.lineTo(138, 89);
    ctx.lineTo(102, 89);
    ctx.lineTo(94, 94);
    ctx.quadraticCurveTo(85, 114, 73, 116);
    ctx.quadraticCurveTo(57, 118, 56, 98);
    ctx.lineTo(60, 64);
    ctx.quadraticCurveTo(66, 38, 90, 38);
    ctx.closePath();
    ctx.fill();

    // Carve clean wells so D-pad, thumbsticks & ABXY pop in dot-matrix
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(82, 60, 12.5, 0, TWO_PI); // D-pad well
    ctx.arc(103, 77, 10, 0, TWO_PI); // Left stick well
    ctx.arc(137, 77, 10, 0, TWO_PI); // Right stick well
    ctx.arc(158, 60, 13, 0, TWO_PI); // ABXY well
    ctx.fill();
    ctx.restore();

    // Crisp D-pad (+)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(79.5, 51, 5, 18);
    ctx.fillRect(73, 57.5, 18, 5);

    // Center accent lightbar / home pill
    ctx.fillStyle = '#0055FF';
    ctx.beginPath();
    ctx.roundRect(110, 47, 20, 5.5, 2.75);
    ctx.fill();

    // Accent ABXY diamond buttons
    ctx.beginPath();
    ctx.arc(158, 50.5, 3.6, 0, TWO_PI);
    ctx.arc(167.5, 60, 3.6, 0, TWO_PI);
    ctx.arc(158, 69.5, 3.6, 0, TWO_PI);
    ctx.arc(148.5, 60, 3.6, 0, TWO_PI);
    ctx.fill();
  } else if (shape === 'table-tennis') {
    // Angled Table Tennis Paddle blade (3D cylindrical handle & 3D ball added procedurally)
    ctx.save();
    ctx.translate(104, 70);
    ctx.rotate(-0.55);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, -10, 38, 44, 0, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // Motion trail
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(158, 55, 3, 0, TWO_PI);
    ctx.arc(171, 48, 4.5, 0, TWO_PI);
    ctx.fill();
  } else if (shape === 'coding') {
    // Crisp </> Code Brackets
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // '<'
    ctx.beginPath();
    ctx.moveTo(84, 42);
    ctx.lineTo(44, 75);
    ctx.lineTo(84, 108);
    ctx.stroke();

    // '>'
    ctx.beginPath();
    ctx.moveTo(156, 42);
    ctx.lineTo(196, 75);
    ctx.lineTo(156, 108);
    ctx.stroke();

    // '/' in accent
    ctx.strokeStyle = '#0055FF';
    ctx.beginPath();
    ctx.moveTo(132, 32);
    ctx.lineTo(108, 118);
    ctx.stroke();
  } else if (shape === 'manga-anime') {
    // Sculpted, filled 3D Open Book with arched pages, carved text lines & bookmark ribbon
    // Left arched page (filled)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(117, 36);
    ctx.quadraticCurveTo(85, 22, 52, 34);
    ctx.lineTo(50, 108);
    ctx.quadraticCurveTo(85, 96, 117, 112);
    ctx.closePath();
    ctx.fill();

    // Right arched page (filled)
    ctx.beginPath();
    ctx.moveTo(123, 36);
    ctx.quadraticCurveTo(155, 22, 188, 34);
    ctx.lineTo(190, 108);
    ctx.quadraticCurveTo(155, 96, 123, 112);
    ctx.closePath();
    ctx.fill();

    // Carve clean horizontal reading lines & spine crease
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const yOff of [50, 64, 78, 92]) {
      ctx.moveTo(64, yOff);
      ctx.quadraticCurveTo(86, yOff - 5, 107, yOff + 1);
      ctx.moveTo(133, yOff + 1);
      ctx.quadraticCurveTo(154, yOff - 5, 176, yOff);
    }
    ctx.stroke();
    ctx.restore();

    // Bottom hardcover / page-block rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(50, 116);
    ctx.quadraticCurveTo(85, 105, 118, 120);
    ctx.moveTo(122, 120);
    ctx.quadraticCurveTo(155, 105, 190, 116);
    ctx.stroke();

    // Accent bookmark ribbon peeking from bottom spine
    ctx.fillStyle = '#0055FF';
    ctx.beginPath();
    ctx.moveTo(116, 110);
    ctx.lineTo(124, 110);
    ctx.lineTo(124, 130);
    ctx.lineTo(120, 125);
    ctx.lineTo(116, 130);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function addSpherePoints(
  points: SamplePoint[],
  cx: number,
  cy: number,
  cz: number,
  radius: number,
  count: number,
  accent: boolean
) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const yNorm = 1 - (i / Math.max(1, count - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;
    const px = cx + Math.cos(theta) * rAtY * radius;
    const py = cy + yNorm * radius;
    const pz = cz + Math.sin(theta) * rAtY * radius;
    points.push({
      nx: px / SAMPLE_W,
      ny: py / SAMPLE_H,
      nz: pz,
      rFactor: accent ? 1.15 : 0.95,
      alpha: accent ? 0.95 : 0.85,
      accent,
    });
  }
}

function sampleShapePoints(
  shape: MatrixShapeId,
  githubData: GitHubActivityData
): SamplePoint[] {
  if (shape === 'github') {
    const points: SamplePoint[] = [];
    const weeks =
      githubData.weeks.length > 0
        ? githubData.weeks
        : Array.from({ length: 52 }, () =>
            Array.from({ length: 7 }, () => ({ level: 0 as const }))
          );
    const cols = Math.max(1, weeks.length);
    const padX = 0.08;
    const padY = 0.22;
    const spanX = 1 - padX * 2;
    const spanY = 1 - padY * 2;

    for (let w = 0; w < weeks.length; w++) {
      const week = weeks[w];
      for (let d = 0; d < week.length; d++) {
        const day = week[d];
        const baseNx = padX + ((w + 0.5) / cols) * spanX;
        const baseNy = padY + ((d + 0.5) / 7) * spanY;
        const subOffsetX = (spanX / cols) * 0.21;
        const subOffsetY = (spanY / 7) * 0.21;
        const subOffsets = [
          [-subOffsetX, -subOffsetY],
          [subOffsetX, -subOffsetY],
          [-subOffsetX, subOffsetY],
          [subOffsetX, subOffsetY],
        ];
        const nz = day.level > 0 ? 6 - day.level * 8 : 14;
        for (const [ox, oy] of subOffsets) {
          points.push({
            nx: baseNx + ox,
            ny: baseNy + oy,
            nz,
            rFactor: day.level === 0 ? 0.65 : 0.88 + day.level * 0.1,
            alpha: day.level === 0 ? 0.28 : 0.62 + day.level * 0.095,
            accent: day.level > 0,
          });
        }
        // Extra elevated 3D cap dot for high-activity days (level 3-4)
        if (day.level >= 3) {
          points.push({
            nx: baseNx,
            ny: baseNy,
            nz: nz - 6,
            rFactor: 1.05 + (day.level - 3) * 0.15,
            alpha: 0.96,
            accent: true,
          });
        }
      }
    }
    return points.slice(0, MAX_PARTICLES);
  }

  if (typeof document === 'undefined') return [];

  const offscreen = document.createElement('canvas');
  offscreen.width = SAMPLE_W;
  offscreen.height = SAMPLE_H;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return [];

  drawVectorShape(ctx, shape);
  const data = ctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;
  const points: SamplePoint[] = [];
  const step =
    shape === 'location' || shape === 'bio' || shape === 'manga-anime' || shape === 'gaming'
      ? 4.6
      : 4.2;

  const isAlphaAt = (px: number, py: number) => {
    if (px < 0 || px >= SAMPLE_W || py < 0 || py >= SAMPLE_H) return false;
    return data[(Math.floor(py) * SAMPLE_W + Math.floor(px)) * 4 + 3] > 60;
  };

  const isBoundary = (px: number, py: number) =>
    !isAlphaAt(px - step, py) ||
    !isAlphaAt(px + step, py) ||
    !isAlphaAt(px, py - step) ||
    !isAlphaAt(px, py + step);

  for (let y = step / 2; y < SAMPLE_H; y += step) {
    for (let x = step / 2; x < SAMPLE_W; x += step) {
      const idx = (Math.floor(y) * SAMPLE_W + Math.floor(x)) * 4;
      const r = data[idx];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a > 60) {
        const isAccent = b > r + 40;
        const nx = x / SAMPLE_W;
        const ny = y / SAMPLE_H;
        const baseR = isAccent ? 1.18 : 0.88 + (a / 255) * 0.2;
        const baseAlpha = isAccent ? 0.95 : 0.55 + (a / 255) * 0.38;
        const edge = isBoundary(x, y);

        if (shape === 'bio') {
          // 3D hexagonal monogram prism with solid perimeter sidewalls
          const layers = edge ? [-18, -11, -4, 4, 11, 18] : [-18, 18];
          for (const zLayer of layers) {
            points.push({
              nx,
              ny,
              nz: zLayer,
              rFactor: zLayer === -18 ? baseR * 1.05 : baseR * 0.92,
              alpha: zLayer === 18 ? baseAlpha * 0.72 : baseAlpha,
              accent: isAccent,
            });
          }
        } else if (shape === 'location') {
          // 3D Cavite topographic relief monolith with solid cliff sidewalls
          const highlandBoost = Math.max(0, (nx - 0.35) * 0.7 + (ny - 0.35) * 0.7) * 14;
          const topZ = -11 - highlandBoost;
          const botZ = 14;
          points.push({ nx, ny, nz: topZ, rFactor: baseR, alpha: baseAlpha, accent: false });
          points.push({ nx, ny, nz: botZ, rFactor: baseR * 0.9, alpha: baseAlpha * 0.65, accent: false });
          if (edge) {
            for (let z = topZ + 6; z < botZ - 2; z += 6) {
              points.push({ nx, ny, nz: z, rFactor: baseR * 0.92, alpha: baseAlpha * 0.82, accent: false });
            }
          }
        } else if (shape === 'gaming') {
          // 3D sculpted controller with solid perimeter sidewalls & backward-curving grips
          const gripCurve = ny > 0.58 ? (ny - 0.58) * 30 : 0;
          if (isAccent) {
            // Skip flat ABXY dots (replaced with 3D spheres below); keep center lightbar
            if (x < 138) {
              points.push({ nx, ny, nz: -15, rFactor: baseR * 1.05, alpha: baseAlpha, accent: true });
            }
          } else {
            const frontZ = -11 + gripCurve;
            const backZ = 11 + gripCurve;
            points.push({ nx, ny, nz: frontZ, rFactor: baseR, alpha: baseAlpha, accent: false });
            points.push({ nx, ny, nz: backZ, rFactor: baseR * 0.9, alpha: baseAlpha * 0.68, accent: false });
            if (edge) {
              for (let z = frontZ + 5.5; z < backZ - 2; z += 5.5) {
                points.push({ nx, ny, nz: z, rFactor: baseR * 0.92, alpha: baseAlpha * 0.82, accent: false });
              }
            }
          }
        } else if (shape === 'table-tennis') {
          // 3D paddle blade with rounded edge rim (handle & ball added procedurally below)
          const layers = edge ? [-7, -3.5, 0, 3.5, 7] : [-7, 7];
          for (const zLayer of layers) {
            points.push({
              nx,
              ny,
              nz: zLayer,
              rFactor: zLayer < 0 ? baseR : baseR * 0.92,
              alpha: zLayer > 0 ? baseAlpha * 0.7 : baseAlpha,
              accent: isAccent,
            });
          }
        } else if (shape === 'coding') {
          // 3D extruded </> monoliths with solid perimeter sidewalls
          const startZ = isAccent ? -22 : -16;
          const endZ = isAccent ? 10 : 16;
          const layers = edge
            ? [startZ, startZ + 6, startZ + 12, startZ + 18, startZ + 24, endZ]
            : [startZ, endZ];
          for (const zLayer of layers) {
            points.push({
              nx,
              ny,
              nz: zLayer,
              rFactor: zLayer < 0 ? baseR * 1.05 : baseR * 0.92,
              alpha: zLayer > 0 ? baseAlpha * 0.72 : baseAlpha,
              accent: isAccent,
            });
          }
        } else if (shape === 'manga-anime') {
          // 3D arched open book with solid page-block sidewalls & draped bookmark
          if (isAccent) {
            points.push({ nx, ny, nz: 4, rFactor: baseR * 1.05, alpha: baseAlpha, accent: true });
            points.push({ nx, ny, nz: 10, rFactor: baseR * 0.95, alpha: baseAlpha * 0.8, accent: true });
          } else {
            const distFromSpine = Math.min(1, Math.abs(x - 120) / 70);
            const pageArchZ = 14 - Math.sin(distFromSpine * Math.PI) * 28;
            const backZ = pageArchZ + 14;
            points.push({ nx, ny, nz: pageArchZ, rFactor: baseR, alpha: baseAlpha, accent: false });
            points.push({ nx, ny, nz: backZ, rFactor: baseR * 0.88, alpha: baseAlpha * 0.6, accent: false });
            if (edge) {
              points.push({ nx, ny, nz: pageArchZ + 5, rFactor: baseR * 0.92, alpha: baseAlpha * 0.8, accent: false });
              points.push({ nx, ny, nz: pageArchZ + 10, rFactor: baseR * 0.9, alpha: baseAlpha * 0.72, accent: false });
            }
          }
        }
      }
    }
  }

  // Add true 3D volumetric primitives
  if (shape === 'gaming') {
    // 3D dome analog thumbsticks + 3D spherical ABXY accent buttons
    addSpherePoints(points, 103, 77, -15, 6.2, 36, false);
    addSpherePoints(points, 137, 77, -15, 6.2, 36, false);
    for (const [bx, by] of [
      [158, 50.5],
      [167.5, 60],
      [158, 69.5],
      [148.5, 60],
    ]) {
      addSpherePoints(points, bx, by, -14, 3.8, 18, true);
    }
  } else if (shape === 'table-tennis') {
    // True 3D cylindrical paddle handle rotated at -0.55 rad around (104, 70)
    const cosA = Math.cos(-0.55);
    const sinA = Math.sin(-0.55);
    for (let h = 28; h <= 68; h += 6.5) {
      for (let t = 0; t < 10; t++) {
        const theta = (t / 10) * TWO_PI;
        const lx = Math.cos(theta) * 6.8;
        const ly = h;
        const lz = Math.sin(theta) * 6.8;
        const wx = 104 + lx * cosA - ly * sinA;
        const wy = 70 + lx * sinA + ly * cosA;
        points.push({
          nx: wx / SAMPLE_W,
          ny: wy / SAMPLE_H,
          nz: lz,
          rFactor: 0.95,
          alpha: 0.85,
          accent: false,
        });
      }
    }
    // True 3D spherical ping-pong ball
    addSpherePoints(points, 190, 40, -10, 11.5, 110, true);
  }

  const sliced = points.slice(0, MAX_PARTICLES);
  if (sliced.length > 0) {
    let minX = 1;
    let maxX = 0;
    let minY = 1;
    let maxY = 0;
    for (const pt of sliced) {
      if (pt.nx < minX) minX = pt.nx;
      if (pt.nx > maxX) maxX = pt.nx;
      if (pt.ny < minY) minY = pt.ny;
      if (pt.ny > maxY) maxY = pt.ny;
    }
    const shiftX = 0.5 - (minX + maxX) / 2;
    const shiftY = 0.5 - (minY + maxY) / 2;
    for (const pt of sliced) {
      pt.nx += shiftX;
      pt.ny += shiftY;
    }
  }

  return sliced;
}

export function DotMatrixDisplay({
  activeShape,
  githubData,
  onNextShape,
  className,
}: {
  activeShape: MatrixShapeId;
  githubData: GitHubActivityData;
  onNextShape?: () => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const sizeRef = useRef({ width: 0, height: 0 });
  const spinFrameRef = useRef(0);
  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false);

  const togglePause = () => {
    setIsPaused((prev) => {
      const next = !prev;
      isPausedRef.current = next;
      return next;
    });
  };

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true
  );

  // Update particle targets whenever shape or size changes
  useEffect(() => {
    const { width, height } = sizeRef.current;
    if (width === 0 || height === 0) return;

    const points = sampleShapePoints(activeShape, githubData);
    const particles = particlesRef.current;

    if (particles.length === 0) {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const pt = points[i];
        const x = pt ? pt.nx * width : width / 2;
        const y = pt ? pt.ny * height : height / 2;
        particles.push({
          x,
          y,
          z: 0,
          tx: x,
          ty: y,
          tz: pt ? pt.nz : 0,
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0,
          r: pt ? BASE_DOT_RADIUS * pt.rFactor : 0,
          tr: pt ? BASE_DOT_RADIUS * pt.rFactor : 0,
          alpha: pt ? pt.alpha : 0,
          tAlpha: pt ? pt.alpha : 0,
          accent: pt?.accent ? 1 : 0,
          tAccent: pt?.accent ? 1 : 0,
          randAngle: Math.random() * TWO_PI,
          randAmp: 0.55 + Math.random() * 0.9,
          randSpeed: (Math.random() - 0.5) * 0.14,
        });
      }
      return;
    }

    const cx = width / 2;
    const cy = height / 2;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      const pt = points[i];

      // Tangential swirl impulse when morphing between shapes
      if (!prefersReducedMotion) {
        const ox = p.x - cx;
        const oy = p.y - cy;
        const dist = Math.max(20, Math.hypot(ox, oy));
        const swirl = 5.5 + (i % 5) * 0.9;
        p.vx += (-oy / dist) * swirl + Math.cos(p.randAngle) * 2.5;
        p.vy += (ox / dist) * swirl + Math.sin(p.randAngle) * 2.5;
      }

      if (pt) {
        p.tx = pt.nx * width;
        p.ty = pt.ny * height;
        p.tz = pt.nz;
        p.tr = BASE_DOT_RADIUS * pt.rFactor;
        p.tAlpha = pt.alpha;
        p.tAccent = pt.accent ? 1 : 0;
      } else {
        p.tr = 0;
        p.tAlpha = 0;
        p.tAccent = 0;
      }
    }
  }, [activeShape, githubData, prefersReducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const pointer = { x: -9999, y: -9999, active: false };
    const smoothPointer = { x: -9999, y: -9999 };

    let dpr = 1;
    let rafId: number | null = null;
    let isVisible = true;
    let frame = 0;

    let isDarkMode = true;
    let dotColor = '#FFFFFF';
    let accentColor = '#012162';

    const readThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      isDarkMode = document.documentElement.classList.contains('dark');
      dotColor = isDarkMode ? '#FFFFFF' : '#090A0C';
      accentColor = styles.getPropertyValue('--accent').trim() || '#012162';
    };

    readThemeColors();

    const syncSizeAndTargets = () => {
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      sizeRef.current = { width, height };
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (width > 0 && height > 0) {
        const points = sampleShapePoints(activeShape, githubData);
        const particles = particlesRef.current;
        if (particles.length === 0) {
          for (let i = 0; i < MAX_PARTICLES; i++) {
            const pt = points[i];
            const x = pt ? pt.nx * width : width / 2;
            const y = pt ? pt.ny * height : height / 2;
            particles.push({
              x,
              y,
              z: 0,
              tx: x,
              ty: y,
              tz: pt ? pt.nz : 0,
              dx: 0,
              dy: 0,
              vx: 0,
              vy: 0,
              r: pt ? BASE_DOT_RADIUS * pt.rFactor : 0,
              tr: pt ? BASE_DOT_RADIUS * pt.rFactor : 0,
              alpha: pt ? pt.alpha : 0,
              tAlpha: pt ? pt.alpha : 0,
              accent: pt?.accent ? 1 : 0,
              tAccent: pt?.accent ? 1 : 0,
              randAngle: Math.random() * TWO_PI,
              randAmp: 0.55 + Math.random() * 0.9,
              randSpeed: (Math.random() - 0.5) * 0.14,
            });
          }
        } else {
          for (let i = 0; i < MAX_PARTICLES; i++) {
            const p = particles[i];
            const pt = points[i];
            if (pt) {
              p.tx = pt.nx * width;
              p.ty = pt.ny * height;
              p.tz = pt.nz;
              p.tr = BASE_DOT_RADIUS * pt.rFactor;
              p.tAlpha = pt.alpha;
              p.tAccent = pt.accent ? 1 : 0;
            } else {
              p.tr = 0;
              p.tAlpha = 0;
            }
          }
        }
      }
    };

    syncSizeAndTargets();

    const drawFrame = () => {
      if (!isVisible && !prefersReducedMotion) {
        rafId = null;
        return;
      }

      frame += 1;
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      if (pointer.active) {
        smoothPointer.x += (pointer.x - smoothPointer.x) * 0.2;
        smoothPointer.y += (pointer.y - smoothPointer.y) * 0.2;
      }

      const particles = particlesRef.current;
      const lerp = prefersReducedMotion ? 1 : 0.14;
      const cxCenter = width / 2;
      const cyCenter = height / 2;

      // Very slow full 360° 3D spin (disabled for github calendar or when paused)
      const shouldRotate = !prefersReducedMotion && activeShape !== 'github';
      if (shouldRotate && !isPausedRef.current) {
        spinFrameRef.current += 1;
      }
      const spinFrame = spinFrameRef.current;
      const yaw = shouldRotate ? spinFrame * 0.003 : 0;
      const pitch = shouldRotate ? Math.sin(spinFrame * 0.002) * 0.14 : 0;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);
      const focal = Math.max(400, width * 0.85);

      // Update particle positions & spring-inertia disruption
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.tx - p.x) * lerp;
        p.y += (p.ty - p.y) * lerp;
        p.z += (p.tz - p.z) * lerp;
        p.r += (p.tr - p.r) * lerp;
        p.alpha += (p.tAlpha - p.alpha) * lerp;
        p.accent += (p.tAccent - p.accent) * lerp;

        if (!prefersReducedMotion) {
          // Spring-damper return for displacement wake
          p.vx = (p.vx - p.dx * 0.08) * 0.82;
          p.vy = (p.vy - p.dy * 0.08) * 0.82;
          p.dx += p.vx;
          p.dy += p.vy;
        } else {
          p.dx = 0;
          p.dy = 0;
          p.vx = 0;
          p.vy = 0;
        }
      }

      const project3D = (p: Particle) => {
        const x0 = p.x - cxCenter;
        const y0 = p.y - cyCenter;
        const z0 = p.z;

        // Rotate around Y axis
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        // Rotate around X axis
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const perspective = focal / Math.max(120, focal + z2);
        return {
          sx: cxCenter + x1 * perspective,
          sy: cyCenter + y2 * perspective,
          scale: perspective,
          z2,
        };
      };

      // Apply cursor random disruption impulse into spring velocity
      if (pointer.active && !prefersReducedMotion) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.alpha < 0.04 || p.r < 0.25) continue;
          const { sx, sy } = project3D(p);
          const px = sx - smoothPointer.x;
          const py = sy - smoothPointer.y;
          const distSq = px * px + py * py;
          if (distSq < DISRUPT_RADIUS * DISRUPT_RADIUS) {
            const dist = Math.sqrt(distSq);
            const prox = 1 - dist / DISRUPT_RADIUS;
            const angle = p.randAngle + frame * p.randSpeed;
            const force = prox * prox * 4.5 * p.randAmp;
            p.vx += Math.cos(angle) * force;
            p.vy += Math.sin(angle) * force;
          }
        }
      }

      const modeRadiusBoost = isDarkMode ? 1 : 1.2;

      // Pass 1: 4-tier smooth 3D depth shading for standard dots
      ctx.fillStyle = dotColor;
      const depthBands: [number, number, number][] = [
        [14, Infinity, isDarkMode ? 0.28 : 0.45],
        [4, 14, isDarkMode ? 0.48 : 0.65],
        [-6, 4, isDarkMode ? 0.74 : 0.84],
        [-Infinity, -6, isDarkMode ? 0.96 : 1],
      ];

      for (const [minZ, maxZ, bandAlpha] of depthBands) {
        ctx.globalAlpha = bandAlpha;
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.alpha < 0.04 || p.r < 0.25 || p.accent >= 0.5) continue;

          const { sx, sy, scale, z2 } = project3D(p);
          if (z2 <= minZ || z2 > maxZ) continue;

          const x = sx + p.dx;
          const y = sy + p.dy;

          if (pointer.active && !prefersReducedMotion) {
            const distSq = (x - smoothPointer.x) ** 2 + (y - smoothPointer.y) ** 2;
            if (distSq < CUTOFF_RADIUS * CUTOFF_RADIUS) continue;
          }

          if (Math.hypot(p.dx, p.dy) > 9) continue;

          const r = Math.max(0.25, p.r * scale * modeRadiusBoost);
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, TWO_PI);
        }
        ctx.fill();
      }

      // Pass 2: Accent focal & cursor-wake dots
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = isDarkMode ? 0.96 : 1;
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.alpha < 0.04 || p.r < 0.25) continue;

        const { sx, sy, scale } = project3D(p);
        const x = sx + p.dx;
        const y = sy + p.dy;

        if (pointer.active && !prefersReducedMotion) {
          const distSq = (x - smoothPointer.x) ** 2 + (y - smoothPointer.y) ** 2;
          if (distSq < CUTOFF_RADIUS * CUTOFF_RADIUS) continue;
        }

        const wakeMag = Math.hypot(p.dx, p.dy);
        if (p.accent < 0.5 && wakeMag <= 9) continue;

        const r = Math.max(0.25, p.r * scale * modeRadiusBoost);
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TWO_PI);
      }
      ctx.fill();

      ctx.globalAlpha = 1;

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
      container.addEventListener('pointermove', handlePointerMove, { passive: true });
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
      syncSizeAndTargets();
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
        container.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerleave', handlePointerLeave);
      }
    };
  }, [activeShape, githubData, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className={cn('relative aspect-[16/10] w-full', className)}
    >
      {/* Corner Viewfinder Registration Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t border-l border-[var(--border-strong)]/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t border-r border-[var(--border-strong)]/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[var(--border-strong)]/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r border-b border-[var(--border-strong)]/70"
      />

      {/* Top-Left Quiet Caption */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3.5 text-xs font-medium text-[var(--fg-muted)]"
      >
        {SHAPE_LABELS[activeShape]}
      </div>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          activeShape === 'github'
            ? `Interactive 3D dot-matrix GitHub contributions calendar for ${githubData.username}`
            : `Interactive dot-matrix visualization showing ${activeShape}`
        }
        className="relative h-full w-full"
      />
      {activeShape === 'github' && (
        <>
          {githubData.weeks.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[15%] right-[8%] left-[8%] grid"
              style={{
                gridTemplateColumns: `repeat(${githubData.weeks.length}, minmax(0, 1fr))`,
              }}
            >
              {githubData.weeks.map((_, wIdx) => {
                const label = getWeekMonthLabel(githubData.weeks, wIdx);
                return (
                  <span
                    key={wIdx}
                    className="font-mono text-[10px] leading-none tracking-[0.04em] text-[var(--fg-muted)]"
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          )}

          <div className="pointer-events-none absolute bottom-2.5 left-3.5 flex items-baseline gap-2">
            <span className="font-doto text-lg font-bold tracking-[0.04em] text-[var(--accent)] tabular-nums">
              {githubData.ok && githubData.totalContributions > 0
                ? githubData.totalContributions.toLocaleString()
                : '0'}
            </span>
            <span className="font-mono text-xs text-[var(--fg-secondary)]">
              contributions / yr
            </span>
          </div>
        </>
      )}

      {/* Bottom-Right Minimal Controls */}
      <div className="absolute right-3 bottom-2.5 z-10 flex items-center gap-1.5">
        {activeShape !== 'github' && !prefersReducedMotion && (
          <button
            type="button"
            onClick={togglePause}
            aria-pressed={isPaused}
            aria-label={isPaused ? 'Resume 3D rotation' : 'Pause 3D rotation'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 text-[var(--fg-secondary)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.95]"
          >
            {isPaused ? (
              <Play aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
            ) : (
              <Pause aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
            )}
          </button>
        )}
        {onNextShape && (
          <button
            type="button"
            onClick={onNextShape}
            aria-label="Next visualization"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 text-[var(--fg-secondary)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.95]"
          >
            <ArrowRight aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
