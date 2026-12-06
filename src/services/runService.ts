import { createListStore } from '@/lib/createStore';
import { uid } from '@/lib/utils';
import { readRuns, STORAGE_KEYS, writeJSON } from './storageService';
import type { TestRun } from '@/types';

const MAX_RUNS = 25;

const store = createListStore<TestRun>(readRuns, (value) =>
  writeJSON(STORAGE_KEYS.runs, value)
);

export const subscribe = store.subscribe;
export const reload = store.reload;

export function getAll(): TestRun[] {
  return store.get();
}

export function addRun(input: Omit<TestRun, 'id' | 'createdAt'>): TestRun {
  const run: TestRun = {
    ...input,
    id: uid(),
    createdAt: new Date().toISOString(),
  };
  store.set([run, ...store.get()].slice(0, MAX_RUNS));
  return run;
}

export function deleteRun(id: string): void {
  store.set(store.get().filter((run) => run.id !== id));
}

export function clearRuns(): void {
  store.set([]);
}
