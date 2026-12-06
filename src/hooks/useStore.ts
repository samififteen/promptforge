import { useSyncExternalStore } from 'react';
import * as activityService from '@/services/activityService';
import * as promptService from '@/services/promptService';
import * as runService from '@/services/runService';
import * as settingsService from '@/services/settingsService';
import type { Activity, Prompt, Settings, TestRun } from '@/types';

export function usePrompts(): Prompt[] {
  return useSyncExternalStore(
    promptService.subscribe,
    promptService.getAll,
    promptService.getAll
  );
}

export function usePrompt(id: string | null): Prompt | null {
  const prompts = usePrompts();
  if (!id) return null;
  return prompts.find((prompt) => prompt.id === id) ?? null;
}

export function useActivityLog(): Activity[] {
  return useSyncExternalStore(
    activityService.subscribe,
    activityService.getAll,
    activityService.getAll
  );
}

export function useTestRuns(): TestRun[] {
  return useSyncExternalStore(runService.subscribe, runService.getAll, runService.getAll);
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    settingsService.subscribe,
    settingsService.getSettings,
    settingsService.getSettings
  );
}
