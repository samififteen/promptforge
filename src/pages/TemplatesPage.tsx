import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutTemplate, Search } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { CategoryBadge } from '@/components/common/CategoryBadge';
import { PromptTextView } from '@/components/common/PromptTextView';
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/form';
import { CATEGORIES } from '@/data/categories';
import { TEMPLATES, type PromptTemplate } from '@/data/templates';
import { extractVariableNames } from '@/utils/variables';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

export function TemplatesPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [preview, setPreview] = useState<PromptTemplate | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return TEMPLATES.filter((template) => {
      if (category !== 'All' && template.category !== category) return false;
      if (!term) return true;
      return (
        template.title.toLowerCase().includes(term) ||
        template.description.toLowerCase().includes(term) ||
        template.category.toLowerCase().includes(term) ||
        template.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }, [query, category]);

  const openTemplate = (template: PromptTemplate) => {
    navigate(`/builder?template=${template.id}`);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Templates"
        title="Start from a prompt that already works"
        description="A curated collection of production prompts across nine categories. Open one, fill the variables and make it yours."
        actions={
          <span className="font-mono text-[10px] text-muted-foreground">
            {TEMPLATES.length} templates / nine categories
          </span>
        }
      />

      <div className="mb-5 rounded-lg border border-border bg-card p-3 sm:p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search templates by title, purpose or tag…"
            aria-label="Search templates"
            className="pl-9"
          />
        </div>

        <div className="no-scrollbar -mx-1 mt-3 flex items-center gap-1.5 overflow-x-auto px-1">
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
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={LayoutTemplate}
          title="No templates match"
          description="Try a broader search or a different category."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template) => {
            const variables = extractVariableNames(template.content);
            return (
              <article
                key={template.id}
                className="group flex flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/20"
              >
                <div className="flex items-center justify-between gap-2">
                  <CategoryBadge category={template.category} />
                  <span className="text-[10px] text-muted-foreground">
                    {variables.length} variable{variables.length === 1 ? '' : 's'}
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-semibold leading-snug text-foreground">
                  {template.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                  {template.description}
                </p>

                <div className="mt-3 rounded-sm border border-border bg-background p-2.5">
                  <p className="line-clamp-4 whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-muted-foreground/85">
                    {template.content}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {template.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[2px] border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex-1" />

                <div className="mt-4 flex items-center gap-2">
                  <Button size="sm" onClick={() => openTemplate(template)} className="flex-1">
                    Use template
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPreview(template)}
                    aria-label={`Preview ${template.title}`}
                  >
                    Preview
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => (!open ? setPreview(null) : undefined)}
        className="max-w-2xl"
      >
        {preview ? (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={preview.category} />
                <span className="text-[10px] text-muted-foreground">
                  {extractVariableNames(preview.content).length} variables
                </span>
              </div>
              <DialogTitle className="mt-2 text-lg leading-snug">{preview.title}</DialogTitle>
              <DialogDescription>{preview.description}</DialogDescription>
            </DialogHeader>

            <DialogBody>
              <div className="scrollbar-slim max-h-[52vh] overflow-y-auto rounded-sm border border-border bg-background p-4">
                <PromptTextView content={preview.content} />
              </div>
            </DialogBody>

            <DialogFooter>
              <Button variant="secondary" onClick={() => setPreview(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const template = preview;
                  setPreview(null);
                  openTemplate(template);
                }}
              >
                Open in builder
                <ArrowRight className="h-4 w-4" />
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </Dialog>
    </div>
  );
}
