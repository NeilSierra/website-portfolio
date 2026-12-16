import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { profile } from '@/data/profile';
import { FooterSpectrumBg } from '@/components/interactive/footer-spectrum-bg';
import { SocialIcon } from '@/components/ui/social-icon';

export function SwissFooter() {
  return (
    <footer className="deferred-section relative overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <FooterSpectrumBg />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[var(--fg-primary)]">
            {profile.name} · {profile.role}
          </p>
          <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)]">
            <MapPin aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
            <span>
              {profile.location} · {profile.timezone} · {profile.university}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {profile.socials.map((social) => (
            <Link
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex min-h-11 items-center gap-2 font-mono text-xs font-medium text-[var(--fg-secondary)] [-webkit-tap-highlight-color:transparent] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <SocialIcon
                label={social.label}
                className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)] transition-colors group-hover:text-[var(--accent)]"
              />
              <span>{social.label}</span>
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.75}
                className="h-3 w-3 text-[var(--fg-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
              />
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
