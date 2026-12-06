import type { PromptDraft } from '@/types';

export interface StarterPrompt {
  draft: PromptDraft;
  favorite: boolean;
  usageCount: number;
  ageDays: number;
}

export const STARTER_PROMPTS: StarterPrompt[] = [
  {
    favorite: true,
    usageCount: 6,
    ageDays: 11,
    draft: {
      title: 'Onboard me to an unfamiliar codebase',
      description: 'A senior-engineer walkthrough of architecture, entry points and risks.',
      category: 'Coding',
      tags: ['onboarding', 'architecture', 'code-review'],
      model: 'gpt-4o',
      content: `You are a senior software engineer onboarding a new teammate to an unfamiliar codebase.

Context: {{repository}} is a {{language}} project. The teammate knows {{language}} well but has never seen this codebase.

Task:
1. Describe the architecture in five bullets: entry points, data flow, and the parts that are easy to get wrong.
2. Name the three files a newcomer should read first, and say why for each.
3. Explain how to run the project locally and what a healthy test run looks like.
4. List the biggest architectural risks you notice.

Constraints:
- Be concrete; reference file paths and function names from the code below.
- Flag anything you are unsure about instead of guessing.
- Keep the whole answer under 400 words.

Repository context:
{{code}}`,
    },
  },
  {
    favorite: false,
    usageCount: 3,
    ageDays: 5,
    draft: {
      title: 'Write a product launch announcement',
      description: 'Outcome-led launch copy with proof points and a clear CTA.',
      category: 'Marketing',
      tags: ['launch', 'copywriting', 'email'],
      model: 'claude-sonnet',
      content: `Write a launch announcement for {{product}}, a {{category}} product for {{audience}}.

Voice: {{tone}} — confident but specific. No hype and no exclamation marks.

Include:
- A one-sentence headline that names the outcome, not the feature list.
- A two-to-three sentence paragraph explaining the problem and how the product solves it.
- Three concrete benefits, each with a short proof point.
- One clear call to action.

Avoid: "revolutionary", "game-changing", "unlock", and any claim we cannot back up.

Product details:
{{details}}`,
    },
  },
  {
    favorite: false,
    usageCount: 2,
    ageDays: 2,
    draft: {
      title: 'Turn scattered notes into a study plan',
      description: 'A week-by-week plan with active recall and checkpoints.',
      category: 'Education',
      tags: ['study-plan', 'learning', 'recall'],
      model: 'any',
      content: `Act as a study coach. Build a {{duration}} study plan for {{subject}} for a {{level}} learner who can study {{hours_per_week}} hours per week.

Requirements:
- Break the plan into weekly blocks, each with a theme and two or three focused tasks.
- Every week needs one active-recall exercise and one practice project or problem set.
- Sequence topics so each week depends only on earlier material.
- Add a short list of "how to know you are on track" checkpoints.
- End with the three most common mistakes for this subject and how to avoid them.

Output a markdown table with columns: Week, Theme, Tasks, Practice, Checkpoint.`,
    },
  },
];
