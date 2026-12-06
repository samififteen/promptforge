export type Category =
  | 'Coding'
  | 'Writing'
  | 'Marketing'
  | 'Education'
  | 'Business'
  | 'Research'
  | 'Image Generation'
  | 'Productivity'
  | 'Other';

export type Theme = 'dark' | 'light' | 'system';

export interface PromptVersion {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface Prompt {
  id: string;
  title: string;
  description: string;
  content: string;
  category: Category;
  tags: string[];
  model: string;
  favorite: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
  lastUsedAt: string | null;
  history: PromptVersion[];
}

export interface PromptDraft {
  title: string;
  description: string;
  content: string;
  category: Category;
  tags: string[];
  model: string;
}

export type ActivityType =
  | 'created'
  | 'updated'
  | 'improved'
  | 'run'
  | 'duplicated'
  | 'deleted'
  | 'favorite'
  | 'imported'
  | 'template';

export interface Activity {
  id: string;
  type: ActivityType;
  message: string;
  promptId: string | null;
  createdAt: string;
}

export interface TokenUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
}

export interface TestRun {
  id: string;
  prompt: string;
  model: string;
  response: string;
  createdAt: string;
  latencyMs: number;
  usage: TokenUsage | null;
}

export interface Settings {
  theme: Theme;
  defaultModel: string;
}

export interface ModelOption {
  id: string;
  label: string;
  description?: string;
}

export type SortOption = 'newest' | 'oldest' | 'most-used' | 'recently-updated';

export type ImproveAction =
  | 'clarity'
  | 'context'
  | 'detail'
  | 'shorter'
  | 'structured'
  | 'coding'
  | 'image'
  | 'research'
  | 'ambiguity';

export interface ImproveResult {
  improved: string;
  explanation: string;
  model: string;
  usage: TokenUsage | null;
  action: ImproveAction;
}

export interface RunResult {
  output: string;
  model: string;
  usage: TokenUsage | null;
  latencyMs: number;
}

export interface AIStatus {
  configured: boolean;
  provider: string;
  models: ModelOption[];
  defaultModel?: string;
  message?: string;
}
