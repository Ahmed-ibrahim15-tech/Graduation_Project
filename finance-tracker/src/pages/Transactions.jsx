import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import { Plus, Receipt, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { FieldError } from '@/components/common/FieldError';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TransactionRow } from '@/components/common/TransactionRow';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { useTransactions } from '@/hooks/useTransactions';
import { getErrorMessage } from '@/services/api';
import { transactionSchema } from '@/validation/transaction.validation';
import { TRANSACTION_TYPES } from '@/utils/constants';
import { toInputDate, formatCurrency } from '@/utils/format';

/** Look for a budget-threshold alert in the create-transaction response, across likely shapes. */
function extractBudgetAlert(payload) {
  const data = payload?.data || {};
  const alert = data.budgetAlert || data.alert || payload?.budgetAlert || data.notification;
  if (!alert) return null;
  if (typeof alert === 'string') return alert;
  return alert.message || alert.title || 'A budget threshold was reached.';
}

function TransactionFormDialog({ open, onOpenChange, transaction, accounts, categories, onSubmit, onDelete, loading }) {
  const isEdit = !!transaction;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: joiResolver(transactionSchema),
    defaultValues: {
      transactionType: 'expense',
      accountId: '',
      toAccountId: '',
      categoryId: '',
      amount: '',
      title: '',
      shopName: '',
      note: '',
      date: toInputDate(),
    },
  });

  const transactionType = watch('transactionType');
  const accountId = watch('accountId');
  const amount = watch('amount');

  useEffect(() => {
    if (!open) return;
    if (transaction) {
      reset({
        transactionType: transaction.transactionType,
        accountId: typeof transaction.accountId === 'object' ? transaction.accountId._id : transaction.accountId,
        toAccountId: typeof transaction.toAccountId === 'object' ? transaction.toAccountId?._id : transaction.toAccountId || '',
        categoryId: typeof transaction.categoryId === 'object' ? transaction.categoryId?._id : transaction.categoryId || '',
        amount: transaction.amount,
        title: transaction.title,
        shopName: transaction.shopName || '',
        note: transaction.note || '',
        date: toInputDate(transaction.date),
      });
    } else {
      reset({
        transactionType: 'expense',
        accountId: accounts[0]?._id || '',
        toAccountId: '',
        categoryId: '',
        amount: '',
        title: '',
        shopName: '',
        note: '',
        date: toInputDate(),
      });
    }
  }, [open, transaction, accounts, reset]);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.categoryType === transactionType),
    [categories, transactionType]
  );

  const selectedAccount = accounts.find((a) => a._id === accountId);
  const insufficientBalance =
    transactionType === 'expense' &&
    selectedAccount &&
    Number(amount) > Number(selectedAccount.balance) &&
    !isEdit;

  const handleFormSubmit = (values) => {
    if (insufficientBalance) {
      toast.error(`Amount exceeds the available balance of ${formatCurrency(selectedAccount.balance, selectedAccount.currency)}.`);
      return;
    }
    const payload = { ...values, amount: Number(values.amount) };
    if (payload.transactionType === 'transfer') {
      delete payload.categoryId;
    } else {
      delete payload.toAccountId;
    }
    if (!payload.shopName) delete payload.shopName;
    if (!payload.note) delete payload.note;
    onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit transaction' : 'Add transaction'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the details of this transaction.' : 'Record a new income, expense or transfer.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={transactionType} onValueChange={(v) => setValue('transactionType', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRANSACTION_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" {...register('date')} />
              <FieldError message={errors.date?.message} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>{transactionType === 'transfer' ? 'From account' : 'Account'}</Label>
              <Select value={accountId} onValueChange={(v) => setValue('accountId', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((a) => (
                    <SelectItem key={a._id} value={a._id}>
                      {a.accountName} ({formatCurrency(a.balance, a.currency)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.accountId?.message} />
            </div>

            {transactionType === 'transfer' ? (
              <div className="space-y-1.5">
                <Label>To account</Label>
                <Select value={watch('toAccountId')} onValueChange={(v) => setValue('toAccountId', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts
                      .filter((a) => a._id !== accountId)
                      .map((a) => (
                        <SelectItem key={a._id} value={a._id}>
                          {a.accountName}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <FieldError message={errors.toAccountId?.message} />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={watch('categoryId')} onValueChange={(v) => setValue('categoryId', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCategories.map((c) => (
                      <SelectItem key={c._id} value={c._id}>
                        {c.categoryName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError message={errors.categoryId?.message} />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="e.g. Grocery shopping" {...register('title')} />
            <FieldError message={errors.title?.message} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" type="number" step="0.01" placeholder="0.00" {...register('amount')} />
              <FieldError message={errors.amount?.message} />
              {insufficientBalance && (
                <p className="text-xs font-medium text-warning-foreground">
                  Exceeds available balance ({formatCurrency(selectedAccount.balance, selectedAccount.currency)}).
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="shopName">Shop / payee</Label>
              <Input id="shopName" placeholder="Optional" {...register('shopName')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" placeholder="Optional note" rows={2} {...register('note')} />
          </div>

          <DialogFooter className="sm:justify-between">
            {isEdit ? (
              <Button type="button" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onDelete?.(transaction)}>
                Delete transaction
              </Button>
            ) : (
              <span />
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                {isEdit ? 'Save changes' : 'Add transaction'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const ALL = 'all';

export default function Transactions() {
  const location = useLocation();
  const { accounts, fetchAccounts } = useAccounts();
  const { categories, fetchCategories } = useCategories();
  const { transactions, pagination, loading, fetchTransactions, createTransaction, updateTransaction, deleteTransaction } =
    useTransactions();

  const [filters, setFilters] = useState({
    transactionType: ALL,
    accountId: location.state?.accountId || ALL,
    categoryId: ALL,
    startDate: '',
    endDate: '',
    page: 1,
    limit: 10,
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAccounts().catch(() => {});
    fetchCategories().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const params = { page: filters.page, limit: filters.limit };
    if (filters.transactionType !== ALL) params.transactionType = filters.transactionType;
    if (filters.accountId !== ALL) params.accountId = filters.accountId;
    if (filters.categoryId !== ALL) params.categoryId = filters.categoryId;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    fetchTransactions(params).catch((err) => toast.error(getErrorMessage(err, 'Unable to load transactions.')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const updateFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value, page: key === 'page' ? value : 1 }));

  const resetFilters = () =>
    setFilters({ transactionType: ALL, accountId: ALL, categoryId: ALL, startDate: '', endDate: '', page: 1, limit: 10 });

  const hasFilters =
    filters.transactionType !== ALL ||
    filters.accountId !== ALL ||
    filters.categoryId !== ALL ||
    filters.startDate ||
    filters.endDate;

  const filteredAccountName = accounts.find((a) => a._id === filters.accountId)?.accountName;

  const handleOpenCreate = () => {
    setEditingTx(null);
    setDialogOpen(true);
  };

  const handleEdit = (tx) => {
    setEditingTx(tx);
    setDialogOpen(true);
  };

  const reload = () => {
    const params = { page: filters.page, limit: filters.limit };
    if (filters.transactionType !== ALL) params.transactionType = filters.transactionType;
    if (filters.accountId !== ALL) params.accountId = filters.accountId;
    if (filters.categoryId !== ALL) params.categoryId = filters.categoryId;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    return fetchTransactions(params);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editingTx) {
        await updateTransaction(editingTx._id, values);
        toast.success('Transaction updated.');
      } else {
        const res = await createTransaction(values);
        toast.success('Transaction added.');
        const alertMsg = extractBudgetAlert(res);
        if (alertMsg) {
          toast.warning(alertMsg, { duration: 6000 });
        }
      }
      setDialogOpen(false);
      await Promise.all([reload(), fetchAccounts()]);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save this transaction.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteTransaction(deleteTarget._id);
      toast.success('Transaction deleted.');
      setDeleteTarget(null);
      await Promise.all([reload(), fetchAccounts()]);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete this transaction.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Browse, filter and manage your income, expenses and transfers."
        actions={
          <Button onClick={handleOpenCreate} disabled={accounts.length === 0}>
            <Plus className="h-4 w-4" />
            Add transaction
          </Button>
        }
      />

      {accounts.length === 0 && (
        <div className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning-foreground">
          You need at least one account before you can record transactions.
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 p-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Type</Label>
            <Select value={filters.transactionType} onValueChange={(v) => updateFilter('transactionType', v)}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All types</SelectItem>
                {TRANSACTION_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Account</Label>
            <Select value={filters.accountId} onValueChange={(v) => updateFilter('accountId', v)}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All accounts</SelectItem>
                {accounts.map((a) => (
                  <SelectItem key={a._id} value={a._id}>
                    {a.accountName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Category</Label>
            <Select value={filters.categoryId} onValueChange={(v) => updateFilter('categoryId', v)}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c._id} value={c._id}>
                    {c.categoryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">From</Label>
            <Input type="date" className="w-36" value={filters.startDate} onChange={(e) => updateFilter('startDate', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">To</Label>
            <Input type="date" className="w-36" value={filters.endDate} onChange={(e) => updateFilter('endDate', e.target.value)} />
          </div>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <X className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          )}
        </CardContent>
      </Card>

      {filteredAccountName && (
        <Badge variant="secondary" className="gap-1">
          Showing transactions for {filteredAccountName}
        </Badge>
      )}

      {/* Transaction list */}
      <Card>
        <CardContent className="p-2 sm:p-4">
          {loading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No transactions found"
              description={hasFilters ? 'Try adjusting your filters.' : 'Add your first transaction to start building your ledger.'}
              action={
                accounts.length > 0 && (
                  <Button onClick={handleOpenCreate}>
                    <Plus className="h-4 w-4" />
                    Add transaction
                  </Button>
                )
              }
            />
          ) : (
            <div className="divide-y divide-border">
              {transactions.map((tx) => (
                <TransactionRow key={tx._id} transaction={tx} onClick={() => handleEdit(tx)} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {transactions.length > 0 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {pagination.page} of {pagination.pages || 1}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={filters.page <= 1}
              onClick={() => updateFilter('page', filters.page - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.pages ? filters.page >= pagination.pages : transactions.length < filters.limit}
              onClick={() => updateFilter('page', filters.page + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <TransactionFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        transaction={editingTx}
        accounts={accounts}
        categories={categories}
        onSubmit={handleSubmit}
        onDelete={(tx) => {
          setDialogOpen(false);
          setDeleteTarget(tx);
        }}
        loading={submitting}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete transaction?"
        description="This will permanently delete the transaction and restore the affected account balance."
        confirmLabel="Delete"
        loading={submitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
