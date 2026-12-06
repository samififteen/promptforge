import { History, RotateCcw } from 'lucide-react';
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDateTime, relativeTime } from '@/utils/format';
import type { PromptVersion } from '@/types';

export interface HistoryPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versions: PromptVersion[];
  onRestore: (version: PromptVersion) => void;
}

export function HistoryPanel({ open, onOpenChange, versions, onRestore }: HistoryPanelProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      className="max-w-2xl"
      label="Prompt version history"
    >
      <DialogHeader>
        <DialogTitle>Version history</DialogTitle>
        <DialogDescription>
          Each saved content change keeps the previous version. The 20 most recent snapshots are
          stored locally.
        </DialogDescription>
      </DialogHeader>

      <DialogBody className="space-y-3">
        {versions.length === 0 ? (
          <EmptyState
            icon={History}
            title="No versions yet"
            description="Edit the prompt content and save it once to create the first snapshot."
            compact
          />
        ) : (
          versions.map((version) => (
            <div
              key={version.id}
              className="rounded-lg border border-border bg-background p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-foreground">
                    {version.title || 'Untitled prompt'}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {formatDateTime(version.createdAt)} · {relativeTime(version.createdAt)}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => onRestore(version)}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore
                </Button>
              </div>
              <p className="mt-2.5 line-clamp-4 whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-muted-foreground">
                {version.content}
              </p>
            </div>
          ))
        )}
      </DialogBody>

      <DialogFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
