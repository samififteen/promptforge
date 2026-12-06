import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  Code2,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  LayoutList,
  Lightbulb,
  ListChecks,
  Loader2,
  Microscope,
  Minimize2,
  Save,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { CopyButton } from '@/components/common/CopyButton';
import { useToast } from '@/components/common/toast';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge, Kbd } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/form';
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAIStatus } from '@/hooks/useAIStatus';
import { useSettings } from '@/hooks/useStore';
import { AIError, improvePrompt } from '@/services/aiService';
import { createPrompt } from '@/services/promptService';
import { logActivity } from '@/services/activityService';
import { CATEGORIES } from '@/data/categories';
import { GROQ_MODELS } from '@/data/models';
import { cn } from '@/lib/utils';
import { countWords, extractVariableNames } from '@/utils/variables';
import type { Category, ImproveAction, ImproveResult } from '@/types';

const ACTIONS: { id: ImproveAction; label: string; description: string; icon: LucideIcon }[] = [
  {
    id: 'clarity',
    label: 'Improve clarity',
    description: 'Remove vague wording and make every instruction testable.',
    icon: Sparkles,
  },
  {
    id: 'context',
    label: 'Add more context',
    description: 'Include the background, audience and constraints the model needs.',
    icon: FileText,
  },
  {
    id: 'detail',
    label: 'More detail',
    description: 'Expand requirements, output format and quality criteria.',
    icon: ListChecks,
  },
  {
    id: 'shorter',
    label: 'Make it shorter',
    description: 'Compress the prompt without losing a single requirement.',
    icon: Minimize2,
  },
  {
    id: 'structured',
    label: 'Structure it',
    description: 'Turn prose into Role, Task, Context, Constraints and Output sections.',
    icon: LayoutList,
  },
  {
    id: 'coding',
    label: 'Optimize for coding',
    description: 'Add language context, acceptance criteria and testing expectations.',
    icon: Code2,
  },
  {
    id: 'image',
    label: 'Optimize for images',
    description: 'Rewrite as a visual prompt with composition, light and style.',
    icon: ImageIcon,
  },
  {
    id: 'research',
    label: 'Optimize for research',
    description: 'Scope the question and require evidence, citations and trade-offs.',
    icon: Microscope,
  },
  {
    id: 'ambiguity',
    label: 'Fix ambiguity',
    description: 'Resolve conflicting requirements and state the assumptions.',
    icon: HelpCircle,
  },
];

function firstLine(text: string): string {
  const line = text.split('\n').find((item) => item.trim());
  return line ? line.trim().slice(0, 80) : '';
}

export function ImprovePage() {
  const location = useLocation();
  const toast = useToast();
  const { status } = useAIStatus();
  const settings = useSettings();

  const initial = (location.state ?? null) as
    | { content?: string; title?: string; promptId?: string }
    | null;

  const [content, setContent] = useState(initial?.content ?? '');
  const [action, setAction] = useState<ImproveAction>('clarity');
  const [model, setModel] = useState(() =>
    GROQ_MODELS.some((item) => item.id === settings.defaultModel)
      ? settings.defaultModel
      : GROQ_MODELS[0].id
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImproveResult | null>(null);

  const [saveOpen, setSaveOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [saveCategory, setSaveCategory] = useState<Category>('Other');

  const actionLabel = ACTIONS.find((item) => item.id === action)?.label ?? 'Improvement';
  const wordCount = countWords(content);
  const notConfigured = Boolean(status && !status.configured);

  const handleImprove = async () => {
    const trimmed = content.trim();
    if (!trimmed) {
      toast({
        title: 'Start with a prompt',
        description: 'Paste or write the prompt you want to improve.',
        variant: 'error',
      });
      return;
    }
    if (trimmed.length > 24_000) {
      toast({
        title: 'Prompt is too long',
        description: 'Keep it under 24,000 characters so the model has room to answer.',
        variant: 'error',
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await improvePrompt({ content: trimmed, action, model });
      setResult(data);
      logActivity(
        'improved',
        `Improved prompt (${actionLabel})`,
        initial?.promptId ?? null
      );
      toast({
        title: 'Prompt improved',
        description: 'Review the changes before saving the new version.',
        variant: 'success',
      });
    } catch (err) {
      const message =
        err instanceof AIError
          ? err.message
          : 'Something went wrong while improving the prompt. Your original is untouched.';
      setError(message);
      toast({ title: 'Improvement failed', description: message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const openSave = () => {
    if (!result) return;
    setSaveTitle(
      (initial?.title ?? '').trim() || firstLine(result.improved) || 'Improved prompt'
    );
    setSaveCategory('Other');
    setSaveOpen(true);
  };

  const handleSave = () => {
    if (!result) return;
    const title = saveTitle.trim();
    if (!title) {
      toast({ title: 'Add a title', description: 'Saved prompts need a name.', variant: 'error' });
      return;
    }

    const created = createPrompt({
      title,
      description: `AI-improved version · ${actionLabel}`,
      content: result.improved,
      category: saveCategory,
      tags: [],
      model: 'any',
    });
    logActivity('created', `Saved improved prompt: ${created.title}`, created.id);
    setSaveOpen(false);
    toast({
      title: 'Improved prompt saved',
      description: 'Open it from the library whenever you need it.',
      variant: 'success',
    });
  };

  return (
    <div>
      <PageHeader
        eyebrow="AI tools"
        title="Prompt Improver"
        description="Rewrite a prompt for a specific goal, compare it side by side with the original and keep the version that works."
        actions={
          <div className="flex items-center gap-2">
            {status ? (
              <Badge variant={status.configured ? 'success' : 'warning'}>
                {status.configured ? 'Groq connected' : 'Not configured'}
              </Badge>
            ) : null}
            <Link
              to="/settings"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              API settings
            </Link>
          </div>
        }
      />

      {notConfigured ? (
        <div className="mb-4 flex flex-col gap-3 rounded-lg border border-warning/30 bg-warning/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2.5">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <div>
              <p className="text-xs font-medium text-foreground">AI is not configured</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {status?.message ??
                  'Add GROQ_API_KEY to your .env file and restart the server to use the improver.'}
              </p>
            </div>
          </div>
          <Link
            to="/settings"
            className={buttonVariants({ variant: 'outline', size: 'sm', className: 'shrink-0' })}
          >
            Setup guide
          </Link>
        </div>
      ) : null}

      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle>Choose an improvement</CardTitle>
          <p className="text-[11px] text-muted-foreground">
            Each goal uses a different instruction set. The original prompt is never modified.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ACTIONS.map((item) => {
              const active = action === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAction(item.id)}
                  aria-pressed={active}
                  className={cn(
                    'rounded-md border p-3 text-left transition-colors',
                    active
                      ? 'border-primary/45 bg-primary/10'
                      : 'border-border bg-transparent hover:border-foreground/20 hover:bg-accent/40'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <item.icon
                      className={cn(
                        'h-3.5 w-3.5 shrink-0',
                        active ? 'text-primary' : 'text-muted-foreground'
                      )}
                    />
                    <span className="text-[12px] font-medium text-foreground">{item.label}</span>
                  </span>
                  <span className="mt-1 block text-[10.5px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5 sm:w-64">
              <Label htmlFor="improve-model">Model</Label>
              <Select
                id="improve-model"
                value={model}
                onChange={(event) => setModel(event.target.value)}
              >
                {GROQ_MODELS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </div>
            <Button onClick={() => void handleImprove()} loading={loading} className="sm:ml-auto">
              {loading ? null : <Wand2 className="h-4 w-4" />}
              {loading ? 'Improving…' : `Improve prompt`}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-border pb-3">
            <CardTitle>Original prompt</CardTitle>
            <span className="text-[10px] text-muted-foreground">
              {wordCount} words · {extractVariableNames(content).length} variables
            </span>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col pt-4">
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Paste the prompt you want to improve. Include any context the model should know."
              className="min-h-[340px] flex-1 font-mono text-[12.5px] leading-relaxed"
              spellCheck={false}
              aria-label="Original prompt"
            />
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-muted-foreground">
                {content.length} characters
              </span>
              <span className="text-[10px] text-muted-foreground">
                {content ? 'Ready to improve' : 'Write or paste a prompt'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-border pb-3">
            <CardTitle>Improved prompt</CardTitle>
            <div className="flex items-center gap-1.5">
              {result ? (
                <Badge variant="outline">{result.model}</Badge>
              ) : (
                <Badge variant="secondary">Not run yet</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col pt-4">
            {loading ? (
              <div className="flex flex-1 flex-col gap-3 rounded-md border border-border bg-background p-4">
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Rewriting with Groq…
                </div>
                <div className="space-y-2">
                  {[100, 94, 88, 96, 72, 90, 60, 84].map((width, index) => (
                    <div
                      key={index}
                      className="h-2.5 animate-pulse rounded-[2px] bg-muted"
                      style={{ width: `${width}%` }}
                    />
                  ))}
                </div>
              </div>
            ) : error ? (
              <div className="flex flex-1 flex-col items-start justify-center gap-3 rounded-md border border-destructive/35 bg-destructive/[0.06] p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <p className="text-xs font-medium text-foreground">The AI request failed</p>
                </div>
                <p className="text-[11.5px] leading-relaxed text-muted-foreground">{error}</p>
                <p className="text-[10.5px] text-muted-foreground/80">
                  Your original prompt is untouched and still in the editor.
                </p>
                <Button size="sm" variant="outline" onClick={() => void handleImprove()}>
                  Try again
                </Button>
              </div>
            ) : result ? (
              <div className="flex flex-1 flex-col">
                <div className="scrollbar-slim max-h-[340px] flex-1 overflow-y-auto rounded-md border border-border bg-background p-4">
                  <p className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-relaxed text-foreground/90">
                    {result.improved}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <CopyButton
                    value={result.improved}
                    label="Copy improved"
                    successMessage="Improved prompt copied"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setContent(result.improved);
                      setResult(null);
                      setError(null);
                      toast({ title: 'Improved prompt moved to the editor' });
                    }}
                  >
                    Use as input
                  </Button>
                  <Button size="sm" onClick={openSave} className="ml-auto">
                    <Save className="h-3.5 w-3.5" />
                    Save version
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-border bg-transparent px-4 py-12 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-card text-primary">
                  <Wand2 className="h-4 w-4" />
                </span>
                <p className="mt-3 text-sm font-medium text-foreground">Nothing improved yet</p>
                <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-muted-foreground">
                  Pick a goal above and run the improver. You will see the rewrite and an
                  explanation of what changed.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {result ? (
        <Card className="mt-4">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-3.5 w-3.5 text-warning" />
              What changed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              {result.explanation}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-sm bg-primary" />
                Goal: {actionLabel}
              </span>
              <span className="flex items-center gap-1">
                Model processed: <span className="font-mono">{result.model}</span>
              </span>
              {result.usage?.total_tokens ? (
                <span>{result.usage.total_tokens} tokens</span>
              ) : null}
              <span className="flex items-center gap-1">
                Save with <Kbd>⌘</Kbd>
                <Kbd>S</Kbd> in the builder
              </span>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Dialog open={saveOpen} onOpenChange={setSaveOpen} className="max-w-md">
        <DialogHeader>
          <DialogTitle>Save the improved version</DialogTitle>
          <DialogDescription>
            This creates a new prompt in your library. The original is left untouched.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="save-title">Title</Label>
            <Input
              id="save-title"
              value={saveTitle}
              maxLength={120}
              onChange={(event) => setSaveTitle(event.target.value)}
              placeholder="Name this version"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="save-category">Category</Label>
            <Select
              id="save-category"
              value={saveCategory}
              onChange={(event) => setSaveCategory(event.target.value as Category)}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </div>
          <p className="rounded-sm border border-border bg-muted/30 px-3 py-2 font-mono text-[10px] text-muted-foreground">
            {result ? `${result.improved.length} characters · improved for ${actionLabel}` : ''}
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setSaveOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4" />
            Save prompt
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
