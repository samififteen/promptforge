import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FlaskConical,
  Github,
  LayoutTemplate,
  Library,
  Menu,
  PenLine,
  ShieldCheck,
  Wand2,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { HeroPreview } from '@/components/landing/HeroPreview';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { DocsDialog } from '@/components/common/DocsDialog';
import { CategoryBadge } from '@/components/common/CategoryBadge';
import { PromptTextView } from '@/components/common/PromptTextView';
import { buttonVariants } from '@/components/ui/button';
import { GROQ_MODELS } from '@/data/models';
import { TEMPLATES } from '@/data/templates';
import { APP_VERSION, GROQ_DOCS_URL, REPO_URL } from '@/config';
import { truncate } from '@/utils/format';

const FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: PenLine,
    title: 'Structured editor',
    description:
      'Instructions, context, variables and metadata kept apart — with a live preview of the final prompt as you type.',
  },
  {
    icon: Wand2,
    title: 'Nine AI rewrites',
    description:
      'Clarity, context, detail, structure, coding, images, research. Each result shows the original, the rewrite and what changed.',
  },
  {
    icon: Library,
    title: 'Searchable library',
    description:
      'Full-text search across titles, content and tags. Filter by category, sort by usage, favorite and duplicate in one click.',
  },
  {
    icon: LayoutTemplate,
    title: 'Templates that work',
    description:
      'Nineteen production prompts for code review, outreach, study plans and image work. Open one, fill the variables, ship it.',
  },
  {
    icon: FlaskConical,
    title: 'Playground with receipts',
    description:
      'Run against real Groq models and see which model actually answered, plus token counts and latency. No mystery responses.',
  },
  {
    icon: ShieldCheck,
    title: 'Local-first data',
    description:
      'Prompts live in your browser, not a database. Export JSON any time, merge it on another machine, keep the API key server-side.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Draft or start from a template',
    description:
      'Write in the builder or open a curated template. Add {{variables}} wherever the prompt should stay reusable.',
  },
  {
    number: '02',
    title: 'Improve it with a real model',
    description:
      'Pick a goal and let Groq rewrite it. You get the original, the improved version and a reason for every change.',
  },
  {
    number: '03',
    title: 'Save, test, reuse',
    description:
      'Keep the version that works. Run it in the playground, then copy it into whatever tool you use today.',
  },
];

const EXAMPLE_IDS = ['react-component', 'professional-email', 'startup-ideas'];

function SectionLabel({ index, children }: { index: string; children: string }) {
  return (
    <p className="font-mono text-[10px] text-muted-foreground">
      <span className="text-primary">[{index}]</span> {children}
    </p>
  );
}

export function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);

  const examples = EXAMPLE_IDS.map((id) =>
    TEMPLATES.find((template) => template.id === id)
  ).filter((template): template is (typeof TEMPLATES)[number] => Boolean(template));

  return (
    <div className="min-h-screen overflow-x-hidden">
      <div className="app-ambient" aria-hidden="true" />

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-6 px-5 sm:px-8">
          <Logo to="/" />

          <nav className="hidden items-center gap-6 text-[12px] text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              Workflow
            </a>
            <a href="#examples" className="transition-colors hover:text-foreground">
              Examples
            </a>
            <Link to="/library" className="transition-colors hover:text-foreground">
              Library
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <Link
              to="/dashboard"
              className={buttonVariants({
                variant: 'ghost',
                size: 'sm',
                className: 'hidden sm:inline-flex',
              })}
            >
              Open workspace
            </Link>
            <Link to="/builder" className={buttonVariants({ size: 'sm' })}>
              Start building
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="rounded-sm p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-t border-border bg-background md:hidden"
            >
              <nav className="flex flex-col px-3 py-2">
                {[
                  { href: '#features', label: 'Features' },
                  { href: '#how-it-works', label: 'Workflow' },
                  { href: '#examples', label: 'Examples' },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="border-b border-border px-2 py-2.5 font-mono text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    {item.label}
                  </a>
                ))}
                <Link
                  to="/library"
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-border px-2 py-2.5 font-mono text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Library
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="px-2 py-2.5 font-mono text-[11px] text-primary"
                >
                  Open workspace →
                </Link>
              </nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-border">
          <div className="pointer-events-none absolute inset-0 grid-mask opacity-70" aria-hidden="true" />
          <div className="relative mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-center lg:gap-16 lg:py-20">
              <div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="flex items-center gap-3"
                >
                  <SectionLabel index="01">prompt engineering workspace</SectionLabel>
                  <span className="h-px w-16 bg-border" />
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.04 }}
                  className="mt-6 max-w-[34rem] text-[2.7rem] font-semibold leading-[0.98] tracking-[-0.04em] sm:text-[3.4rem] xl:text-[3.85rem]"
                >
                  Turn Better Ideas
                  <br />
                  Into{' '}
                  <span className="relative inline-block">
                    Better Prompts.
                    <span className="absolute -bottom-1.5 left-0 h-[3px] w-full bg-primary" />
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="mt-6 max-w-[30rem] text-[13.5px] leading-[1.75] text-muted-foreground"
                >
                  A local-first workspace for writing, improving and testing prompts. Variables,
                  version history, a searchable library and a playground wired to real Groq
                  models — no account, no database in the middle.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.16 }}
                  className="mt-8 flex flex-wrap items-center gap-2.5"
                >
                  <Link to="/builder" className={buttonVariants({ size: 'lg' })}>
                    Start Building
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/library"
                    className={buttonVariants({ size: 'lg', variant: 'outline' })}
                  >
                    <Library className="h-3.5 w-3.5" />
                    Explore Prompt Library
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.24 }}
                  className="mt-9 grid max-w-[30rem] grid-cols-2 gap-x-6 gap-y-2 border-t border-border pt-4 sm:flex sm:flex-wrap sm:gap-x-6"
                >
                  {[
                    'no account required',
                    'local-first storage',
                    `${TEMPLATES.length} templates`,
                    `${GROQ_MODELS.length} groq models`,
                  ].map((fact) => (
                    <span
                      key={fact}
                      className="flex items-baseline gap-1.5 font-mono text-[10px] text-muted-foreground"
                    >
                      <span className="text-primary/60">/</span>
                      {fact}
                    </span>
                  ))}
                </motion.div>
              </div>

              <HeroPreview />
            </div>
          </div>
        </section>

        <section id="features" className="border-b border-border">
          <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8">
            <div className="grid gap-6 pb-8 lg:grid-cols-[280px_1fr] lg:gap-12">
              <SectionLabel index="02">what's inside</SectionLabel>
              <div>
                <h2 className="max-w-2xl text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[2.4rem]">
                  A prompt workspace, not another chat box.
                </h2>
                <p className="mt-3 max-w-xl text-[13px] leading-[1.7] text-muted-foreground">
                  Every surface exists to move a prompt from a rough idea to something you can
                  trust, test and reuse.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2">
              {FEATURES.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.25, delay: index * 0.03 }}
                  className="group border-t border-border py-6 sm:odd:pr-10 sm:even:border-l sm:even:pl-10 sm:py-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-muted-foreground/60">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <feature.icon className="h-4 w-4 text-muted-foreground/40 transition-colors group-hover:text-primary" />
                  </div>
                  <h3 className="mt-4 text-[14px] font-medium text-foreground">{feature.title}</h3>
                  <p className="mt-1.5 max-w-md text-[12.5px] leading-[1.7] text-muted-foreground">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-b border-border">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <SectionLabel index="03">workflow</SectionLabel>
              <h2 className="mt-4 max-w-md text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[2.4rem]">
                Rough idea in. Reliable prompt out.
              </h2>
              <p className="mt-3 max-w-sm text-[13px] leading-[1.7] text-muted-foreground">
                Three moves, no ceremony. The whole loop happens on one machine and leaves a
                history you can actually read.
              </p>
              <Link
                to="/templates"
                className="mt-6 inline-flex items-center gap-1.5 font-mono text-[10px] text-primary transition-colors hover:text-primary/80"
              >
                browse templates <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            <ol>
              {STEPS.map((step, index) => (
                <motion.li
                  key={step.number}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.25, delay: index * 0.05 }}
                  className={`grid grid-cols-[40px_1fr] gap-4 border-t border-border py-6 ${
                    index === STEPS.length - 1 ? 'border-b' : ''
                  }`}
                >
                  <span className="font-mono text-[11px] text-primary">{step.number}</span>
                  <div>
                    <h3 className="text-[15px] font-medium text-foreground">{step.title}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-[1.7] text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        <section id="examples" className="border-b border-border bg-card/40">
          <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <SectionLabel index="04">example prompts</SectionLabel>
                <h2 className="mt-4 max-w-2xl text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[2.4rem]">
                  Real prompts, not placeholder copy.
                </h2>
              </div>
              <Link
                to="/templates"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground"
              >
                all {TEMPLATES.length} templates <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="mt-8 grid gap-px border border-border bg-border md:grid-cols-3">
              {examples.map((example, index) => (
                <motion.article
                  key={example.id}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  className="flex flex-col bg-background p-5 transition-colors hover:bg-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <CategoryBadge category={example.category} />
                    <span className="font-mono text-[9px] text-muted-foreground/60">
                      {example.tags.length} tags
                    </span>
                  </div>
                  <h3 className="mt-3 text-[13.5px] font-medium leading-snug text-foreground">
                    {example.title}
                  </h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                    {example.description}
                  </p>
                  <div className="mt-4 min-h-[104px] border-l border-border pl-3">
                    <PromptTextView
                      content={truncate(example.content, 180)}
                      className="text-[10px] leading-[1.65] text-muted-foreground"
                    />
                  </div>
                  <Link
                    to={`/builder?template=${example.id}`}
                    className="mt-4 inline-flex items-center gap-1 font-mono text-[10px] text-primary transition-colors hover:text-primary/80"
                  >
                    open in builder <ArrowRight className="h-3 w-3" />
                  </Link>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto grid max-w-[1200px] gap-6 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12">
            <div>
              <SectionLabel index="05">start here</SectionLabel>
              <h2 className="mt-4 max-w-2xl text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[2.4rem]">
                Your next prompt deserves a better first draft.
              </h2>
              <p className="mt-3 max-w-lg text-[13px] leading-[1.7] text-muted-foreground">
                Open the builder and start typing. Export it when it's good. It takes one prompt
                to see the difference.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link to="/builder" className={buttonVariants({ size: 'lg' })}>
                Start Building
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/templates"
                className={buttonVariants({ size: 'lg', variant: 'outline' })}
              >
                Browse templates
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo to="/" />
            <p className="mt-4 max-w-xs text-[12px] leading-[1.7] text-muted-foreground">
              A local-first prompt engineering workspace for developers, students, writers and
              anyone who works with AI models every day.
            </p>
            <p className="mt-4 font-mono text-[9.5px] text-muted-foreground/70">
              react · vite · typescript · groq
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[9px] tracking-[0.08em] text-muted-foreground/70">
              product
            </h3>
            <ul className="mt-3 space-y-2 text-[12px]">
              {[
                { to: '/dashboard', label: 'Dashboard' },
                { to: '/builder', label: 'Prompt Builder' },
                { to: '/library', label: 'Prompt Library' },
                { to: '/templates', label: 'Templates' },
                { to: '/playground', label: 'Playground' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[9px] tracking-[0.08em] text-muted-foreground/70">
              resources
            </h3>
            <ul className="mt-3 space-y-2 text-[12px]">
              <li>
                <button
                  type="button"
                  onClick={() => setDocsOpen(true)}
                  className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <BookOpen className="h-3 w-3" />
                  Documentation
                </button>
              </li>
              <li>
                <a
                  href={GROQ_DOCS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  Groq API docs
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Github className="h-3 w-3" />
                  GitHub
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li>
                <Link
                  to="/settings"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-5 font-mono text-[9.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>© {new Date().getFullYear()} PromptForge. Built for people who write prompts.</p>
            <p className="flex items-center gap-2">
              <span>v{APP_VERSION}</span>
              <span className="text-border">/</span>
              <span>MIT licensed</span>
              <span className="text-border">/</span>
              <span>data stays local</span>
            </p>
          </div>
        </div>
      </footer>

      <DocsDialog open={docsOpen} onOpenChange={setDocsOpen} />
    </div>
  );
}
