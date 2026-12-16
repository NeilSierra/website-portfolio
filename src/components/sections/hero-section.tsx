'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowDown, Briefcase, Code2, GraduationCap, MapPin, type LucideIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { profile } from '@/data/profile';
import { PortraitReveal } from '@/components/interactive/portrait-reveal';
import { cn } from '@/lib/cn';

const DotMatrixCanvas = dynamic(
  () =>
    import('@/components/interactive/dot-matrix-canvas').then(
      (m) => m.DotMatrixCanvas
    ),
  { ssr: false }
);

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const PRIMARY_MARQUEE_ITEMS = Array.from({ length: 8 }, () => profile.name);

const SECONDARY_BASE_ITEMS = [
  profile.role,
  profile.degree,
  "LPU-Cavite '28",
  'Web & Mobile',
];

const SECONDARY_MARQUEE_ITEMS = Array.from(
  { length: 4 },
  () => SECONDARY_BASE_ITEMS
).flat();

function HeroInfoItem({
  label,
  Icon,
  align = 'left',
}: {
  label: string;
  Icon: LucideIcon;
  align?: 'left' | 'right';
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-hairline)]/80 bg-[var(--bg-canvas)]/80 px-2.5 py-1 text-[13px] font-medium leading-[1.35] backdrop-blur-xs md:gap-2.5 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none',
        align === 'right' && 'md:flex-row-reverse md:text-right'
      )}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={1.65}
        className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
      />
      <span className="whitespace-nowrap text-[var(--fg-primary)]">{label}</span>
    </div>
  );
}

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setHasScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const enterProps = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.32, ease: EASE_OUT, delay },
      };

  return (
    <section
      id="hero"
      className="relative flex min-h-[clamp(640px,100vh,960px)] w-full flex-col justify-between overflow-x-clip pt-24 pb-0 md:max-h-[960px] md:pt-28"
      aria-labelledby="hero-heading"
    >
      <h1 id="hero-heading" className="sr-only">
        {profile.headline}
      </h1>

      {/* Fine archival / film grain texture */}
      <div aria-hidden="true" className="bg-film-grain pointer-events-none absolute inset-0 z-0" />

      {/* Dynamic Wave + Pointer Ripple Dot-Matrix Background */}
      <DotMatrixCanvas className="z-0" />

      {/* Background Dual Text Marquees (true full-bleed edge-to-edge) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[18%] z-10 w-full select-none overflow-hidden py-4 md:top-[20%]"
      >
        <div className="mx-auto mb-1.5 w-full max-w-[1440px] px-4 sm:mb-2 sm:px-6 lg:px-10">
          <p className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-secondary)] sm:text-[15px]">
            Hello World! I&apos;m
          </p>
        </div>

        {/* Row 1: Giant Name Marquee */}
        <div className="flex w-max animate-marquee-left items-center will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {PRIMARY_MARQUEE_ITEMS.map((item, idx) => (
                <div key={`${dup}-${idx}`} className="flex items-center">
                  <span className="whitespace-nowrap px-4 text-[clamp(2.75rem,8vw,6.75rem)] font-light leading-[0.95] tracking-[-0.035em] text-[var(--accent)] sm:px-5">
                    {item}
                  </span>
                  <span className="mx-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]/35 sm:mx-3 sm:h-2.5 sm:w-2.5" />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Row 2: Secondary Role / Credentials Marquee (opposite direction) */}
        <div className="mt-2 flex w-max animate-marquee-right items-center will-change-transform sm:mt-2.5">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {SECONDARY_MARQUEE_ITEMS.map((item, idx) => (
                <div key={`${dup}-${idx}`} className="flex items-center">
                  <span className="whitespace-nowrap px-3 text-[clamp(0.95rem,1.5vw,1.25rem)] font-normal tracking-[-0.015em] text-[var(--fg-secondary)]/90 sm:px-4">
                    {item}
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--fg-muted)]/50" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Absolute Center-Bottom Portrait + Bottom-Up Organic Dot-Matrix Reveal */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center">
        <div className="relative flex translate-x-[2.5%] justify-center">
          <PortraitReveal
            src={profile.portraitUrl}
            alt={`Portrait of ${profile.name}`}
            className="h-[52svh] min-h-[360px] max-h-[80vh] w-auto max-w-full bg-transparent object-contain object-bottom select-none md:h-[clamp(480px,80vh,760px)] md:min-h-[480px]"
          />
        </div>
      </div>

      {/* Bottom Left & Right Corner Info (Text + Icons) */}
      <motion.div
        {...enterProps(0.12)}
        className="pointer-events-none relative z-30 mx-auto mt-auto flex w-full max-w-[1440px] flex-col justify-between gap-2 px-4 pb-22 sm:px-6 sm:pb-24 md:flex-row md:items-end md:pb-9 lg:px-10"
      >
        <div className="flex flex-col items-start gap-2">
          <HeroInfoItem label={profile.availability.label} Icon={Briefcase} />
          <HeroInfoItem label={profile.location} Icon={MapPin} />
        </div>

        <div className="flex flex-col items-start gap-2 md:items-end">
          <HeroInfoItem label={profile.role} Icon={Code2} align="right" />
          <HeroInfoItem
            label={`${profile.degree}, LPU - Cavite`}
            Icon={GraduationCap}
            align="right"
          />
        </div>
      </motion.div>

      {/* Centered Rounded Explore More Button (hides on scroll) */}
      <motion.div
        {...enterProps(0.16)}
        className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex justify-center md:bottom-8"
      >
        <Link
          href="/#about"
          aria-hidden={hasScrolled}
          tabIndex={hasScrolled ? -1 : 0}
          className={cn(
            'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/92 pl-4 pr-3.5 font-mono text-xs font-medium text-[var(--fg-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-8px_rgba(0,0,0,0.22)] backdrop-blur-xs [-webkit-tap-highlight-color:transparent] transition-[opacity,transform,background-color,border-color,color] duration-200 ease-[var(--ease-out)] hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] active:scale-[0.97] md:h-10 md:min-h-10',
            hasScrolled
              ? 'pointer-events-none translate-y-2 opacity-0'
              : 'pointer-events-auto translate-y-0 opacity-100'
          )}
        >
          <span>Explore More</span>
          <ArrowDown
            aria-hidden="true"
            strokeWidth={1.75}
            className="animate-arrow-down h-3.5 w-3.5"
          />
        </Link>
      </motion.div>
    </section>
  );
}
