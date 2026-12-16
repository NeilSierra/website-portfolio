import { cn } from '@/lib/cn';

interface SectionHeaderProps {
  title: string;
  description?: string;
  className?: string;
  titleClassName?: string;
}

export function SectionHeader({
  title,
  description,
  className,
  titleClassName,
}: SectionHeaderProps) {
  return (
    <div className={cn('mb-10 md:mb-12', className)}>
      <h2
        className={cn(
          'text-[clamp(1.5rem,2.5vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--fg-primary)]',
          titleClassName
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-3 max-w-2xl text-base leading-[1.6] text-[var(--fg-secondary)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
