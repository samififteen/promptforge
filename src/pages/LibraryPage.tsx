import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Library,
  Plus,
  Search,
  Shuffle,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PromptCard } from '@/components/prompt-library/PromptCard';
import { PromptPreviewDialog } from '@/components/prompt-library/PromptPreviewDialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/form';
import { useToast } from '@/components/common/toast';
import { usePrompts } from '@/hooks/useStore';
import { deletePrompt, filterPrompts } from '@/services/promptService';
import { logActivity } from '@/services/activityService';
import { CATEGORIES } from '@/data/categories';
import { cn } from '@/lib/utils';
import type { Category, Prompt, SortOption } from '@/types';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'most-used', label: 'Most used' },
  { value: 'recently-updated', label: 'Recently updated' },
];

export function LibraryPage() {
  const prompts = usePrompts();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [sort, setSort] = useState<SortOption>('newest');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [preview, setPreview] = useState<Prompt | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Prompt | null>(null);

  const filtered = useMemo(
    () => filterPrompts(prompts, { query, category, favoritesOnly, sort }),
    [prompts, query, category, favoritesOnly, sort]
  );

  const counts = useMemo(() => {
    const map = new Map<Category, number>();
    prompts.forEach((prompt) => {
      map.set(prompt.category, (map.get(prompt.category) ?? 0) + 1);
    });
    return map;
  }, [prompts]);

  const hasFilters = Boolean(query.trim()) || category !== 'All' || favoritesOnly;

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setFavoritesOnly(false);
    setSort('newest');
  };

  const surpriseMe = () => {
    if (prompts.length === 0) {
      toast({
        title: 'Nothing to discover yet',
        description: 'Save a prompt first, then let PromptForge pick one.',
        variant: 'error',
      });
      return;
    }
    const random = prompts[Math.floor(Math.random() * prompts.length)];
    setPreview(random);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const removed = deletePrompt(deleteTarget.id);
    if (removed) {
      logActivity('deleted', `Deleted prompt: ${deleteTarget.title}`, null);
      toast({ title: 'Prompt deleted', description: deleteTarget.title });
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Library"
        title="Your prompt library"
        description="Search everything you have written, filter by category and keep the prompts that earn their place."
        actions={
          <>
            <Button variant="outline" onClick={surpriseMe}>
              <Shuffle className="h-4 w-4" />
              Surprise me
            </Button>
            <Link to="/builder" className={buttonVariants()}>
              <Plus className="h-4 w-4" />
              New prompt
            </Link>
          </>
        }
      />

      <div className="mb-5 rounded-lg border border-border bg-card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search titles, content, categories or tags…"
              aria-label="Search prompts"
              className="pl-9 pr-9"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                aria-label="Sort prompts"
                className="h-9 w-[168px]"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              variant={favoritesOnly ? 'secondary' : 'outline'}
              onClick={() => setFavoritesOnly((value) => !value)}
              aria-pressed={favoritesOnly}
              className={cn(favoritesOnly && 'border-warning/40 text-warning')}
            >
              <Star className={cn('h-4 w-4', favoritesOnly && 'fill-current')} />
              Favorites
            </Button>
          </div>
        </div>

        <div className="no-scrollbar -mx-1 mt-3 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={cn(
              'shrink-0 rounded-[3px] border px-2.5 py-1 font-mono text-[10px] transition-colors',
              category === 'All'
                ? 'border-primary/40 bg-primary/10 text-foreground'
                : 'border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground'
            )}
          >
            All
            <span className="ml-1 text-[10px] text-muted-foreground">{prompts.length}</span>
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                'shrink-0 rounded-[3px] border px-2.5 py-1 font-mono text-[10px] transition-colors',
                category === item
                  ? 'border-primary/40 bg-primary/10 text-foreground'
                  : 'border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground'
              )}
            >
              {item}
              <span className="ml-1 text-[10px] text-muted-foreground">
                {counts.get(item) ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] text-muted-foreground">
          Showing {filtered.length} of {prompts.length} prompts
          {category !== 'All' ? ` in ${category}` : ''}
          {favoritesOnly ? ' · favorites only' : ''}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[11px] text-primary transition-colors hover:text-primary/80"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={hasFilters ? Search : Library}
          title={hasFilters ? 'No prompts match these filters' : 'Your library is empty'}
          description={
            hasFilters
              ? 'Try a different search term, category or turn off the favorites filter.'
              : 'Save your first prompt and it will show up here, ready to reuse and improve.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : (
              <Link to="/builder" className={buttonVariants()}>
                <Plus className="h-4 w-4" />
                Create a prompt
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              onPreview={setPreview}
              onRequestDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <PromptPreviewDialog prompt={preview} onClose={() => setPreview(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => (!open ? setDeleteTarget(null) : undefined)}
        title="Delete this prompt?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently removed from this browser. Export a backup first if you might need it.`
            : undefined
        }
        confirmLabel="Delete prompt"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
