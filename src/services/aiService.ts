import type { AIStatus, ImproveAction, ImproveResult, RunResult } from '@/types';

const API_BASE = '/api/ai';
const DEFAULT_TIMEOUT_MS = 60_000;

export class AIError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status = 0, code?: string) {
    super(message);
    this.name = 'AIError';
    this.status = status;
    this.code = code;
  }
}

async function toAIError(response: Response): Promise<AIError> {
  let message = `The AI request failed (HTTP ${response.status}).`;
  let code: string | undefined;
  try {
    const data: unknown = await response.json();
    if (data && typeof data === 'object') {
      const record = data as Record<string, unknown>;
      if (typeof record.error === 'string' && record.error.trim()) message = record.error;
      if (typeof record.code === 'string') code = record.code;
    }
  } catch {
    // keep the fallback message
  }

  if (response.status === 404) {
    message =
      'The AI proxy was not found. Run the app with `npm run dev` (or `npm start` after a build) so /api requests are served.';
  }

  return new AIError(message, response.status, code);
}

async function post<T>(path: string, body: unknown, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) throw await toAIError(response);
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof AIError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new AIError(
        'The request timed out. Groq did not answer in time — try a shorter prompt or another model.',
        408
      );
    }
    throw new AIError(
      'Could not reach the AI proxy. Make sure the dev server is running and try again.',
      0
    );
  } finally {
    window.clearTimeout(timer);
  }
}

let cachedStatus: AIStatus | null = null;

export async function getAIStatus(force = false): Promise<AIStatus> {
  if (cachedStatus && !force) return cachedStatus;

  try {
    const response = await fetch(`${API_BASE}/status`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as AIStatus;
    cachedStatus = data;
    return data;
  } catch {
    const fallback: AIStatus = {
      configured: false,
      provider: 'Groq',
      models: [],
      message:
        'The AI proxy is unreachable. Start the app with `npm run dev` (or `npm start`) so API requests can be served.',
    };
    return fallback;
  }
}

export interface ImproveRequest {
  content: string;
  action: ImproveAction;
  model?: string;
}

export function improvePrompt({ content, action, model }: ImproveRequest): Promise<ImproveResult> {
  return post<ImproveResult>('/improve', { content, action, model });
}

export interface RunRequest {
  prompt: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export function runPrompt(request: RunRequest): Promise<RunResult> {
  return post<RunResult>('/run', request);
}

export function resetAIStatusCache(): void {
  cachedStatus = null;
}
