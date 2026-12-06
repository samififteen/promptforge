import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Download,
  FlaskConical,
  History,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { CopyButton } from '@/components/common/CopyButton';
import { VariableEditor } from '@/components/common/VariableEditor';
import { TagInput } from '@/components/common/TagInput';
import { PreviewPanel } from '@/components/prompt-builder/PreviewPanel';
import { HistoryPanel } from '@/components/prompt-builder/HistoryPanel';
import { useToast } from '@/components/common/toast';
import { Button } from '@/components/ui/button';
import { Badge, Kbd } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/form';
import { usePrompts } from '@/hooks/useStore';
import { useHotkeys } from '@/hooks/useHotkeys';
import * as promptService from '@/services/promptService';
import { logActivity } from '@/services/activityService';
import { CATEGORIES } from '@/data/categories';
import { TARGET_MODELS } from '@/data/models';
import { getTemplate, type PromptTemplate } from '@/data/templates';
import { copyToClipboard } from '@/lib/clipboard';
import { cn } from '@/lib/utils';
import {
  applyVariables,
  countWords,
  estimateTokens,
  extractVariableNames,
} from '@/utils/variables';
import { downloadJson, relativeTime, slugify } from '@/utils/format';
import type { Prompt, PromptDraft, PromptVersion } from '@/types';

const EMPTY_DRAFT: PromptDraft = {
  title: '',
  description: '',
  content: '',
  category: 'Other',
  tags: [],
  model: 'any',
};

const QUICK_VARIABLES = ['topic', 'tone', 'audience', 'language', 'format'];

function draftFromPrompt(prompt: Prompt): PromptDraft {
  return {
    title: prompt.title,
    description: prompt.description,
    content: prompt.content,
    category: prompt.category,
    tags: [...prompt.tags],
    model: prompt.model,
  };
}

function draftFromTemplate(template: PromptTemplate): PromptDraft {
  return {
    title: template.title,
    description: template.description,
    content: template.content,
    category: template.category,
    tags: [...template.tags],
    model: template.model,
  };
}

export function BuilderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const prompts = usePrompts();

  const editingId = searchParams.get('id');
  const templateId = searchParams.get('template');

  const [draft, setDraft] = useState<PromptDraft>(() => {
    const existing = editingId ? promptService.getById(editingId) : null;
    if (existing) return draftFromPrompt(existing);
    const template = getTemplate(templateId);
    return template ? draftFromTemplate(template) : EMPTY_DRAFT;
  });
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [savedId, setSavedId] = useState<string | null>(editingId);
  const [dirty, setDirty] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const loadedKey = useRef(`${editingId ?? ''}|${templateId ?? ''}`);

  useEffect(() => {
    const key = `${editingId ?? ''}|${templateId ?? ''}`;
    if (loadedKey.current === key) return;
    loadedKey.current = key;

    if (editingId) {
      const prompt = promptService.getById(editingId);
      if (prompt) {
        setDraft(draftFromPrompt(prompt));
        setSavedId(prompt.id);
        setValues({});
        setErrors({});
        setDirty(false);
        return;
      }
    }

    const template = getTemplate(templateId);
    if (template) {
      setDraft(draftFromTemplate(template));
      setSavedId(null);
      setValues({});
      setErrors({});
      setDirty(false);
      return;
    }

    setDraft(EMPTY_DRAFT);
    setSavedId(null);
    setValues({});
    setErrors({});
    setDirty(false);
  }, [editingId, templateId]);

  const savedPrompt = prompts.find((prompt) => prompt.id === savedId) ?? null;
  const previewText = useMemo(() => applyVariables(draft.content, values), [draft.content, values]);
  const variableNames = useMemo(() => extractVariableNames(draft.content), [draft.content]);
  const wordCount = countWords(draft.content);
  const tokenCount = estimateTokens(draft.content);

  const updateDraft = (patch: Partial<PromptDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setDirty(true);
  };

  const handleSave = useCallback(() => {
    const title = draft.title.trim();
    const content = draft.content.trim();
    const nextErrors: { title?: string; content?: string } = {};

    if (!title) nextErrors.title = 'Give this prompt a title.';
    if (!content) nextErrors.content = 'Add the instructions you want the model to follow.';

    setErrors(nextErrors);
    if (nextErrors.title || nextErrors.content) {
      toast({
        title: 'Missing required fields',
        description: 'Add a title and prompt content before saving.',
        variant: 'error',
      });
      return;
    }

    const existing = savedId ? promptService.getById(savedId) : null;

    if (existing && savedId) {
      const updated = promptService.updatePrompt(
        savedId,
        { ...draft, title, content },
        { recordVersion: true }
      );
      if (updated) {
        setDirty(false);
        logActivity('updated', `Updated prompt: ${updated.title}`, updated.id);
        toast({
          title: 'Prompt saved',
          description: 'The previous version was kept in history.',
          variant: 'success',
        });
      }
      return;
    }

    const created = promptService.createPrompt({ ...draft, title, content });
    setSavedId(created.id);
    setDirty(false);
    // Keep the filled variable values: skip the reload that a param change would trigger.
    loadedKey.current = `${created.id}|`;
    setSearchParams({ id: created.id }, { replace: true });
    logActivity('created', `Created prompt: ${created.title}`, created.id);
    toast({
      title: 'Prompt saved',
      description: 'Find it any time in your library.',
      variant: 'success',
    });
  }, [draft, savedId, setSearchParams, toast]);

  const openPlayground = useCallback(() => {
    if (!draft.content.trim()) {
      toast({
        title: 'Nothing to test yet',
        description: 'Write a prompt before opening the playground.',
        variant: 'error',
      });
      return;
    }
    navigate('/playground', {
      state: { prompt: previewText, title: draft.title || 'Untitled prompt' },
    });
  }, [draft.content, draft.title, navigate, previewText, toast]);

  const copyPreview = useCallback(async () => {
    const ok = await copyToClipboard(previewText);
    toast(
      ok
        ? { title: 'Final prompt copied', variant: 'success' }
        : {
            title: 'Could not copy',
            description: 'Your browser blocked clipboard access.',
            variant: 'error',
          }
    );
  }, [previewText, toast]);

  useHotkeys([
    { key: 's', mod: true, allowInInput: true, handler: handleSave },
    { key: 'c', mod: true, shift: true, allowInInput: true, handler: () => void copyPreview() },
    { key: 'Enter', mod: true, allowInInput: true, handler: openPlayground },
  ]);

  const insertVariable = (name: string) => {
    const token = `{{${name}}}`;
    const element = contentRef.current;

    if (!element) {
      updateDraft({ content: `${draft.content}${draft.content ? ' ' : ''}${token}` });
      return;
    }

    const start = element.selectionStart ?? draft.content.length;
    const end = element.selectionEnd ?? start;
    const nextContent =
      draft.content.slice(0, start) + token + draft.content.slice(end);

    updateDraft({ content: nextContent });

    window.requestAnimationFrame(() => {
      element.focus();
      const position = start + token.length;
      element.setSelectionRange(position, position);
    });
  };

  const handleExport = () => {
    if (!draft.title.trim() && !draft.content.trim()) {
      toast({ title: 'Nothing to export', description: 'Create a prompt first.', variant: 'error' });
      return;
    }
    downloadJson(`${slugify(draft.title || 'prompt')}.json`, {
      ...draft,
      exportedAt: new Date().toISOString(),
    });
    toast({ title: 'Prompt exported', description: 'JSON file downloaded.', variant: 'success' });
  };

  const handleImprove = () => {
    if (!draft.content.trim()) {
      toast({
        title: 'Nothing to improve yet',
        description: 'Write a prompt first, then let the improver rewrite it.',
        variant: 'error',
      });
      return;
    }
    navigate('/improve', {
      state: { content: draft.content, title: draft.title, promptId: savedId },
    });
  };

  const handleReset = () => {
    setDraft(EMPTY_DRAFT);
    setValues({});
    setErrors({});
    setSavedId(null);
    setDirty(false);
    loadedKey.current = '|';
    navigate('/builder', { replace: true });
    toast({ title: 'Editor reset' });
  };

  const handleDelete = () => {
    if (!savedId) return;
    const title = savedPrompt?.title ?? draft.title;
    promptService.deletePrompt(savedId);
    logActivity('deleted', `Deleted prompt: ${title}`, null);
    setSavedId(null);
    toast({ title: 'Prompt deleted', description: title });
    navigate('/library');
  };

  const handleRestore = (version: PromptVersion) => {
    setDraft((current) => ({
      ...current,
      title: version.title || current.title,
      content: version.content,
    }));
    setDirty(true);
    setHistoryOpen(false);
    toast({
      title: 'Version loaded',
      description: 'Save the prompt to keep it as the current version.',
      variant: 'success',
    });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Builder"
        title={savedPrompt ? 'Edit prompt' : 'Prompt Builder'}
        description="Write a prompt, add variables and preview exactly what the model will receive before you save it."
        actions={
          <>
            {dirty ? <Badge variant="warning">Unsaved</Badge> : null}
            <Button
              variant="outline"
              onClick={() => setHistoryOpen(true)}
              disabled={!savedPrompt}
              title={savedPrompt ? 'View version history' : 'Save the prompt to start a history'}
            >
              <History className="h-4 w-4" />
              History
            </Button>
            <Button variant="outline" onClick={() => setResetOpen(true)}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4" />
              Save prompt
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card className="h-fit p-5 sm:p-6">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="prompt-title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <span className="text-[10px] tabular-nums text-muted-foreground">
                  {draft.title.length}/120
                </span>
              </div>
              <Input
                id="prompt-title"
                value={draft.title}
                maxLength={120}
                onChange={(event) => updateDraft({ title: event.target.value })}
                placeholder="e.g. Product launch email for a design agency"
                aria-invalid={Boolean(errors.title)}
                className={errors.title ? 'border-destructive/70' : undefined}
              />
              {errors.title ? (
                <p className="text-[11px] text-destructive">{errors.title}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prompt-description">Description</Label>
              <Textarea
                id="prompt-description"
                value={draft.description}
                maxLength={280}
                rows={2}
                onChange={(event) => updateDraft({ description: event.target.value })}
                placeholder="What is this prompt for, and when should you reach for it?"
                className="min-h-[64px] text-[13px]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prompt-category">Category</Label>
                <Select
                  id="prompt-category"
                  value={draft.category}
                  onChange={(event) =>
                    updateDraft({ category: event.target.value as PromptDraft['category'] })
                  }
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prompt-model">Target model</Label>
                <Select
                  id="prompt-model"
                  value={draft.model}
                  onChange={(event) => updateDraft({ model: event.target.value })}
                >
                  {TARGET_MODELS.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.label}
                    </option>
                  ))}
                </Select>
                <p className="text-[10px] leading-relaxed text-muted-foreground">
                  Metadata only. Runnable models are in the Playground.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prompt-tags">Tags</Label>
              <TagInput
                id="prompt-tags"
                value={draft.tags}
                onChange={(tags) => updateDraft({ tags })}
                suggestions={['email', 'review', 'analysis', 'content', 'learning']}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="prompt-content">
                  Prompt <span className="text-destructive">*</span>
                </Label>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="mr-0.5 text-[10px] text-muted-foreground">Insert</span>
                  {QUICK_VARIABLES.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => insertVariable(name)}
                      className="rounded border border-border bg-secondary/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    >
                      {`{{${name}}}`}
                    </button>
                  ))}
                </div>
              </div>

              <Textarea
                id="prompt-content"
                ref={contentRef}
                value={draft.content}
                rows={14}
                spellCheck={false}
                onChange={(event) => updateDraft({ content: event.target.value })}
                placeholder="You are a senior engineer…&#10;&#10;Task: …&#10;Context: {{context}}&#10;Constraints: …"
                aria-invalid={Boolean(errors.content)}
                className={cn(
                  'min-h-[300px] font-mono text-[13px] leading-relaxed',
                  errors.content && 'border-destructive/70'
                )}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground">
                <span className="font-mono">
                  {draft.content.length} chars · {wordCount} words · ≈{tokenCount} tokens
                </span>
                {errors.content ? (
                  <span className="text-destructive">{errors.content}</span>
                ) : (
                  <span>
                    {variableNames.length} variable{variableNames.length === 1 ? '' : 's'}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-border pt-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-foreground">Variables</p>
                  <p className="text-[10px] text-muted-foreground">
                    Fill values to preview the final prompt without editing the original.
                  </p>
                </div>
                <Badge variant="outline">{variableNames.length}</Badge>
              </div>
              <VariableEditor content={draft.content} values={values} onChange={setValues} />
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <Button onClick={handleSave}>
                <Save className="h-4 w-4" />
                Save prompt
              </Button>
              <CopyButton
                value={previewText}
                label="Copy prompt"
                successMessage="Final prompt copied"
              />
              <Button variant="outline" onClick={openPlayground}>
                <FlaskConical className="h-4 w-4" />
                Test
              </Button>
              <Button variant="outline" onClick={handleImprove}>
                <Wand2 className="h-4 w-4" />
                Improve with AI
              </Button>
              <div className="ml-auto flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleExport}
                  aria-label="Export prompt as JSON"
                  title="Export JSON"
                >
                  <Download className="h-4 w-4" />
                </Button>
                {savedPrompt ? (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setDeleteOpen(true)}
                    aria-label="Delete prompt"
                    title="Delete prompt"
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <PreviewPanel
            content={draft.content}
            values={values}
            onOpenPlayground={openPlayground}
          />

          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-foreground">Prompt details</p>
              {savedPrompt ? (
                <Badge variant="success">Saved</Badge>
              ) : (
                <Badge variant="secondary">Draft</Badge>
              )}
            </div>
            <dl className="mt-3 space-y-2 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Last saved</dt>
                <dd className="text-foreground/90">
                  {savedPrompt ? relativeTime(savedPrompt.updatedAt) : 'Not saved yet'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Category</dt>
                <dd className="text-foreground/90">{draft.category}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Versions</dt>
                <dd className="tabular-nums text-foreground/90">
                  {savedPrompt?.history.length ?? 0}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Times used</dt>
                <dd className="tabular-nums text-foreground/90">
                  {savedPrompt?.usageCount ?? 0}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Shortcuts
            </p>
            <ul className="mt-2.5 space-y-2 text-[11px] text-muted-foreground">
              <li className="flex items-center justify-between gap-2">
                <span>Save prompt</span>
                <span className="flex gap-1">
                  <Kbd>⌘</Kbd>
                  <Kbd>S</Kbd>
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Copy final prompt</span>
                <span className="flex gap-1">
                  <Kbd>⌘</Kbd>
                  <Kbd>⇧</Kbd>
                  <Kbd>C</Kbd>
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Test in playground</span>
                <span className="flex gap-1">
                  <Kbd>⌘</Kbd>
                  <Kbd>↵</Kbd>
                </span>
              </li>
            </ul>
          </Card>
        </div>
      </div>

      <HistoryPanel
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        versions={savedPrompt?.history ?? []}
        onRestore={handleRestore}
      />

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset the editor?"
        description="This clears the current editor contents. Prompts already saved in your library are not affected."
        confirmLabel="Reset editor"
        destructive
        onConfirm={handleReset}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this prompt?"
        description={
          savedPrompt
            ? `"${savedPrompt.title}" and its version history will be removed from this browser.`
            : undefined
        }
        confirmLabel="Delete prompt"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
