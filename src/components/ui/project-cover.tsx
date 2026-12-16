import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { Project } from '@/data/projects';

interface ProjectCoverProps {
  project?: Pick<Project, 'index' | 'title' | 'category' | 'status' | 'coverImage' | 'stack'>;
  priority?: boolean;
  className?: string;
}

export function ProjectCover({ className }: ProjectCoverProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-dot-matrix relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-[8px] bg-[var(--bg-subtle)] outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10',
        className
      )}
    >
      <ImageIcon
        strokeWidth={1.35}
        className="h-6 w-6 text-[var(--fg-muted)]/60"
      />
    </div>
  );
}
