import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  ArrowRight,
  Target,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/common/StatCard';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { TransactionRow } from '@/components/common/TransactionRow';
import { AccountCard } from '@/components/common/AccountCard';
import { GoalCard } from '@/components/common/GoalCard';
import { useAuthStore } from '@/stores/authStore';
import { useAccounts } from '@/hooks/useAccounts';
import { useBudgets } from '@/hooks/useBudgets';
import { useTransactions } from '@/hooks/useTransactions';
import { useGoals } from '@/hooks/useGoals';
import { formatCurrency, calcProgress } from '@/utils/format';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { accounts, loading: accountsLoading, fetchAccounts } = useAccounts();
  const { statistics, fetchStatistics } = useBudgets();
  const { transactions, loading: txLoading, fetchTransactions } = useTransactions();
  const { goals, loading: goalsLoading, fetchGoals } = useGoals();
  const [loadingExtra, setLoadingExtra] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        await Promise.all([
          fetchAccounts(),
          fetchTransactions({ limit: 5 }),
          fetchGoals({ limit: 3 }),
          fetchStatistics().catch(() => null),
        ]);
      } finally {
        setLoadingExtra(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currency = user?.currency || 'EGP';
  const totalBalance = accounts
    .filter((a) => (a.currency || currency) === currency && !a.deletedAt)
    .reduce((sum, a) => sum + (Number(a.balance) || 0), 0);

  const otherCurrencyTotals = Object.entries(
    accounts
      .filter((a) => !a.deletedAt && a.currency && a.currency !== currency)
      .reduce((acc, a) => {
        acc[a.currency] = (acc[a.currency] || 0) + (Number(a.balance) || 0);
        return acc;
      }, {})
  );

  const budgetPct = calcProgress(statistics?.totalSpent, statistics?.totalBudget || statistics?.totalLimit);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back${user?.userName ? `, ${user.userName}` : ''}`}
        description="Here's a snapshot of your finances today."
        actions={
          <Button onClick={() => navigate('/transactions')}>
            <Plus className="h-4 w-4" />
            New transaction
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Wallet}
          tone="primary"
          label="Total balance"
          value={accountsLoading ? <Skeleton className="h-6 w-24" /> : formatCurrency(totalBalance, currency)}
          hint={otherCurrencyTotals.length ? otherCurrencyTotals.map(([cur, val]) => `${formatCurrency(val, cur)}`).join(' • ') : `${accounts.filter((a) => !a.deletedAt).length} accounts`}
        />
        <StatCard
          icon={PiggyBank}
          tone="warning"
          label="Budget used"
          value={statistics ? `${Math.round(budgetPct)}%` : '—'}
          hint={statistics ? `${formatCurrency(statistics.totalSpent)} of ${formatCurrency(statistics.totalBudget || statistics.totalLimit)}` : 'No active budgets'}
        />
        <StatCard
          icon={TrendingDown}
          tone="destructive"
          label="Remaining budget"
          value={statistics ? formatCurrency(statistics.remaining ?? statistics.remainingAmount ?? 0) : '—'}
          hint="Across active budgets"
        />
        <StatCard
          icon={Target}
          tone="success"
          label="Savings goals"
          value={goalsLoading ? <Skeleton className="h-6 w-12" /> : goals.length}
          hint="Active goals in progress"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Accounts overview */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Your accounts</CardTitle>
              <Link to="/accounts" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {accountsLoading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Skeleton className="h-28 rounded-2xl" />
                  <Skeleton className="h-28 rounded-2xl" />
                </div>
              ) : accounts.filter((a) => !a.deletedAt).length === 0 ? (
                <EmptyState
                  icon={Wallet}
                  title="No accounts yet"
                  description="Add your first account to start tracking balances and transactions."
                  action={
                    <Button onClick={() => navigate('/accounts')}>
                      <Plus className="h-4 w-4" />
                      Add account
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {accounts
                    .filter((a) => !a.deletedAt)
                    .slice(0, 4)
                    .map((account) => (
                      <AccountCard key={account._id} account={account} />
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent transactions */}
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Recent transactions</CardTitle>
              <Link to="/transactions" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {txLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full rounded-xl" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                </div>
              ) : transactions.length === 0 ? (
                <EmptyState
                  icon={TrendingUp}
                  title="No transactions yet"
                  description="Record an income or expense to see it show up here."
                  action={
                    <Button onClick={() => navigate('/transactions')}>
                      <Plus className="h-4 w-4" />
                      Add transaction
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-1">
                  {transactions.map((tx) => (
                    <TransactionRow key={tx._id} transaction={tx} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Side column */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Budget overview</CardTitle>
              <Link to="/budgets" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Manage <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {!statistics || loadingExtra ? (
                <Skeleton className="h-20 w-full rounded-xl" />
              ) : (
                <>
                  <Progress
                    value={budgetPct}
                    indicatorClassName={budgetPct >= 100 ? 'bg-destructive' : budgetPct >= 80 ? 'bg-warning' : 'bg-primary'}
                  />
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total budget</p>
                      <p className="font-semibold">{formatCurrency(statistics.totalBudget || statistics.totalLimit)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Spent</p>
                      <p className="font-semibold">{formatCurrency(statistics.totalSpent)}</p>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Savings goals</CardTitle>
              <Link to="/goals" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {goalsLoading ? (
                <Skeleton className="h-32 w-full rounded-xl" />
              ) : goals.length === 0 ? (
                <EmptyState
                  icon={Target}
                  title="No goals yet"
                  description="Set a savings target to start building toward it."
                  action={
                    <Button onClick={() => navigate('/goals')}>
                      <Plus className="h-4 w-4" />
                      Create goal
                    </Button>
                  }
                />
              ) : (
                goals.slice(0, 2).map((goal) => <GoalCard key={goal._id} goal={goal} />)
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
