import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/button';
import { copyToClipboard } from '@/lib/clipboard';
import { useToast } from './toast';

export interface CopyButtonProps {
  value: string;
  label?: string;
  successMessage?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  iconOnly?: boolean;
  disabled?: boolean;
  onCopied?: () => void;
}

export function CopyButton({
  value,
  label = 'Copy',
  successMessage = 'Copied to clipboard',
  variant = 'outline',
  size = 'sm',
  className,
  iconOnly = false,
  disabled = false,
  onCopied,
}: CopyButtonProps) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyToClipboard(value);
    if (!ok) {
      toast({
        title: 'Could not copy',
        description: 'Your browser blocked clipboard access. Select the text and copy manually.',
        variant: 'error',
      });
      return;
    }

    setCopied(true);
    toast({ title: successMessage, variant: 'success' });
    onCopied?.();
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  const Icon = copied ? Check : Copy;

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      disabled={disabled || !value}
      className={className}
      aria-label={iconOnly ? label : undefined}
    >
      <Icon className="h-3.5 w-3.5" />
      {iconOnly ? null : <span>{copied ? 'Copied' : label}</span>}
    </Button>
  );
}
