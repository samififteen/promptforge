import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { toSegments } from '@/utils/variables';

const SAMPLE_PROMPTS = [
  `You are a senior product marketer.

Write a launch email for {{product}}, a {{category}} tool for {{audience}}.

Tone: {{tone}} — confident, specific, no hype.
Include one outcome-led subject line, three proof-backed benefits and a single call to action. Avoid claims we cannot support.`,
  `Act as a staff engineer reviewing a pull request in {{language}}.

Context: {{repository}} is a {{scale}} service. The change touches {{area}}.

Report only issues that could break production or confuse the next reader. For each: severity, exact location, why it matters and a minimal fix.`,
  `Explain {{concept}} to a {{audience}}.

Start with a one-sentence definition, then a concrete analogy, then where that analogy breaks. Finish with a worked example and a one-question self-check.`,
];

function useTypewriter(items: string[], speed = 12): string {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);

  useEffect(() => {
    const current = items[index];
    if (length < current.length) {
      const timer = window.setTimeout(() => setLength((value) => value + 2), speed);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % items.length);
      setLength(0);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [index, length, items, speed]);

  return items[index].slice(0, length);
}

export function HeroPreview() {
  const text = useTypewriter(SAMPLE_PROMPTS);
  const variables = Math.max(1, new Set(text.match(/\{\{[^}]+\}\}/g) ?? []).size);
  const lines = text.split('\n');
  const gutter = Math.max(9, lines.length);
  const segments = toSegments(text);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        to="/builder"
        aria-label="Open the Prompt Builder"
        className="group block overflow-hidden rounded-lg border border-border bg-card shadow-panel transition-colors hover:border-primary/40"
      >
        <div className="flex h-9 items-center justify-between border-b border-border px-3">
          <span className="flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-[1px] bg-primary" />
            builder / draft
          </span>
          <span className="font-mono text-[9px] text-muted-foreground/60">groq</span>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[9px] lowercase text-muted-foreground/70">title</p>
              <p className="mt-1 truncate text-[13px] font-medium text-foreground">
                Product launch email
              </p>
            </div>
            <span className="shrink-0 border border-border px-1.5 py-px font-mono text-[9px] lowercase text-muted-foreground">
              marketing
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-y border-border py-2 font-mono text-[9px] text-muted-foreground">
            <span>
              model <span className="text-foreground/70">claude-sonnet</span>
            </span>
            <span>
              vars <span className="text-foreground/70">{variables}</span>
            </span>
            <span>
              temp <span className="text-foreground/70">0.7</span>
            </span>
          </div>

          <div className="grid min-h-[188px] grid-cols-[22px_1fr] gap-3 pt-3 font-mono text-[11px] leading-[1.75]">
            <div className="select-none text-right text-muted-foreground/25" aria-hidden="true">
              {Array.from({ length: gutter }).map((_, index) => (
                <div key={index}>{index + 1}</div>
              ))}
            </div>
            <div className="min-w-0 whitespace-pre-wrap break-words text-foreground/80">
              {segments.map((segment, index) =>
                segment.variable ? (
                  <span
                    key={`${segment.text}-${index}`}
                    className="border-b border-dashed border-warning/70 text-warning"
                  >
                    {segment.text}
                  </span>
                ) : (
                  <span key={index}>{segment.text}</span>
                )
              )}
              <span className="ml-0.5 inline-block h-[13px] w-[6px] translate-y-[2px] animate-pulse bg-primary" />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border pt-2 font-mono text-[9px] text-muted-foreground">
            <span>
              {text.length} chars / {text ? text.trim().split(/\s+/).length : 0} words / ≈
              {Math.ceil(text.length / 4)} tok
            </span>
            <span className="text-primary">⌘ ↵ run</span>
          </div>
        </div>

        <div className="flex h-8 items-center justify-between border-t border-border px-3 font-mono text-[9px] text-muted-foreground">
          <span>local workspace</span>
          <span className="inline-flex items-center gap-1 text-muted-foreground/70 transition-colors group-hover:text-primary">
            open builder <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
