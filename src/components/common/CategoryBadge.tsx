import { CATEGORY_COLORS } from '@/data/categories';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

export interface CategoryBadgeProps {
  category: Category;
  className?: string;
  withDot?: boolean;
}

export function CategoryBadge({ category, className, withDot = true }: CategoryBadgeProps) {
  const color = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Other;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-mono text-[10px] lowercase leading-4 text-muted-foreground',
        className
      )}
    >
      {withDot ? (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-[1px]"
          style={{ backgroundColor: color }}
        />
      ) : null}
      {category}
    </span>
  );
}
