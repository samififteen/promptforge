import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export interface LogoProps {
  to?: string;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

export function Logo({ to = '/dashboard', compact = false, onClick, className }: LogoProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="PromptForge home"
      className={cn('group inline-flex items-center gap-2.5', className)}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-border bg-card text-primary transition-colors group-hover:border-primary/50">
        <svg
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="square"
          aria-hidden="true"
        >
          <path d="M8 4H4v16h4" />
          <path d="M16 4h4v16h-4" />
          <path d="M13.6 4 10.4 20" />
        </svg>
      </span>
      {compact ? null : (
        <span className="text-[14px] font-semibold tracking-[-0.025em] text-foreground">
          promptforge
        </span>
      )}
    </Link>
  );
}
