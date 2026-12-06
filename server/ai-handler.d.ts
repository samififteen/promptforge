import type { IncomingMessage, ServerResponse } from 'node:http';

export interface GroqModel {
  id: string;
  label: string;
  description: string;
}

export interface AiHandlerOptions {
  apiKey?: string;
  defaultModel?: string;
}

export declare const GROQ_MODELS: GroqModel[];

export declare function createAiHandler(
  options?: AiHandlerOptions
): (req: IncomingMessage, res: ServerResponse) => Promise<void>;
