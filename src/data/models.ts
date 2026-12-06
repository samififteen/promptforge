import type { ModelOption } from '@/types';

/**
 * Target models are metadata you attach to a prompt so you remember what it was
 * written for. They are not connections.
 */
export const TARGET_MODELS: ModelOption[] = [
  { id: 'any', label: 'Any model', description: 'Model agnostic' },
  { id: 'gpt-4o', label: 'GPT-4o', description: 'OpenAI' },
  { id: 'claude-sonnet', label: 'Claude Sonnet', description: 'Anthropic' },
  { id: 'gemini-pro', label: 'Gemini Pro', description: 'Google' },
  { id: 'llama-3.3-70b', label: 'Llama 3.3 70B', description: 'Meta / Groq' },
  { id: 'mistral-large', label: 'Mistral Large', description: 'Mistral AI' },
  { id: 'deepseek-v3', label: 'DeepSeek V3', description: 'DeepSeek' },
];

/**
 * Models that can actually run through the server-side Groq proxy.
 * Keep this list in sync with `server/ai-handler.js`.
 */
export const GROQ_MODELS: ModelOption[] = [
  {
    id: 'openai/gpt-oss-120b',
    label: 'GPT-OSS 120B',
    description: 'Strongest reasoning in the Groq catalog.',
  },
  {
    id: 'openai/gpt-oss-20b',
    label: 'GPT-OSS 20B',
    description: 'Faster, lighter rewrites for short prompts.',
  },
  {
    id: 'qwen/qwen3.8-27b',
    label: 'Qwen 3.8 27B',
    description: 'Structured output and multilingual prompts.',
  },
];

export const DEFAULT_MODEL_ID = GROQ_MODELS[0].id;

export function targetModelLabel(id: string): string {
  return TARGET_MODELS.find((model) => model.id === id)?.label ?? id;
}

export function groqModelLabel(id: string): string {
  if (!id) return 'Unknown model';
  return GROQ_MODELS.find((model) => model.id === id)?.label ?? id;
}
