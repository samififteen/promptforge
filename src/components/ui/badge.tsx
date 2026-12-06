import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'success' | 'warning';

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: 'border-primary/35 bg-primary/[0.08] text-primary',
  secondary: 'border-border bg-secondary text-secondary-foreground',
  outline: 'border-border bg-transparent text-muted-foreground',
  success: 'border-success/35 bg-success/[0.08] text-success',
  warning: 'border-warning/35 bg-warning/[0.08] text-warning',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-px font-mono text-[10px] leading-4',
        BADGE_VARIANTS[variant],
        className
      )}
      {...props}
    />
  );
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-sm bg-muted', className)}
      aria-hidden="true"
      {...props}
    />
  );
}

export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        'inline-flex items-center rounded-[3px] border border-border bg-secondary px-1.5 py-px font-mono text-[10px] text-muted-foreground',
        className
      )}
      {...props}
    />
  );
}
