import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Compass className="h-8 w-8" />
      </div>
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">404</h1>
        <p className="text-muted-foreground">We couldn&apos;t find the page you were looking for.</p>
      </div>
      <Link to="/dashboard" className={buttonVariants({ size: 'default' })}>
        Back to dashboard
      </Link>
    </div>
  );
}
