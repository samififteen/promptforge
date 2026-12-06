import { Link } from 'react-router-dom';
import { Pencil, Star } from 'lucide-react';
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { CategoryBadge } from '@/components/common/CategoryBadge';
import { CopyButton } from '@/components/common/CopyButton';
import { PromptTextView } from '@/components/common/PromptTextView';
import { useToast } from '@/components/common/toast';
import { usePrompts } from '@/hooks/useStore';
import { registerUsage, toggleFavorite } from '@/services/promptService';
import { logActivity } from '@/services/activityService';
import { targetModelLabel } from '@/data/models';
import { relativeTime } from '@/utils/format';
import type { Prompt } from '@/types';

export interface PromptPreviewDialogProps {
  prompt: Prompt | null;
  onClose: () => void;
}

export function PromptPreviewDialog({ prompt, onClose }: PromptPreviewDialogProps) {
  const toast = useToast();
  const prompts = usePrompts();
  const livePrompt = prompt
    ? (prompts.find((item) => item.id === prompt.id) ?? prompt)
    : null;

  const handleFavorite = () => {
    if (!livePrompt) return;
    const next = toggleFavorite(livePrompt.id);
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

  return (
    <Dialog
      open={Boolean(prompt)}
      onOpenChange={(open) => (!open ? onClose() : undefined)}
      className="max-w-2xl"
    >
      {livePrompt ? (
        <>
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-2 pr-6">
              <CategoryBadge category={livePrompt.category} />
              <span className="text-[10px] text-muted-foreground">
                Updated {relativeTime(livePrompt.updatedAt)}
              </span>
            </div>
            <DialogTitle className="mt-2 text-lg leading-snug">{livePrompt.title}</DialogTitle>
            {livePrompt.description ? (
              <DialogDescription>{livePrompt.description}</DialogDescription>
            ) : null}
          </DialogHeader>

          <DialogBody className="space-y-4">
            <div className="scrollbar-slim max-h-[42vh] overflow-y-auto rounded-lg border border-border bg-background p-4">
              <PromptTextView content={livePrompt.content} />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span className="rounded-md border border-border bg-secondary/50 px-2 py-0.5">
                Target: {targetModelLabel(livePrompt.model)}
              </span>
              <span className="rounded-md border border-border bg-secondary/50 px-2 py-0.5">
                Used {livePrompt.usageCount} times
              </span>
              {livePrompt.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border px-2 py-0.5 text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </DialogBody>

          <DialogFooter className="justify-between gap-3">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleFavorite}
                className={livePrompt.favorite ? 'text-warning' : ''}
              >
                <Star
                  className={livePrompt.favorite ? 'h-3.5 w-3.5 fill-current' : 'h-3.5 w-3.5'}
                />
                {livePrompt.favorite ? 'Favorited' : 'Favorite'}
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/builder?id=${livePrompt.id}`}
                onClick={onClose}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
              <CopyButton
                value={livePrompt.content}
                label="Copy prompt"
                successMessage="Prompt copied"
                onCopied={() => registerUsage(livePrompt.id)}
              />
            </div>
          </DialogFooter>
        </>
      ) : null}
    </Dialog>
  );
}
