import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import { Plus, Wallet, Archive } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { AccountCard } from '@/components/common/AccountCard';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FieldError } from '@/components/common/FieldError';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAccounts } from '@/hooks/useAccounts';
import { getErrorMessage } from '@/services/api';
import { accountSchema } from '@/validation/account.validation';
import { ACCOUNT_TYPES, CURRENCIES } from '@/utils/constants';

function AccountFormDialog({ open, onOpenChange, account, onSubmit, loading }) {
  const isEdit = !!account;
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: joiResolver(accountSchema),
    defaultValues: { accountName: '', accountType: 'wallet', balance: 0, currency: 'EGP' },
  });

  useEffect(() => {
    if (open) {
      reset(
        account
          ? {
              accountName: account.accountName,
              accountType: account.accountType,
              balance: account.balance,
              currency: account.currency,
            }
          : { accountName: '', accountType: 'wallet', balance: 0, currency: 'EGP' }
      );
    }
  }, [open, account, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit account' : 'Add account'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update this account\'s details.' : 'Create a new wallet, bank account, card or goal vault.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="accountName">Account name</Label>
            <Input id="accountName" placeholder="e.g. Everyday Wallet" {...register('accountName')} />
            <FieldError message={errors.accountName?.message} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Account type</Label>
              <Select value={watch('accountType')} onValueChange={(v) => setValue('accountType', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {ACCOUNT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.accountType?.message} />
            </div>

            <div className="space-y-1.5">
              <Label>Currency</Label>
              <Select value={watch('currency')} onValueChange={(v) => setValue('currency', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.currency?.message} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="balance">{isEdit ? 'Balance' : 'Starting balance'}</Label>
            <Input id="balance" type="number" step="0.01" placeholder="0.00" {...register('balance', { valueAsNumber: true })} />
            <FieldError message={errors.balance?.message} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {isEdit ? 'Save changes' : 'Create account'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Accounts() {
  const navigate = useNavigate();
  const { accounts, loading, fetchAccounts, createAccount, updateAccount, deleteAccount, restoreAccount } = useAccounts();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAccounts().catch((err) => toast.error(getErrorMessage(err, 'Unable to load accounts.')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeAccounts = accounts.filter((a) => !a.deletedAt);
  const deletedAccounts = accounts.filter((a) => a.deletedAt);

  const handleOpenCreate = () => {
    setEditingAccount(null);
    setDialogOpen(true);
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setDialogOpen(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editingAccount) {
        await updateAccount(editingAccount._id, values);
        toast.success('Account updated.');
      } else {
        await createAccount(values);
        toast.success('Account created.');
      }
      setDialogOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save this account.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteAccount(deleteTarget._id);
      toast.success('Account deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete this account.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestore = async (account) => {
    try {
      await restoreAccount(account._id);
      toast.success('Account restored.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to restore this account.'));
    }
  };

  const handleViewTransactions = (account) => {
    navigate('/transactions', { state: { accountId: account._id, accountName: account.accountName } });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts"
        description="Manage your wallets, bank accounts, cards and more."
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Add account
          </Button>
        }
      />

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active ({activeAccounts.length})</TabsTrigger>
          <TabsTrigger value="deleted">Deleted ({deletedAccounts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-40 rounded-2xl" />
              ))}
            </div>
          ) : activeAccounts.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No accounts yet"
              description="Add a wallet, bank account, credit card or investment account to start tracking your money."
              action={
                <Button onClick={handleOpenCreate}>
                  <Plus className="h-4 w-4" />
                  Add account
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeAccounts.map((account) => (
                <AccountCard
                  key={account._id}
                  account={account}
                  onEdit={handleEdit}
                  onDelete={setDeleteTarget}
                  onViewTransactions={handleViewTransactions}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="deleted">
          {deletedAccounts.length === 0 ? (
            <EmptyState icon={Archive} title="Nothing here" description="Deleted accounts will appear here so you can restore them." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {deletedAccounts.map((account) => (
                <AccountCard key={account._id} account={account} onRestore={handleRestore} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AccountFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        account={editingAccount}
        onSubmit={handleSubmit}
        loading={submitting}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete account?"
        description={`"${deleteTarget?.accountName}" will be moved to deleted accounts. You can restore it later.`}
        confirmLabel="Delete"
        loading={submitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
