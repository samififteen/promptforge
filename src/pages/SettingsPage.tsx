import { useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Check,
  Database,
  Download,
  Github,
  KeyRound,
  Monitor,
  Moon,
  RefreshCw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DocsDialog } from '@/components/common/DocsDialog';
import { useToast } from '@/components/common/toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label, Select } from '@/components/ui/form';
import { useAIStatus } from '@/hooks/useAIStatus';
import { usePrompts, useSettings, useTestRuns } from '@/hooks/useStore';
import * as activityService from '@/services/activityService';
import * as promptService from '@/services/promptService';
import * as runService from '@/services/runService';
import * as settingsService from '@/services/settingsService';
import {
  clearLocalData,
  createBackup,
  parseBackup,
  restoreBackup,
  storageSummary,
  type BackupFile,
} from '@/services/storageService';
import { GROQ_MODELS } from '@/data/models';
import { APP_VERSION, GROQ_KEYS_URL, REPO_URL } from '@/config';
import { downloadJson, formatNumber, todayLabel } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { Theme } from '@/types';

const THEME_OPTIONS: { value: Theme; label: string; description: string; icon: LucideIcon }[] = [
  { value: 'dark', label: 'Dark', description: 'The default forge', icon: Moon },
  { value: 'light', label: 'Light', description: 'Bright and clean', icon: Sun },
  { value: 'system', label: 'System', description: 'Match the OS', icon: Monitor },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SettingsPage() {
  const toast = useToast();
  const settings = useSettings();
  const prompts = usePrompts();
  const runs = useTestRuns();
  const { status, loading, refresh } = useAIStatus();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [pendingImport, setPendingImport] = useState<BackupFile | null>(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);

  const summary = storageSummary();

  const handleExport = () => {
    const backup = createBackup();
    downloadJson(`promptforge-backup-${todayLabel()}.json`, backup);
    toast({
      title: 'Backup exported',
      description: `${backup.prompts.length} prompts and ${backup.runs.length} runs included.`,
      variant: 'success',
    });
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File is too large',
        description: 'PromptForge backups should be well under 5 MB.',
        variant: 'error',
      });
      return;
    }

    try {
      const text = await file.text();
      const backup = parseBackup(text);
      setPendingImport(backup);
    } catch (error) {
      toast({
        title: 'Import failed',
        description:
          error instanceof Error ? error.message : 'That file is not a valid backup.',
        variant: 'error',
      });
    }
  };

  const handleRestore = () => {
    if (!pendingImport) return;
    const counts = restoreBackup(pendingImport, importMode);
    promptService.reload();
    activityService.reload();
    runService.reload();
    settingsService.reload();
    setPendingImport(null);
    toast({
      title: 'Backup restored',
      description: `${counts.prompts} prompts, ${counts.activity} activity entries and ${counts.runs} runs are now stored.`,
      variant: 'success',
    });
  };

  const handleClear = () => {
    clearLocalData(false);
    promptService.reload();
    activityService.reload();
    runService.reload();
    settingsService.reload();
    toast({
      title: 'Local data cleared',
      description: 'Prompts, activity and runs were removed. Theme and model settings were kept.',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        eyebrow="Settings"
        title="Workspace settings"
        description="Control how PromptForge looks, how AI requests are configured and what happens to your data."
        actions={
          <Button variant="outline" onClick={() => setDocsOpen(true)}>
            <BookOpen className="h-4 w-4" />
            Documentation
          </Button>
        }
      />

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <p className="text-[11px] text-muted-foreground">
              The theme is saved locally and applied before the first paint.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-3">
              {THEME_OPTIONS.map((option) => {
                const active = settings.theme === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => settingsService.updateSettings({ theme: option.value })}
                    aria-pressed={active}
                    className={cn(
                      'flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors',
                      active
                        ? 'border-primary/45 bg-primary/10'
                        : 'border-border bg-background hover:border-border hover:bg-accent/40'
                    )}
                  >
                    <option.icon
                      className={cn(
                        'mt-0.5 h-4 w-4 shrink-0',
                        active ? 'text-primary' : 'text-muted-foreground'
                      )}
                    />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                        {option.label}
                        {active ? <Check className="h-3 w-3 text-primary" /> : null}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                AI configuration
                {status ? (
                  <Badge variant={status.configured ? 'success' : 'warning'}>
                    {status.configured ? 'Connected' : 'Not configured'}
                  </Badge>
                ) : null}
              </CardTitle>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Prompt improvement and playground runs use the Groq API through a server-side
                proxy.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refresh()}
              loading={loading}
              className="shrink-0"
            >
              {loading ? null : <RefreshCw className="h-3.5 w-3.5" />}
              Check again
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-border bg-background p-3">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 text-[11px] leading-relaxed text-muted-foreground">
                {status?.configured ? (
                  <p>
                    A Groq API key is loaded on the server. Browser code never receives it — the
                    client only calls <code className="rounded bg-muted px-1">/api/ai</code> on the
                    same origin.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p>
                      {status?.message ??
                        'No API key was found. Add one to enable the improver and playground.'}
                    </p>
                    <ol className="list-decimal space-y-1 pl-4">
                      <li>
                        Create a free key at{' '}
                        <a
                          href={GROQ_KEYS_URL}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary hover:underline"
                        >
                          console.groq.com/keys
                        </a>
                        .
                      </li>
                      <li>
                        Add <code className="rounded bg-muted px-1">GROQ_API_KEY=…</code> to{' '}
                        <code className="rounded bg-muted px-1">.env</code> in the project root.
                      </li>
                      <li>
                        Restart <code className="rounded bg-muted px-1">npm run dev</code>, then press
                        “Check again”.
                      </li>
                    </ol>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="default-model">Default AI model</Label>
                <span className="text-[10px] text-muted-foreground">
                  Used by the improver and playground
                </span>
              </div>
              <Select
                id="default-model"
                value={
                  GROQ_MODELS.some((model) => model.id === settings.defaultModel)
                    ? settings.defaultModel
                    : GROQ_MODELS[0].id
                }
                onChange={(event) =>
                  settingsService.updateSettings({ defaultModel: event.target.value })
                }
              >
                {GROQ_MODELS.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {(status?.models && status.models.length > 0 ? status.models : GROQ_MODELS).map(
                (model) => (
                  <div
                    key={model.id}
                    className="rounded-lg border border-border bg-background/30 px-3 py-2"
                  >
                    <p className="text-[11px] font-medium text-foreground">{model.label}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{model.id}</p>
                    {model.description ? (
                      <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
                        {model.description}
                      </p>
                    ) : null}
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your data</CardTitle>
            <p className="text-[11px] text-muted-foreground">
              Everything is stored in this browser. Export a backup before clearing site data or
              switching machines.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-background p-3">
                <p className="font-mono text-[10px] lowercase tracking-wide text-muted-foreground">
                  Prompts
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{prompts.length}</p>
              </div>
              <div className="rounded-lg border border-border bg-background p-3">
                <p className="font-mono text-[10px] lowercase tracking-wide text-muted-foreground">
                  Test runs
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{runs.length}</p>
              </div>
              <div className="rounded-lg border border-border bg-background p-3">
                <p className="font-mono text-[10px] lowercase tracking-wide text-muted-foreground">
                  Storage used
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {formatBytes(summary.bytes)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4" />
                Export backup
              </Button>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4" />
                Import backup
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(event) => void handleFileChange(event)}
              />
              <div className="flex items-center gap-2 sm:ml-auto">
                <Label htmlFor="import-mode" className="whitespace-nowrap">
                  Import mode
                </Label>
                <Select
                  id="import-mode"
                  value={importMode}
                  onChange={(event) => setImportMode(event.target.value as 'merge' | 'replace')}
                  className="h-9 w-[132px]"
                  aria-label="Import mode"
                >
                  <option value="merge">Merge</option>
                  <option value="replace">Replace</option>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-destructive/25 bg-destructive/[0.04] p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                <div>
                  <p className="text-xs font-medium text-foreground">Clear local data</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">
                    Removes {formatNumber(prompts.length)} prompts, activity and run history from
                    this browser. Your theme and model stay.
                  </p>
                </div>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setClearOpen(true)}
                className="shrink-0"
                disabled={prompts.length === 0 && runs.length === 0}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear data
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>About PromptForge</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <dl className="grid gap-2 text-[11px] sm:grid-cols-2">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background/30 px-3 py-2">
                <dt className="text-muted-foreground">Version</dt>
                <dd className="font-mono">v{APP_VERSION}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background/30 px-3 py-2">
                <dt className="text-muted-foreground">AI provider</dt>
                <dd className="font-mono">Groq</dd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background/30 px-3 py-2">
                <dt className="text-muted-foreground">Storage</dt>
                <dd className="font-mono">localStorage</dd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background/30 px-3 py-2">
                <dt className="text-muted-foreground">License</dt>
                <dd className="font-mono">MIT</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </a>
              <button
                type="button"
                onClick={() => setDocsOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Documentation
              </button>
              <Link
                to="/library"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Open library
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(pendingImport)}
        onOpenChange={(open) => (!open ? setPendingImport(null) : undefined)}
        title="Restore this backup?"
        description={
          pendingImport
            ? `This file contains ${pendingImport.prompts.length} prompts, ${pendingImport.activity.length} activity entries and ${pendingImport.runs.length} runs. ${
                importMode === 'replace'
                  ? 'Replace mode removes the prompts currently in this browser first.'
                  : 'Merge mode keeps existing prompts and adds anything new.'
              }`
            : undefined
        }
        confirmLabel={importMode === 'replace' ? 'Replace and restore' : 'Merge backup'}
        destructive={importMode === 'replace'}
        onConfirm={handleRestore}
      />

      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        title="Clear all local PromptForge data?"
        description="Prompts, activity and playground history will be deleted from this browser. This cannot be undone — export a backup first if you may need it."
        confirmLabel="Delete everything"
        destructive
        onConfirm={handleClear}
      />

      <DocsDialog open={docsOpen} onOpenChange={setDocsOpen} />
    </div>
  );
}
