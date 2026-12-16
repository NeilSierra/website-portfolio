'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Command } from 'cmdk';
import {
  ArrowUpRight,
  Copy,
  FileText,
  FolderKanban,
  Moon,
  Navigation,
  Search,
  Sun,
} from 'lucide-react';
import { toast } from 'sonner';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('portfolio:open-cmdk', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('portfolio:open-cmdk', onOpenEvent);
    };
  }, []);

  if (!open) return null;

  const navigateTo = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const openExternal = (href: string) => {
    setOpen(false);
    window.open(href, '_blank', 'noopener,noreferrer');
  };

  const copyEmail = async () => {
    setOpen(false);
    try {
      await navigator.clipboard.writeText(profile.email);
      toast.success('Email copied to clipboard', { description: profile.email });
    } catch {
      toast.error('Unable to copy email', { description: profile.email });
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[14vh] backdrop-blur-xs"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-[12px] border border-transparent bg-[var(--bg-surface)] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35),0_0_0_1px_var(--border-hairline)]"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Command Palette" loop>
          <div className="flex items-center gap-2.5 border-b border-[var(--border-hairline)] px-4">
            <Search aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 text-[var(--fg-muted)]" />
            <Command.Input
              autoFocus
              placeholder="Jump to section, project, or action..."
              className="h-12 w-full bg-transparent text-sm text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] focus:outline-none"
            />
            <kbd className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[340px] overflow-y-auto p-2 overscroll-contain">
            <Command.Empty className="py-8 text-center font-mono text-xs text-[var(--fg-muted)]">
              No matching commands found.
            </Command.Empty>

            <Command.Group
              heading="Navigation"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-[var(--fg-muted)]"
            >
              {[
                { label: '01 // Hero & Availability', href: '/#hero' },
                { label: '02 // About Me (Bio, Hobbies & GitHub)', href: '/#about' },
                { label: '03 // Selected Projects', href: '/#projects' },
                { label: '04 // Experience, Awards & Certifications', href: '/#experience' },
                { label: '05 // Technical Capabilities', href: '/#skills' },
                { label: '06 // Hire Me & Contact', href: '/#contact' },
              ].map((item) => (
                <Command.Item
                  key={item.href}
                  value={item.label}
                  onSelect={() => navigateTo(item.href)}
                  className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[6px] px-2.5 text-sm text-[var(--fg-primary)] data-[selected=true]:bg-[var(--bg-subtle)] data-[selected=true]:text-[var(--accent)]"
                >
                  <Navigation aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Projects"
              className="mt-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-[var(--fg-muted)]"
            >
              {projects.map((project) => (
                <Command.Item
                  key={project.slug}
                  value={`${project.title} ${project.category} ${project.stack.join(' ')}`}
                  onSelect={() => navigateTo(`/projects/${project.slug}`)}
                  className="flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-[6px] px-2.5 text-sm text-[var(--fg-primary)] data-[selected=true]:bg-[var(--bg-subtle)] data-[selected=true]:text-[var(--accent)]"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <FolderKanban aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{project.title}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                    {project.category}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Quick Actions"
              className="mt-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-[var(--fg-muted)]"
            >
              <Command.Item
                value="Copy Email neilsierra.dev@gmail.com"
                onSelect={copyEmail}
                className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[6px] px-2.5 text-sm text-[var(--fg-primary)] data-[selected=true]:bg-[var(--bg-subtle)] data-[selected=true]:text-[var(--accent)]"
              >
                <Copy aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                <span>Copy Email ({profile.email})</span>
              </Command.Item>
              <Command.Item
                value="Download Resume PDF"
                onSelect={() => openExternal(profile.resumeUrl)}
                className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[6px] px-2.5 text-sm text-[var(--fg-primary)] data-[selected=true]:bg-[var(--bg-subtle)] data-[selected=true]:text-[var(--accent)]"
              >
                <FileText aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                <span>View / Download Resume PDF</span>
              </Command.Item>
              <Command.Item
                value="Toggle Light Dark Theme Mode"
                onSelect={toggleTheme}
                className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[6px] px-2.5 text-sm text-[var(--fg-primary)] data-[selected=true]:bg-[var(--bg-subtle)] data-[selected=true]:text-[var(--accent)]"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Moon aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>Toggle Light / Dark Mode</span>
              </Command.Item>
              {profile.socials.slice(0, 2).map((social) => (
                <Command.Item
                  key={social.label}
                  value={`Open ${social.label} ${social.handle}`}
                  onSelect={() => openExternal(social.href)}
                  className="flex min-h-10 cursor-pointer items-center justify-between gap-2.5 rounded-[6px] px-2.5 text-sm text-[var(--fg-primary)] data-[selected=true]:bg-[var(--bg-subtle)] data-[selected=true]:text-[var(--accent)]"
                >
                  <span className="flex items-center gap-2.5">
                    <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                    <span>Open {social.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[var(--fg-muted)]">{social.handle}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
