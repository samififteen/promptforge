import type { Category } from '@/types';

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: Category;
  tags: string[];
  model: string;
  content: string;
}

export const TEMPLATES: PromptTemplate[] = [
  {
    id: 'react-component',
    title: 'Generate a production-ready React component',
    description: 'Typed, accessible, responsive component with usage examples.',
    category: 'Coding',
    tags: ['react', 'typescript', 'frontend'],
    model: 'claude-sonnet',
    content: `You are a senior React engineer. Build a production-ready React component in TypeScript.

Component: {{component_name}}
Purpose: {{purpose}}
Design constraints: {{constraints}}

Requirements:
- TypeScript with explicit prop types; no any types.
- Accessible: correct semantic elements, labels, keyboard support, ARIA only where needed.
- Composable and reusable; keep state local unless the props say otherwise.
- Handle loading, empty and error states when the component fetches or displays data.
- Tailwind CSS for styling, responsive from 320px up.
- No new dependencies.

Deliver:
1. The complete component file with imports.
2. A short usage example with realistic props.
3. A list of edge cases you handled and anything left as a TODO.

If an important requirement is missing, state the assumption you made in one line before the code.`,
  },
  {
    id: 'debug-python',
    title: 'Debug Python code',
    description: 'Finds the root cause, gives a minimal fix and a regression test.',
    category: 'Coding',
    tags: ['python', 'debugging', 'testing'],
    model: 'gpt-4o',
    content: `Act as a debugging partner for Python.

Code:
{{code}}

Error or wrong behaviour:
{{error}}

Expected behaviour:
{{expected}}

Work through it like this:
1. Restate what the code is supposed to do in one or two sentences.
2. Identify the root cause and quote the exact lines involved.
3. Provide a minimal fix as a diff or a full replacement function.
4. Explain why the fix works and what else could break.
5. Add one test that would have caught this bug.

Rules: do not rewrite unrelated code, do not invent library behaviour you are unsure about, and say clearly if you need more context (versions, inputs, traceback).`,
  },
  {
    id: 'security-review',
    title: 'Review code for security issues',
    description: 'Severity-ranked findings with attack scenarios and fixes.',
    category: 'Coding',
    tags: ['security', 'code-review', 'audit'],
    model: 'gpt-4o',
    content: `You are an application security reviewer. Review the following {{language}} code for security issues.

Code:
{{code}}

Context: {{context}}

For every finding, report:
- Severity (critical / high / medium / low) and the exact location.
- The attack scenario in one sentence.
- A concrete fix with code.

Check at minimum: injection (SQL, command, template), authentication and authorization gaps, secrets in code, unsafe deserialization, path traversal, SSRF, XSS, CSRF, insecure crypto, missing rate limits, dependency risks, and error messages that leak internals.

Then give a short prioritized remediation order. If an area is safe, say so explicitly instead of padding the list. Never invent vulnerabilities you cannot point to in the code.`,
  },
  {
    id: 'sql-optimizer',
    title: 'Optimize a slow SQL query',
    description: 'Rewrite, indexes and a verification plan that preserves results.',
    category: 'Coding',
    tags: ['sql', 'performance', 'database'],
    model: 'claude-sonnet',
    content: `You are a database performance engineer. Optimize this SQL query for {{database}}.

Query:
{{query}}

Schema (tables, columns, types, indexes):
{{schema}}

Current performance: {{performance}}

Tasks:
1. Explain what the query does and why it is slow, quoting the problematic parts.
2. Rewrite the query for clarity and speed while preserving results exactly.
3. Recommend indexes with exact CREATE INDEX statements and explain the trade-offs.
4. Note correctness risks in the rewrite (NULL handling, duplicates, time zones).
5. Suggest how to verify the improvement (EXPLAIN plan, metrics, benchmark).

If the schema lacks information needed for a safe rewrite, list the assumptions you made.`,
  },
  {
    id: 'api-design',
    title: 'Design a REST API',
    description: 'Resources, endpoints, error envelope and trade-offs.',
    category: 'Coding',
    tags: ['api', 'architecture', 'backend'],
    model: 'gpt-4o',
    content: `Design a REST API for {{product}}.

Constraints:
- Consumers: {{consumers}}
- Scale: {{scale}}
- Auth: {{auth}}
- Must support: {{requirements}}

Produce:
1. Resource model and URL structure, with versioning.
2. Endpoints table: method, path, purpose, auth, success and error codes.
3. Request and response examples in JSON for the two most important endpoints.
4. Pagination, filtering and sorting conventions.
5. Error envelope and idempotency strategy.
6. The three design trade-offs you made and why.

Keep it pragmatic: no unnecessary RPC-over-HTTP and no invented standards. Flag anything that depends on information I did not provide.`,
  },
  {
    id: 'professional-email',
    title: 'Write a professional email',
    description: 'Clear subject, purpose-first body and a follow-up line.',
    category: 'Writing',
    tags: ['email', 'communication', 'work'],
    model: 'any',
    content: `Write a professional email.

To: {{recipient}} ({{relationship}})
Goal: {{goal}}
Key points: {{points}}
Tone: {{tone}}
Length: {{length}}

Rules:
- Subject line: specific, under 60 characters, no clickbait.
- First sentence states the purpose. No "I hope this email finds you well".
- Short paragraphs, plain language, active voice.
- One clear ask, with a deadline if relevant.

Return the subject line, the email body, and a one-line follow-up message I can send if there is no reply after a week.`,
  },
  {
    id: 'technical-explainer',
    title: 'Explain a technical concept',
    description: 'Layered explanation with an analogy and a self-check.',
    category: 'Education',
    tags: ['explainer', 'teaching', 'concepts'],
    model: 'any',
    content: `Explain {{concept}} to a {{audience}}.

Requirements:
- Start with a one-sentence definition in plain language.
- Use one concrete analogy, then say where the analogy breaks down.
- Build up in three layers: intuition, how it works, when to use it.
- Include a minimal worked example with numbers or code where useful.
- End with three common misconceptions and a one-question self-check.

Avoid jargon you do not define. If the audience level is ambiguous, choose the more basic explanation and say so.`,
  },
  {
    id: 'blog-outline',
    title: 'Outline a technical blog post',
    description: 'Hooks, H2 structure and citation placeholders.',
    category: 'Writing',
    tags: ['blog', 'content', 'outline'],
    model: 'claude-sonnet',
    content: `Create a detailed outline for a technical blog post.

Topic: {{topic}}
Audience: {{audience}}
Goal: {{goal}}
Target length: {{length}}

Structure:
- Working title plus two alternatives.
- Hook: the specific problem or surprising fact the intro opens with.
- 4 to 6 H2 sections, each with 2 to 4 bullet points and its takeaway.
- One runnable code or concrete example per major section.
- Closing section with a practical next step.
- Suggested internal links and one call to action.

Mark any claim that needs a citation with [source] and list them at the end. Do not pad with generic advice.`,
  },
  {
    id: 'social-media-content',
    title: 'Generate social media content',
    description: 'Three distinct angles with hooks and visuals.',
    category: 'Marketing',
    tags: ['social', 'content', 'copywriting'],
    model: 'any',
    content: `Create a social media content set for {{platform}} about {{topic}}.

Audience: {{audience}}
Goal: {{goal}}
Brand voice: {{voice}}

Deliver:
1. Three distinct post angles, not three rewrites of the same idea.
2. For each: a hook under 10 words, the full caption and a specific visual suggestion.
3. Platform-appropriate length and formatting.
4. Hashtags only if the platform uses them, maximum five, no hashtag stuffing.
5. One reply-to-comment template that adds value.

Avoid engagement bait, fake urgency and claims we cannot support.`,
  },
  {
    id: 'landing-page-copy',
    title: 'Write landing page copy',
    description: 'Hero, problem, benefits, objections and final CTA.',
    category: 'Marketing',
    tags: ['landing-page', 'copy', 'conversion'],
    model: 'any',
    content: `Write landing page copy for {{product}}.

What it does: {{description}}
Audience: {{audience}}
Primary pain: {{pain}}
Differentiator: {{differentiator}}
Tone: {{tone}}

Sections:
- Hero: headline under 10 words, subheadline of 1 to 2 sentences, primary and secondary CTA.
- Problem: three concrete symptoms our audience recognises.
- Solution: three benefit-led feature blocks with one proof point each.
- Objection handling: three FAQ entries with honest answers.
- Final CTA.

Rules: no hype words, no invented metrics, no fake testimonials. Write at a 9th-grade reading level.`,
  },
  {
    id: 'startup-ideas',
    title: 'Generate startup ideas',
    description: 'Feasible ideas with risks and cheap validation tests.',
    category: 'Business',
    tags: ['startup', 'ideation', 'strategy'],
    model: 'claude-sonnet',
    content: `Generate startup ideas in {{industry}} for {{audience}}.

Constraints: {{constraints}} (budget, team size, skills, timeline)

For each of five ideas, provide:
- One-line pitch.
- The specific painful problem and who has it.
- Why now (technology, regulation or behaviour change).
- The smallest viable first version and what it would take to build in two weeks.
- How it makes money and the first ten customers you would approach.
- The biggest risk and the cheapest test for it.

Rank by feasibility for a small team, not by market size. Reject ideas that require network effects on day one. End with the one idea you would pick and why.`,
  },
  {
    id: 'study-plan',
    title: 'Create a study plan',
    description: 'Weekly plan with active recall and checkpoints.',
    category: 'Education',
    tags: ['study', 'learning', 'planning'],
    model: 'any',
    content: `Build a {{duration}} study plan for {{subject}}.

Learner: {{level}}, can study {{hours_per_week}} hours per week.
Goal: {{goal}}
Known gaps: {{gaps}}

Produce:
- Weekly blocks with a theme and 2 to 3 focused tasks.
- One active-recall exercise and one practice project per week.
- A dependency order so nothing is scheduled before its prerequisites.
- Checkpoints that prove you learned the week's material.
- A spaced-repetition review schedule.
- The three most common mistakes for this subject and how to avoid them.

Output a markdown table plus a short "start here today" paragraph.`,
  },
  {
    id: 'research-paper-analysis',
    title: 'Analyze a research paper',
    description: 'Method, findings, limitations and follow-up questions.',
    category: 'Research',
    tags: ['research', 'analysis', 'critical-thinking'],
    model: 'any',
    content: `Analyse the research paper below.

Title / identifiers: {{title}}
Field: {{field}}
Paper text or abstract:
{{paper}}

Provide:
1. The research question and why it matters.
2. Method: design, sample, variables and what would invalidate it.
3. Key findings with effect sizes and confidence where reported.
4. Strengths and limitations (internal and external validity).
5. How the claims are supported — separate evidence from inference.
6. Three follow-up experiments or questions.
7. A two-sentence plain-language summary for a non-expert.

Do not add facts that are not in the text. Mark anything unclear as "not reported".`,
  },
  {
    id: 'literature-review',
    title: 'Draft a literature review outline',
    description: 'Themes, debates, gaps and a search strategy.',
    category: 'Research',
    tags: ['literature-review', 'academia', 'synthesis'],
    model: 'claude-sonnet',
    content: `Draft a literature review outline on {{topic}}.

Scope: {{scope}}
Time range: {{time_range}}
Disciplines: {{disciplines}}

Structure:
- One-paragraph framing of the field and why this review is needed.
- 4 to 6 thematic sections, each covering the key debates rather than listing papers.
- For each theme: what is settled, what is contested and what is missing.
- Methodological differences that explain conflicting findings.
- Research gaps with three concrete study designs to fill them.
- Suggested search strategy, databases and inclusion/exclusion criteria.

Do not fabricate citations. Use [citation needed] placeholders where a real reference must be inserted.`,
  },
  {
    id: 'image-prompt-art',
    title: 'Create an image-generation prompt',
    description: 'Subject, composition, lighting and style with variations.',
    category: 'Image Generation',
    tags: ['image', 'midjourney', 'art'],
    model: 'any',
    content: `Create a text-to-image prompt.

Subject: {{subject}}
Use case: {{use_case}} (hero image, poster, concept art, social post)
Mood: {{mood}}
Palette: {{palette}}

Build the prompt in this order: subject and action, environment, composition and camera, lighting, colour, style and medium, detail and quality cues.

Rules:
- Be visual and concrete; avoid abstract adjectives like "beautiful".
- Do not name living artists or studios; describe the style instead.
- Include one negative prompt list.
- Provide three variations: safer, more stylised, more editorial.

Return the main prompt, the three variations and a note on which aspect ratio to use.`,
  },
  {
    id: 'product-photo-prompt',
    title: 'Product photography prompt',
    description: 'Studio lighting, lens and set design for product shots.',
    category: 'Image Generation',
    tags: ['product', 'photography', 'studio'],
    model: 'any',
    content: `Write an image-generation prompt for a product photo.

Product: {{product}}
Material and colour: {{material}}
Setting: {{setting}}
Brand feel: {{brand_feel}}

Requirements:
- Studio-level lighting description (key, fill, rim) in plain language.
- Camera angle, lens and depth of field.
- Surface, background and props that do not compete with the product.
- Colour treatment and post-processing notes.
- Aspect ratio for {{format}}.
- A negative prompt covering common artefacts.

Return one primary prompt and two lighting variations. Keep the product geometry accurate and avoid claims about the product that are not given.`,
  },
  {
    id: 'weekly-planning',
    title: 'Plan a focused week',
    description: 'Outcomes, deep-work blocks and a Friday review.',
    category: 'Productivity',
    tags: ['planning', 'focus', 'review'],
    model: 'any',
    content: `Plan my week.

Role: {{role}}
Fixed commitments: {{commitments}}
Top priorities: {{priorities}}
Energy pattern: {{energy}}
Constraints: {{constraints}}

Produce:
1. Three outcomes that would make the week a success, each with a definition of done.
2. A day-by-day plan that respects fixed commitments and energy peaks.
3. Two deep-work blocks per day with the specific task named.
4. What to explicitly not do this week.
5. A 10-minute Friday review checklist.
6. A fallback plan if two days get derailed.

Be realistic about time: do not schedule more than 60% of available hours.`,
  },
  {
    id: 'meeting-notes',
    title: 'Turn meeting notes into decisions',
    description: 'Decisions, action items and open questions.',
    category: 'Productivity',
    tags: ['meetings', 'notes', 'actions'],
    model: 'any',
    content: `Turn these meeting notes into decisions and actions.

Notes:
{{notes}}

Output:
- Decisions made, each with the owner and the date.
- Action items in a table: task, owner, due date, dependency.
- Open questions that still block progress, with who can answer them.
- Risks raised and whether they were mitigated.
- A three-sentence summary I can send to people who missed the meeting.

Do not invent owners or dates. If something is unclear, list it under open questions instead of guessing.`,
  },
  {
    id: 'cold-outreach',
    title: 'Write cold outreach that gets replies',
    description: 'Short, specific email plus two follow-ups.',
    category: 'Marketing',
    tags: ['sales', 'outreach', 'email'],
    model: 'gpt-4o',
    content: `Write a cold outreach email.

Recipient: {{recipient_role}} at {{company_type}}
What we offer: {{offer}}
Relevant proof: {{proof}}
Ask: {{ask}}

Rules:
- Under 120 words in the body.
- Open with something specific about their context, not a generic compliment.
- One clear problem, one concrete outcome, one low-friction ask.
- No attachments, no marketing language, no fake familiarity.
- Subject line under 50 characters, lowercase, no buzzwords.

Return the subject, the body, and two follow-up messages (day 4 and day 10) that add new information rather than just bumping the thread.`,
  },
];

export function getTemplate(id: string | null | undefined): PromptTemplate | null {
  if (!id) return null;
  return TEMPLATES.find((template) => template.id === id) ?? null;
}
