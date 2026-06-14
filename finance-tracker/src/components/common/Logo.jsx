import { Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, iconClassName, showText = true }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm', iconClassName)}>
        <Wallet className="h-5 w-5" />
      </div>
      {showText && (
        <span className="font-display text-lg font-bold tracking-tight">
          Finance<span className="text-primary">Tracker</span>
        </span>
      )}
    </div>
  );
}
