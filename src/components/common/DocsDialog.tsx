import { Link } from 'react-router-dom';
import { ArrowUpRight, KeyRound, Keyboard, ShieldCheck, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge, Kbd } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface DocsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DocsDialog({ open, onOpenChange }: DocsDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      className="max-w-2xl"
      label="PromptForge documentation"
    >
      <DialogHeader>
        <DialogTitle>PromptForge documentation</DialogTitle>
        <DialogDescription>
          A short guide to building, improving and testing prompts locally.
        </DialogDescription>
      </DialogHeader>

      <DialogBody className="space-y-7 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Getting started
          </h3>
          <p>
            Start from the <Link to="/builder" className="text-primary hover:underline">Prompt Builder</Link>{' '}
            or pick a template and edit it. Wrap dynamic parts in double braces —{' '}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">{'{{topic}}'}</code>{' '}
            — and PromptForge turns them into fillable fields with a live preview.
          </p>
          <p>
            Save prompts with <Kbd>Ctrl</Kbd> <span className="text-muted-foreground/50">/</span>{' '}
            <Kbd>⌘</Kbd> + <Kbd>S</Kbd>. Everything is stored in this browser, so no account is
            required.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <KeyRound className="h-4 w-4 text-primary" />
            Connecting Groq
          </h3>
          <p>
            Create a free API key at{' '}
            <a
              href="https://console.groq.com/keys"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              console.groq.com/keys <ArrowUpRight className="h-3 w-3" />
            </a>
            , then add it to a <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">.env</code>{' '}
            file in the project root:
          </p>
          <pre className="overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 font-mono text-[11px] text-foreground">{`# .env (git-ignored)
GROQ_API_KEY=gsk_your_key_here`}</pre>
          <p>
            Restart the dev server. The key is read by the local API proxy in{' '}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">server/</code>{' '}
            and never reaches browser code. Without a key, AI actions fail honestly instead of
            inventing a response.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Keyboard className="h-4 w-4 text-primary" />
            Keyboard shortcuts
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {[
              ['Save prompt (Builder)', ['⌘', 'S']],
              ['Run prompt (Playground)', ['⌘', '↵']],
              ['Copy prompt', ['⌘', '⇧', 'C']],
              ['Close dialog', ['Esc']],
            ].map(([label, keys]) => (
              <li key={label as string} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card/40 px-3 py-2">
                <span className="text-xs text-muted-foreground">{label as string}</span>
                <span className="flex gap-1">
                  {(keys as string[]).map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Data &amp; privacy
          </h3>
          <p>
            Prompts, activity and test runs live in localStorage in this browser. Export a JSON
            backup from Settings before clearing site data. Prompt text is only sent to Groq when
            you explicitly run an AI action.
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <Badge variant="success">Local-first</Badge>
            <Badge variant="outline">No tracking</Badge>
            <Badge variant="outline">Key stays server-side</Badge>
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">Deployment</h3>
          <p>
            Run <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">npm run build</code>{' '}
            then <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">npm start</code>.
            The included Node server serves the built SPA and proxies AI requests so the key stays
            private. Static hosts need their own equivalent proxy.
          </p>
        </section>
      </DialogBody>

      <DialogFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
