import { useCallback, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  FlaskConical,
  KeyRound,
  Loader2,
  Play,
  Save,
  Terminal,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { CopyButton } from '@/components/common/CopyButton';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { VariableEditor } from '@/components/common/VariableEditor';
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
import { useSettings, useTestRuns } from '@/hooks/useStore';
import { useHotkeys } from '@/hooks/useHotkeys';
import { AIError, runPrompt } from '@/services/aiService';
import { addRun, clearRuns, deleteRun } from '@/services/runService';
import { createPrompt } from '@/services/promptService';
import { logActivity } from '@/services/activityService';
import { CATEGORIES } from '@/data/categories';
import { GROQ_MODELS, groqModelLabel } from '@/data/models';
import { applyVariables, extractVariableNames } from '@/utils/variables';
import { relativeTime, truncate } from '@/utils/format';
import type { Category, RunResult, TestRun } from '@/types';

export function PlaygroundPage() {
  const location = useLocation();
  const toast = useToast();
  const settings = useSettings();
  const runs = useTestRuns();
  const { status } = useAIStatus();

  const initial = (location.state ?? null) as { prompt?: string; title?: string } | null;
  const initialTitle = initial?.title ?? '';

  const [prompt, setPrompt] = useState(initial?.prompt ?? '');
  const [values, setValues] = useState<Record<string, string>>({});
  const [model, setModel] = useState(() =>
    GROQ_MODELS.some((item) => item.id === settings.defaultModel)
      ? settings.defaultModel
      : GROQ_MODELS[0].id
  );
  const [temperature, setTemperature] = useState(0.7);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [activeRun, setActiveRun] = useState<TestRun | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [saveCategory, setSaveCategory] = useState<Category>('Other');
  const [clearOpen, setClearOpen] = useState(false);

  const requestId = useRef(0);
  const notConfigured = Boolean(status && !status.configured);
  const variableCount = extractVariableNames(prompt).length;
  const filledPrompt = applyVariables(prompt, values);

  const handleRun = useCallback(async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      toast({
        title: 'Nothing to run',
        description: 'Write or paste a prompt first.',
        variant: 'error',
      });
      return;
    }

    const id = requestId.current + 1;
    requestId.current = id;
    setRunning(true);
    setError(null);
    setActiveRun(null);

    try {
      const data = await runPrompt({
        prompt: applyVariables(trimmed, values),
        model,
        temperature,
        maxTokens: 1024,
      });

      if (requestId.current !== id) return;

      setResult(data);
      const run = addRun({
        prompt: applyVariables(trimmed, values),
        model: data.model,
        response: data.output,
        latencyMs: data.latencyMs,
        usage: data.usage,
      });
      setActiveRun(run);
      logActivity('run', `Tested a prompt on ${groqModelLabel(data.model)}`);
      toast({
        title: 'Response received',
        description: `${groqModelLabel(data.model)} · ${data.latencyMs} ms`,
        variant: 'success',
      });
    } catch (err) {
      if (requestId.current !== id) return;
      const message =
        err instanceof AIError
          ? err.message
          : 'The run failed. Check your connection and try again.';
      setError(message);
      toast({ title: 'Run failed', description: message, variant: 'error' });
    } finally {
      if (requestId.current === id) setRunning(false);
    }
  }, [model, prompt, temperature, toast, values]);

  useHotkeys([
    { key: 'Enter', mod: true, allowInInput: true, handler: () => void handleRun() },
  ]);

  const openSave = () => {
    setSaveTitle(initialTitle || truncate(prompt, 70) || 'Playground prompt');
    setSaveCategory('Other');
    setSaveOpen(true);
  };

  const handleSave = () => {
    const title = saveTitle.trim();
    if (!title) {
      toast({ title: 'Add a title', variant: 'error' });
      return;
    }
    const created = createPrompt({
      title,
      description: 'Saved from the Playground',
      content: prompt,
      category: saveCategory,
      tags: [],
      model: 'any',
    });
    logActivity('created', `Created prompt: ${created.title}`, created.id);
    setSaveOpen(false);
    toast({
      title: 'Prompt saved',
      description: 'Find it in your library with its variables intact.',
      variant: 'success',
    });
  };

  const viewRun = (run: TestRun) => {
    setResult({
      output: run.response,
      model: run.model,
      usage: run.usage,
      latencyMs: run.latencyMs,
    });
    setActiveRun(run);
    setError(null);
  };

  const handleClearHistory = () => {
    clearRuns();
    setActiveRun(null);
    toast({ title: 'Run history cleared' });
  };

  return (
    <div>
      <PageHeader
        eyebrow="AI tools"
        title="Prompt Playground"
        description="Run a prompt against a real model, read the response and keep a local record of what actually worked."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline">Provider: Groq</Badge>
            {status ? (
              <Badge variant={status.configured ? 'success' : 'warning'}>
                {status.configured ? 'Connected' : 'Not configured'}
              </Badge>
            ) : null}
          </div>
        }
      />

      {notConfigured ? (
        <div className="mb-4 flex flex-col gap-3 rounded-lg border border-warning/30 bg-warning/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2.5">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <div>
              <p className="text-xs font-medium text-foreground">The playground needs a Groq key</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {status?.message ??
                  'Add GROQ_API_KEY to your .env file and restart the server. Requests are proxied server-side, so the key never reaches the browser.'}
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

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-border pb-3">
            <CardTitle>Prompt</CardTitle>
            <span className="text-[10px] text-muted-foreground">
              {variableCount} variable{variableCount === 1 ? '' : 's'}
            </span>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <Textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Write the prompt you want to test…"
              className="min-h-[220px] font-mono text-[12.5px] leading-relaxed"
              spellCheck={false}
              aria-label="Prompt to run"
            />

            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground">Variables</p>
              <VariableEditor
                content={prompt}
                values={values}
                onChange={setValues}
                emptyHint="Add a {{variable}} to the prompt to fill it in before running."
              />
            </div>

            <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="playground-model">Model</Label>
                <Select
                  id="playground-model"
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
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="playground-temperature">Temperature</Label>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {temperature.toFixed(1)}
                  </span>
                </div>
                <input
                  id="playground-temperature"
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.1}
                  value={temperature}
                  onChange={(event) => setTemperature(Number(event.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-sm bg-muted"
                  style={{ accentColor: 'hsl(var(--primary))' }}
                />
                <p className="text-[10px] text-muted-foreground">
                  Lower is deterministic, higher is more creative.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <Button onClick={() => void handleRun()} loading={running} className="min-w-[140px]">
                {running ? null : <Play className="h-4 w-4" />}
                {running ? 'Running…' : 'Run prompt'}
              </Button>
              <Button variant="outline" onClick={openSave} disabled={!prompt.trim()}>
                <Save className="h-4 w-4" />
                Save prompt
              </Button>
              <span className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
                <Kbd>⌘</Kbd>
                <Kbd>↵</Kbd>
              </span>
            </div>

            <p className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-[10px] leading-relaxed text-muted-foreground">
              Requests are sent through the server-side Groq proxy. The response always names the
              model that actually answered — no simulated outputs.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="flex min-h-[360px] flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-primary" />
                <p className="text-xs font-medium text-foreground">Response</p>
                {activeRun ? (
                  <Badge variant="outline" className="max-w-[200px] truncate">
                    {groqModelLabel(activeRun.model)}
                  </Badge>
                ) : null}
              </div>
              {result ? (
                <CopyButton
                  value={result.output}
                  iconOnly
                  label="Copy response"
                  variant="ghost"
                  size="icon-sm"
                  successMessage="Response copied"
                />
              ) : null}
            </div>

            <div className="scrollbar-slim flex-1 overflow-y-auto p-4">
              {running ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {groqModelLabel(model)} is thinking…
                  </div>
                  {[100, 92, 97, 85, 93, 70, 88].map((width, index) => (
                    <div
                      key={index}
                      className="h-2.5 animate-pulse rounded bg-muted"
                      style={{ width: `${width}%` }}
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="flex h-full flex-col items-start justify-center gap-3 rounded-lg border border-destructive/35 bg-destructive/[0.06] p-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                    <p className="text-xs font-medium text-foreground">The run failed</p>
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-muted-foreground">{error}</p>
                  <Button size="sm" variant="outline" onClick={() => void handleRun()}>
                    Try again
                  </Button>
                </div>
              ) : result ? (
                <div className="space-y-3">
                  <p className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-relaxed text-foreground/90">
                    {result.output}
                  </p>
                  {activeRun ? (
                    <p className="text-[10px] text-muted-foreground">
                      Saved run from {relativeTime(activeRun.createdAt)} · test history is stored in
                      this browser.
                    </p>
                  ) : null}
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-primary">
                    <FlaskConical className="h-4 w-4" />
                  </span>
                  <p className="mt-3 text-sm font-medium text-foreground">No response yet</p>
                  <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-muted-foreground">
                    Run the prompt to see the real model output, token usage and latency.
                  </p>
                </div>
              )}
            </div>

            {result ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 text-[10px] text-muted-foreground">
                <span>
                  Processed by <span className="font-mono text-foreground/80">{result.model}</span>
                </span>
                <span>
                  {result.latencyMs} ms · {result.usage?.total_tokens ?? '—'} tokens
                </span>
              </div>
            ) : null}
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle>Previous runs</CardTitle>
              {runs.length > 0 ? (
                <Button variant="ghost" size="sm" onClick={() => setClearOpen(true)}>
                  Clear
                </Button>
              ) : null}
            </CardHeader>
            <CardContent className="pt-0">
              {runs.length === 0 ? (
                <EmptyState
                  icon={FlaskConical}
                  title="No test runs yet"
                  description="Every playground run is kept here with its model and response."
                  compact
                />
              ) : (
                <ul className="space-y-2">
                  {runs.slice(0, 8).map((run) => (
                    <li key={run.id} className="flex items-stretch gap-1">
                      <button
                        type="button"
                        onClick={() => viewRun(run)}
                        className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-left transition-colors hover:border-primary/30 hover:bg-accent/40"
                      >
                        <span className="block truncate text-[11.5px] text-foreground/90">
                          {truncate(run.prompt, 80)}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                          <span className="truncate font-mono">{groqModelLabel(run.model)}</span>
                          <span className="h-1 w-1 rounded-sm bg-border" />
                          <span>{relativeTime(run.createdAt)}</span>
                          <span className="h-1 w-1 rounded-sm bg-border" />
                          <span>{run.latencyMs} ms</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteRun(run.id);
                          if (activeRun?.id === run.id) {
                            setActiveRun(null);
                            setResult(null);
                          }
                        }}
                        aria-label="Delete this run"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={saveOpen} onOpenChange={setSaveOpen} className="max-w-md">
        <DialogHeader>
          <DialogTitle>Save this prompt</DialogTitle>
          <DialogDescription>
            The prompt is saved with its variables intact so you can reuse it later.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="playground-save-title">Title</Label>
            <Input
              id="playground-save-title"
              value={saveTitle}
              maxLength={120}
              onChange={(event) => setSaveTitle(event.target.value)}
              placeholder="Name this prompt"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="playground-save-category">Category</Label>
            <Select
              id="playground-save-category"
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
          <p className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-[10px] leading-relaxed text-muted-foreground">
            {filledPrompt.length} characters will be saved.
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

      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        title="Clear run history?"
        description="All previous playground runs will be removed from this browser. Saved prompts are not affected."
        confirmLabel="Clear history"
        destructive
        onConfirm={handleClearHistory}
      />
    </div>
  );
}
