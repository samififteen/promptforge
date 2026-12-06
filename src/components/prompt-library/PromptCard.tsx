import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Cpu,
  Download,
  Eye,
  Files,
  MoreHorizontal,
  Pencil,
  Star,
  Trash2,
  Zap,
} from 'lucide-react';
import { CategoryBadge } from '@/components/common/CategoryBadge';
import { CopyButton } from '@/components/common/CopyButton';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/common/toast';
import { duplicatePrompt, registerUsage, toggleFavorite } from '@/services/promptService';
import { logActivity } from '@/services/activityService';
import { targetModelLabel } from '@/data/models';
import { downloadJson, slugify } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { Prompt } from '@/types';

export interface PromptCardProps {
  prompt: Prompt;
  onPreview: (prompt: Prompt) => void;
  onRequestDelete: (prompt: Prompt) => void;
}

export function PromptCard({ prompt, onPreview, onRequestDelete }: PromptCardProps) {
  const toast = useToast();
  const navigate = useNavigate();

  const handleFavorite = () => {
    const next = toggleFavorite(prompt.id);
    if (!next) return;
    logActivity(
      'favorite',
      `${next.favorite ? 'Favorited' : 'Unfavorited'}: ${next.title}`,
      next.id
    );
    toast({
      title: next.favorite ? 'Added to favorites' : 'Removed from favorites',
      variant: 'success',
    });
  };

  const handleDuplicate = () => {
    const copy = duplicatePrompt(prompt.id);
    if (!copy) return;
    logActivity('duplicated', `Duplicated prompt: ${prompt.title}`, copy.id);
    toast({ title: 'Prompt duplicated', description: copy.title, variant: 'success' });
  };

  const handleExport = () => {
    downloadJson(`${slugify(prompt.title)}.json`, prompt);
    toast({ title: 'Prompt exported', description: 'JSON file downloaded.', variant: 'success' });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="group flex flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/20"
    >
      <div className="flex items-start justify-between gap-2">
        <CategoryBadge category={prompt.category} />
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleFavorite}
            aria-pressed={prompt.favorite}
            aria-label={prompt.favorite ? 'Remove from favorites' : 'Add to favorites'}
            className={cn(
              'rounded-md p-1.5 transition-colors hover:bg-accent',
              prompt.favorite
                ? 'text-warning'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Star className={cn('h-3.5 w-3.5', prompt.favorite && 'fill-current')} />
          </button>
          <DropdownMenu
            label={`Actions for ${prompt.title}`}
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label="Prompt actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            }
            items={[
              { label: 'Preview', icon: Eye, onSelect: () => onPreview(prompt) },
              {
                label: 'Edit',
                icon: Pencil,
                onSelect: () => navigate(`/builder?id=${prompt.id}`),
              },
              { label: 'Duplicate', icon: Files, onSelect: handleDuplicate },
              { label: 'Export JSON', icon: Download, onSelect: handleExport },
              {
                label: 'Delete',
                icon: Trash2,
                destructive: true,
                onSelect: () => onRequestDelete(prompt),
              },
            ]}
          />
        </div>
      </div>

      <button type="button" onClick={() => onPreview(prompt)} className="mt-3 text-left">
        <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
          {prompt.title}
        </h3>
      </button>

      {prompt.description ? (
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
          {prompt.description}
        </p>
      ) : null}

      <div className="mt-3 rounded-sm border border-border bg-background p-2.5">
        <p className="line-clamp-4 whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-muted-foreground/85">
          {prompt.content}
        </p>
      </div>

      {prompt.tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1">
          {prompt.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-[2px] border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
          {prompt.tags.length > 3 ? (
            <span className="px-1 py-0.5 text-[10px] text-muted-foreground">
              +{prompt.tags.length - 3}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="flex-1" />

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex min-w-0 items-center gap-2.5 font-mono text-[10px] text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1 truncate">
            <Cpu className="h-3 w-3 shrink-0" />
            <span className="truncate">{targetModelLabel(prompt.model)}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Zap className="h-3 w-3" />
            {prompt.usageCount}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <CopyButton
            value={prompt.content}
            iconOnly
            label="Copy prompt"
            variant="ghost"
            size="icon-sm"
            successMessage="Prompt copied"
            onCopied={() => registerUsage(prompt.id)}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onPreview(prompt)}
            aria-label="Preview prompt"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
