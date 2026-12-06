import { createListStore } from '@/lib/createStore';
import { uid } from '@/lib/utils';
import { readActivity, STORAGE_KEYS, writeJSON } from './storageService';
import type { Activity, ActivityType } from '@/types';

const MAX_ACTIVITY = 100;

const store = createListStore<Activity>(readActivity, (value) =>
  writeJSON(STORAGE_KEYS.activity, value)
);

export const subscribe = store.subscribe;
export const reload = store.reload;

export function getAll(): Activity[] {
  return store.get();
}

export function logActivity(
  type: ActivityType,
  message: string,
  promptId: string | null = null,
  createdAt?: string
): Activity {
  const entry: Activity = {
    id: uid(),
    type,
    message,
    promptId,
    createdAt: createdAt ?? new Date().toISOString(),
  };
  const next = [entry, ...store.get()]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, MAX_ACTIVITY);
  store.set(next);
  return entry;
}

export function clearActivity(): void {
  store.set([]);
}
