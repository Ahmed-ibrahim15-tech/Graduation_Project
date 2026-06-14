import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import { Plus, Target } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { GoalCard } from '@/components/common/GoalCard';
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
import { useGoals } from '@/hooks/useGoals';
import { useAccounts } from '@/hooks/useAccounts';
import { getErrorMessage } from '@/services/api';
import { goalSchema, addFundsSchema } from '@/validation/goal.validation';
import { GOAL_PRIORITIES } from '@/utils/constants';
import { formatCurrency, toInputDate } from '@/utils/format';

function GoalFormDialog({ open, onOpenChange, goal, onSubmit, loading }) {
  const isEdit = !!goal;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: joiResolver(goalSchema),
    defaultValues: { goalName: '', targetAmount: '', currentAmount: 0, targetDate: '', priority: 'optional' },
  });

  useEffect(() => {
    if (!open) return;
    if (goal) {
      reset({
        goalName: goal.goalName,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount ?? 0,
        targetDate: goal.targetDate ? toInputDate(goal.targetDate) : '',
        priority: goal.priority || 'optional',
      });
    } else {
      reset({ goalName: '', targetAmount: '', currentAmount: 0, targetDate: '', priority: 'optional' });
    }
  }, [open, goal, reset]);

  const handleFormSubmit = (values) => {
    const payload = { ...values, targetAmount: Number(values.targetAmount), currentAmount: Number(values.currentAmount) || 0 };
    if (!payload.targetDate) delete payload.targetDate;
    if (isEdit) delete payload.currentAmount;
    onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit goal' : 'Create savings goal'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update your goal details.' : 'Set a target amount and track your progress toward it.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="goalName">Goal name</Label>
            <Input id="goalName" placeholder="e.g. Emergency Fund" {...register('goalName')} />
            <FieldError message={errors.goalName?.message} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="targetAmount">Target amount</Label>
              <Input id="targetAmount" type="number" step="0.01" placeholder="0.00" {...register('targetAmount')} />
              <FieldError message={errors.targetAmount?.message} />
            </div>
            {!isEdit && (
              <div className="space-y-1.5">
                <Label htmlFor="currentAmount">Starting amount</Label>
                <Input id="currentAmount" type="number" step="0.01" placeholder="0.00" {...register('currentAmount')} />
                <FieldError message={errors.currentAmount?.message} />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="targetDate">Target date (optional)</Label>
              <Input id="targetDate" type="date" {...register('targetDate')} />
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={watch('priority')} onValueChange={(v) => setValue('priority', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GOAL_PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {isEdit ? 'Save changes' : 'Create goal'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddFundsDialog({ open, onOpenChange, goal, accounts, onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: joiResolver(addFundsSchema),
    defaultValues: { accountId: '', amount: '' },
  });

  useEffect(() => {
    if (open) reset({ accountId: accounts[0]?._id || '', amount: '' });
  }, [open, accounts, reset]);

  const accountId = watch('accountId');
  const amount = watch('amount');
  const selectedAccount = accounts.find((a) => a._id === accountId);
  const insufficientBalance = selectedAccount && Number(amount) > Number(selectedAccount.balance);

  const handleFormSubmit = (values) => {
    if (insufficientBalance) {
      toast.error(`Amount exceeds the available balance of ${formatCurrency(selectedAccount.balance, selectedAccount.currency)}.`);
      return;
    }
    onSubmit({ accountId: values.accountId, amount: Number(values.amount) });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add funds to {goal?.goalName}</DialogTitle>
          <DialogDescription>Transfer money from one of your accounts into this goal.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label>From account</Label>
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

          {goal && (
            <p className="text-xs text-muted-foreground">
              Currently {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}.
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} disabled={accounts.length === 0}>
              Add funds
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function SavingsGoals() {
  const { goals, loading, fetchGoals, createGoal, updateGoal, addFunds, deleteGoal } = useGoals();
  const { accounts, fetchAccounts } = useAccounts();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [fundsDialogOpen, setFundsDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [fundingGoal, setFundingGoal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchGoals().catch((err) => toast.error(getErrorMessage(err, 'Unable to load savings goals.')));
    fetchAccounts().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenCreate = () => {
    setEditingGoal(null);
    setDialogOpen(true);
  };

  const handleEdit = (goal) => {
    setEditingGoal(goal);
    setDialogOpen(true);
  };

  const handleAddFunds = (goal) => {
    setFundingGoal(goal);
    setFundsDialogOpen(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editingGoal) {
        await updateGoal(editingGoal._id, values);
        toast.success('Goal updated.');
      } else {
        await createGoal(values);
        toast.success('Goal created.');
      }
      setDialogOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save this goal.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddFundsSubmit = async (values) => {
    if (!fundingGoal) return;
    setSubmitting(true);
    try {
      await addFunds(fundingGoal._id, values);
      await fetchAccounts();
      toast.success('Funds added to your goal.');
      setFundsDialogOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to add funds.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteGoal(deleteTarget._id);
      toast.success('Goal deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete this goal.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Savings Goals"
        description="Set targets and watch your progress grow."
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Create goal
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No savings goals yet"
          description="Create a goal like 'Emergency Fund' or 'New Laptop' and start adding funds toward it."
          action={
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" />
              Create goal
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard key={goal._id} goal={goal} onAddFunds={handleAddFunds} onEdit={handleEdit} onDelete={setDeleteTarget} />
          ))}
        </div>
      )}

      <GoalFormDialog open={dialogOpen} onOpenChange={setDialogOpen} goal={editingGoal} onSubmit={handleSubmit} loading={submitting} />

      <AddFundsDialog
        open={fundsDialogOpen}
        onOpenChange={setFundsDialogOpen}
        goal={fundingGoal}
        accounts={accounts}
        onSubmit={handleAddFundsSubmit}
        loading={submitting}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete goal?"
        description={`"${deleteTarget?.goalName}" will be permanently deleted. Funds already added will remain in your accounts.`}
        confirmLabel="Delete"
        loading={submitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
