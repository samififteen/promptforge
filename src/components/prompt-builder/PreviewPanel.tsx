import { FlaskConical } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/common/CopyButton';
import { PromptTextView } from '@/components/common/PromptTextView';
import { applyVariables, estimateTokens, unfilledVariables } from '@/utils/variables';

export interface PreviewPanelProps {
  content: string;
  values: Record<string, string>;
  onOpenPlayground: () => void;
}

export function PreviewPanel({ content, values, onOpenPlayground }: PreviewPanelProps) {
  const finalPrompt = applyVariables(content, values);
  const missing = unfilledVariables(content, values);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
        <div>
          <p className="text-xs font-medium text-foreground">Live preview</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            Variables are replaced with the values you enter.
          </p>
        </div>
        <Badge variant={missing.length ? 'warning' : 'success'} className="shrink-0">
          {missing.length ? `${missing.length} unfilled` : 'Ready'}
        </Badge>
      </div>

      <div className="scrollbar-slim max-h-[440px] min-h-[180px] overflow-y-auto bg-background/30 p-4">
        <PromptTextView
          content={content}
          values={values}
          emptyLabel="Start writing a prompt and the final version will appear here."
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
        <span className="font-mono text-[10px] text-muted-foreground">
          {finalPrompt.length} chars · ≈{estimateTokens(finalPrompt)} tokens
        </span>
        <div className="flex items-center gap-1.5">
          <CopyButton
            value={finalPrompt}
            label="Copy"
            size="sm"
            successMessage="Final prompt copied"
          />
          <Button size="sm" variant="secondary" onClick={onOpenPlayground}>
            <FlaskConical className="h-3.5 w-3.5" />
            Test
          </Button>
        </div>
      </div>
    </Card>
  );
}
