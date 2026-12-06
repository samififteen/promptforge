import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  FlaskConical,
  LayoutTemplate,
  PenLine,
  Plus,
  Sparkles,
  Star,
  Wand2,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { StatCard } from '@/components/dashboard/StatCard';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { ActivityChart, CategoryChart } from '@/components/dashboard/DashboardCharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { useActivityLog, usePrompts, useTestRuns } from '@/hooks/useStore';
import { greeting, relativeTime } from '@/utils/format';

const QUICK_ACTIONS: { to: string; label: string; description: string; icon: LucideIcon }[] = [
  { to: '/builder', label: 'New prompt', description: 'Open a blank editor', icon: PenLine },
  { to: '/improve', label: 'Improve with AI', description: 'Rewrite an existing prompt', icon: Wand2 },
  { to: '/templates', label: 'Use a template', description: 'Start from a proven prompt', icon: LayoutTemplate },
  { to: '/playground', label: 'Run a test', description: 'Try a prompt on Groq', icon: FlaskConical },
];

export function DashboardPage() {
  const prompts = usePrompts();
  const activity = useActivityLog();
  const runs = useTestRuns();

  const favorites = prompts.filter((prompt) => prompt.favorite).length;
  const improvements = activity.filter((item) => item.type === 'improved').length;
  const weekAgo = Date.now() - 7 * 86_400_000;
  const addedThisWeek = prompts.filter(
    (prompt) => +new Date(prompt.createdAt) >= weekAgo
  ).length;

  const recentlyEdited = [...prompts]
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title={`${greeting()}.`}
        description="Here is how your prompt workspace is doing today. Pick up where you left off, or start something new."
        actions={
          <>
            <Link to="/improve" className={buttonVariants({ variant: 'outline', size: 'md' })}>
              <Wand2 className="h-4 w-4" />
              Improve a prompt
            </Link>
            <Link to="/builder" className={buttonVariants({ size: 'md' })}>
              <Plus className="h-4 w-4" />
              New prompt
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Prompts saved"
          value={prompts.length}
          icon={PenLine}
          hint={`${addedThisWeek} added in the last 7 days`}
          delay={0}
        />
        <StatCard
          label="AI improvements"
          value={improvements}
          icon={Sparkles}
          hint={improvements ? 'Rewrites applied from the improver' : 'Run the improver to start'}
          delay={0.04}
        />
        <StatCard
          label="Favorite prompts"
          value={favorites}
          icon={Star}
          hint={prompts.length ? `Across ${prompts.length} saved prompts` : 'Star the prompts you reuse'}
          delay={0.08}
        />
        <StatCard
          label="Playground runs"
          value={runs.length}
          icon={Zap}
          hint={runs.length ? `Last run ${relativeTime(runs[0]?.createdAt)}` : 'No test runs yet'}
          delay={0.12}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Most-used categories</CardTitle>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Where your saved prompts live, by count.
              </p>
            </div>
            <Link
              to="/library"
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Library <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            <CategoryChart prompts={prompts} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>This week</CardTitle>
            <p className="text-[11px] text-muted-foreground">
              Every prompt action over the last seven days.
            </p>
          </CardHeader>
          <CardContent>
            <ActivityChart activity={activity} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Recently edited</CardTitle>
            <Link
              to="/library"
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentlyEdited.length === 0 ? (
              <EmptyState
                icon={PenLine}
                title="No prompts yet"
                description="Your newest prompts will appear here as soon as you save one."
                action={
                  <Link to="/builder" className={buttonVariants({ size: 'sm' })}>
                    <Plus className="h-3.5 w-3.5" />
                    Create your first prompt
                  </Link>
                }
                compact
              />
            ) : (
              <div className="space-y-0.5">
                {recentlyEdited.map((prompt) => (
                  <Link
                    key={prompt.id}
                    to={`/builder?id=${prompt.id}`}
                    className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent/50"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60">
                      <PenLine className="h-3.5 w-3.5 text-muted-foreground" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-foreground">
                        {prompt.title}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                        <span>{prompt.category}</span>
                        <span className="h-1 w-1 rounded-sm bg-border" />
                        <span>{relativeTime(prompt.updatedAt)}</span>
                        {prompt.favorite ? (
                          <>
                            <span className="h-1 w-1 rounded-sm bg-border" />
                            <Star className="h-2.5 w-2.5 fill-current text-warning" />
                          </>
                        ) : null}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-2">
                {QUICK_ACTIONS.map((action) => (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="group rounded-lg border border-border bg-background p-3 transition-colors hover:border-primary/40 hover:bg-background/80"
                  >
                    <action.icon className="h-4 w-4 text-primary" />
                    <p className="mt-2 text-[11.5px] font-medium leading-tight text-foreground">
                      {action.label}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                      {action.description}
                    </p>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {activity.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="Nothing here yet"
                  description="Create, improve or run a prompt and it will be logged here."
                  compact
                />
              ) : (
                <ActivityFeed items={activity} limit={5} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
