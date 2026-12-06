import { createObjectStore } from '@/lib/createStore';
import { DEFAULT_MODEL_ID } from '@/data/models';
import { readJSON, STORAGE_KEYS, writeJSON } from './storageService';
import type { Settings, Theme } from '@/types';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  defaultModel: DEFAULT_MODEL_ID,
};

function isTheme(value: unknown): value is Theme {
  return value === 'dark' || value === 'light' || value === 'system';
}

function readSettings(): Settings {
  const raw = readJSON<Partial<Settings>>(STORAGE_KEYS.settings, {});
  return {
    theme: isTheme(raw.theme) ? raw.theme : DEFAULT_SETTINGS.theme,
    defaultModel:
      typeof raw.defaultModel === 'string' && raw.defaultModel
        ? raw.defaultModel
        : DEFAULT_SETTINGS.defaultModel,
  };
}

const store = createObjectStore<Settings>(readSettings, (value) =>
  writeJSON(STORAGE_KEYS.settings, value)
);

export const subscribe = store.subscribe;
export const reload = store.reload;

export function getSettings(): Settings {
  return store.get();
}

export function updateSettings(patch: Partial<Settings>): void {
  store.update(patch);
}
