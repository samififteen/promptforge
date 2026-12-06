import type { Category } from '@/types';

export const CATEGORIES: Category[] = [
  'Coding',
  'Writing',
  'Marketing',
  'Education',
  'Business',
  'Research',
  'Image Generation',
  'Productivity',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Coding: '#e0703c',
  Writing: '#c8a24a',
  Marketing: '#7f9c86',
  Education: '#7590a6',
  Business: '#b4845c',
  Research: '#8b8f96',
  'Image Generation': '#a97a6d',
  Productivity: '#8d9b70',
  Other: '#8a8176',
};

export const CATEGORY_DESCRIPTIONS: Record<Category, string> = {
  Coding: 'Components, debugging, reviews and architecture',
  Writing: 'Emails, articles, outlines and editing',
  Marketing: 'Campaigns, copy, social and positioning',
  Education: 'Explanations, study plans and tutoring',
  Business: 'Strategy, product and operations',
  Research: 'Analysis, literature and synthesis',
  'Image Generation': 'Visual prompts for diffusion models',
  Productivity: 'Planning, meetings and personal systems',
  Other: 'Everything that does not fit elsewhere',
};

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as string[]).includes(value);
}
