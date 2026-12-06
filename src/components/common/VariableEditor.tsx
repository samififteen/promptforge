import { useId } from 'react';
import { Input, Label } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { extractVariableNames } from '@/utils/variables';

export interface VariableEditorProps {
  content: string;
  values: Record<string, string>;
  onChange: (values: Record<string, string>) => void;
  className?: string;
  emptyHint?: string;
}

export function VariableEditor({
  content,
  values,
  onChange,
  className,
  emptyHint = 'Add a variable such as {{topic}} to the prompt and it will appear here.',
}: VariableEditorProps) {
  const idPrefix = useId();
  const names = extractVariableNames(content);

  if (names.length === 0) {
    return (
      <div
        className={cn(
          'rounded-lg border border-dashed border-border/80 bg-muted/20 px-3 py-3 text-[11px] leading-relaxed text-muted-foreground',
          className
        )}
      >
        {emptyHint}
      </div>
    );
  }

  return (
    <div className={cn('grid gap-3 sm:grid-cols-2', className)}>
      {names.map((name) => {
        const inputId = `${idPrefix}-${name}`;
        const filled = Boolean(values[name]?.trim());
        return (
          <div key={name} className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={inputId} className="font-mono text-[11px] text-foreground/80">
                {`{{${name}}}`}
              </Label>
              {!filled ? (
                <span className="text-[10px] text-warning/90">empty</span>
              ) : null}
            </div>
            <Input
              id={inputId}
              value={values[name] ?? ''}
              onChange={(event) => onChange({ ...values, [name]: event.target.value })}
              placeholder={`Value for ${name}`}
              className="h-9 text-[13px]"
            />
          </div>
        );
      })}
    </div>
  );
}
