'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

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

type PolyKind =
  | 'cube'
  | 'octahedron'
  | 'tetrahedron'
  | 'hexPrism'
  | 'sphere'
  | 'torus';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Pos2D {
  xPct: number;
  yPct: number;
}

interface FloatingBody {
  kind: PolyKind;
  side: 'left' | 'right';
  positions: Record<string, Pos2D>;
  curX: number;
  curY: number;
  targetX: number;
  targetY: number;
  radius: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  floatAmpX: number;
  floatAmpY: number;
  floatFreq: number;
  phase: number;
  opacity: number;
  points: Point3D[];
  dotDispX: Float32Array;
  dotDispY: Float32Array;
  dotVelX: Float32Array;
  dotVelY: Float32Array;
}

const TWO_PI = Math.PI * 2;

function sampleEdge(a: Point3D, b: Point3D, steps: number, out: Point3D[]) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    out.push({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
    });
  }
}

function buildPolyPoints(kind: PolyKind): Point3D[] {
  const pts: Point3D[] = [];

  if (kind === 'cube') {
    const v: Point3D[] = [
      { x: -1, y: -1, z: -1 },
      { x: 1, y: -1, z: -1 },
      { x: 1, y: 1, z: -1 },
      { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 },
      { x: 1, y: -1, z: 1 },
      { x: 1, y: 1, z: 1 },
      { x: -1, y: 1, z: 1 },
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    for (const [i, j] of edges) sampleEdge(v[i], v[j], 6, pts);
  } else if (kind === 'octahedron') {
    const v: Point3D[] = [
      { x: 0, y: -1.25, z: 0 },
      { x: 0, y: 1.25, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: -1, y: 0, z: 0 },
      { x: 0, y: 0, z: 1 },
      { x: 0, y: 0, z: -1 },
    ];
    const edges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ];
    for (const [i, j] of edges) sampleEdge(v[i], v[j], 6, pts);
  } else if (kind === 'tetrahedron') {
    const v: Point3D[] = [
      { x: 0, y: -1.15, z: 0 },
      { x: 1.05, y: 0.75, z: 0.6 },
      { x: -1.05, y: 0.75, z: 0.6 },
      { x: 0, y: 0.75, z: -1.1 },
    ];
    const edges = [
      [0, 1], [0, 2], [0, 3],
      [1, 2], [2, 3], [3, 1],
    ];
    for (const [i, j] of edges) sampleEdge(v[i], v[j], 8, pts);
  } else if (kind === 'hexPrism') {
    const top: Point3D[] = [];
    const bot: Point3D[] = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TWO_PI;
      top.push({ x: Math.cos(a), y: -0.75, z: Math.sin(a) });
      bot.push({ x: Math.cos(a), y: 0.75, z: Math.sin(a) });
    }
    for (let k = 0; k < 6; k++) {
      const next = (k + 1) % 6;
      sampleEdge(top[k], top[next], 4, pts);
      sampleEdge(bot[k], bot[next], 4, pts);
      sampleEdge(top[k], bot[k], 5, pts);
    }
  } else if (kind === 'sphere') {
    const count = 64;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const t = golden * i;
      pts.push({ x: Math.cos(t) * r, y, z: Math.sin(t) * r });
    }
  } else if (kind === 'torus') {
    const rings = 14;
    const segs = 6;
    for (let i = 0; i < rings; i++) {
      const u = (i / rings) * TWO_PI;
      for (let j = 0; j < segs; j++) {
        const v = (j / segs) * TWO_PI;
        const R = 0.85;
        const r = 0.34;
        pts.push({
          x: (R + r * Math.cos(v)) * Math.cos(u),
          y: r * Math.sin(v),
          z: (R + r * Math.cos(v)) * Math.sin(u),
        });
      }
    }
  }

  return pts;
}

const BODY_SPECS: Omit<
  FloatingBody,
  | 'points'
  | 'curX'
  | 'curY'
  | 'targetX'
  | 'targetY'
  | 'dotDispX'
  | 'dotDispY'
  | 'dotVelX'
  | 'dotVelY'
>[] = [
  // Left gutter (8) — each repositions to distinct gutter coordinates per category
  {
    kind: 'hexPrism', side: 'left', radius: 26, rx: 0.4, ry: 0.2, rz: 0.1, vrx: 0.0024, vry: 0.0036, vrz: 0.0012, floatAmpX: 7, floatAmpY: 9, floatFreq: 0.011, phase: 0.2, opacity: 0.48,
    positions: {
      EDUCATION: { xPct: 0.06, yPct: 0.13 },
      COMPETITION: { xPct: 0.16, yPct: 0.28 },
      AWARD: { xPct: 0.05, yPct: 0.62 },
      CERTIFICATION: { xPct: 0.14, yPct: 0.16 },
    },
  },
  {
    kind: 'tetrahedron', side: 'left', radius: 20, rx: 0.2, ry: 0.7, rz: 0.3, vrx: -0.0028, vry: 0.0031, vrz: 0.0016, floatAmpX: 8, floatAmpY: 7, floatFreq: 0.013, phase: 1.4, opacity: 0.52,
    positions: {
      EDUCATION: { xPct: 0.16, yPct: 0.21 },
      COMPETITION: { xPct: 0.05, yPct: 0.48 },
      AWARD: { xPct: 0.15, yPct: 0.14 },
      CERTIFICATION: { xPct: 0.06, yPct: 0.72 },
    },
  },
  {
    kind: 'sphere', side: 'left', radius: 22, rx: 0.5, ry: 0.1, rz: 0.4, vrx: 0.0021, vry: -0.0032, vrz: 0.001, floatAmpX: 6, floatAmpY: 8, floatFreq: 0.01, phase: 2.3, opacity: 0.44,
    positions: {
      EDUCATION: { xPct: 0.09, yPct: 0.36 },
      COMPETITION: { xPct: 0.15, yPct: 0.12 },
      AWARD: { xPct: 0.12, yPct: 0.44 },
      CERTIFICATION: { xPct: 0.05, yPct: 0.26 },
    },
  },
  {
    kind: 'octahedron', side: 'left', radius: 18, rx: 0.3, ry: 0.9, rz: 0.2, vrx: 0.003, vry: 0.0025, vrz: -0.0018, floatAmpX: 7, floatAmpY: 6, floatFreq: 0.014, phase: 3.1, opacity: 0.55,
    positions: {
      EDUCATION: { xPct: 0.17, yPct: 0.47 },
      COMPETITION: { xPct: 0.07, yPct: 0.78 },
      AWARD: { xPct: 0.17, yPct: 0.74 },
      CERTIFICATION: { xPct: 0.16, yPct: 0.54 },
    },
  },
  {
    kind: 'cube', side: 'left', radius: 21, rx: 0.6, ry: 0.4, rz: 0.2, vrx: -0.0022, vry: 0.0035, vrz: 0.0015, floatAmpX: 8, floatAmpY: 9, floatFreq: 0.012, phase: 4.0, opacity: 0.46,
    positions: {
      EDUCATION: { xPct: 0.05, yPct: 0.59 },
      COMPETITION: { xPct: 0.14, yPct: 0.66 },
      AWARD: { xPct: 0.06, yPct: 0.26 },
      CERTIFICATION: { xPct: 0.12, yPct: 0.82 },
    },
  },
  {
    kind: 'torus', side: 'left', radius: 23, rx: 0.9, ry: 0.2, rz: 0.5, vrx: 0.0026, vry: -0.0028, vrz: 0.0019, floatAmpX: 6, floatAmpY: 8, floatFreq: 0.011, phase: 5.1, opacity: 0.46,
    positions: {
      EDUCATION: { xPct: 0.15, yPct: 0.69 },
      COMPETITION: { xPct: 0.06, yPct: 0.18 },
      AWARD: { xPct: 0.14, yPct: 0.58 },
      CERTIFICATION: { xPct: 0.08, yPct: 0.44 },
    },
  },
  {
    kind: 'tetrahedron', side: 'left', radius: 19, rx: 0.1, ry: 0.5, rz: 0.7, vrx: 0.0029, vry: 0.0034, vrz: -0.0012, floatAmpX: 7, floatAmpY: 7, floatFreq: 0.013, phase: 0.9, opacity: 0.5,
    positions: {
      EDUCATION: { xPct: 0.08, yPct: 0.80 },
      COMPETITION: { xPct: 0.17, yPct: 0.52 },
      AWARD: { xPct: 0.04, yPct: 0.84 },
      CERTIFICATION: { xPct: 0.17, yPct: 0.36 },
    },
  },
  {
    kind: 'cube', side: 'left', radius: 16, rx: 0.7, ry: 0.3, rz: 0.1, vrx: -0.0025, vry: -0.003, vrz: 0.0014, floatAmpX: 5, floatAmpY: 6, floatFreq: 0.015, phase: 2.7, opacity: 0.45,
    positions: {
      EDUCATION: { xPct: 0.17, yPct: 0.86 },
      COMPETITION: { xPct: 0.11, yPct: 0.86 },
      AWARD: { xPct: 0.09, yPct: 0.12 },
      CERTIFICATION: { xPct: 0.04, yPct: 0.12 },
    },
  },

  // Right gutter (8) — each repositions to distinct gutter coordinates per category
  {
    kind: 'octahedron', side: 'right', radius: 24, rx: 0.3, ry: 0.5, rz: 0.2, vrx: -0.0025, vry: 0.0034, vrz: 0.0015, floatAmpX: 8, floatAmpY: 9, floatFreq: 0.012, phase: 0.6, opacity: 0.5,
    positions: {
      EDUCATION: { xPct: 0.85, yPct: 0.14 },
      COMPETITION: { xPct: 0.94, yPct: 0.32 },
      AWARD: { xPct: 0.84, yPct: 0.66 },
      CERTIFICATION: { xPct: 0.92, yPct: 0.18 },
    },
  },
  {
    kind: 'torus', side: 'right', radius: 21, rx: 0.8, ry: 0.3, rz: 0.4, vrx: 0.0027, vry: -0.0031, vrz: 0.0013, floatAmpX: 6, floatAmpY: 7, floatFreq: 0.014, phase: 1.9, opacity: 0.46,
    positions: {
      EDUCATION: { xPct: 0.94, yPct: 0.23 },
      COMPETITION: { xPct: 0.83, yPct: 0.52 },
      AWARD: { xPct: 0.93, yPct: 0.14 },
      CERTIFICATION: { xPct: 0.84, yPct: 0.74 },
    },
  },
  {
    kind: 'cube', side: 'right', radius: 20, rx: 0.4, ry: 0.8, rz: 0.3, vrx: 0.0023, vry: 0.0033, vrz: -0.0016, floatAmpX: 8, floatAmpY: 7, floatFreq: 0.011, phase: 2.8, opacity: 0.48,
    positions: {
      EDUCATION: { xPct: 0.83, yPct: 0.36 },
      COMPETITION: { xPct: 0.92, yPct: 0.14 },
      AWARD: { xPct: 0.86, yPct: 0.42 },
      CERTIFICATION: { xPct: 0.95, yPct: 0.38 },
    },
  },
  {
    kind: 'hexPrism', side: 'right', radius: 24, rx: 0.5, ry: 0.2, rz: 0.6, vrx: -0.0021, vry: -0.0029, vrz: 0.0012, floatAmpX: 7, floatAmpY: 8, floatFreq: 0.013, phase: 3.7, opacity: 0.44,
    positions: {
      EDUCATION: { xPct: 0.93, yPct: 0.47 },
      COMPETITION: { xPct: 0.84, yPct: 0.76 },
      AWARD: { xPct: 0.95, yPct: 0.78 },
      CERTIFICATION: { xPct: 0.83, yPct: 0.22 },
    },
  },
  {
    kind: 'sphere', side: 'right', radius: 24, rx: 0.2, ry: 0.6, rz: 0.1, vrx: 0.0025, vry: 0.0032, vrz: 0.0011, floatAmpX: 7, floatAmpY: 9, floatFreq: 0.01, phase: 4.5, opacity: 0.45,
    positions: {
      EDUCATION: { xPct: 0.84, yPct: 0.60 },
      COMPETITION: { xPct: 0.94, yPct: 0.62 },
      AWARD: { xPct: 0.83, yPct: 0.22 },
      CERTIFICATION: { xPct: 0.92, yPct: 0.64 },
    },
  },
  {
    kind: 'tetrahedron', side: 'right', radius: 19, rx: 0.6, ry: 0.1, rz: 0.4, vrx: -0.0028, vry: 0.0035, vrz: -0.0015, floatAmpX: 6, floatAmpY: 7, floatFreq: 0.014, phase: 5.4, opacity: 0.52,
    positions: {
      EDUCATION: { xPct: 0.95, yPct: 0.70 },
      COMPETITION: { xPct: 0.85, yPct: 0.24 },
      AWARD: { xPct: 0.93, yPct: 0.54 },
      CERTIFICATION: { xPct: 0.86, yPct: 0.48 },
    },
  },
  {
    kind: 'cube', side: 'right', radius: 18, rx: 0.3, ry: 0.4, rz: 0.5, vrx: 0.0024, vry: -0.0031, vrz: 0.0017, floatAmpX: 7, floatAmpY: 6, floatFreq: 0.012, phase: 1.1, opacity: 0.46,
    positions: {
      EDUCATION: { xPct: 0.85, yPct: 0.81 },
      COMPETITION: { xPct: 0.95, yPct: 0.84 },
      AWARD: { xPct: 0.88, yPct: 0.85 },
      CERTIFICATION: { xPct: 0.95, yPct: 0.83 },
    },
  },
  {
    kind: 'octahedron', side: 'right', radius: 16, rx: 0.5, ry: 0.7, rz: 0.2, vrx: -0.0026, vry: 0.0029, vrz: -0.0014, floatAmpX: 5, floatAmpY: 6, floatFreq: 0.015, phase: 3.3, opacity: 0.5,
    positions: {
      EDUCATION: { xPct: 0.93, yPct: 0.86 },
      COMPETITION: { xPct: 0.88, yPct: 0.40 },
      AWARD: { xPct: 0.94, yPct: 0.31 },
      CERTIFICATION: { xPct: 0.85, yPct: 0.86 },
    },
  },
];

export function FloatingGeometry({ activeKey }: { activeKey: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bodiesRef = useRef<FloatingBody[]>([]);
  const activeKeyRef = useRef(activeKey);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true
  );

  useEffect(() => {
    activeKeyRef.current = activeKey;
    for (const body of bodiesRef.current) {
      const target = body.positions[activeKey] ?? body.positions.EDUCATION;
      body.targetX = target.xPct;
      body.targetY = target.yPct;
    }
  }, [activeKey]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const initialKey = activeKeyRef.current;
    const bodies: FloatingBody[] = BODY_SPECS.map((spec) => {
      const pos = spec.positions[initialKey] ?? spec.positions.EDUCATION;
      const points = buildPolyPoints(spec.kind);
      return {
        ...spec,
        curX: pos.xPct,
        curY: pos.yPct,
        targetX: pos.xPct,
        targetY: pos.yPct,
        points,
        dotDispX: new Float32Array(points.length),
        dotDispY: new Float32Array(points.length),
        dotVelX: new Float32Array(points.length),
        dotVelY: new Float32Array(points.length),
      };
    });
    bodiesRef.current = bodies;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let isVisible = true;
    let frame = 0;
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
    };

    syncSize();

    const getBodyFrame = (body: FloatingBody) => {
      const driftX = prefersReducedMotion
        ? 0
        : Math.sin(frame * body.floatFreq + body.phase) * body.floatAmpX;
      const driftY = prefersReducedMotion
        ? 0
        : Math.cos(frame * body.floatFreq * 0.85 + body.phase) * body.floatAmpY;

      const pad = body.radius + 14;
      const cx = Math.max(pad, Math.min(width - pad, body.curX * width + driftX));
      const cy = Math.max(pad, Math.min(height - pad, body.curY * height + driftY));

      return {
        cx,
        cy,
        cosX: Math.cos(body.rx),
        sinX: Math.sin(body.rx),
        cosY: Math.cos(body.ry),
        sinY: Math.sin(body.ry),
        cosZ: Math.cos(body.rz),
        sinZ: Math.sin(body.rz),
      };
    };

    const renderScene = () => {
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) return;

      const isDark = document.documentElement.classList.contains('dark');
      ctx.fillStyle = isDark ? '#FFFFFF' : '#000000';
      const focal = 150;

      for (let b = 0; b < bodies.length; b++) {
        const body = bodies[b];
        if (prefersReducedMotion) {
          body.curX = body.targetX;
          body.curY = body.targetY;
        }

        const { cx, cy, cosX, sinX, cosY, sinY, cosZ, sinZ } = getBodyFrame(body);
        const scaleR = body.radius;

        const drawPass = (isFarPass: boolean) => {
          ctx.globalAlpha = isFarPass ? body.opacity * 0.45 : body.opacity;
          ctx.beginPath();
          for (let i = 0; i < body.points.length; i++) {
            const p = body.points[i];
            const x0 = p.x * scaleR;
            const y0 = p.y * scaleR;
            const z0 = p.z * scaleR;

            // Rotate Z -> Y -> X
            const xz = x0 * cosZ - y0 * sinZ;
            const yz = x0 * sinZ + y0 * cosZ;
            const xy = xz * cosY - z0 * sinY;
            const zy = xz * sinY + z0 * cosY;
            const yx = yz * cosX - zy * sinX;
            const zx = yz * sinX + zy * cosX;

            if (isFarPass ? zx <= 0 : zx > 0) continue;
            const persp = focal / (focal + zx);
            const sx = cx + xy * persp + (prefersReducedMotion ? 0 : body.dotDispX[i]);
            const sy = cy + yx * persp + (prefersReducedMotion ? 0 : body.dotDispY[i]);

            const r = isFarPass
              ? Math.max(0.55, 1.05 * persp)
              : Math.max(0.65, 1.15 * persp);
            ctx.moveTo(sx + r, sy);
            ctx.arc(sx, sy, r, 0, TWO_PI);
          }
          ctx.fill();
        };

        // 2-tier depth pass (far dots vs near dots) for clean 3D volume
        drawPass(true);
        drawPass(false);
      }

      ctx.globalAlpha = 1;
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
        frame += 1;
        const focal = 150;
        const scatterR = 68;
        const scatterR2 = scatterR * scatterR;

        for (let b = 0; b < bodies.length; b++) {
          const body = bodies[b];
          body.rx += body.vrx;
          body.ry += body.vry;
          body.rz += body.vrz;
          body.curX += (body.targetX - body.curX) * 0.065;
          body.curY += (body.targetY - body.curY) * 0.065;

          const { cx, cy, cosX, sinX, cosY, sinY, cosZ, sinZ } = getBodyFrame(body);
          const scaleR = body.radius;

          for (let i = 0; i < body.points.length; i++) {
            if (pointerActive && width > 0 && height > 0) {
              const p = body.points[i];
              const x0 = p.x * scaleR;
              const y0 = p.y * scaleR;
              const z0 = p.z * scaleR;

              const xz = x0 * cosZ - y0 * sinZ;
              const yz = x0 * sinZ + y0 * cosZ;
              const xy = xz * cosY - z0 * sinY;
              const zy = xz * sinY + z0 * cosY;
              const yx = yz * cosX - zy * sinX;
              const zx = yz * sinX + zy * cosX;

              const persp = focal / (focal + zx);
              const sx = cx + xy * persp + body.dotDispX[i];
              const sy = cy + yx * persp + body.dotDispY[i];

              const dx = sx - localPtrX;
              const dy = sy - localPtrY;
              const d2 = dx * dx + dy * dy;

              if (d2 < scatterR2 && d2 > 0.01) {
                const d = Math.sqrt(d2);
                const force = Math.pow(1 - d / scatterR, 2) * 5.2;
                const jitter = ((i % 9) - 4) * 0.22;
                const angle = Math.atan2(dy, dx) + jitter;
                body.dotVelX[i] += Math.cos(angle) * force;
                body.dotVelY[i] += Math.sin(angle) * force;
              }
            }

            body.dotVelX[i] = (body.dotVelX[i] - body.dotDispX[i] * 0.05) * 0.84;
            body.dotVelY[i] = (body.dotVelY[i] - body.dotDispY[i] * 0.05) * 0.84;
            body.dotDispX[i] += body.dotVelX[i];
            body.dotDispY[i] += body.dotVelY[i];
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
      className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 hidden w-screen -translate-x-1/2 overflow-hidden lg:block"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
