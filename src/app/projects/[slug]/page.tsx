import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { getProjectBySlug, projects } from '@/data/projects';
import { SwissHeader } from '@/components/layout/swiss-header';
import { SwissFooter } from '@/components/layout/swiss-footer';
import { TopographyCanvas } from '@/components/interactive/topography-canvas';
import { BackNavigationButton } from '@/components/interactive/back-navigation-button';
import { RevealCard } from '@/components/interactive/reveal-card';
import { ScrambleText } from '@/components/interactive/scramble-text';
import { ProjectCover } from '@/components/ui/project-cover';
import { getButtonClassName } from '@/components/ui/button';

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: 'Project Not Found' };
  }
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const currentIndex = projects.findIndex((p) => p.slug === project.slug);
  const nextProject = projects[(currentIndex + 1) % projects.length];

  const sections = [
    { index: '01', label: 'Problem', body: project.caseStudy.problem },
    { index: '02', label: 'Architecture', body: project.caseStudy.architecture },
    { index: '03', label: 'UI & Craft', body: project.caseStudy.uiCraft },
    { index: '04', label: 'Outcome', body: project.caseStudy.outcome },
  ];

  return (
    <>
      <SwissHeader />
      <main className="relative w-full flex-1 overflow-x-clip">
        <TopographyCanvas />
        <div className="mx-auto w-full max-w-[1440px] px-4 pt-24 pb-12 sm:px-6 md:pt-28 md:pb-16 lg:px-10">
        <BackNavigationButton
          fallbackHref="/#projects"
          className={getButtonClassName({
            variant: 'ghost',
            size: 'sm',
            hasLeadingIcon: true,
          })}
        >
          <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
          <span>Back to Projects</span>
        </BackNavigationButton>

        {/* Unified Architectural Dossier Frame */}
        <RevealCard>
        <article className="card-surface-gradient relative mt-6 rounded-[10px] border border-[var(--border-hairline)] backdrop-blur-xs">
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

          {/* Masthead */}
          <header className="border-b border-[var(--border-hairline)] px-6 py-6 sm:px-8 sm:py-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-doto text-xl font-bold leading-none tracking-[0.04em] text-[var(--accent)] tabular-nums">
                {project.index}
              </span>
              <span className="h-px w-6 bg-[var(--border-strong)]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                {project.category} · {project.year} · {project.status}
              </span>
            </div>

            <h1 className="mt-4 text-[clamp(2rem,3.8vw,3.15rem)] font-light leading-[1.04] tracking-[-0.035em] text-[var(--fg-primary)]">
              <ScrambleText text={project.title} />
            </h1>

            <p className="mt-3 max-w-3xl text-base leading-[1.6] text-[var(--fg-secondary)] sm:text-[17px]">
              {project.summary}
            </p>

            {(project.liveUrl || project.repoUrl) ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {project.liveUrl ? (
                  <Link
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={getButtonClassName({
                      variant: 'primary',
                      size: 'md',
                      hasTrailingIcon: true,
                      className: 'rounded-none',
                    })}
                  >
                    <span>Live Deployment</span>
                    <ExternalLink aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                  </Link>
                ) : null}
                {project.repoUrl ? (
                  <Link
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={getButtonClassName({
                      variant: 'secondary',
                      size: 'md',
                      hasLeadingIcon: true,
                      className: 'rounded-none',
                    })}
                  >
                    <Code2 aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                    <span>Source Code</span>
                  </Link>
                ) : null}
              </div>
            ) : null}
          </header>

          {/* Cover & Telemetry Split */}
          <div className="grid grid-cols-1 border-b border-[var(--border-hairline)] lg:grid-cols-12">
            <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/45 lg:col-span-8 lg:border-r lg:border-b-0">
              <ProjectCover project={project} priority className="rounded-none outline-none" />
            </div>

            <aside className="flex flex-col justify-between divide-y divide-[var(--border-hairline)] lg:col-span-4">
              <div className="p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                  Role
                </p>
                <p className="mt-1.5 text-sm font-medium text-[var(--fg-primary)]">
                  {project.role}
                </p>
              </div>

              <div className="p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                  Key Metrics
                </p>
                <dl className="mt-3 space-y-2.5">
                  {project.metrics.map((metric) => (
                    <div key={metric.label} className="flex items-baseline justify-between gap-2">
                      <dt className="font-mono text-xs text-[var(--fg-secondary)]">
                        {metric.label}
                      </dt>
                      <dd className="font-mono text-sm font-semibold tabular-nums text-[var(--fg-primary)]">
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                  Stack
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 px-2.5 py-0.5 font-mono text-xs text-[var(--fg-secondary)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* Case Study Breakdown */}
          <div className="divide-y divide-[var(--border-hairline)]">
            {sections.map((section) => (
              <section
                key={section.index}
                className="grid grid-cols-1 gap-4 px-6 py-7 sm:px-8 md:grid-cols-12"
              >
                <div className="flex items-baseline gap-3 md:col-span-4">
                  <span className="font-doto text-base font-bold leading-none tracking-[0.04em] text-[var(--accent)] tabular-nums">
                    {section.index}
                  </span>
                  <h2 className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                    {section.label}
                  </h2>
                </div>
                <p className="text-[15px] leading-[1.65] text-[var(--fg-primary)] md:col-span-8">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </article>
        </RevealCard>

        {/* Next Project */}
        {nextProject && nextProject.slug !== project.slug ? (
          <div className="card-surface-gradient relative mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[var(--border-hairline)] p-6 backdrop-blur-xs">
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
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                Next Case Study
              </p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                <span className="mr-2 font-doto text-base font-bold text-[var(--accent)]">
                  {nextProject.index}
                </span>
                {nextProject.title}
              </p>
            </div>
            <Link
              href={`/projects/${nextProject.slug}`}
              className={getButtonClassName({
                variant: 'secondary',
                size: 'md',
                hasTrailingIcon: true,
              })}
            >
              <span>Read Next</span>
              <ArrowRight aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
            </Link>
          </div>
        ) : null}
        </div>
      </main>
      <SwissFooter />
    </>
  );
}
