import { isCategory } from '@/data/categories';
import type { Activity, Prompt, PromptVersion, Settings, TestRun } from '@/types';
import { isRecord, uid } from '@/lib/utils';

export const STORAGE_KEYS = {
  prompts: 'promptforge.prompts.v1',
  activity: 'promptforge.activity.v1',
  runs: 'promptforge.runs.v1',
  settings: 'promptforge.settings.v1',
  seeded: 'promptforge.seeded.v1',
} as const;

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return (parsed ?? fallback) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function hasSeeded(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.seeded) === 'true';
  } catch {
    return true;
  }
}

export function markSeeded(): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.seeded, 'true');
  } catch {
    // ignore
  }
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asIsoDate(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
}

function normalizeVersion(raw: unknown): PromptVersion | null {
  if (!isRecord(raw)) return null;
  const content = asString(raw.content);
  if (!content) return null;
  return {
    id: asString(raw.id) || uid(),
    title: asString(raw.title, 'Untitled'),
    content,
    createdAt: asIsoDate(raw.createdAt, new Date().toISOString()),
  };
}

export function normalizePrompt(raw: unknown): Prompt | null {
  if (!isRecord(raw)) return null;
  const content = asString(raw.content);
  const title = asString(raw.title).trim();
  if (!content || !title) return null;

  const now = new Date().toISOString();
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((tag): tag is string => typeof tag === 'string').slice(0, 20)
    : [];
  const history = Array.isArray(raw.history)
    ? raw.history
        .map(normalizeVersion)
        .filter((version): version is PromptVersion => version !== null)
        .slice(0, 20)
    : [];

  return {
    id: asString(raw.id) || uid(),
    title,
    description: asString(raw.description),
    content,
    category: isCategory(raw.category) ? raw.category : 'Other',
    tags,
    model: asString(raw.model, 'any') || 'any',
    favorite: Boolean(raw.favorite),
    usageCount:
      typeof raw.usageCount === 'number' && Number.isFinite(raw.usageCount)
        ? Math.max(0, Math.floor(raw.usageCount))
        : 0,
    createdAt: asIsoDate(raw.createdAt, now),
    updatedAt: asIsoDate(raw.updatedAt, now),
    lastUsedAt: raw.lastUsedAt ? asIsoDate(raw.lastUsedAt, now) : null,
    history,
  };
}

function normalizeActivity(raw: unknown): Activity | null {
  if (!isRecord(raw)) return null;
  const message = asString(raw.message);
  if (!message) return null;
  return {
    id: asString(raw.id) || uid(),
    type: (asString(raw.type, 'updated') || 'updated') as Activity['type'],
    message,
    promptId: typeof raw.promptId === 'string' ? raw.promptId : null,
    createdAt: asIsoDate(raw.createdAt, new Date().toISOString()),
  };
}

function normalizeRun(raw: unknown): TestRun | null {
  if (!isRecord(raw)) return null;
  const prompt = asString(raw.prompt);
  const response = asString(raw.response);
  if (!prompt || !response) return null;
  return {
    id: asString(raw.id) || uid(),
    prompt,
    response,
    model: asString(raw.model, 'unknown') || 'unknown',
    createdAt: asIsoDate(raw.createdAt, new Date().toISOString()),
    latencyMs:
      typeof raw.latencyMs === 'number' && Number.isFinite(raw.latencyMs)
        ? Math.max(0, Math.round(raw.latencyMs))
        : 0,
    usage: isRecord(raw.usage)
      ? {
          prompt_tokens:
            typeof raw.usage.prompt_tokens === 'number' ? raw.usage.prompt_tokens : undefined,
          completion_tokens:
            typeof raw.usage.completion_tokens === 'number'
              ? raw.usage.completion_tokens
              : undefined,
          total_tokens:
            typeof raw.usage.total_tokens === 'number' ? raw.usage.total_tokens : undefined,
        }
      : null,
  };
}

export interface BackupFile {
  app: 'promptforge';
  version: number;
  exportedAt: string;
  prompts: Prompt[];
  activity: Activity[];
  runs: TestRun[];
  settings?: Partial<Settings>;
}

export function readPrompts(): Prompt[] {
  const raw = readJSON<unknown>(STORAGE_KEYS.prompts, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizePrompt).filter((prompt): prompt is Prompt => prompt !== null);
}

export function readActivity(): Activity[] {
  const raw = readJSON<unknown>(STORAGE_KEYS.activity, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeActivity)
    .filter((item): item is Activity => item !== null)
    .slice(0, 200);
}

export function readRuns(): TestRun[] {
  const raw = readJSON<unknown>(STORAGE_KEYS.runs, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeRun).filter((run): run is TestRun => run !== null).slice(0, 50);
}

export function createBackup(): BackupFile {
  return {
    app: 'promptforge',
    version: 1,
    exportedAt: new Date().toISOString(),
    prompts: readPrompts(),
    activity: readActivity(),
    runs: readRuns(),
    settings: readJSON<Partial<Settings>>(STORAGE_KEYS.settings, {}),
  };
}

export function parseBackup(text: string): BackupFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }

  if (!isRecord(parsed)) {
    throw new Error('The backup file must contain a JSON object.');
  }

  if (!Array.isArray(parsed.prompts)) {
    throw new Error('The backup file does not contain a prompts array.');
  }

  const prompts = parsed.prompts
    .map(normalizePrompt)
    .filter((prompt): prompt is Prompt => prompt !== null);

  if (parsed.prompts.length > 0 && prompts.length === 0) {
    throw new Error('No valid prompts were found in that file.');
  }

  const activity = Array.isArray(parsed.activity)
    ? parsed.activity
        .map(normalizeActivity)
        .filter((item): item is Activity => item !== null)
    : [];

  const runs = Array.isArray(parsed.runs)
    ? parsed.runs.map(normalizeRun).filter((run): run is TestRun => run !== null)
    : [];

  const settings = isRecord(parsed.settings)
    ? (parsed.settings as Partial<Settings>)
    : undefined;

  return {
    app: 'promptforge',
    version: 1,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    prompts,
    activity,
    runs,
    settings,
  };
}

export interface RestoreResult {
  prompts: number;
  activity: number;
  runs: number;
}

export function restoreBackup(backup: BackupFile, mode: 'merge' | 'replace'): RestoreResult {
  const existingPrompts = readPrompts();
  const existingActivity = readActivity();
  const existingRuns = readRuns();

  let prompts: Prompt[];
  let activity: Activity[];
  let runs: TestRun[];

  if (mode === 'replace') {
    prompts = backup.prompts;
    activity = backup.activity;
    runs = backup.runs;
  } else {
    const byId = new Map<string, Prompt>();
    existingPrompts.forEach((prompt) => byId.set(prompt.id, prompt));
    backup.prompts.forEach((prompt) => byId.set(prompt.id, prompt));
    prompts = Array.from(byId.values());

    const activityById = new Map<string, Activity>();
    [...existingActivity, ...backup.activity].forEach((item) =>
      activityById.set(item.id, item)
    );
    activity = Array.from(activityById.values())
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .slice(0, 100);

    const runsById = new Map<string, TestRun>();
    [...existingRuns, ...backup.runs].forEach((run) => runsById.set(run.id, run));
    runs = Array.from(runsById.values())
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .slice(0, 25);
  }

  writeJSON(STORAGE_KEYS.prompts, prompts);
  writeJSON(STORAGE_KEYS.activity, activity);
  writeJSON(STORAGE_KEYS.runs, runs);

  if (backup.settings && isRecord(backup.settings)) {
    const current = readJSON<Partial<Settings>>(STORAGE_KEYS.settings, {});
    writeJSON(STORAGE_KEYS.settings, { ...current, ...backup.settings });
  }

  markSeeded();
  return { prompts: prompts.length, activity: activity.length, runs: runs.length };
}

export function clearLocalData(includeSettings = false): void {
  removeKey(STORAGE_KEYS.prompts);
  removeKey(STORAGE_KEYS.activity);
  removeKey(STORAGE_KEYS.runs);
  removeKey(STORAGE_KEYS.seeded);
  if (includeSettings) removeKey(STORAGE_KEYS.settings);
}

export function storageSummary(): { prompts: number; bytes: number } {
  let bytes = 0;
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      const raw = window.localStorage.getItem(key);
      if (raw) bytes += raw.length * 2;
    });
  } catch {
    bytes = 0;
  }
  return { prompts: readPrompts().length, bytes };
}
