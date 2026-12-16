import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { projects } from '@/data/projects';
import { SwissHeader } from '@/components/layout/swiss-header';
import { SwissFooter } from '@/components/layout/swiss-footer';
import { TopographyCanvas } from '@/components/interactive/topography-canvas';
import { BackNavigationButton } from '@/components/interactive/back-navigation-button';
import { ArchiveReturnTracker } from '@/components/interactive/archive-return-tracker';
import { RevealCard } from '@/components/interactive/reveal-card';
import { ScrambleText } from '@/components/interactive/scramble-text';
import { ProjectCover } from '@/components/ui/project-cover';

export const metadata: Metadata = {
  title: 'Projects | Neil Sierra',
  description:
    'Selected full-stack web platforms, mobile apps, and client builds by Neil Sierra.',
};

export default function ProjectsArchivePage() {
  return (
    <>
      <SwissHeader />
      <main className="relative w-full flex-1 overflow-x-clip">
        <TopographyCanvas />
        <div className="mx-auto w-full max-w-[1440px] px-4 pt-28 pb-20 sm:px-6 lg:px-10">
        <BackNavigationButton
          fallbackHref="/#projects"
          preferOrigin="/"
          className="inline-flex min-h-10 items-center gap-2 font-mono text-xs text-[var(--fg-secondary)] transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
          <span>Back to portfolio</span>
        </BackNavigationButton>

        <header className="card-surface-gradient relative mt-6 rounded-[10px] border border-[var(--border-hairline)] px-6 py-6 backdrop-blur-xs sm:px-8 sm:py-7">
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

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-[clamp(2rem,3.6vw,3rem)] font-light leading-[0.98] tracking-[-0.035em] text-[var(--fg-primary)]">
                <ScrambleText text="My projects" />
              </h1>
              <p className="mt-2 max-w-[54ch] text-sm leading-[1.6] text-[var(--fg-secondary)] sm:text-[15px]">
                Full-stack web platforms, mobile builds, and client work. Select any project to read the full case study.
              </p>
            </div>
            <p className="shrink-0 font-mono text-[11px] tracking-[0.04em] text-[var(--fg-muted)] tabular-nums">
              {String(projects.length).padStart(2, '0')} shipped builds
            </p>
          </div>
        </header>

        <ArchiveReturnTracker>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, idx) => (
              <RevealCard key={project.slug} delay={idx * 0.05} className="h-full">
                <Link
                  href={`/projects/${project.slug}`}
                  className="card-surface-gradient group relative flex h-full flex-col rounded-[10px] border border-[var(--border-hairline)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-[transform,border-color] duration-150 ease-[var(--ease-out)] hover:border-[var(--border-strong)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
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
                    <h2 className="text-[17px] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--fg-primary)] transition-colors group-hover:text-[var(--accent)]">
                      {project.title}
                    </h2>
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
              </RevealCard>
            ))}
          </div>
        </ArchiveReturnTracker>
        </div>
      </main>
      <SwissFooter />
    </>
  );
}
