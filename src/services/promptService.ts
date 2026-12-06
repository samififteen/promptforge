import { createListStore } from '@/lib/createStore';
import { uid } from '@/lib/utils';
import { readPrompts, STORAGE_KEYS, writeJSON } from './storageService';
import type { Category, Prompt, PromptDraft, SortOption } from '@/types';

const store = createListStore<Prompt>(readPrompts, (value) =>
  writeJSON(STORAGE_KEYS.prompts, value)
);

export const subscribe = store.subscribe;
export const reload = store.reload;

export function getAll(): Prompt[] {
  return store.get();
}

export function replaceAll(prompts: Prompt[]): void {
  store.set(prompts);
}

export function getById(id: string | null | undefined): Prompt | null {
  if (!id) return null;
  return store.get().find((prompt) => prompt.id === id) ?? null;
}

export function createPrompt(draft: PromptDraft): Prompt {
  const now = new Date().toISOString();
  const prompt: Prompt = {
    id: uid(),
    title: draft.title.trim(),
    description: draft.description.trim(),
    content: draft.content,
    category: draft.category,
    tags: draft.tags.map((tag) => tag.trim()).filter(Boolean),
    model: draft.model,
    favorite: false,
    usageCount: 0,
    createdAt: now,
    updatedAt: now,
    lastUsedAt: null,
    history: [],
  };
  store.set([prompt, ...store.get()]);
  return prompt;
}

export interface UpdateOptions {
  recordVersion?: boolean;
}

export function updatePrompt(
  id: string,
  patch: Partial<PromptDraft>,
  options: UpdateOptions = {}
): Prompt | null {
  const current = getById(id);
  if (!current) return null;

  const now = new Date().toISOString();
  const next: Prompt = {
    ...current,
    ...patch,
    tags: patch.tags ? patch.tags.map((tag) => tag.trim()).filter(Boolean) : current.tags,
    title: patch.title !== undefined ? patch.title.trim() : current.title,
    description:
      patch.description !== undefined ? patch.description.trim() : current.description,
    updatedAt: now,
  };

  const contentChanged = patch.content !== undefined && patch.content !== current.content;

  if (options.recordVersion && contentChanged) {
    next.history = [
      {
        id: uid(),
        title: current.title,
        content: current.content,
        createdAt: current.updatedAt,
      },
      ...current.history,
    ].slice(0, 20);
  }

  store.set(store.get().map((prompt) => (prompt.id === id ? next : prompt)));
  return next;
}

export function deletePrompt(id: string): boolean {
  const exists = getById(id) !== null;
  if (!exists) return false;
  store.set(store.get().filter((prompt) => prompt.id !== id));
  return true;
}

export function duplicatePrompt(id: string): Prompt | null {
  const source = getById(id);
  if (!source) return null;

  const now = new Date().toISOString();
  const copy: Prompt = {
    ...source,
    id: uid(),
    title: source.title.endsWith('(copy)')
      ? source.title
      : `${source.title} (copy)`.slice(0, 160),
    favorite: false,
    usageCount: 0,
    createdAt: now,
    updatedAt: now,
    lastUsedAt: null,
    history: [],
  };

  store.set([copy, ...store.get()]);
  return copy;
}

export function toggleFavorite(id: string): Prompt | null {
  const prompt = getById(id);
  if (!prompt) return null;
  const next = {
    ...prompt,
    favorite: !prompt.favorite,
    updatedAt: new Date().toISOString(),
  };
  store.set(store.get().map((item) => (item.id === id ? next : item)));
  return next;
}

export function registerUsage(id: string): Prompt | null {
  const prompt = getById(id);
  if (!prompt) return null;
  const now = new Date().toISOString();
  const next = {
    ...prompt,
    usageCount: prompt.usageCount + 1,
    lastUsedAt: now,
  };
  store.set(store.get().map((item) => (item.id === id ? next : item)));
  return next;
}

export interface PromptFilterOptions {
  query?: string;
  category?: Category | 'All';
  favoritesOnly?: boolean;
  sort?: SortOption;
}

export function filterPrompts(
  prompts: Prompt[],
  {
    query = '',
    category = 'All',
    favoritesOnly = false,
    sort = 'newest',
  }: PromptFilterOptions
): Prompt[] {
  const searchTerm = query.trim().toLowerCase();

  const filtered = prompts.filter((prompt) => {
    if (category !== 'All' && prompt.category !== category) return false;
    if (favoritesOnly && !prompt.favorite) return false;
    if (!searchTerm) return true;
    return (
      prompt.title.toLowerCase().includes(searchTerm) ||
      prompt.description.toLowerCase().includes(searchTerm) ||
      prompt.content.toLowerCase().includes(searchTerm) ||
      prompt.category.toLowerCase().includes(searchTerm) ||
      prompt.tags.some((tag) => tag.toLowerCase().includes(searchTerm))
    );
  });

  const sorted = [...filtered];
  switch (sort) {
    case 'oldest':
      sorted.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
      break;
    case 'most-used':
      sorted.sort(
        (a, b) =>
          b.usageCount - a.usageCount || +new Date(b.updatedAt) - +new Date(a.updatedAt)
      );
      break;
    case 'recently-updated':
      sorted.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
      break;
    default:
      sorted.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
  return sorted;
}
