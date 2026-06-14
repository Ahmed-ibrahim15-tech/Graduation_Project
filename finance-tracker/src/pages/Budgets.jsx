import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import { Plus, PiggyBank, Wallet2, TrendingUp, Gauge } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { StatCard } from '@/components/common/StatCard';
import { BudgetCard } from '@/components/common/BudgetCard';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FieldError } from '@/components/common/FieldError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useBudgets } from '@/hooks/useBudgets';
import { useCategories } from '@/hooks/useCategories';
import { getErrorMessage } from '@/services/api';
import { budgetSchema } from '@/validation/budget.validation';
import { BUDGET_INTERVALS } from '@/utils/constants';
import { formatCurrency, calcProgress, toInputDate } from '@/utils/format';

function BudgetFormDialog({ open, onOpenChange, budget, categories, onSubmit, loading }) {
  const isEdit = !!budget;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: joiResolver(budgetSchema),
    defaultValues: {
      categoryId: '',
      amount: '',
      interval: 'monthly',
      startDate: toInputDate(),
      endDate: '',
      alertThreshold: 80,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (budget) {
      reset({
        categoryId: typeof budget.categoryId === 'object' ? budget.categoryId._id : budget.categoryId,
        amount: budget.amount,
        interval: budget.interval,
        startDate: toInputDate(budget.startDate),
        endDate: budget.endDate ? toInputDate(budget.endDate) : '',
        alertThreshold: budget.alertThreshold ?? 80,
      });
    } else {
      reset({
        categoryId: categories[0]?._id || '',
        amount: '',
        interval: 'monthly',
        startDate: toInputDate(),
        endDate: '',
        alertThreshold: 80,
      });
    }
  }, [open, budget, categories, reset]);

  const handleFormSubmit = (values) => {
    const payload = { ...values, amount: Number(values.amount), alertThreshold: Number(values.alertThreshold) };
    if (!payload.endDate) delete payload.endDate;
    onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit budget' : 'Create budget'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Adjust the limit, dates or alert threshold.' : 'Set a spending limit for a category.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={watch('categoryId')} onValueChange={(v) => setValue('categoryId', v)} disabled={isEdit}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c._id} value={c._id}>
                    {c.categoryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errors.categoryId?.message} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="amount">Budget amount</Label>
              <Input id="amount" type="number" step="0.01" placeholder="0.00" {...register('amount')} />
              <FieldError message={errors.amount?.message} />
            </div>
            <div className="space-y-1.5">
              <Label>Interval</Label>
              <Select value={watch('interval')} onValueChange={(v) => setValue('interval', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BUDGET_INTERVALS.map((i) => (
                    <SelectItem key={i.value} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">Start date</Label>
              <Input id="startDate" type="date" {...register('startDate')} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endDate">End date (optional)</Label>
              <Input id="endDate" type="date" {...register('endDate')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="alertThreshold">Alert threshold (% of budget)</Label>
            <Input id="alertThreshold" type="number" min="1" max="100" {...register('alertThreshold')} />
            <FieldError message={errors.alertThreshold?.message} />
            <p className="text-xs text-muted-foreground">You'll get notified once spending crosses this percentage.</p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {isEdit ? 'Save changes' : 'Create budget'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Budgets() {
  const { budgets, statistics, loading, fetchBudgets, fetchStatistics, createBudget, updateBudget, deleteBudget } = useBudgets();
  const { categories, fetchCategories } = useCategories();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBudgets().catch((err) => toast.error(getErrorMessage(err, 'Unable to load budgets.')));
    fetchStatistics().catch(() => {});
    fetchCategories('expense').catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenCreate = () => {
    setEditingBudget(null);
    setDialogOpen(true);
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setDialogOpen(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editingBudget) {
        const { categoryId, ...rest } = values;
        await updateBudget(editingBudget._id, rest);
        toast.success('Budget updated.');
      } else {
        await createBudget(values);
        toast.success('Budget created.');
      }
      setDialogOpen(false);
      fetchStatistics().catch(() => {});
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save this budget.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteBudget(deleteTarget._id);
      toast.success('Budget deleted.');
      setDeleteTarget(null);
      fetchStatistics().catch(() => {});
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete this budget.'));
    } finally {
      setSubmitting(false);
    }
  };

  const utilization = calcProgress(statistics?.totalSpent, statistics?.totalBudget || statistics?.totalLimit);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budgets"
        description="Set spending limits by category and keep an eye on your progress."
        actions={
          <Button onClick={handleOpenCreate} disabled={categories.length === 0}>
            <Plus className="h-4 w-4" />
            Create budget
          </Button>
        }
      />

      {categories.length === 0 && (
        <div className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning-foreground">
          No expense categories found yet. Categories are created automatically on signup — try refreshing, or add one from
          the API.
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Wallet2}
          tone="primary"
          label="Total budget"
          value={statistics ? formatCurrency(statistics.totalBudget || statistics.totalLimit) : <Skeleton className="h-6 w-20" />}
        />
        <StatCard
          icon={TrendingUp}
          tone="destructive"
          label="Total spent"
          value={statistics ? formatCurrency(statistics.totalSpent) : <Skeleton className="h-6 w-20" />}
        />
        <StatCard
          icon={PiggyBank}
          tone="success"
          label="Remaining"
          value={statistics ? formatCurrency(statistics.remaining ?? statistics.remainingAmount ?? 0) : <Skeleton className="h-6 w-20" />}
        />
        <StatCard
          icon={Gauge}
          tone="warning"
          label="Utilization"
          value={statistics ? `${Math.round(utilization)}%` : <Skeleton className="h-6 w-12" />}
        />
      </div>

      {/* Budget list */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="No budgets yet"
          description="Create a budget to set monthly, weekly or yearly limits for your spending categories."
          action={
            <Button onClick={handleOpenCreate} disabled={categories.length === 0}>
              <Plus className="h-4 w-4" />
              Create budget
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard key={budget._id} budget={budget} onEdit={handleEdit} onDelete={setDeleteTarget} />
          ))}
        </div>
      )}

      <BudgetFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        budget={editingBudget}
        categories={categories}
        onSubmit={handleSubmit}
        loading={submitting}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete budget?"
        description="This budget limit will be removed. Past spending history is not affected."
        confirmLabel="Delete"
        loading={submitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
