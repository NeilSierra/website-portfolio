import Link from 'next/link';
import { ArrowUpRight, Briefcase, FileText, Mail, MapPin } from 'lucide-react';
import { profile } from '@/data/profile';
import { CopyEmailButton } from '@/components/interactive/copy-email-button';
import { RevealCard } from '@/components/interactive/reveal-card';
import { ScrambleText } from '@/components/interactive/scramble-text';
import { StaticShapesBackground } from '@/components/interactive/static-shapes-bg';
import { SocialIcon } from '@/components/ui/social-icon';
import { cn } from '@/lib/cn';

const CONTACT_BUTTON_CLASS =
  'group inline-flex min-h-11 items-center justify-between gap-2.5 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-3.5 text-sm font-medium text-[var(--fg-primary)] cursor-pointer [-webkit-tap-highlight-color:transparent] transition-[transform,border-color,color,background-color] duration-150 ease-[var(--ease-out)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]';

export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative py-16 md:py-24"
      aria-labelledby="contact-heading"
    >
      <StaticShapesBackground />

      <div className="relative mx-auto w-full max-w-3xl">
        {/* Masthead */}
        <div className="mb-6">
          <h2
            id="contact-heading"
            className="text-[clamp(2rem,3.6vw,3rem)] font-light leading-[0.98] tracking-[-0.035em] text-[var(--fg-primary)]"
          >
            <ScrambleText text="Contact me" />
          </h2>
          <p className="mt-2 max-w-[54ch] text-sm leading-[1.6] text-[var(--fg-secondary)] sm:text-[15px]">
            Open to software engineering internships, junior full-stack roles, and select freelance or contract work.
          </p>
        </div>

        {/* Centered Architectural Contact Frame */}
        <RevealCard className="card-surface-gradient relative rounded-[10px] border border-[var(--border-hairline)] backdrop-blur-xs">
          {/* Outer Corner Registration Crosshairs */}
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

          {/* Availability & Location Band */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-6 py-4 sm:px-8">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[var(--fg-primary)]">
              <Briefcase aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{profile.availability.label}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.04em] text-[var(--fg-muted)]">
              <MapPin aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>{profile.location} · {profile.timezone}</span>
            </span>
          </div>

          {/* Direct Email & Resume */}
          <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="p-6 sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                Direct Email
              </p>
              <div className="mt-3 flex flex-col gap-2.5">
                <CopyEmailButton
                  fullWidth
                  className={cn(CONTACT_BUTTON_CLASS, 'justify-start px-3.5 pl-3.5')}
                />
                <Link
                  href={`mailto:${profile.email}`}
                  className={cn(CONTACT_BUTTON_CLASS, 'w-full justify-start')}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Mail
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="h-4 w-4 text-[var(--fg-muted)] transition-colors duration-150 group-hover:text-[var(--accent)]"
                    />
                    <span>Open Mail App</span>
                  </span>
                </Link>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                Resume
              </p>
              <div className="mt-3">
                <Link
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(CONTACT_BUTTON_CLASS, 'w-full')}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FileText
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="h-4 w-4 text-[var(--fg-muted)] transition-colors duration-150 group-hover:text-[var(--accent)]"
                    />
                    <span>View / Download Resume</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-3.5 w-3.5 text-[var(--fg-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                  />
                </Link>
              </div>
            </div>
          </div>

          {/* Social Channels */}
          <div className="border-t border-[var(--border-hairline)] p-6 sm:px-8 sm:py-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-muted)]">
              Socials
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {profile.socials.map((social) => (
                <li key={social.label}>
                  <Link
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(CONTACT_BUTTON_CLASS, 'flex w-full')}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span className="text-[var(--fg-muted)] transition-colors duration-150 group-hover:text-[var(--accent)]">
                        <SocialIcon label={social.label} />
                      </span>
                      <span>{social.label}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="h-3.5 w-3.5 text-[var(--fg-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </RevealCard>
      </div>
    </section>
  );
}
