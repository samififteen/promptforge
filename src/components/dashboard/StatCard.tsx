import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  hint?: string;
  className?: string;
  delay?: number;
}

export function StatCard({ label, value, icon: Icon, hint, className, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay }}
      className={cn('rounded-lg border border-border bg-card p-4', className)}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[10px] lowercase text-muted-foreground">{label}</p>
        <Icon className="h-3.5 w-3.5 text-muted-foreground/60" />
      </div>
      <p className="mt-3 text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">{hint}</p>
      ) : null}
    </motion.div>
  );
}
