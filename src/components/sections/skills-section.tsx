'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import {
  skillCategories,
  skills,
  type SkillCategoryId,
} from '@/data/skills';
import { ScrambleText } from '@/components/interactive/scramble-text';
import { cn } from '@/lib/cn';

const DotMatrixGridBackground = dynamic(
  () =>
    import('@/components/interactive/dot-matrix-grid-bg').then(
      (m) => m.DotMatrixGridBackground
    ),
  { ssr: false }
);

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

interface RoamBody {
  id: string;
  side: 'left' | 'right';
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  seedX: number;
  seedY: number;
  scatterFrames: number;
  scatterX: number;
  scatterY: number;
}

const INITIAL_BODIES: RoamBody[] = skills.map((skill, idx) => {
  const side: 'left' | 'right' = idx % 2 === 0 ? 'left' : 'right';
  const sideIdx = Math.floor(idx / 2);
  // Deterministic initial spread along the side gutters
  const seedX = ((sideIdx * 37 + 19) % 100) / 100;
  const seedY = ((sideIdx * 53 + 11) % 100) / 100;
  const speed = 0.08 + ((idx * 17) % 10) * 0.008;
  const dirAngle = ((idx * 73) % 360) * (Math.PI / 180);
  const vAngle = (idx % 2 === 0 ? 1 : -1) * (0.03 + ((idx * 13) % 7) * 0.008);

  return {
    id: skill.id,
    side,
    x: 0,
    y: 0,
    vx: Math.cos(dirAngle) * speed,
    vy: Math.sin(dirAngle) * speed,
    angle: ((idx * 47) % 60) - 30,
    vAngle,
    seedX,
    seedY,
    scatterFrames: 0,
    scatterX: 0,
    scatterY: 0,
  };
});

export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<SkillCategoryId | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const gridZoneRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<RoamBody[]>(
    INITIAL_BODIES.map((b) => ({ ...b }))
  );
  const slotsRef = useRef<Record<string, { x: number; y: number }>>({});
  const activeCategoryRef = useRef<SkillCategoryId | null>(null);
  const initializedRef = useRef(false);
  const dragRef = useRef<{
    index: number;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    velX: number;
    velY: number;
  } | null>(null);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true
  );

  const activeSkills = activeCategory
    ? skills.filter((s) => s.category === activeCategory)
    : [];

  const measureSlots = () => {
    const stage = stageRef.current;
    const gridZone = gridZoneRef.current;
    if (!stage || !gridZone) return;

    const stageRect = stage.getBoundingClientRect();
    const nextSlots: Record<string, { x: number; y: number }> = {};
    const slotEls = gridZone.querySelectorAll<HTMLElement>('[data-skill-slot]');

    slotEls.forEach((el) => {
      const id = el.dataset.skillSlot;
      if (!id) return;
      const rect = el.getBoundingClientRect();
      nextSlots[id] = {
        x: rect.left - stageRect.left + rect.width / 2,
        y: rect.top - stageRect.top + rect.height / 2,
      };
    });

    slotsRef.current = nextSlots;
  };

  useEffect(() => {
    const prevCat = activeCategoryRef.current;
    activeCategoryRef.current = activeCategory;

    if (prevCat !== null && prevCat !== activeCategory) {
      const stage = stageRef.current;
      const frame = frameRef.current;
      if (stage && frame) {
        const sRect = stage.getBoundingClientRect();
        const fRect = frame.getBoundingClientRect();
        const stageW = sRect.width;
        const stageH = sRect.height;
        const frameLeft = fRect.left - sRect.left;
        const frameRight = fRect.right - sRect.left;
        const pad = 42;
        const padY = 44;
        const hasGutters = frameLeft > 110 && stageW - frameRight > 110;

        for (let i = 0; i < skills.length; i++) {
          const skill = skills[i];
          const body = bodiesRef.current[i];
          if (!body) continue;

          if (skill.category === prevCat && skill.category !== activeCategory) {
            const bounds = !hasGutters
              ? body.side === 'left'
                ? { minX: 28, maxX: Math.max(40, Math.min(84, stageW * 0.14)) }
                : {
                    minX: Math.min(stageW - 40, Math.max(stageW - 84, stageW * 0.86)),
                    maxX: Math.max(40, stageW - 28),
                  }
              : body.side === 'left'
                ? { minX: pad, maxX: Math.max(pad + 20, frameLeft - pad) }
                : {
                    minX: Math.min(stageW - pad - 20, frameRight + pad),
                    maxX: Math.max(pad + 20, stageW - pad),
                  };

            body.scatterX = bounds.minX + Math.random() * Math.max(1, bounds.maxX - bounds.minX);
            body.scatterY = padY + Math.random() * Math.max(1, stageH - padY * 2);
            body.scatterFrames = 48;
          }
        }
      }
    }

    const raf = window.requestAnimationFrame(() => {
      measureSlots();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeCategory]);

  useEffect(() => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage || !frame) return;

    let stageW = 0;
    let stageH = 0;
    let frameLeft = 0;
    let frameRight = 0;
    let rafId: number | null = null;
    let isVisible = true;

    const getSideBounds = (side: 'left' | 'right') => {
      const pad = 42;
      const hasGutters = frameLeft > 110 && stageW - frameRight > 110;

      if (!hasGutters) {
        if (side === 'left') {
          return { minX: 28, maxX: Math.max(40, Math.min(84, stageW * 0.14)) };
        }
        return {
          minX: Math.min(stageW - 40, Math.max(stageW - 84, stageW * 0.86)),
          maxX: Math.max(40, stageW - 28),
        };
      }

      if (side === 'left') {
        return { minX: pad, maxX: Math.max(pad + 20, frameLeft - pad) };
      }
      return {
        minX: Math.min(stageW - pad - 20, frameRight + pad),
        maxX: Math.max(pad + 20, stageW - pad),
      };
    };

    const syncMetrics = () => {
      const sRect = stage.getBoundingClientRect();
      const fRect = frame.getBoundingClientRect();
      stageW = sRect.width;
      stageH = sRect.height;
      frameLeft = fRect.left - sRect.left;
      frameRight = fRect.right - sRect.left;

      if (!initializedRef.current && stageW > 0 && stageH > 0) {
        initializedRef.current = true;
        const padY = 44;
        for (const body of bodiesRef.current) {
          const { minX, maxX } = getSideBounds(body.side);
          body.x = minX + body.seedX * Math.max(1, maxX - minX);
          body.y = padY + body.seedY * Math.max(1, stageH - padY * 2);
        }
      }

      measureSlots();
    };

    syncMetrics();

    const step = () => {
      if (!isVisible && !prefersReducedMotion) {
        rafId = null;
        return;
      }

      const currentCat = activeCategoryRef.current;
      const slots = slotsRef.current;
      const padY = 44;
      const maxY = Math.max(padY + 20, stageH - padY);
      const roamingIndices: number[] = [];

      for (let i = 0; i < skills.length; i++) {
        const skill = skills[i];
        const body = bodiesRef.current[i];
        if (!body) continue;

        const isActive = currentCat !== null && skill.category === currentCat;
        const targetSlot = isActive ? slots[skill.id] : undefined;

        if (isActive && targetSlot) {
          body.scatterFrames = 0;
          // Normalize angle into [-180, 180] so it straightens via shortest path
          const normAngle = ((((body.angle + 180) % 360) + 360) % 360) - 180;
          if (prefersReducedMotion) {
            body.x = targetSlot.x;
            body.y = targetSlot.y;
            body.angle = 0;
          } else {
            body.x += (targetSlot.x - body.x) * 0.13;
            body.y += (targetSlot.y - body.y) * 0.13;
            body.angle = normAngle + (0 - normAngle) * 0.15;
          }
        } else {
          const isDragged = dragRef.current?.index === i;
          const { minX, maxX } = getSideBounds(body.side);
          if (isDragged) {
            roamingIndices.push(i);
          } else if (!prefersReducedMotion && body.scatterFrames > 0) {
            body.x += (body.scatterX - body.x) * 0.1;
            body.y += (body.scatterY - body.y) * 0.1;
            body.angle += body.vAngle * 2;
            body.scatterFrames -= 1;
          } else {
            roamingIndices.push(i);
            if (!prefersReducedMotion) {
              body.x += body.vx;
              body.y += body.vy;
              body.angle += body.vAngle;

              if (body.x < minX) {
                body.x = minX;
                body.vx = Math.abs(body.vx);
              } else if (body.x > maxX) {
                body.x = maxX;
                body.vx = -Math.abs(body.vx);
              }

              if (body.y < padY) {
                body.y = padY;
                body.vy = Math.abs(body.vy);
              } else if (body.y > maxY) {
                body.y = maxY;
                body.vy = -Math.abs(body.vy);
              }
            } else {
              body.x = Math.max(minX, Math.min(maxX, body.x));
              body.y = Math.max(padY, Math.min(maxY, body.y));
              body.angle = 0;
            }
          }
        }
      }

      // Gentle elastic collisions between roaming icons
      if (!prefersReducedMotion && roamingIndices.length > 1) {
        const minDist = 54;
        const minDist2 = minDist * minDist;

        for (let a = 0; a < roamingIndices.length; a++) {
          const bodyA = bodiesRef.current[roamingIndices[a]];
          if (!bodyA) continue;
          for (let b = a + 1; b < roamingIndices.length; b++) {
            const bodyB = bodiesRef.current[roamingIndices[b]];
            if (!bodyB || bodyA.side !== bodyB.side) continue;

            const dx = bodyB.x - bodyA.x;
            const dy = bodyB.y - bodyA.y;
            const d2 = dx * dx + dy * dy;
            if (d2 >= minDist2 || d2 < 0.0001) continue;

            const dist = Math.sqrt(d2);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;

            bodyA.x -= nx * overlap;
            bodyA.y -= ny * overlap;
            bodyB.x += nx * overlap;
            bodyB.y += ny * overlap;

            const rvx = bodyB.vx - bodyA.vx;
            const rvy = bodyB.vy - bodyA.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              bodyA.vx += velAlongNormal * nx;
              bodyA.vy += velAlongNormal * ny;
              bodyB.vx -= velAlongNormal * nx;
              bodyB.vy -= velAlongNormal * ny;
            }
          }
        }

        for (let k = 0; k < roamingIndices.length; k++) {
          const idx = roamingIndices[k];
          if (dragRef.current?.index === idx) continue;
          const body = bodiesRef.current[idx];
          if (!body) continue;
          const { minX, maxX } = getSideBounds(body.side);
          body.x = Math.max(minX, Math.min(maxX, body.x));
          body.y = Math.max(padY, Math.min(maxY, body.y));
        }
      }

      for (let i = 0; i < skills.length; i++) {
        const body = bodiesRef.current[i];
        const node = nodeRefs.current[i];
        if (!body || !node) continue;
        node.style.transform = `translate3d(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${body.angle.toFixed(2)}deg)`;
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
        if (isVisible && rafId === null && !prefersReducedMotion) {
          rafId = window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(stage);

    const resizeObserver = new ResizeObserver(() => {
      syncMetrics();
      if (prefersReducedMotion) step();
    });
    resizeObserver.observe(stage);
    resizeObserver.observe(frame);

    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, [prefersReducedMotion]);

  const handleToggleCategory = (id: SkillCategoryId) => {
    setActiveCategory((prev) => (prev === id ? null : id));
  };

  const handleIconPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number,
    isActive: boolean
  ) => {
    if (isActive || prefersReducedMotion) return;
    const stage = stageRef.current;
    const body = bodiesRef.current[idx];
    if (!stage || !body) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const sRect = stage.getBoundingClientRect();
    const localX = e.clientX - sRect.left;
    const localY = e.clientY - sRect.top;

    body.scatterFrames = 0;
    dragRef.current = {
      index: idx,
      pointerId: e.pointerId,
      offsetX: body.x - localX,
      offsetY: body.y - localY,
      velX: 0,
      velY: 0,
    };
  };

  const handleIconPointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.index !== idx || drag.pointerId !== e.pointerId) return;
    const stage = stageRef.current;
    const body = bodiesRef.current[idx];
    if (!stage || !body) return;

    const sRect = stage.getBoundingClientRect();
    const pad = 28;
    const nextX = Math.max(
      pad,
      Math.min(sRect.width - pad, e.clientX - sRect.left + drag.offsetX)
    );
    const nextY = Math.max(
      pad,
      Math.min(sRect.height - pad, e.clientY - sRect.top + drag.offsetY)
    );

    drag.velX = nextX - body.x;
    drag.velY = nextY - body.y;
    body.x = nextX;
    body.y = nextY;
  };

  const handleIconPointerUp = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.index !== idx || drag.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const stage = stageRef.current;
    const body = bodiesRef.current[idx];
    if (stage && body) {
      const sRect = stage.getBoundingClientRect();
      body.side = body.x < sRect.width / 2 ? 'left' : 'right';

      const maxReleaseSpeed = 0.45;
      const vx = Math.max(-maxReleaseSpeed, Math.min(maxReleaseSpeed, drag.velX * 0.25));
      const vy = Math.max(-maxReleaseSpeed, Math.min(maxReleaseSpeed, drag.velY * 0.25));
      if (Math.hypot(vx, vy) > 0.04) {
        body.vx = vx;
        body.vy = vy;
      }
    }

    dragRef.current = null;
  };

  return (
    <section
      id="skills"
      className="relative py-16 md:py-24"
      aria-labelledby="skills-heading"
    >
      <DotMatrixGridBackground />

      <div
        ref={stageRef}
        className="relative left-1/2 w-screen -translate-x-1/2 overflow-x-clip px-4 sm:px-6 lg:px-10"
      >
        {/* Roaming & Assembling Skill Icons */}
        {skills.map((skill, idx) => {
          const isActive =
            activeCategory !== null && skill.category === activeCategory;
          return (
            <div
              key={skill.id}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              aria-hidden={!isActive}
              onPointerDown={(e) => handleIconPointerDown(e, idx, isActive)}
              onPointerMove={(e) => handleIconPointerMove(e, idx)}
              onPointerUp={(e) => handleIconPointerUp(e, idx)}
              onPointerCancel={(e) => handleIconPointerUp(e, idx)}
              className={cn(
                'absolute top-0 left-0 flex flex-col items-center justify-center will-change-transform transition-[opacity,filter,background-color,border-color,padding] duration-300 ease-[var(--ease-out)]',
                isActive
                  ? 'card-surface-gradient pointer-events-none z-20 w-32 rounded-[10px] border border-[var(--border-hairline)] px-3 py-4 backdrop-blur-xs opacity-100 grayscale-0 sm:w-36'
                  : 'pointer-events-auto z-[5] cursor-grab touch-none border border-transparent bg-transparent p-0 opacity-25 grayscale contrast-75 hover:opacity-50 active:cursor-grabbing lg:opacity-35'
              )}
            >
              {isActive ? (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-[4px] -left-[4px] h-2 w-2 border-t border-l border-[var(--fg-muted)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-[4px] -right-[4px] h-2 w-2 border-t border-r border-[var(--fg-muted)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[4px] -left-[4px] h-2 w-2 border-b border-l border-[var(--fg-muted)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-[4px] -bottom-[4px] h-2 w-2 border-r border-b border-[var(--fg-muted)]"
                  />
                </>
              ) : null}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://skillicons.dev/icons?i=${skill.icon}`}
                alt={isActive ? skill.name : ''}
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-11 w-11 select-none sm:h-12 sm:w-12"
              />
              <span
                className={cn(
                  'mt-2 font-mono text-[11px] font-medium tracking-[0.02em] whitespace-nowrap transition-opacity duration-200',
                  isActive
                    ? 'text-[var(--fg-primary)] opacity-100'
                    : 'hidden opacity-0'
                )}
              >
                {skill.name}
              </span>
            </div>
          );
        })}

        {/* Centered Content Column (no outer frame) */}
        <div
          ref={frameRef}
          className="deferred-section relative z-10 mx-auto w-full max-w-3xl"
        >
          {/* Masthead */}
          <div className="text-center">
            <h2
              id="skills-heading"
              className="text-[clamp(2rem,3.6vw,3rem)] font-light leading-[0.98] tracking-[-0.035em] text-[var(--fg-primary)]"
            >
              <ScrambleText text="Skills" />
            </h2>
            <p className="mx-auto mt-2.5 max-w-[54ch] text-sm leading-[1.6] text-[var(--fg-secondary)] sm:text-[15px]">
              Select a category below to assemble its stack into cards.
            </p>
          </div>

          {/* Category Selector Bar */}
          <div
            role="group"
            aria-label="Skill categories"
            className="mt-6 flex flex-wrap justify-center gap-2"
          >
            {skillCategories.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleToggleCategory(category.id)}
                  className={cn(
                    'inline-flex min-h-9 cursor-pointer items-center rounded-[8px] border px-3.5 py-1.5 font-mono text-xs tracking-[0.04em] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-[border-color,background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent)]/12 font-semibold text-[var(--accent)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]'
                  )}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {/* Center Grid Target Zone */}
          <div
            ref={gridZoneRef}
            className="relative mt-8 flex min-h-[240px] items-center justify-center sm:min-h-[260px]"
          >
            {activeCategory === null ? (
              <p className="text-center font-mono text-xs tracking-[0.04em] text-[var(--fg-muted)]">
                {skills.length} skills roaming on the periphery. Choose a category above.
              </p>
            ) : (
              <div className="grid w-full grid-cols-2 justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-4">
                {activeSkills.map((skill) => (
                  <div
                    key={skill.id}
                    data-skill-slot={skill.id}
                    className="h-28 w-32 sm:w-36"
                    aria-hidden="true"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
