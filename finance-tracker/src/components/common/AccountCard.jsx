import { MoreVertical, Pencil, Trash2, RotateCcw, Receipt } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ACCOUNT_TYPE_COLORS, ACCOUNT_TYPE_ICONS } from '@/utils/constants';
import { formatCurrency, toTitleCase } from '@/utils/format';
import { cn } from '@/lib/utils';

export function AccountCard({ account, onEdit, onDelete, onRestore, onViewTransactions }) {
  const Icon = ACCOUNT_TYPE_ICONS[account.accountType] || ACCOUNT_TYPE_ICONS.wallet;
  const colorClass = ACCOUNT_TYPE_COLORS[account.accountType] || ACCOUNT_TYPE_COLORS.wallet;
  const isDeleted = !!account.deletedAt;

  return (
    <Card className={cn('relative overflow-hidden transition-shadow hover:shadow-md', isDeleted && 'opacity-60')}>
      <div className={cn('absolute inset-x-0 top-0 h-1', colorClass)} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl text-white', colorClass)}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold leading-tight">{account.accountName}</p>
              <p className="text-xs text-muted-foreground">{toTitleCase(account.accountType)}</p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 -mr-1 -mt-1">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!isDeleted ? (
                <>
                  <DropdownMenuItem onClick={() => onViewTransactions?.(account)}>
                    <Receipt className="h-4 w-4" />
                    View transactions
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEdit?.(account)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onDelete?.(account)} className="text-destructive focus:text-destructive">
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onClick={() => onRestore?.(account)}>
                  <RotateCcw className="h-4 w-4" />
                  Restore
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Balance</p>
          <p className="text-2xl font-bold tracking-tight">{formatCurrency(account.balance, account.currency)}</p>
        </div>

        {isDeleted && (
          <p className="mt-3 text-xs font-medium text-destructive">This account has been deleted.</p>
        )}
      </CardContent>
    </Card>
  );
}
