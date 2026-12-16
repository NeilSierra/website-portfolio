import * as React from 'react';
import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent)] text-[var(--accent-fg)] border border-transparent hover:bg-[var(--accent-hover)]',
  secondary:
    'bg-[var(--bg-surface)] text-[var(--fg-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]',
  ghost:
    'bg-transparent text-[var(--fg-secondary)] border border-transparent hover:bg-[var(--bg-subtle)] hover:text-[var(--fg-primary)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-sm',
  lg: 'min-h-12 px-5 text-base',
};

export const buttonBaseClass =
  'inline-flex items-center justify-center gap-2 rounded-[8px] font-medium whitespace-nowrap select-none cursor-pointer transition-[transform,background-color,border-color,color] duration-[120ms] ease-[var(--ease-out)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50';

export function getButtonClassName({
  variant = 'primary',
  size = 'md',
  hasLeadingIcon = false,
  hasTrailingIcon = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  hasLeadingIcon?: boolean;
  hasTrailingIcon?: boolean;
  className?: string;
}) {
  return cn(
    buttonBaseClass,
    variantClasses[variant],
    sizeClasses[size],
    // Optical icon-side padding adjustment (-2px on icon side)
    hasLeadingIcon && size === 'md' && 'pl-[14px]',
    hasTrailingIcon && size === 'md' && 'pr-[14px]',
    hasLeadingIcon && size === 'sm' && 'pl-[10px]',
    hasTrailingIcon && size === 'sm' && 'pr-[10px]',
    className
  );
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      leadingIcon,
      trailingIcon,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={getButtonClassName({
          variant,
          size,
          hasLeadingIcon: Boolean(leadingIcon),
          hasTrailingIcon: Boolean(trailingIcon),
          className,
        })}
        {...props}
      >
        {leadingIcon}
        {children}
        {trailingIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
