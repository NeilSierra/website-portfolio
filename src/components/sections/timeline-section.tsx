'use client';

import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Award, Plus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  timeline,
  type TimelineCategory,
  type TimelineEntry,
} from '@/data/timeline';
import { IsometricGridBackground } from '@/components/interactive/isometric-grid-bg';
import { RevealCard } from '@/components/interactive/reveal-card';
import { ScrambleText } from '@/components/interactive/scramble-text';
import { cn } from '@/lib/cn';

const FloatingGeometry = dynamic(
  () =>
    import('@/components/interactive/floating-geometry').then(
      (m) => m.FloatingGeometry
    ),
  { ssr: false }
);

const CATEGORY_GROUPS: {
  id: TimelineCategory;
  label: string;
}[] = [
  { id: 'EDUCATION', label: 'Education' },
  { id: 'COMPETITION', label: 'Competitions' },
  { id: 'AWARD', label: 'Awards' },
  { id: 'CERTIFICATION', label: 'Certifications' },
];

function splitAchievementTitle(title: string, organization: string) {
  const sepIdx = title.indexOf(' - ');
  if (sepIdx === -1) {
    return { mainTitle: title, subline: organization };
  }
  const mainTitle = title.slice(0, sepIdx);
  const distinction = title.slice(sepIdx + 3);
  return {
    mainTitle,
    subline: `${distinction} · ${organization}`,
  };
}

function renderHighlightedDescription(description: string, highlight?: string) {
  if (!highlight) return description;
  const idx = description.indexOf(highlight);
  if (idx === -1) return description;
  const before = description.slice(0, idx);
  const after = description.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span className="inline box-decoration-clone border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-1 font-medium text-[var(--accent)] tabular-nums">
        {highlight}
      </span>
      {after}
    </>
  );
}

export function TimelineSection() {
  const prefersReducedMotion = useReducedMotion();
  const [openCategory, setOpenCategory] = useState<TimelineCategory>('EDUCATION');
  const [hoveredEntry, setHoveredEntry] = useState<TimelineEntry | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);

  const toggleCategory = (id: TimelineCategory) => {
    setHoveredEntry(null);
    setOpenCategory(id);
  };

  const updateTooltipPos = (clientX: number, clientY: number) => {
    const pad = 12;
    const w = tooltipRef.current?.offsetWidth ?? 276;
    const h = tooltipRef.current?.offsetHeight ?? 272;
    const x = Math.max(pad, Math.min(clientX + 16, window.innerWidth - w - pad));
    const y = Math.max(h + pad, Math.min(clientY - 14, window.innerHeight - pad));
    setTooltipPos({ x, y });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse') return;
    updateTooltipPos(e.clientX, e.clientY);
  };

  const handlePointerEnter = (
    e: React.PointerEvent<HTMLLIElement>,
    entry: TimelineEntry
  ) => {
    if (e.pointerType !== 'mouse') return;
    setHoveredEntry(entry);
    updateTooltipPos(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    setHoveredEntry(null);
  };

  return (
    <section
      id="experience"
      className="relative py-16 md:py-24"
      aria-labelledby="experience-heading"
    >
      <IsometricGridBackground />
      <FloatingGeometry activeKey={openCategory} />

      {/* Centered Single-Column Content */}
      <div className="relative mx-auto w-full max-w-3xl">
        {/* Masthead (Outside Frame) */}
        <div className="mb-6">
          <h2
            id="experience-heading"
            className="text-[clamp(2rem,3.6vw,3rem)] font-light leading-[0.98] tracking-[-0.035em] text-[var(--fg-primary)]"
          >
            <ScrambleText text="Achievements" />
          </h2>
          <p className="mt-2 max-w-[52ch] text-sm leading-[1.6] text-[var(--fg-secondary)] sm:text-[15px]">
            Education, competitions, awards, and verified certifications. Hover an item to preview its certificate or poster.
          </p>
        </div>

        {/* Accordions Frame */}
        <RevealCard className="card-surface-gradient relative rounded-[10px] border border-[var(--border-hairline)] backdrop-blur-xs">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[5px] -left-[5px] h-2.5 w-2.5 border-t border-l border-[var(--fg-muted)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[5px] -right-[5px] h-2.5 w-2.5 border-t border-r border-[var(--fg-muted)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[5px] -left-[5px] h-2.5 w-2.5 border-b border-l border-[var(--fg-muted)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[5px] -bottom-[5px] h-2.5 w-2.5 border-r border-b border-[var(--fg-muted)]"
          />

          {/* Single-Column Categorized Accordions (5 items visible, scrollable with top/bottom fade) */}
          <div className="divide-y divide-[var(--border-hairline)]">
          {CATEGORY_GROUPS.map((group, gIdx) => {
            const items = timeline.filter((entry) => entry.category === group.id);
            if (items.length === 0) return null;
            const isOpen = openCategory === group.id;
            const hasScroll = items.length > 5;
            const panelId = `achievement-panel-${group.id.toLowerCase()}`;
            const triggerId = `achievement-trigger-${group.id.toLowerCase()}`;

            return (
              <div
                key={group.id}
                className={cn(
                  'relative transition-colors duration-150',
                  isOpen && 'bg-[var(--bg-subtle)]/35'
                )}
              >
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleCategory(group.id)}
                  className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left [-webkit-tap-highlight-color:transparent] transition-[transform,background-color,color] duration-100 ease-out hover:bg-[var(--bg-subtle)]/35 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] sm:px-8"
                >
                  <span className="flex items-baseline gap-3.5">
                    <span
                      className={cn(
                        'font-doto text-base font-bold tracking-[0.04em] tabular-nums transition-colors duration-150',
                        isOpen
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--fg-muted)] group-hover:text-[var(--fg-secondary)]'
                      )}
                    >
                      {String(gIdx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={cn(
                        'text-[18px] tracking-[-0.025em] transition-colors duration-150 sm:text-[20px]',
                        isOpen
                          ? 'font-semibold text-[var(--fg-primary)]'
                          : 'font-medium text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)]'
                      )}
                    >
                      {group.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[var(--fg-muted)]">
                      ({items.length})
                    </span>
                  </span>

                  <Plus
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className={cn(
                      'h-4 w-4 shrink-0 transition-transform duration-200 ease-[var(--ease-out)]',
                      isOpen
                        ? 'rotate-45 text-[var(--accent)]'
                        : 'text-[var(--fg-muted)] group-hover:text-[var(--fg-primary)]'
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { height: 'auto', opacity: 1 }
                      }
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.15 }
                          : {
                              height: { type: 'spring', bounce: 0, duration: 0.34 },
                              opacity: { duration: 0.2 },
                            }
                      }
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pl-[calc(1.5rem+2.15rem)] sm:px-8 sm:pb-6 sm:pl-[calc(2rem+2.15rem)]">
                        <div
                          className={cn(
                            'border-l border-[var(--border-hairline)] py-2.5 pl-4 [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_88%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_88%,transparent_100%)]',
                            hasScroll &&
                              'max-h-[288px] overflow-y-auto overscroll-contain pr-3 [scrollbar-gutter:stable] [scrollbar-width:thin] [scrollbar-color:var(--border-strong)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--border-strong)]'
                          )}
                        >
                          <ul className="divide-y divide-[var(--border-hairline)]/70">
                            {items.map((entry) => {
                              const isHovered = hoveredEntry?.id === entry.id;
                              const { mainTitle, subline } = splitAchievementTitle(
                                entry.title,
                                entry.organization
                              );
                              return (
                                <li
                                  key={entry.id}
                                  onPointerEnter={(e) => handlePointerEnter(e, entry)}
                                  onPointerMove={handlePointerMove}
                                  onPointerLeave={handlePointerLeave}
                                  className="flex cursor-default flex-col justify-between gap-1 py-3 transition-colors duration-150 sm:flex-row sm:items-baseline sm:gap-6"
                                >
                                  <div className="min-w-0">
                                    <p
                                      className={cn(
                                        'text-sm font-medium leading-[1.4] tracking-[-0.01em] transition-colors duration-150',
                                        isHovered
                                          ? 'text-[var(--accent)]'
                                          : 'text-[var(--fg-primary)]'
                                      )}
                                    >
                                      {mainTitle}
                                    </p>
                                    <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[var(--fg-muted)]">
                                      {subline}
                                    </p>
                                  </div>
                                  <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-[var(--fg-muted)]">
                                    {entry.period}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
          </div>
        </RevealCard>
      </div>

      {/* Cursor-Following Top-Right Preview Tooltip (Image + Short Description) */}
      {hoveredEntry ? (
        <div
          ref={tooltipRef}
          role="tooltip"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y,
            transform: 'translateY(-100%)',
          }}
          className="card-surface-gradient pointer-events-none fixed z-50 w-[276px] rounded-[10px] border border-[var(--border-strong)] p-1.5 shadow-[0_18px_44px_-12px_rgba(0,0,0,0.38)] backdrop-blur-md"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/75">
            {hoveredEntry.image ? (
              <Image
                src={hoveredEntry.image}
                alt={`${hoveredEntry.title} certificate or poster`}
                fill
                sizes="276px"
                className="object-cover"
              />
            ) : (
              <div className="bg-dot-matrix flex h-full w-full flex-col items-center justify-center gap-1.5 p-3">
                <Award
                  aria-hidden="true"
                  strokeWidth={1.35}
                  className="h-5 w-5 text-[var(--fg-muted)]/70"
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                  Certificate / Poster
                </span>
              </div>
            )}
          </div>

          <p className="mt-2 px-1 text-xs leading-[1.65] text-[var(--fg-secondary)]">
            {renderHighlightedDescription(
              hoveredEntry.description,
              hoveredEntry.highlight
            )}
          </p>
        </div>
      ) : null}
    </section>
  );
}
