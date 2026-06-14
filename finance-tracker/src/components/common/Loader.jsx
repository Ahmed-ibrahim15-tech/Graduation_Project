import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Loader({ className, label = 'Loading…', fullPage = false }) {
  const content = (
    <div className={cn('flex flex-col items-center justify-center gap-3 text-muted-foreground', className)}>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );

  if (fullPage) {
    return <div className="flex min-h-[60vh] w-full items-center justify-center">{content}</div>;
  }

  return content;
}
