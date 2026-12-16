'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Gamepad2,
  Plus,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { DotMatrixPhotoReveal } from '@/components/interactive/dot-matrix-photo-reveal';
import { PicturePreviewModal } from '@/components/interactive/picture-preview-modal';
import { profile } from '@/data/profile';
import type { GitHubActivityData } from '@/lib/github';
import { cn } from '@/lib/cn';

type AccordionId = 'bio' | 'location' | 'hobbies' | 'github';
type HobbyId = (typeof profile.hobbies)[number]['id'];

const HOBBY_ICONS: Record<HobbyId, LucideIcon> = {
  gaming: Gamepad2,
  'table-tennis': Trophy,
  coding: Code2,
  'manga-anime': BookOpen,
};

const ACCORDION_META: {
  id: AccordionId;
  index: string;
  title: string;
}[] = [
  { id: 'bio', index: '01', title: 'Bio' },
  { id: 'location', index: '02', title: 'Location' },
  { id: 'hobbies', index: '03', title: 'Hobbies' },
  { id: 'github', index: '04', title: 'My GitHub Activity' },
];

interface PhotoPlaceholder {
  id: string;
  caption: string;
  side: 'left' | 'right';
  top: string;
  offsetX: string;
  rotate: number;
  aspect: string;
}

const ACCORDION_PHOTOS: Record<AccordionId, PhotoPlaceholder[]> = {
  bio: [
    // 3 left, 2 right (landscape, contained vertically within section)
    { id: 'bio-1', caption: '01 / Portrait', side: 'left', top: '0%', offsetX: '-32px', rotate: -10.5, aspect: 'aspect-[4/3]' },
    { id: 'bio-2', caption: '02 / Desk setup', side: 'left', top: '31%', offsetX: '12px', rotate: 4.5, aspect: 'aspect-[16/10]' },
    { id: 'bio-3', caption: '03 / Sketchbook', side: 'left', top: '62%', offsetX: '-24px', rotate: -7.5, aspect: 'aspect-[3/2]' },
    { id: 'bio-4', caption: '04 / LPU-Cavite', side: 'right', top: '8%', offsetX: '24px', rotate: 9.5, aspect: 'aspect-[16/10]' },
    { id: 'bio-5', caption: '05 / Late build', side: 'right', top: '52%', offsetX: '-14px', rotate: -6.5, aspect: 'aspect-[4/3]' },
  ],
  location: [
    // 2 left, 3 right (landscape, contained vertically within section)
    { id: 'loc-1', caption: '01 / Cavite bay', side: 'left', top: '10%', offsetX: '-26px', rotate: -8.5, aspect: 'aspect-[16/10]' },
    { id: 'loc-2', caption: '02 / Campus walk', side: 'left', top: '54%', offsetX: '14px', rotate: 7.5, aspect: 'aspect-[4/3]' },
    { id: 'loc-3', caption: '03 / Tagaytay fog', side: 'right', top: '0%', offsetX: '28px', rotate: 6, aspect: 'aspect-[3/2]' },
    { id: 'loc-4', caption: '04 / Afternoon sky', side: 'right', top: '31%', offsetX: '-16px', rotate: -11, aspect: 'aspect-[16/10]' },
    { id: 'loc-5', caption: '05 / Home base', side: 'right', top: '62%', offsetX: '22px', rotate: 8.5, aspect: 'aspect-[4/3]' },
  ],
  hobbies: [
    // 3 left, 2 right (landscape, contained vertically within section)
    { id: 'hob-1', caption: '01 / Ranked queue', side: 'left', top: '0%', offsetX: '-28px', rotate: -9.5, aspect: 'aspect-[16/10]' },
    { id: 'hob-2', caption: '02 / Table tennis', side: 'left', top: '32%', offsetX: '16px', rotate: 8, aspect: 'aspect-[4/3]' },
    { id: 'hob-3', caption: '03 / Terminal', side: 'left', top: '63%', offsetX: '-20px', rotate: -5.5, aspect: 'aspect-[3/2]' },
    { id: 'hob-4', caption: '04 / Manga shelf', side: 'right', top: '10%', offsetX: '24px', rotate: 10, aspect: 'aspect-[4/3]' },
    { id: 'hob-5', caption: '05 / Side project', side: 'right', top: '52%', offsetX: '-12px', rotate: -7.5, aspect: 'aspect-[16/10]' },
  ],
  github: [
    // 2 left, 3 right (landscape, contained vertically within section)
    { id: 'git-1', caption: '01 / Ship log', side: 'left', top: '8%', offsetX: '-24px', rotate: -8, aspect: 'aspect-[4/3]' },
    { id: 'git-2', caption: '02 / UI draft', side: 'left', top: '54%', offsetX: '14px', rotate: 9, aspect: 'aspect-[16/10]' },
    { id: 'git-3', caption: '03 / Commit streak', side: 'right', top: '0%', offsetX: '28px', rotate: 7.5, aspect: 'aspect-[16/10]' },
    { id: 'git-4', caption: '04 / Release tag', side: 'right', top: '31%', offsetX: '-14px', rotate: -10.5, aspect: 'aspect-[3/2]' },
    { id: 'git-5', caption: '05 / Notes', side: 'right', top: '62%', offsetX: '20px', rotate: 5.5, aspect: 'aspect-[4/3]' },
  ],
};

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[var(--bg-subtle)] border border-[var(--border-hairline)]',
  1: 'bg-[var(--accent)]/25',
  2: 'bg-[var(--accent)]/50',
  3: 'bg-[var(--accent)]/75',
  4: 'bg-[var(--accent)]',
};

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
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

function AccordionGitHubCalendar({ githubData }: { githubData: GitHubActivityData }) {
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);

  if (githubData.weeks.length === 0) {
    return (
      <p className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 px-3 py-4 font-mono text-xs text-[var(--fg-muted)]">
        GitHub contributions unavailable offline.
      </p>
    );
  }

  return (
    <div className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/55 px-3 py-2.5">
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="font-doto text-base font-bold tracking-[0.04em] text-[var(--accent)] tabular-nums">
            {githubData.ok && githubData.totalContributions > 0
              ? githubData.totalContributions.toLocaleString()
              : '0'}
          </span>
          <span className="font-mono text-[10px] text-[var(--fg-secondary)]">
            contributions / yr
          </span>
        </div>

        <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span key={lvl} className={cn('h-1.5 w-1.5 rounded-[1px]', LEVEL_CLASSES[lvl])} />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto overscroll-x-contain">
        <div className="min-w-[380px] p-1">
          <div
            className="mb-1 grid gap-[2px]"
            style={{
              gridTemplateColumns: `repeat(${githubData.weeks.length}, minmax(0, 1fr))`,
            }}
          >
            {githubData.weeks.map((_, wIdx) => (
              <span
                key={wIdx}
                className="font-mono text-[8px] leading-none text-[var(--fg-muted)]"
              >
                {getWeekMonthLabel(githubData.weeks, wIdx)}
              </span>
            ))}
          </div>

          <div
            className="grid gap-[2px]"
            style={{
              gridTemplateColumns: `repeat(${githubData.weeks.length}, minmax(0, 1fr))`,
            }}
            role="img"
            aria-label={`GitHub contributions calendar for ${githubData.username}`}
          >
            {githubData.weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[2px]">
                {week.map((day) => (
                  <button
                    key={day.date}
                    type="button"
                    onPointerEnter={() => setHoveredDay({ date: day.date, count: day.count })}
                    onPointerLeave={() => setHoveredDay(null)}
                    onFocus={() => setHoveredDay({ date: day.date, count: day.count })}
                    onBlur={() => setHoveredDay(null)}
                    aria-label={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${day.date}`}
                    className={cn(
                      'h-[6px] w-full cursor-pointer rounded-[1.5px] [-webkit-tap-highlight-color:transparent] transition-transform duration-100 hover:scale-125 focus-visible:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] sm:h-[7px]',
                      LEVEL_CLASSES[day.level]
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-1.5 font-mono text-[10px] text-[var(--fg-muted)] tabular-nums">
        {hoveredDay
          ? `${hoveredDay.date} · ${hoveredDay.count} contribution${hoveredDay.count === 1 ? '' : 's'}`
          : `@${githubData.username} · Hover a cell to inspect`}
      </p>
    </div>
  );
}

export function AboutInteractive({
  githubData,
}: {
  githubData: GitHubActivityData;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [openAccordion, setOpenAccordion] = useState<AccordionId>('bio');
  const [activeHobby, setActiveHobby] = useState<HobbyId>('gaming');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);

  const currentHobby =
    profile.hobbies.find((h) => h.id === activeHobby) ?? profile.hobbies[0];

  const activePhotos = ACCORDION_PHOTOS[openAccordion];
  const leftPhotos = activePhotos.filter((p) => p.side === 'left');
  const rightPhotos = activePhotos.filter((p) => p.side === 'right');

  return (
    <div className="relative">
      {/* Floating Left & Right Landscape Photo Placeholders (vertically centered across full section) */}
      <div
        className={cn(
          'pointer-events-none absolute -top-28 bottom-0 -left-[225px] hidden w-[205px] flex-col justify-center sm:-top-32 lg:flex xl:-left-[285px] xl:w-[250px] 2xl:-left-[335px] 2xl:w-[280px]',
          leftPhotos.length === 2 ? 'gap-6 xl:gap-8' : 'gap-4 xl:gap-5'
        )}
      >
        <AnimatePresence mode="popLayout">
          {leftPhotos.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => setSelectedPhotoId(photo.id)}
              aria-label={`Preview ${photo.caption}`}
              initial={
                prefersReducedMotion
                  ? { opacity: 0, x: photo.offsetX, rotate: photo.rotate }
                  : { opacity: 0, scale: 0.92, y: 10, x: photo.offsetX, rotate: photo.rotate }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, x: photo.offsetX, rotate: photo.rotate }
                  : { opacity: 1, scale: 1, y: 0, x: photo.offsetX, rotate: photo.rotate }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0, x: photo.offsetX, rotate: photo.rotate }
                  : { opacity: 0, scale: 0.94, y: -8, x: photo.offsetX, rotate: photo.rotate }
              }
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : {
                      rotate: photo.rotate + (photo.rotate >= 0 ? 3.5 : -3.5),
                      y: -4,
                      scale: 1.03,
                    }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.15 }
                  : {
                      type: 'spring',
                      bounce: 0,
                      duration: 0.34,
                      delay: idx * 0.04,
                    }
              }
              className="card-surface-gradient pointer-events-auto relative w-full cursor-pointer rounded-[10px] border border-[var(--border-hairline)] p-1.5 text-left shadow-[0_10px_28px_-12px_rgba(0,0,0,0.22)] [-webkit-tap-highlight-color:transparent] transition-[border-color,box-shadow] duration-150 hover:z-20 hover:border-[var(--border-strong)] hover:shadow-[0_18px_38px_-12px_rgba(0,0,0,0.34)] focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.72)]"
            >
              <DotMatrixPhotoReveal
                direction="left-to-right"
                className={cn(
                  'rounded-[4px] border border-[var(--border-hairline)]',
                  photo.aspect
                )}
              />
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      <div
        className={cn(
          'pointer-events-none absolute -top-28 bottom-0 -right-[225px] hidden w-[205px] flex-col justify-center sm:-top-32 lg:flex xl:-right-[285px] xl:w-[250px] 2xl:-right-[335px] 2xl:w-[280px]',
          rightPhotos.length === 2 ? 'gap-6 xl:gap-8' : 'gap-4 xl:gap-5'
        )}
      >
        <AnimatePresence mode="popLayout">
          {rightPhotos.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => setSelectedPhotoId(photo.id)}
              aria-label={`Preview ${photo.caption}`}
              initial={
                prefersReducedMotion
                  ? { opacity: 0, x: photo.offsetX, rotate: photo.rotate }
                  : { opacity: 0, scale: 0.92, y: 10, x: photo.offsetX, rotate: photo.rotate }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, x: photo.offsetX, rotate: photo.rotate }
                  : { opacity: 1, scale: 1, y: 0, x: photo.offsetX, rotate: photo.rotate }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0, x: photo.offsetX, rotate: photo.rotate }
                  : { opacity: 0, scale: 0.94, y: -8, x: photo.offsetX, rotate: photo.rotate }
              }
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : {
                      rotate: photo.rotate + (photo.rotate >= 0 ? 3.5 : -3.5),
                      y: -4,
                      scale: 1.03,
                    }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.15 }
                  : {
                      type: 'spring',
                      bounce: 0,
                      duration: 0.34,
                      delay: idx * 0.04,
                    }
              }
              className="card-surface-gradient pointer-events-auto relative w-full cursor-pointer rounded-[10px] border border-[var(--border-hairline)] p-1.5 text-left shadow-[0_10px_28px_-12px_rgba(0,0,0,0.22)] [-webkit-tap-highlight-color:transparent] transition-[border-color,box-shadow] duration-150 hover:z-20 hover:border-[var(--border-strong)] hover:shadow-[0_18px_38px_-12px_rgba(0,0,0,0.34)] focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.72)]"
            >
              <DotMatrixPhotoReveal
                direction="right-to-left"
                className={cn(
                  'rounded-[4px] border border-[var(--border-hairline)]',
                  photo.aspect
                )}
              />
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      <div className="divide-y divide-[var(--border-hairline)]">
          {ACCORDION_META.map(({ id, index, title }) => {
            const isOpen = openAccordion === id;
            const panelId = `about-panel-${id}`;
            const triggerId = `about-trigger-${id}`;

            return (
              <div
                key={id}
                className={cn(
                  'relative transition-colors duration-150',
                  isOpen && 'bg-[var(--bg-canvas)]/45'
                )}
              >
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenAccordion(id)}
                  className="group flex min-h-15 w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left [-webkit-tap-highlight-color:transparent] transition-[transform,background-color,color] duration-100 ease-out hover:bg-[var(--bg-subtle)]/35 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] sm:px-8"
                >
                  <span className="flex items-baseline gap-3.5">
                    <span
                      className={cn(
                        'font-doto text-sm font-bold tracking-[0.04em] tabular-nums transition-colors duration-150',
                        isOpen
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--fg-muted)] group-hover:text-[var(--fg-secondary)]'
                      )}
                    >
                      {index}
                    </span>
                    <span
                      className={cn(
                        'text-[16px] tracking-[-0.02em] transition-colors duration-150',
                        isOpen
                          ? 'font-semibold text-[var(--fg-primary)]'
                          : 'font-medium text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)]'
                      )}
                    >
                      {title}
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
                      <div className="px-6 pb-6 pl-[calc(1.5rem+1.65rem)] text-[14.5px] leading-[1.65] text-[var(--fg-secondary)] sm:px-8 sm:pb-6 sm:pl-[calc(2rem+1.65rem)]">
                        {id === 'bio' ? (
                          <div className="space-y-3">
                            {profile.bio.map((paragraph, idx) => (
                              <p key={idx}>{paragraph}</p>
                            ))}
                          </div>
                        ) : null}

                        {id === 'location' ? (
                          <div className="space-y-3">
                            <p>{profile.locationSummary}</p>
                            <div className="inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--fg-primary)]">
                              <span>{profile.location}</span>
                              <span className="text-[var(--fg-muted)]">/</span>
                              <span className="text-[var(--accent)]">{profile.timezone}</span>
                            </div>
                          </div>
                        ) : null}

                        {id === 'hobbies' ? (
                          <div className="space-y-3.5">
                            <div
                              className="grid grid-cols-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:inline-grid sm:grid-flow-col sm:auto-cols-fr"
                              role="tablist"
                              aria-label="Select a hobby"
                            >
                              {profile.hobbies.map((hobby, hIdx) => {
                                const HobbyIcon = HOBBY_ICONS[hobby.id];
                                const selected = activeHobby === hobby.id;
                                return (
                                  <button
                                    key={hobby.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => setActiveHobby(hobby.id)}
                                    className={cn(
                                      'relative inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-medium [-webkit-tap-highlight-color:transparent] transition-[transform,color,background-color] duration-100 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]',
                                      hIdx > 0 && 'border-t border-[var(--border-hairline)] sm:border-t-0 sm:border-l',
                                      selected
                                        ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                                        : 'text-[var(--fg-secondary)] hover:bg-[var(--bg-subtle)]/50 hover:text-[var(--fg-primary)]'
                                    )}
                                  >
                                    <HobbyIcon
                                      aria-hidden="true"
                                      strokeWidth={1.75}
                                      className="h-3.5 w-3.5 shrink-0"
                                    />
                                    <span className="truncate">{hobby.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                            <p>{currentHobby.description}</p>
                          </div>
                        ) : null}

                        {id === 'github' ? (
                          <div className="space-y-4">
                            <p>
                              {githubData.ok && githubData.totalContributions > 0
                                ? `Logged ${githubData.totalContributions.toLocaleString()} contributions over the last year on @${githubData.username}, building full-stack web apps, mobile tools, and UI experiments.`
                                : `Building full-stack web platforms, mobile tools, and open-source experiments on @${githubData.username}.`}
                            </p>

                            <AccordionGitHubCalendar githubData={githubData} />

                            <Link
                              href={githubData.profileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-9 items-center gap-1 font-mono text-xs font-medium text-[var(--accent)] [-webkit-tap-highlight-color:transparent] hover:text-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <span>View @{githubData.username} on GitHub</span>
                              <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        ) : null}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
      </div>

      <PicturePreviewModal
        photos={activePhotos}
        selectedId={selectedPhotoId}
        onSelectId={setSelectedPhotoId}
      />
    </div>
  );
}
