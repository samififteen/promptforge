import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground">
        <Compass className="h-5 w-5" />
      </span>
      <p className="mt-5 font-mono text-[11px] tracking-[0.14em] text-muted-foreground">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">This page is not in the forge.</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        The route you followed does not exist. Everything else is one click away.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/dashboard" className={buttonVariants()}>
          Go to dashboard
        </Link>
        <Link to="/library" className={buttonVariants({ variant: 'outline' })}>
          Open library
        </Link>
      </div>
    </div>
  );
}
