'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { projects } from '@/data/projects';
import { ProjectCover } from '@/components/ui/project-cover';
import { RevealCard } from '@/components/interactive/reveal-card';
import { ScrambleText } from '@/components/interactive/scramble-text';
import { cn } from '@/lib/cn';
import { consumeRestoreState, saveReturnState } from '@/lib/scroll-return';

const TopographyCanvas = dynamic(
  () =>
    import('@/components/interactive/topography-canvas').then(
      (m) => m.TopographyCanvas
    ),
  { ssr: false }
);

const FEATURED_PROJECTS = projects.slice(0, 5);
const TOTAL_CARDS = 6; // 5 project cards + 1 "View more" card

export function ProjectsSection() {
  const prefersReducedMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const pointerStartX = useRef<number | null>(null);

  useEffect(() => {
    const syncVisibleCount = () => {
      const w = window.innerWidth;
      const next = w >= 1024 ? 3 : w >= 768 ? 2 : 1;
      setVisibleCount(next);
      setCurrentIndex((prev) => Math.min(prev, TOTAL_CARDS - next));
    };
    syncVisibleCount();
    window.addEventListener('resize', syncVisibleCount);
    return () => window.removeEventListener('resize', syncVisibleCount);
  }, []);

  useEffect(() => {
    const saved = consumeRestoreState('/');
    if (!saved) return;

    const raf1 = window.requestAnimationFrame(() => {
      if (typeof saved.carouselIndex === 'number') {
        setCurrentIndex(saved.carouselIndex);
      }
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: saved.scrollY, behavior: 'instant' as ScrollBehavior });
      });
    });
    return () => window.cancelAnimationFrame(raf1);
  }, []);

  const maxIndex = Math.max(0, TOTAL_CARDS - visibleCount);
  const clampedIndex = Math.min(currentIndex, maxIndex);
  const canPrev = clampedIndex > 0;
  const canNext = clampedIndex < maxIndex;

  const savePosition = () => {
    saveReturnState('/', {
      scrollY: window.scrollY,
      carouselIndex: clampedIndex,
    });
  };

  const goPrev = () => setCurrentIndex((prev) => Math.max(0, prev - 1));
  const goNext = () => setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (delta > 44 && canPrev) {
      goPrev();
    } else if (delta < -44 && canNext) {
      goNext();
    }
  };

  const rangeStart = clampedIndex + 1;
  const rangeEnd = Math.min(TOTAL_CARDS, clampedIndex + visibleCount);

  return (
    <section
      id="projects"
      className="relative py-16 md:py-24"
      aria-labelledby="projects-heading"
    >
      {/* Dynamic Marching-Squares Topographic Contour Background */}
      <TopographyCanvas />

      {/* Section Header + Carousel Controls */}
      <div className="mb-8 flex flex-col justify-between gap-5 md:mb-10 md:flex-row md:items-end">
        <div>
          <h2
            id="projects-heading"
            className="text-[clamp(2rem,3.75vw,3.25rem)] font-light leading-[1.05] tracking-[-0.03em] text-[var(--fg-primary)]"
          >
            <ScrambleText text="My projects" />
          </h2>
          <p className="mt-2.5 max-w-[54ch] text-sm leading-[1.6] text-[var(--fg-secondary)] sm:text-base">
            Selected web platforms, mobile apps, and client builds. Click any card for full details.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <span className="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
            {String(rangeStart).padStart(2, '0')}–{String(rangeEnd).padStart(2, '0')} /{' '}
            {String(TOTAL_CARDS).padStart(2, '0')}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              disabled={!canPrev}
              aria-label="Previous projects"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 text-[var(--fg-primary)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-[transform,border-color,color,opacity] duration-150 ease-[var(--ease-out)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100"
            >
              <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!canNext}
              aria-label="Next projects"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 text-[var(--fg-primary)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-[transform,border-color,color,opacity] duration-150 ease-[var(--ease-out)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100"
            >
              <ArrowRight aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Card Visible / 6-Total Carousel Slider (overflow-visible so adjacent cards peek into margins) */}
      <RevealCard>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="My projects"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="overflow-visible py-5 -my-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--bg-canvas)]"
      >
        <motion.div
          animate={{ x: `-${clampedIndex * (100 / visibleCount)}%` }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', bounce: 0, duration: 0.38 }
          }
          className="-mx-3 flex"
        >
          {FEATURED_PROJECTS.map((project, idx) => {
            const isInView = idx >= clampedIndex && idx < clampedIndex + visibleCount;
            return (
              <div
                key={project.slug}
                className={cn(
                  'w-full shrink-0 basis-full px-3 transition-opacity duration-200 md:basis-1/2 lg:basis-1/3',
                  isInView ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                )}
              >
                <Link
                  href={`/projects/${project.slug}`}
                  onClick={savePosition}
                  className="card-surface-gradient group relative flex h-full flex-col rounded-[10px] border border-[var(--border-hairline)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-[transform,border-color] duration-150 ease-[var(--ease-out)] hover:border-[var(--border-strong)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  {/* Corner Registration Crosshairs */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-[5px] -left-[5px] h-2.5 w-2.5 border-t border-l border-[var(--fg-muted)] transition-colors group-hover:border-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-[5px] -right-[5px] h-2.5 w-2.5 border-t border-r border-[var(--fg-muted)] transition-colors group-hover:border-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[5px] -left-[5px] h-2.5 w-2.5 border-b border-l border-[var(--fg-muted)] transition-colors group-hover:border-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-[5px] -bottom-[5px] h-2.5 w-2.5 border-r border-b border-[var(--fg-muted)] transition-colors group-hover:border-[var(--accent)]"
                  />

                  <div className="overflow-hidden rounded-t-[9px] border-b border-[var(--border-hairline)]">
                    <ProjectCover
                      project={project}
                      className="rounded-none outline-none transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-doto text-sm font-bold tracking-[0.04em] text-[var(--accent)] tabular-nums">
                          {project.index}
                        </span>
                        <h3 className="text-[17px] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--fg-primary)] transition-colors group-hover:text-[var(--accent)]">
                          {project.title}
                        </h3>
                      </div>
                      <ArrowUpRight
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className="h-4 w-4 shrink-0 text-[var(--fg-muted)] transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                      />
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm leading-[1.6] text-[var(--fg-secondary)]">
                      {project.summary}
                    </p>
                  </div>
                </Link>
              </div>
            );
          })}

          {/* 6th Card: View More */}
          <div
            className={cn(
              'w-full shrink-0 basis-full px-3 transition-opacity duration-200 md:basis-1/2 lg:basis-1/3',
              5 >= clampedIndex && 5 < clampedIndex + visibleCount
                ? 'opacity-100'
                : 'opacity-50 hover:opacity-85'
            )}
          >
            <Link
              href="/projects"
              onClick={savePosition}
              className="card-surface-gradient group relative flex h-full flex-col rounded-[10px] border border-[var(--border-hairline)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-[transform,border-color] duration-150 ease-[var(--ease-out)] hover:border-[var(--border-strong)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {/* Corner Registration Crosshairs */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[5px] -left-[5px] h-2.5 w-2.5 border-t border-l border-[var(--fg-muted)] transition-colors group-hover:border-[var(--accent)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[5px] -right-[5px] h-2.5 w-2.5 border-t border-r border-[var(--fg-muted)] transition-colors group-hover:border-[var(--accent)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[5px] -left-[5px] h-2.5 w-2.5 border-b border-l border-[var(--fg-muted)] transition-colors group-hover:border-[var(--accent)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-[5px] -bottom-[5px] h-2.5 w-2.5 border-r border-b border-[var(--fg-muted)] transition-colors group-hover:border-[var(--accent)]"
              />

              <div className="bg-dot-matrix relative flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-t-[9px] border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--fg-primary)] transition-[transform,border-color,color] duration-200 ease-[var(--ease-out)] group-hover:scale-105 group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
                  <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="h-5 w-5" />
                </span>
                <span className="font-doto text-xs font-bold tracking-[0.08em] text-[var(--accent)] uppercase">
                  All {projects.length} builds
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-doto text-sm font-bold tracking-[0.04em] text-[var(--accent)] tabular-nums">
                      06
                    </span>
                    <h3 className="text-[17px] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--fg-primary)] transition-colors group-hover:text-[var(--accent)]">
                      View more
                    </h3>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-4 w-4 shrink-0 text-[var(--fg-muted)] transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                  />
                </div>

                <p className="mt-2 line-clamp-2 text-sm leading-[1.6] text-[var(--fg-secondary)]">
                  Explore the complete archive of shipped systems, UI builds, and full case studies.
                </p>
              </div>
            </Link>
          </div>
        </motion.div>
      </div>
      </RevealCard>

      {/* Step Dots */}
      <div className="mt-6 flex items-center justify-center gap-1.5">
        {Array.from({ length: maxIndex + 1 }, (_, stepIdx) => {
          const isCurrent = stepIdx === clampedIndex;
          return (
            <button
              key={stepIdx}
              type="button"
              onClick={() => setCurrentIndex(stepIdx)}
              aria-label={`Show projects starting at card ${stepIdx + 1}`}
              aria-current={isCurrent ? 'true' : undefined}
              className={cn(
                'h-1.5 cursor-pointer rounded-full [-webkit-tap-highlight-color:transparent] transition-[width,background-color] duration-200 ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                isCurrent
                  ? 'w-6 bg-[var(--accent)]'
                  : 'w-1.5 bg-[var(--border-strong)] hover:bg-[var(--fg-muted)]'
              )}
            />
          );
        })}
      </div>
    </section>
  );
}
