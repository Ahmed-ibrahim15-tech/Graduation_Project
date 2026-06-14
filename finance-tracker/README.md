# Finance Tracker — Frontend

A modern, simple React dashboard for the Finance Tracker Express API. Track accounts, transactions, budgets and savings goals, and get AI-powered insights — all in a clean, responsive UI with light & dark themes.

## Tech stack

- **Vite** + **React 18**
- **Tailwind CSS** + **shadcn/ui-style components** (built on Radix UI primitives)
- **React Router v6** for routing & route guards
- **Zustand** for global state (auth session, theme/UI)
- **Axios** with request/response interceptors (auto access-token attachment + refresh-token rotation on 401)
- **React Hook Form + Joi** for client-side validation
- **Recharts**, **lucide-react**, **sonner** (toasts)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure the API URL. Copy `.env.example` to `.env` (or `.env.local`) and set it to your backend's address:

   ```env
   VITE_API_URL=http://localhost:3000
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

   The app runs at [http://localhost:5173](http://localhost:5173). Make sure your Finance Tracker backend (Express API) is running and reachable at the URL above.

4. Build for production:

   ```bash
   npm run build
   npm run preview
   ```

## Project structure

```
src/
├── main.jsx, App.jsx, index.css   # Bootstrap, routing, global styles & design tokens
├── components/
│   ├── ui/        # Reusable primitives (button, input, dialog, select, tabs, ...)
│   ├── layout/    # Sidebar, Navbar, Auth/Dashboard layouts, route guards
│   └── common/    # Higher-level shared components (cards, rows, empty states, OTP input...)
├── stores/        # Zustand stores: authStore (session/tokens), uiStore (theme/sidebar)
├── hooks/         # API hooks per resource: useAuth, useAccounts, useTransactions, ...
├── pages/         # Route screens (Auth/*, Dashboard, Accounts, Transactions, Budgets, ...)
├── services/api.js # Axios instance + interceptors + error helper
├── validation/    # Joi schemas mirroring backend constraints
└── utils/         # Formatting helpers & shared constants
```

## Feature overview

- **Auth** — sign up, email OTP confirmation, login, forgot/reset password, automatic token refresh, and protected/public route guards.
- **Dashboard** — total balance, budget utilization, accounts overview, recent transactions and savings goals at a glance.
- **Accounts** — create/edit/delete/restore wallets, bank accounts, cards, investments and loans; quick-jump to an account's transactions.
- **Transactions** — filterable, paginated ledger (type, account, category, date range); create income/expense/transfer with client-side balance checks; budget-threshold alerts surfaced as toasts.
- **Budgets** — per-category limits with weekly/monthly/yearly intervals, alert thresholds, and progress bars that turn orange at 80% and red at 100%.
- **Savings Goals** — track progress toward targets, add funds from an account (with balance checks), priority badges.
- **AI Advisor** — request a personalized financial snapshot and suggestions.
- **Settings** — profile details, theme (light/dark), language & currency preferences, password change, and account deletion.

## Notes & assumptions

This frontend was built to match the documented API shapes as closely as possible. A couple of things to double-check against your actual backend:

- **Response envelopes**: hooks expect responses shaped like `{ data: { ... } }` (e.g. `res.data.data.accounts`, `res.data.data.transactions`). If your API returns slightly different keys, adjust the small `extractList`/extraction helpers at the top of each file in `src/hooks/`.
- **Budget statistics**: `Budgets.jsx` and `Dashboard.jsx` call `GET /budget/statistics` and read `totalBudget`/`totalLimit`, `totalSpent`, and `remaining`/`remainingAmount`. Adjust the field names in `src/hooks/useBudgets.js` if your backend uses different keys.
- **AI Advisor**: the AI module isn't fully specified in the API docs, so `src/hooks/useAI.js` calls `GET /ai/insights` (to load) and `POST /ai/insights` (to generate). If your backend exposes this under a different path, update those two calls — the page is built to render whatever shape comes back (string or `{ summary, suggestions, ... }`).
- **Budget alert on transaction creation**: `Transactions.jsx` looks for a budget-threshold alert in the `create-transaction` response (`data.budgetAlert`, `data.alert`, etc.) and shows it as a toast. Adjust `extractBudgetAlert()` if the field name differs.
- **Categories**: the transaction/budget forms expect `GET /category/all-categories` to return categories with `_id`, `categoryName`, and `categoryType` (`income`/`expense`).

## Theming

Colors, radius and fonts are defined as CSS variables in `src/index.css` and consumed via `tailwind.config.js`. Toggle dark mode from the navbar or Settings → Preferences.
