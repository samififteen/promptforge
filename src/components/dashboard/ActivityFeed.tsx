import { Link } from 'react-router-dom';
import {
  Copy,
  FlaskConical,
  LayoutTemplate,
  PenLine,
  Save,
  Star,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Activity, ActivityType } from '@/types';
import { relativeTime } from '@/utils/format';
import { cn } from '@/lib/utils';

const ICONS: Record<ActivityType, { icon: LucideIcon; className: string }> = {
  created: { icon: PenLine, className: 'text-primary' },
  updated: { icon: Save, className: 'text-foreground/70' },
  improved: { icon: Wand2, className: 'text-primary' },
  run: { icon: FlaskConical, className: 'text-success' },
  duplicated: { icon: Copy, className: 'text-muted-foreground' },
  deleted: { icon: Trash2, className: 'text-destructive' },
  favorite: { icon: Star, className: 'text-warning' },
  imported: { icon: Upload, className: 'text-success' },
  template: { icon: LayoutTemplate, className: 'text-muted-foreground' },
};

export interface ActivityFeedProps {
  items: Activity[];
  limit?: number;
  showLinks?: boolean;
}

export function ActivityFeed({ items, limit = 6, showLinks = true }: ActivityFeedProps) {
  const visible = items.slice(0, limit);

  return (
    <ol className="space-y-3">
      {visible.map((item) => {
        const meta = ICONS[item.type] ?? ICONS.updated;
        const Icon = meta.icon;
        const content = (
          <>
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-border bg-background',
                meta.className
              )}
            >
              <Icon className="h-3 w-3" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] leading-snug text-foreground/90">
                {item.message}
              </span>
              <span className="mt-0.5 block font-mono text-[9.5px] text-muted-foreground">
                {relativeTime(item.createdAt)}
              </span>
            </span>
          </>
        );

        return (
          <li key={item.id}>
            {showLinks && item.promptId ? (
              <Link
                to={`/builder?id=${item.promptId}`}
                className="flex items-start gap-2.5 rounded-sm p-1 transition-colors hover:bg-accent/40"
              >
                {content}
              </Link>
            ) : (
              <div className="flex items-start gap-2.5 p-1">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
