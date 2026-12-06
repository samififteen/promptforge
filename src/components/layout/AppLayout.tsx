import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  FlaskConical,
  LayoutDashboard,
  LayoutTemplate,
  Library,
  Menu,
  PenLine,
  Plus,
  Settings,
  Wand2,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Logo } from './Logo';
import { cn } from '@/lib/utils';
import { useAIStatus } from '@/hooks/useAIStatus';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { buttonVariants } from '@/components/ui/button';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/builder', label: 'Prompt Builder', icon: PenLine },
      { to: '/library', label: 'Prompt Library', icon: Library },
      { to: '/templates', label: 'Templates', icon: LayoutTemplate },
    ],
  },
  {
    label: 'ai tools',
    items: [
      { to: '/improve', label: 'Prompt Improver', icon: Wand2 },
      { to: '/playground', label: 'Playground', icon: FlaskConical },
    ],
  },
];

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/builder': 'Prompt Builder',
  '/library': 'Prompt Library',
  '/templates': 'Templates',
  '/improve': 'Prompt Improver',
  '/playground': 'Playground',
  '/settings': 'Settings',
};

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { status, loading } = useAIStatus();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center border-b border-border px-4">
        <Logo onClick={onNavigate} />
      </div>

      <div className="scrollbar-slim flex-1 overflow-y-auto px-2 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="px-2 pb-1.5 font-mono text-[9px] tracking-[0.08em] text-muted-foreground/60">
              {group.label}
            </p>
            <nav className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-[13px] transition-colors',
                      isActive
                        ? 'bg-accent font-medium text-foreground'
                        : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive ? (
                        <span className="absolute inset-y-1 left-0 w-[2px] rounded-[1px] bg-primary" />
                      ) : null}
                      <item.icon
                        className={cn(
                          'h-3.5 w-3.5 shrink-0',
                          isActive
                            ? 'text-primary'
                            : 'text-muted-foreground/70 group-hover:text-foreground'
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        ))}

        <div className="mx-1 border-t border-border pt-4">
          <p className="font-mono text-[9px] text-muted-foreground/60">{'//'} tip</p>
          <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
            Wrap dynamic parts in{' '}
            <code className="rounded-[2px] bg-secondary px-1 py-px font-mono text-[9px] text-foreground">
              {'{{braces}}'}
            </code>{' '}
            to make a prompt reusable.
          </p>
        </div>
      </div>

      <div className="shrink-0 border-t border-border p-2">
        <Link
          to="/settings"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-sm border border-border px-2.5 py-1.5 font-mono text-[10px] text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
        >
          <span
            className={cn(
              'h-1.5 w-1.5 shrink-0 rounded-[1px]',
              status?.configured ? 'bg-success' : 'bg-warning'
            )}
          />
          <span className="flex-1 truncate">
            {loading ? 'checking ai…' : status?.configured ? 'groq connected' : 'ai not configured'}
          </span>
          <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
        </Link>

        <NavLink
          to="/settings"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'mt-0.5 flex items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-[13px] transition-colors',
              isActive
                ? 'bg-accent font-medium text-foreground'
                : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
            )
          }
        >
          <Settings className="h-3.5 w-3.5" />
          Settings
        </NavLink>

        <div className="mt-1 flex items-center justify-between border-t border-border px-1.5 pt-2">
          <span className="font-mono text-[9px] text-muted-foreground/60">local workspace</span>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export function AppLayout() {
  const location = useLocation();
  const outlet = useOutlet();
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = PAGE_TITLES[location.pathname] ?? 'Workspace';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen">
      <div className="app-ambient" aria-hidden="true" />

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-border bg-background lg:flex lg:flex-col">
        <SidebarContent />
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="rounded-sm p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
            <span className="hidden sm:inline">workspace</span>
            <span className="hidden text-border sm:inline">/</span>
            <span className="truncate text-foreground">{title.toLowerCase()}</span>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <Link to="/builder" className={buttonVariants({ size: 'sm' })}>
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New prompt</span>
              <span className="sm:hidden">New</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/70 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[272px] border-r border-border bg-background lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Navigation"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute right-3 top-4 z-10 rounded-sm p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
