# PromptForge

**Turn Better Ideas Into Better Prompts.**

PromptForge is a local-first prompt engineering workspace. Write structured prompts, improve them with a real LLM, organize them in a searchable library, start from production-ready templates and test everything in a playground that tells you which model actually answered.

Built with React, Vite, TypeScript, Tailwind CSS, Framer Motion and Recharts, with Groq for AI features through a server-side proxy.

**Live demo:** <https://promptforge-azure-zeta.vercel.app/> — Vercel hosts the app; the Groq proxy runs on Render.

---

## Overview

Most prompt work happens in scattered documents and chat windows. PromptForge gives it a home:

- A **builder** that separates instructions, context, metadata and reusable variables.
- An **AI improver** with nine distinct rewrite goals, side-by-side comparison and an explanation of every change.
- A **library** with search, category filters, favorites, usage counts and duplication.
- **19 templates** across coding, writing, marketing, education, business, research, image generation and productivity.
- A **playground** that runs prompts on real Groq models, shows the responding model, token usage and latency, and keeps a local run history.
- **Export / import** of a complete JSON backup and a settings page that is honest about what is and is not configured.

There is no account, no backend database and no tracking. Prompts live in your browser's `localStorage`. The only network calls are to the local `/api/ai` proxy when you explicitly run an AI action.

---

## Features

### Prompt Builder
- Title, description, category, tags and target model metadata.
- Monospace prompt editor with character, word and estimated token counts.
- `{{variable}}` support with live detection, quick insertion at the cursor and fillable values.
- Live preview that highlights unfilled variables in amber.
- Save, copy the final filled prompt, reset, export and delete.
- Version history: each saved content change keeps the previous snapshot (up to 20).
- Keyboard shortcuts: `Ctrl/Cmd + S` save, `Ctrl/Cmd + Shift + C` copy, `Ctrl/Cmd + Enter` open in the playground.

### AI Prompt Improver (Groq)
Nine goals: improve clarity, add context, add detail, shorten, structure, optimize for coding, images or research, and fix ambiguity.

- Original and improved prompts side by side.
- A written explanation of what changed.
- Copy, save as a new prompt, or feed the result back in as input.
- Input validation, request timeouts, loading skeletons and explicit error states.
- On failure the original prompt is preserved and **no response is fabricated**.

### Prompt Library
- Search across titles, descriptions, content, categories and tags.
- Filter by any of the nine categories, favorites only, or both.
- Sort by newest, oldest, most used or recently updated.
- Preview, copy, edit, duplicate, export or delete a prompt.
- Usage counts that increase when you copy a prompt.
- “Surprise me” random discovery.

### Prompt Templates
- 19 prebuilt prompts with variables, categories and tags.
- Search and category filters.
- Preview any template, then open it directly in the builder.

### Prompt Playground
- Run a prompt on a supported Groq model.
- Choose a model and temperature, fill variables, and copy the response.
- The footer and header show the model that actually processed the request, plus latency and token usage.
- Save the prompt to the library from the playground.
- Local history of previous runs with view and delete.
- Clear notice when the API is not configured.

### Dashboard
- Real counts from stored data: saved prompts, AI improvements, favorites, playground runs.
- Category distribution chart and a seven-day activity chart (Recharts).
- Recently edited prompts, recent activity feed and quick actions.

### Settings
- Dark / Light / System theme with no flash on reload.
- AI configuration status, setup instructions and a default model selector.
- Export a full JSON backup; import with merge or replace.
- Clear local data behind a confirmation dialog.
- Storage usage, version and documentation.

---

## Screenshots

Captured at 1440×900 in the dark theme.

### Landing page

![PromptForge landing page with the builder preview](docs/screenshots/landing.png)

### Dashboard

![Dashboard with prompt counts, category chart and seven-day activity](docs/screenshots/dashboard.png)

### Prompt Builder

![Prompt Builder with a React template and live variable preview](docs/screenshots/builder.png)

### Prompt Improver

![Prompt Improver with nine rewrite goals and a model selector](docs/screenshots/improver.png)

### Prompt Library

![Prompt Library with search, category filters and saved prompts](docs/screenshots/library.png)

### Playground

![Prompt Playground with prompt input, model selector and run history](docs/screenshots/playground.png)

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | React 18, Vite 5, TypeScript |
| Styling | Tailwind CSS, shadcn-style primitives built on the design tokens |
| Icons | Lucide React |
| Animation | Framer Motion |
| Routing | React Router 6 |
| Charts | Recharts |
| AI | Groq Chat Completions via a Node proxy (`server/`) |
| Persistence | `localStorage` behind a service layer (Supabase-ready) |
| Backend | No database. A small dependency-free Node server serves the build and proxies AI requests. |

---

## Requirements

- Node.js **20 or newer** (uses `process.loadEnvFile` in the production server).
- npm (or a compatible package manager; the lockfile is npm's).
- A Groq API key for AI features — optional for everything else.

---

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env
# Windows (Git Bash): cp .env.example .env

# 3. Optional but recommended: add your Groq key to .env
#    GROQ_API_KEY=gsk_your_key_here

# 4. Start the dev server
npm run dev
```

Open **http://127.0.0.1:5173**.

The first run seeds three genuinely useful starter prompts so the dashboard and library are not empty. Remove them from Settings → Clear local data, or delete them individually in the library.

### Production build

```bash
npm run build   # typecheck + Vite build
npm start       # serves dist/ and /api on http://127.0.0.1:4173
```

---

## Environment setup

All AI requests run through `server/ai-handler.js`, which is mounted by Vite in development and by `server/index.js` in production.

| Variable | Required | Description |
| --- | --- | --- |
| `GROQ_API_KEY` | For AI features | Groq API key. Read only by the server. |
| `PORT` | No | Port for `npm start` (defaults to `4173`). |

`.env` is git-ignored. Never commit real keys, and never move the key into a `VITE_*` variable — those are embedded in the client bundle.

### How the key stays private

```text
Browser  ──POST /api/ai/improve──▶  Local proxy (server/)  ──Bearer key──▶  api.groq.com
   ▲                                        │
   └──────── JSON result only ◀─────────────┘        (the key never crosses into the browser)
```

The proxy:
- validates input (size limits, allowed actions, model allowlist),
- applies a 45-second timeout,
- maps Groq errors to useful messages (401 key rejected, 429 rate limit, 404 model unavailable, timeouts),
- returns `503 { code: "not_configured" }` when no key is present, so the UI can show setup instructions instead of pretending to work.

---

## API setup guide

1. Create a free Groq account at <https://console.groq.com>.
2. Generate a key at <https://console.groq.com/keys>.
3. Put it in `.env`:

   ```bash
   GROQ_API_KEY=gsk_your_key_here
   ```

4. Restart the dev server (`Ctrl+C`, then `npm run dev`).
5. Open **Settings → AI configuration** and press **Check again**.

### Runnable models

The proxy allowlists three Groq models (keep `src/data/models.ts` and `server/ai-handler.js` in sync):

- `openai/gpt-oss-120b` — strongest reasoning (default)
- `openai/gpt-oss-20b` — fastest rewrites
- `qwen/qwen3.8-27b` — structured output and multilingual prompts

Prompts also carry a **target model** field (GPT-4o, Claude Sonnet, Gemini Pro, etc.). That is organization metadata only — PromptForge does not pretend to connect to providers it cannot run. Only Groq models appear in the playground.

---

## Usage

### Write a prompt

1. Open **Prompt Builder**.
2. Add a title and instructions.
3. Insert variables such as `{{topic}}` with the quick chips (or type them).
4. Fill the variable values in the **Variables** panel to preview the final prompt.
5. Save with the button or `Ctrl/Cmd + S`.

### Improve a prompt

1. Open **Prompt Improver** (or use “Improve with AI” from the builder).
2. Choose one of the nine goals and a model.
3. Run the improver and compare the original with the rewrite.
4. Save the improved version as a new prompt.

### Test a prompt

1. Open **Playground**.
2. Paste or write a prompt, fill variables, choose a model and temperature.
3. Run with `Ctrl/Cmd + Enter`.
4. Read the response, copy it, or keep the prompt in your library.

### Library and backup

- Search and filter in **Prompt Library**; star the prompts you reuse.
- **Settings → Export backup** downloads a JSON file with prompts, activity, runs and settings.
- Import restores it in **merge** or **replace** mode. Invalid files are rejected with an explanation.
- **Clear local data** removes prompts, activity and runs but keeps your theme and default model.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl/Cmd + S` | Save the prompt (Builder) |
| `Ctrl/Cmd + Enter` | Run the prompt (Playground) / open it in the Playground (Builder) |
| `Ctrl/Cmd + Shift + C` | Copy the final prompt (Builder) |
| `Esc` | Close a dialog or the mobile navigation |

---

## Project architecture

```text
promptforge/
├─ server/
│  ├─ ai-handler.js        # Groq proxy: /api/ai/status, /improve, /run
│  ├─ ai-handler.d.ts      # Types for the plain-ESM handler
│  └─ index.js             # Production static server + API mount
├─ src/
│  ├─ components/
│  │  ├─ common/           # toasts, dialogs, copy, tags, variables, docs
│  │  ├─ dashboard/        # stat cards, charts, activity feed
│  │  ├─ landing/          # terminal-style hero editor preview
│  │  ├─ layout/           # logo, app shell, sidebar, mobile nav
│  │  ├─ prompt-builder/   # live preview, version history
│  │  ├─ prompt-library/   # prompt card, preview dialog
│  │  └─ ui/               # button, card, form, dialog, tabs, menu, badge
│  ├─ data/                # categories, models, 19 templates, starter prompts
│  ├─ hooks/               # store bindings, hotkeys, theme, AI status
│  ├─ lib/                 # className merge, stores, clipboard
│  ├─ pages/               # landing, dashboard, builder, library, templates,
│  │                       # improver, playground, settings, 404
│  ├─ services/
│  │  ├─ aiService.ts      # typed client for the proxy (timeouts, errors)
│  │  ├─ promptService.ts  # CRUD, duplicate, favorites, usage, filtering
│  │  ├─ storageService.ts # localStorage, validation, backup/restore
│  │  ├─ activityService.ts
│  │  ├─ runService.ts
│  │  ├─ settingsService.ts
│  │  └─ seedService.ts    # first-run starter prompts
│  ├─ types/               # shared domain types
│  ├─ utils/               # variables, formatting
│  ├─ App.tsx              # routes, theme, seeding
│  └─ main.tsx
├─ .env.example
├─ index.html
├─ tailwind.config.js
├─ vite.config.ts          # dev proxy for /api
└─ README.md
```

### Data model

```ts
interface Prompt {
  id: string;
  title: string;
  description: string;
  content: string;
  category: Category;
  tags: string[];
  model: string;          // target model metadata
  favorite: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
  lastUsedAt: string | null;
  history: PromptVersion[];
}
```

Storage keys are versioned (`promptforge.prompts.v1`, `promptforge.activity.v1`, `promptforge.runs.v1`, `promptforge.settings.v1`). Every read is validated and normalized, so a hand-edited or partially broken backup cannot crash the UI.

### Why local-first

- Zero setup and no account.
- Your prompt content is not stored on someone else's server.
- The trade-off is per-browser storage: export a backup before clearing site data or moving machines.

### Supabase-ready boundaries

The UI only talks to `src/services/*`; storage is never imported by components. To move to Supabase later, reimplement the functions in `promptService`, `activityService` and `runService` against a database and keep the same store interface (`subscribe` / `getAll`). Keep AI calls behind `aiService` and a server route so a hosted key stays private.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server with the `/api/ai` proxy on `127.0.0.1:5173` |
| `npm run typecheck` | TypeScript, no emit |
| `npm run build` | Typecheck, then build `dist/` |
| `npm run preview` | Vite static preview (no AI proxy) |
| `npm start` | Production server for `dist/` + `/api/ai` |
| `npm run serve` | Build, then start the production server |

---

## Deployment

### Recommended: the included Node server

```bash
npm install
npm run build
GROQ_API_KEY=... npm start
```

The server listens on `127.0.0.1:${PORT}` (default `4173`) and:

- serves hashed assets with immutable caching and the SPA fallback,
- mounts the AI proxy,
- reads `.env` from the project root (or use the platform's environment variables),
- refuses path traversal outside `dist/`.

Put it behind a reverse proxy with TLS. Set `GROQ_API_KEY` in the host's secret manager, not in the repository.

### Deployed instance (Vercel + Render)

The live site at <https://promptforge-azure-zeta.vercel.app> splits the app across two hosts:

- **Vercel** serves the built SPA from `dist/`.
- **Render** runs the Node server (`promptforge-api`, free plan): `npm ci && npm run build` then `npm start`, with a health check on `/api/ai/status`.
- `vercel.json` rewrites `/api/ai/*` to the Render URL, so the browser still calls the same origin and the Groq key never reaches the client.
- `GROQ_API_KEY` is set only in Render's environment variables. No Vercel environment variable is required.

Render's free plan spins the service down after inactivity, so the first AI request after a quiet period can take 30–60 seconds while it wakes.

### Publishing to GitHub

```bash
git init -b main
git add .
git commit -m "Initial commit: PromptForge prompt engineering workspace"
gh repo create promptforge --public \
  --description "Local-first prompt engineering workspace to build, improve, version and test prompts. React + TypeScript + Groq." \
  --source=. --remote=origin --push
```

Without the GitHub CLI, run the first three commands above, create an empty repository in the browser, then push manually:

```bash
git remote add origin https://github.com/samififteen/promptforge.git
git push -u origin main
```

`.env` is git-ignored and must stay that way. GitHub Pages only serves static files, so the AI proxy will not run there; deploy `server/` to a Node host and set `GROQ_API_KEY` in that host's environment.

### Static hosting

The frontend is a normal Vite SPA, but **static hosting alone cannot keep a Groq key secret**. You must deploy `server/ai-handler.js` as a serverless function (or equivalent) at `/api/ai/*` and route requests there. Do not “fix” a missing proxy by putting the key in the client bundle.

If the API route is missing, the UI reports it explicitly instead of returning a fake answer.

### Vercel / Netlify note

Use a Node/serverless adapter for `server/ai-handler.js`. The supplied `server/index.js` targets a long-running Node process.

---

## Error handling and honest AI behaviour

- Empty inputs are rejected before a request is made.
- Requests are limited to 24,000 characters and 45 seconds.
- Groq status codes map to human-readable messages.
- If the proxy is missing or unreachable, the client says so and keeps your input.
- The playground response footer always shows the model returned by the API, plus latency and tokens.
- Nothing is simulated, cached or generated locally when a request fails.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| “AI is not configured” | Add `GROQ_API_KEY` to `.env`, restart the server, then press **Check again** in Settings. |
| 401 / key rejected | Regenerate the key at console.groq.com and update `.env`. |
| 429 rate limit | Wait a few seconds; free Groq tiers have per-minute limits. |
| Timeout | Try a shorter prompt or a faster model (`openai/gpt-oss-20b`). |
| `/api/ai` 404 | Use `npm run dev` or `npm start`; a static `vite preview` has no proxy. |
| Prompts disappeared | Data is per-browser. Import a backup from Settings. Clearing site data removes localStorage. |

---

## Roadmap

- Optional Supabase auth and cloud sync behind the existing service layer.
- Streaming responses in the playground.
- More providers behind the same proxy contract.
- Prompt comparison and A/B scoring.

---

## License

[MIT](./LICENSE) © 2026 PromptForge contributors

PromptForge is not affiliated with Groq, OpenAI, Anthropic or Google. Model names are used descriptively.
