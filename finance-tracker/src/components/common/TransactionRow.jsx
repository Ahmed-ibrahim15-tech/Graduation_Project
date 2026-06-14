import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/format';
import { cn } from '@/lib/utils';

const typeMeta = {
  income: {
    icon: ArrowDownLeft,
    classes: 'bg-success/10 text-success',
    sign: '+',
    amountClass: 'text-success',
  },
  expense: {
    icon: ArrowUpRight,
    classes: 'bg-destructive/10 text-destructive',
    sign: '-',
    amountClass: 'text-destructive',
  },
  transfer: {
    icon: ArrowLeftRight,
    classes: 'bg-primary/10 text-primary',
    sign: '',
    amountClass: 'text-foreground',
  },
};

export function getCategoryLabel(transaction) {
  if (transaction?.categoryId && typeof transaction.categoryId === 'object') {
    return transaction.categoryId.categoryName;
  }
  return transaction?.shopName || null;
}

export function getAccountLabel(transaction) {
  if (transaction?.accountId && typeof transaction.accountId === 'object') {
    return transaction.accountId.accountName;
  }
  return null;
}

export function getTransactionCurrency(transaction) {
  if (transaction?.accountId && typeof transaction.accountId === 'object') {
    return transaction.accountId.currency;
  }
  return undefined;
}

export function TransactionRow({ transaction, onClick, className }) {
  const meta = typeMeta[transaction?.transactionType] || typeMeta.expense;
  const Icon = meta.icon;
  const category = getCategoryLabel(transaction);
  const account = getAccountLabel(transaction);
  const currency = getTransactionCurrency(transaction);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
        onClick ? 'hover:bg-accent' : 'cursor-default',
        className
      )}
    >
      <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', meta.classes)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{transaction?.title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {[category, account].filter(Boolean).join(' • ') || formatDate(transaction?.date)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className={cn('text-sm font-semibold', meta.amountClass)}>
          {meta.sign}
          {formatCurrency(transaction?.amount, currency)}
        </p>
        <p className="text-xs text-muted-foreground">{formatDate(transaction?.date)}</p>
      </div>
    </button>
  );
}
