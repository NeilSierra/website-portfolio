'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award, FolderKanban, Layers, Mail, User, Wrench } from 'lucide-react';
import { profile } from '@/data/profile';
import { ThemeToggle } from '@/components/interactive/theme-toggle';
import { BrandLogo } from '@/components/ui/brand-logo';
import { cn } from '@/lib/cn';

const NAV_LINKS = [
  { id: 'about', label: 'About', href: '/#about', sectionId: 'about', Icon: User },
  { id: 'projects', label: 'Projects', href: '/#projects', sectionId: 'projects', Icon: FolderKanban },
  { id: 'experience', label: 'Experience & Awards', href: '/#experience', sectionId: 'experience', Icon: Award },
  { id: 'skills', label: 'Skills', href: '/#skills', sectionId: 'skills', Icon: Layers },
  { id: 'contact', label: 'Contact', href: '/#contact', sectionId: 'contact', Icon: Mail },
] as const;

const HEADER_ICON_BUTTON_CLASS =
  'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] duration-[120ms] ease-[var(--ease-out)] after:absolute after:-inset-1 after:content-[""] active:scale-[0.97] md:after:hidden';

const TOOLTIP_OPEN_DELAY_MS = 250;

export function SwissHeader() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const pillRef = useRef<HTMLDivElement>(null);
  const isWarmRef = useRef(false);
  const openTimerRef = useRef<number | null>(null);
  const coolTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isHome) return;

    const sectionIds = ['hero', 'about', 'projects', 'experience', 'skills', 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.4, 0.7] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
      if (coolTimerRef.current !== null) window.clearTimeout(coolTimerRef.current);
    };
  }, []);

  const getCursorOffset = (clientX: number, clientY: number) => {
    const pill = pillRef.current;
    if (!pill) return { x: 12, y: 14 };
    const rect = pill.getBoundingClientRect();
    return {
      x: clientX - rect.left + 12,
      y: clientY - rect.top + 14,
    };
  };

  const showTooltip = (label: string, x: number, y: number, immediate = false) => {
    if (coolTimerRef.current !== null) {
      window.clearTimeout(coolTimerRef.current);
      coolTimerRef.current = null;
    }
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }

    setCoords({ x, y });

    if (immediate || isWarmRef.current) {
      isWarmRef.current = true;
      setActiveLabel(label);
      return;
    }

    openTimerRef.current = window.setTimeout(() => {
      isWarmRef.current = true;
      setActiveLabel(label);
    }, TOOLTIP_OPEN_DELAY_MS);
  };

  const handlePointerMove = (label: string, e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const { x, y } = getCursorOffset(e.clientX, e.clientY);
    if (activeLabel !== null) {
      setCoords({ x, y });
      if (activeLabel !== label) setActiveLabel(label);
    } else {
      showTooltip(label, x, y);
    }
  };

  const handleFocus = (label: string, e: React.FocusEvent<HTMLElement>) => {
    if (!e.target.matches(':focus-visible')) return;
    const pill = pillRef.current;
    const targetRect = e.currentTarget.getBoundingClientRect();
    const pillRect = pill?.getBoundingClientRect();
    const x = pillRect ? targetRect.right - pillRect.left + 4 : 12;
    const y = pillRect ? targetRect.bottom - pillRect.top + 6 : 44;
    showTooltip(label, x, y, true);
  };

  const hideTooltip = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setActiveLabel(null);
    coolTimerRef.current = window.setTimeout(() => {
      isWarmRef.current = false;
    }, 300);
  };

  const handleSectionLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    hideTooltip();
    if (!isHome) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    const target = document.getElementById(sectionId);
    if (!target) return;

    e.preventDefault();
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    window.history.replaceState(null, '', `/#${sectionId}`);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 w-full px-4">
      {/* Top-left Work in Progress indicator (icon that expands on hover) */}
      <div
        tabIndex={0}
        role="status"
        aria-label="Work in Progress"
        className="group pointer-events-auto fixed top-[4.25rem] left-4 z-40 inline-flex h-9 items-center rounded-full border border-amber-500/60 bg-amber-400/20 px-2.5 font-mono text-[11px] font-semibold tracking-[0.04em] text-amber-900 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.45)] backdrop-blur-md transition-[background-color,border-color,padding,box-shadow] duration-200 ease-[var(--ease-out)] hover:border-amber-500 hover:bg-amber-400/28 hover:pr-3.5 focus-visible:border-amber-500 focus-visible:pr-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 md:top-4 dark:border-amber-400/55 dark:bg-amber-400/18 dark:text-amber-300 dark:shadow-[0_8px_24px_-8px_rgba(251,191,36,0.35)] dark:hover:border-amber-400 dark:hover:bg-amber-400/25"
      >
        <Wrench aria-hidden="true" strokeWidth={2} className="h-4 w-4 shrink-0" />
        <span className="grid grid-cols-[0fr] transition-[grid-template-columns,margin] duration-200 ease-[var(--ease-out)] group-hover:ml-2 group-hover:grid-cols-[1fr] group-focus-visible:ml-2 group-focus-visible:grid-cols-[1fr]">
          <span className="overflow-hidden whitespace-nowrap">Work in Progress</span>
        </span>
      </div>

      <div
        ref={pillRef}
        onPointerLeave={hideTooltip}
        className="swiss-header pointer-events-auto relative mx-auto flex h-12 w-fit items-center gap-1 rounded-full border border-[var(--border-hairline)] p-1.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.14)] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)]"
      >
        {/* Brand Logo */}
        <div
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') {
              const { x, y } = getCursorOffset(e.clientX, e.clientY);
              showTooltip('Home', x, y);
            }
          }}
          onPointerMove={(e) => handlePointerMove('Home', e)}
          onPointerLeave={hideTooltip}
          onFocus={(e) => handleFocus('Home', e)}
          onBlur={hideTooltip}
        >
          <Link
            href="/#hero"
            onClick={(e) => handleSectionLinkClick(e, 'hero')}
            aria-label={`${profile.shortName} · Home`}
            className={cn(
              HEADER_ICON_BUTTON_CLASS,
              'hover:bg-[var(--bg-subtle)]',
              isHome && activeSection === 'hero'
                ? 'text-[var(--accent)]'
                : 'text-[var(--fg-primary)] hover:text-[var(--accent)]'
            )}
          >
            <BrandLogo className="h-4 w-4" />
          </Link>
        </div>

        <span className="mx-1 h-4 w-px bg-[var(--border-hairline)]" aria-hidden="true" />

        {/* Icon-Only Section Navigation */}
        <nav aria-label="Primary navigation" className="flex items-center gap-1">
          {NAV_LINKS.map(({ label, href, sectionId, Icon }) => {
            const isCurrent = isHome && activeSection === sectionId;
            return (
              <div
                key={href}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') {
                    const { x, y } = getCursorOffset(e.clientX, e.clientY);
                    showTooltip(label, x, y);
                  }
                }}
                onPointerMove={(e) => handlePointerMove(label, e)}
                onPointerLeave={hideTooltip}
                onFocus={(e) => handleFocus(label, e)}
                onBlur={hideTooltip}
              >
                <Link
                  href={href}
                  onClick={(e) => handleSectionLinkClick(e, sectionId)}
                  aria-label={label}
                  className={cn(
                    HEADER_ICON_BUTTON_CLASS,
                    isCurrent
                      ? 'bg-[var(--bg-subtle)] text-[var(--accent)]'
                      : 'text-[var(--fg-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg-primary)]'
                  )}
                >
                  <Icon aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </nav>

        <span className="mx-1 h-4 w-px bg-[var(--border-hairline)]" aria-hidden="true" />

        {/* Theme Toggle */}
        <div
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') {
              const { x, y } = getCursorOffset(e.clientX, e.clientY);
              showTooltip('Toggle Theme', x, y);
            }
          }}
          onPointerMove={(e) => handlePointerMove('Toggle Theme', e)}
          onPointerLeave={hideTooltip}
          onFocus={(e) => handleFocus('Toggle Theme', e)}
          onBlur={hideTooltip}
        >
          <ThemeToggle
            className={cn(
              HEADER_ICON_BUTTON_CLASS,
              'border-transparent bg-transparent text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
            )}
          />
        </div>

        {/* Single Cursor-Following Tooltip (bottom-right of cursor) */}
        <span
          role="tooltip"
          aria-hidden={!activeLabel}
          style={{
            left: `${coords.x}px`,
            top: `${coords.y}px`,
          }}
          className={cn(
            'pointer-events-none absolute z-50 origin-top-left rounded-[6px] border border-transparent bg-[#0A0B0B] px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-[#F8F8F6] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.28)] transition-[opacity,transform,visibility] duration-[90ms] ease-[var(--ease-out)] dark:bg-[#FFFFFF] dark:text-[#0A0B0B]',
            activeLabel ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0'
          )}
        >
          {activeLabel ?? ''}
        </span>
      </div>
    </header>
  );
}
