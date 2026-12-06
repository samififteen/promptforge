/**
 * PromptForge AI proxy.
 *
 * Keeps the Groq API key on the server. The browser only ever talks to
 * `/api/ai/*` on the same origin.
 *
 * Endpoints:
 *   GET  /api/ai/status   → whether a key is configured, model allowlist
 *   POST /api/ai/improve  → rewrite a prompt + explain the changes
 *   POST /api/ai/run      → execute a prompt and return the model output
 */

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const REQUEST_TIMEOUT_MS = 45_000;
const MAX_CONTENT_LENGTH = 24_000;

/** Model allowlist. Keep in sync with `src/data/models.ts`. */
export const GROQ_MODELS = [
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

const DEFAULT_MODEL = GROQ_MODELS[0].id;

const ACTIONS = {
  clarity: {
    label: 'Improve clarity',
    instruction:
      'Rewrite it so the instructions are unambiguous, specific and easy for a model to follow. Remove vague wording and define the expected output.',
  },
  context: {
    label: 'Add more context',
    instruction:
      'Add the background, audience, constraints and success criteria a model needs to produce a genuinely useful answer. Only add context that follows from the original intent and clearly label assumptions.',
  },
  detail: {
    label: 'Make the prompt more detailed',
    instruction:
      'Expand the prompt with concrete requirements: context, output format, tone, length, quality criteria and edge cases to handle.',
  },
  shorter: {
    label: 'Make it shorter',
    instruction:
      'Compress the prompt to its essential instructions while keeping every requirement. Prefer short, direct directives over prose.',
  },
  structured: {
    label: 'Convert into a structured prompt',
    instruction:
      'Convert it into a structured prompt with clear markdown sections: Role, Task, Context, Constraints, Output format. Keep it complete but tight.',
  },
  coding: {
    label: 'Optimize for coding tasks',
    instruction:
      'Rewrite it for a coding assistant. Include language or framework context, acceptance criteria, error handling, performance and testing expectations, and request an output format such as code plus a short rationale.',
  },
  image: {
    label: 'Optimize for image generation',
    instruction:
      'Rewrite it as a strong text-to-image prompt. Cover subject, composition, style, lighting, colour palette, camera or lens, mood and quality cues. Stay concrete and visual.',
  },
  research: {
    label: 'Optimize for research',
    instruction:
      'Rewrite it for research work. Define scope, sources, time range and method, and ask for citations, trade-offs and open questions. Require a clear separation between evidence and inference.',
  },
  ambiguity: {
    label: 'Fix ambiguity',
    instruction:
      'Find ambiguous or conflicting requirements and resolve them explicitly. State the assumptions you make. Do not silently drop any request.',
  },
};

const IMPROVER_SYSTEM_PROMPT = [
  'You are PromptForge, a senior prompt engineer who rewrites prompts for production AI systems.',
  'You keep the author’s intent, never invent facts, and preserve {{variables}} exactly as written.',
  'You write prompts that are specific, testable and honest about constraints.',
].join(' ');

const RUN_SYSTEM_PROMPT =
  'You are the assistant behind PromptForge. Follow the user prompt precisely. Return only the requested answer with no meta commentary about being an AI.';

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(payload);
}

function httpError(message, statusCode) {
  return Object.assign(new Error(message), { statusCode });
}

function readJsonBody(req, limit = 512_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(httpError('Request body is too large.', 413));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(httpError('Request body must be valid JSON.', 400));
      }
    });
    req.on('error', reject);
  });
}

async function callGroq({ apiKey, model, messages, temperature, maxTokens }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: false,
      }),
      signal: controller.signal,
    });

    const text = await response.text();
    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const detail =
        (payload && payload.error && (payload.error.message || payload.error.code)) ||
        text ||
        'Unknown error';
      throw httpError(
        typeof detail === 'string' ? detail : JSON.stringify(detail),
        response.status
      );
    }

    if (!payload) {
      throw httpError('Groq returned an unreadable response.', 502);
    }

    return payload;
  } catch (error) {
    if (error && error.name === 'AbortError') {
      throw httpError(
        `The AI request timed out after ${Math.round(REQUEST_TIMEOUT_MS / 1000)}s. Try a shorter prompt or another model.`,
        504
      );
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function friendlyError(error) {
  const status = error.statusCode;
  if (status === 401 || status === 403) {
    return 'Groq rejected the API key. Check GROQ_API_KEY in your .env file and restart the server.';
  }
  if (status === 429) {
    return 'Groq rate limit reached for this key. Wait a few seconds and try again.';
  }
  if (status === 404) {
    return 'That model is not available on this Groq account. Pick another model in Settings.';
  }
  if (status === 413) {
    return 'That request is too large for Groq. Shorten the prompt and try again.';
  }
  if (status === 400) {
    return `Groq rejected the request: ${error.message}`;
  }
  if (status >= 500) {
    return 'Groq returned a server error. Please try again in a moment.';
  }
  return error.message || 'The AI request failed.';
}

function parseImprovement(raw) {
  if (typeof raw !== 'string' || !raw.trim()) {
    return { improved: '', explanation: '' };
  }
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidates = [fenced ? fenced[1] : trimmed, trimmed];
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) candidates.push(trimmed.slice(start, end + 1));

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      const improved =
        typeof parsed.improved === 'string'
          ? parsed.improved
          : typeof parsed.prompt === 'string'
            ? parsed.prompt
            : typeof parsed.result === 'string'
              ? parsed.result
              : null;
      if (improved && improved.trim()) {
        return {
          improved: improved.trim(),
          explanation:
            typeof parsed.explanation === 'string' ? parsed.explanation.trim() : '',
        };
      }
    } catch {
      // try the next candidate
    }
  }

  return { improved: trimmed, explanation: '' };
}

function coerceModel(requested) {
  const match = GROQ_MODELS.find((model) => model.id === requested);
  return match ? match.id : DEFAULT_MODEL;
}

export function createAiHandler({ apiKey = '', defaultModel = DEFAULT_MODEL } = {}) {
  const key = typeof apiKey === 'string' ? apiKey.trim() : '';
  const configured = key.length > 0;
  const fallbackModel = GROQ_MODELS.some((model) => model.id === defaultModel)
    ? defaultModel
    : DEFAULT_MODEL;

  return async function aiHandler(req, res) {
    let pathname = '/';
    try {
      pathname = new URL(req.url || '/', 'http://127.0.0.1').pathname;
    } catch {
      sendJson(res, 400, { error: 'Invalid request URL.' });
      return;
    }

    if (!pathname.startsWith('/api/ai')) {
      sendJson(res, 404, { error: 'Not found.' });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/ai/status') {
      sendJson(res, 200, {
        configured,
        provider: 'Groq',
        models: GROQ_MODELS,
        defaultModel: fallbackModel,
        ...(configured
          ? {}
          : {
              message:
                'No GROQ_API_KEY found on the server. Add it to your .env file and restart the dev server.',
            }),
      });
      return;
    }

    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }

    if (!configured) {
      sendJson(res, 503, {
        error:
          'AI features are not configured. Add GROQ_API_KEY to your .env file and restart the server.',
        code: 'not_configured',
      });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      sendJson(res, error.statusCode || 400, { error: error.message || 'Invalid request.' });
      return;
    }

    const model = coerceModel(body && body.model ? body.model : fallbackModel);

    try {
      if (pathname === '/api/ai/improve') {
        const content = typeof body.content === 'string' ? body.content.trim() : '';
        const action = ACTIONS[body.action];

        if (!content) {
          sendJson(res, 400, { error: 'Enter a prompt to improve.' });
          return;
        }
        if (!action) {
          sendJson(res, 400, { error: 'Unknown improvement action.' });
          return;
        }
        if (content.length > MAX_CONTENT_LENGTH) {
          sendJson(res, 413, {
            error: `Prompts longer than ${MAX_CONTENT_LENGTH.toLocaleString()} characters are not supported.`,
          });
          return;
        }

        const userMessage = [
          `Goal: ${action.label}.`,
          `What to change: ${action.instruction}`,
          '',
          'Return ONLY minified JSON with this exact shape:',
          '{"improved":"the rewritten prompt","explanation":"2-4 sentences describing what changed and why"}',
          '',
          'Rules:',
          '- Do not wrap the JSON in markdown fences and do not add commentary outside it.',
          '- Preserve every {{variable}} exactly as written.',
          '- Keep the language of the original prompt.',
          '- Never invent specific facts about the user’s project. Use placeholders instead.',
          '',
          'PROMPT TO REWRITE:',
          '"""',
          content,
          '"""',
        ].join('\n');

        const payload = await callGroq({
          apiKey: key,
          model,
          messages: [
            { role: 'system', content: IMPROVER_SYSTEM_PROMPT },
            { role: 'user', content: userMessage },
          ],
          temperature: 0.4,
          maxTokens: 2048,
        });

        const raw =
          payload.choices &&
          payload.choices[0] &&
          payload.choices[0].message &&
          payload.choices[0].message.content;
        const parsed = parseImprovement(raw);

        if (!parsed.improved) {
          sendJson(res, 502, {
            error: 'The model returned an empty response. Nothing was replaced — try again.',
          });
          return;
        }

        sendJson(res, 200, {
          improved: parsed.improved,
          explanation:
            parsed.explanation ||
            'The model rewrote the prompt but did not return a change summary.',
          model: payload.model || model,
          usage: payload.usage || null,
          action: body.action,
        });
        return;
      }

      if (pathname === '/api/ai/run') {
        const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
        if (!prompt) {
          sendJson(res, 400, { error: 'Enter a prompt to run.' });
          return;
        }
        if (prompt.length > MAX_CONTENT_LENGTH) {
          sendJson(res, 413, {
            error: `Prompts longer than ${MAX_CONTENT_LENGTH.toLocaleString()} characters are not supported.`,
          });
          return;
        }

        const rawTemperature = Number(body.temperature);
        const temperature = Number.isFinite(rawTemperature)
          ? Math.min(2, Math.max(0, rawTemperature))
          : 0.7;
        const rawMaxTokens = Number(body.maxTokens);
        const maxTokens = Number.isFinite(rawMaxTokens)
          ? Math.min(4096, Math.max(64, Math.floor(rawMaxTokens)))
          : 1024;

        const startedAt = Date.now();
        const payload = await callGroq({
          apiKey: key,
          model,
          messages: [
            { role: 'system', content: RUN_SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
          temperature,
          maxTokens,
        });

        const output =
          payload.choices &&
          payload.choices[0] &&
          payload.choices[0].message &&
          payload.choices[0].message.content;

        if (typeof output !== 'string' || !output.trim()) {
          sendJson(res, 502, {
            error: 'The model returned an empty response. Try again or adjust the prompt.',
          });
          return;
        }

        sendJson(res, 200, {
          output,
          model: payload.model || model,
          usage: payload.usage || null,
          latencyMs: Date.now() - startedAt,
        });
        return;
      }

      sendJson(res, 404, { error: 'Not found.' });
    } catch (error) {
      const status =
        error && Number.isFinite(error.statusCode) && error.statusCode >= 400
          ? error.statusCode
          : 502;
      sendJson(res, status, { error: friendlyError(error || {}) });
    }
  };
}
