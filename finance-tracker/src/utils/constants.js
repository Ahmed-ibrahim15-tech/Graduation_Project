import { Wallet, Landmark, PiggyBank, CreditCard, TrendingUp, HandCoins } from 'lucide-react';

/**
 * Shared enums & option lists, mirroring the backend's globalFields.js constraints.
 */

export const ACCOUNT_TYPES = [
  { value: 'wallet', label: 'Wallet' },
  { value: 'checking', label: 'Checking' },
  { value: 'saving', label: 'Saving' },
  { value: 'credit', label: 'Credit' },
  { value: 'investment', label: 'Investment' },
  { value: 'loan', label: 'Loan' },
];

export const CURRENCIES = [
  { value: 'EGP', label: 'EGP — Egyptian Pound' },
  { value: 'USD', label: 'USD — US Dollar' },
];

export const TRANSACTION_TYPES = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfer' },
];

export const TRANSACTION_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
];

export const BUDGET_INTERVALS = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export const GOAL_PRIORITIES = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
  { value: 'optional', label: 'Optional' },
];

export const LANGUAGES = [
  { value: 'english', label: 'English' },
  { value: 'arabic', label: 'Arabic' },
];

export const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export const ACCOUNT_TYPE_COLORS = {
  wallet: 'bg-indigo-500',
  checking: 'bg-blue-500',
  saving: 'bg-emerald-500',
  credit: 'bg-rose-500',
  investment: 'bg-amber-500',
  loan: 'bg-slate-500',
};

export const ACCOUNT_TYPE_ICONS = {
  wallet: Wallet,
  checking: Landmark,
  saving: PiggyBank,
  credit: CreditCard,
  investment: TrendingUp,
  loan: HandCoins,
};

export const PRIORITY_COLORS = {
  high: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  medium: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  low: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  optional: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
};

export const DEFAULT_EXPENSE_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment'];
export const DEFAULT_INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Gift'];
