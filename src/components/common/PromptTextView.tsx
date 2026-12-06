import { cn } from '@/lib/utils';
import { applyVariables, toSegments } from '@/utils/variables';

export interface PromptTextViewProps {
  content: string;
  values?: Record<string, string>;
  className?: string;
  emptyLabel?: string;
}

export function PromptTextView({
  content,
  values,
  className,
  emptyLabel = 'Nothing to preview yet.',
}: PromptTextViewProps) {
  const text = values ? applyVariables(content, values) : content;

  if (!text.trim()) {
    return (
      <p className={cn('text-sm italic text-muted-foreground/70', className)}>{emptyLabel}</p>
    );
  }

  const segments = toSegments(text);

  return (
    <div className={cn('prompt-content text-foreground/90', className)}>
      {segments.map((segment, index) =>
        segment.variable ? (
          <span
            key={`${segment.text}-${index}`}
            className="border-b border-dashed border-warning/70 text-warning"
            title={`Variable not filled: ${segment.variable}`}
          >
            {segment.text}
          </span>
        ) : (
          <span key={index}>{segment.text}</span>
        )
      )}
    </div>
  );
}
