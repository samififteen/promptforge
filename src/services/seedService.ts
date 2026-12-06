import { STARTER_PROMPTS } from '@/data/starterPrompts';
import type { Prompt } from '@/types';
import * as activityService from './activityService';
import * as promptService from './promptService';
import { hasSeeded, markSeeded } from './storageService';

function daysAgo(days: number, hours = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(date.getHours() - hours);
  return date.toISOString();
}

/**
 * Adds a few genuinely useful starter prompts the first time PromptForge is
 * opened, so the dashboard and library are not empty on a fresh install.
 * Activity entries only describe what actually happened in local storage.
 */
export function seedStarterData(): void {
  if (hasSeeded()) return;
  markSeeded();

  if (promptService.getAll().length > 0) return;

  const seeded: Prompt[] = STARTER_PROMPTS.map((starter) => {
    const created = promptService.createPrompt(starter.draft);
    return {
      ...created,
      favorite: starter.favorite,
      usageCount: starter.usageCount,
      createdAt: daysAgo(starter.ageDays),
      updatedAt: daysAgo(starter.ageDays, 2),
      lastUsedAt:
        starter.usageCount > 0 ? daysAgo(Math.max(0.1, starter.ageDays - 1)) : null,
    };
  }).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  promptService.replaceAll(seeded);

  STARTER_PROMPTS.forEach((starter) => {
    const prompt = seeded.find((item) => item.title === starter.draft.title);
    activityService.logActivity(
      'created',
      `Created prompt: ${starter.draft.title}`,
      prompt?.id ?? null,
      daysAgo(starter.ageDays)
    );
  });

  const favorite = seeded.find((item) => item.favorite);
  if (favorite) {
    activityService.logActivity(
      'favorite',
      `Favorited: ${favorite.title}`,
      favorite.id,
      daysAgo(4)
    );
  }
}
