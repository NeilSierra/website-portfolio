import { Suspense } from 'react';
import { profile } from '@/data/profile';
import { getGitHubActivity } from '@/lib/github';
import { AboutInteractive } from '@/components/sections/about-interactive';
import { RevealCard } from '@/components/interactive/reveal-card';
import { ScrambleText } from '@/components/interactive/scramble-text';

async function AboutInteractiveWithData() {
  const githubData = await getGitHubActivity(profile.githubUsername);
  return <AboutInteractive githubData={githubData} />;
}

function AboutSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading About Me section"
      className="divide-y divide-[var(--border-hairline)]"
    >
      <div className="space-y-2.5 p-6 sm:p-8">
        <div className="h-5 w-32 animate-pulse bg-[var(--bg-subtle)]" />
        <div className="h-24 animate-pulse bg-[var(--bg-subtle)]" />
      </div>
      <div className="p-6 sm:px-8">
        <div className="h-5 w-40 animate-pulse bg-[var(--bg-subtle)]" />
      </div>
      <div className="p-6 sm:px-8">
        <div className="h-5 w-36 animate-pulse bg-[var(--bg-subtle)]" />
      </div>
      <div className="p-6 sm:px-8">
        <div className="h-5 w-44 animate-pulse bg-[var(--bg-subtle)]" />
      </div>
    </div>
  );
}

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative py-16 md:py-24"
      aria-labelledby="about-heading"
    >
      {/* Full-Bleed Faint Architectural / Blueprint Grid Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 opacity-70 [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)] dark:opacity-55"
        style={{
          backgroundImage:
            'linear-gradient(to right, color-mix(in srgb, var(--fg-muted) 10%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--fg-muted) 10%, transparent) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Centered Editorial Column (Heading + Accordions) */}
      <div className="relative mx-auto w-full max-w-[660px] xl:max-w-3xl">
        {/* Editorial Masthead (Outside Frame) */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2
              id="about-heading"
              className="text-[clamp(2rem,3.6vw,3rem)] font-light leading-[0.98] tracking-[-0.035em] text-[var(--fg-primary)]"
            >
              <ScrambleText text="About me" />
            </h2>
            <p className="mt-2 max-w-[46ch] text-sm leading-[1.6] text-[var(--fg-secondary)] sm:text-[15px]">
              3rd-year BSIT student in Cavite building full-stack web apps and mobile tools.
            </p>
          </div>
          <p className="shrink-0 font-mono text-[11px] tracking-[0.04em] text-[var(--fg-muted)]">
            {profile.location} · {profile.timezone}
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
          <Suspense fallback={<AboutSkeleton />}>
            <AboutInteractiveWithData />
          </Suspense>
        </RevealCard>
      </div>
    </section>
  );
}
