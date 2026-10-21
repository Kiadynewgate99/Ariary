import { categoryMeta, categoryNames } from "./categories";
import { formatDayLabel, parseIsoDate, toIsoDate } from "./format";
import type { Account, Budget, BudgetLimit, CategoryName, Transaction, TransactionType } from "./types";

// Calculs dérivés purs : les écrans ne recalculent jamais les soldes.
export function monthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function isCurrentMonth(isoDate: string, reference = new Date()): boolean {
  return monthKey(isoDate) === monthKey(toIsoDate(reference));
}

export function filterByMonth(items: Transaction[], reference = new Date()): Transaction[] {
  return items.filter((item) => isCurrentMonth(item.date, reference));
}

export function calculateTotals(items: Transaction[]): { income: number; expenses: number; savings: number } {
  const income = items.filter((i) => i.type === "income").reduce((sum, i) => sum + i.amount, 0);
  const expenses = items.filter((i) => i.type === "expense").reduce((sum, i) => sum + i.amount, 0);
  return { income, expenses, savings: income - expenses };
}

export function categoryTotals(items: Transaction[]) {
  return categoryNames.map((category) => ({
    category,
    amount: items
      .filter((i) => i.type === "expense" && i.category === category)
      .reduce((sum, i) => sum + i.amount, 0),
    ...categoryMeta[category],
  }));
}

/** Dépenses par catégorie filtrées par type de mouvement et recherche libre. */
export function filterTransactions(
  items: Transaction[],
  accounts: Account[],
  options: { query?: string; type?: TransactionType | "all" } = {},
): Transaction[] {
  const query = options.query?.trim().toLowerCase();
  const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? "";
  return items.filter((item) => {
    if (options.type && options.type !== "all" && item.type !== options.type) return false;
    if (!query) return true;
    const haystack = `${item.description} ${item.category} ${accountName(item.accountId)}`.toLowerCase();
    return haystack.includes(query);
  });
}

export interface TransactionGroup {
  key: string;
  label: string;
  net: number; // revenus - dépenses du jour
  items: Transaction[];
}

/** Trie par date décroissante puis regroupe par jour (sections Aujourd'hui, Hier, …). */
export function groupTransactionsByDay(items: Transaction[], reference = new Date()): TransactionGroup[] {
  const sorted = [...items].sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));
  const groups = new Map<string, TransactionGroup>();
  for (const item of sorted) {
    const group = groups.get(item.date) ?? { key: item.date, label: formatDayLabel(item.date, reference), net: 0, items: [] };
    group.net += item.type === "income" ? item.amount : -item.amount;
    group.items.push(item);
    groups.set(item.date, group);
  }
  return [...groups.values()];
}

/** Budgets du mois courant : dépensé calculé depuis les transactions, jamais stocké. */
export function computeBudgets(
  limits: BudgetLimit[],
  transactions: Transaction[],
  reference = new Date(),
): Budget[] {
  const current = filterByMonth(transactions, reference);
  return limits.map((budget) => {
    const spent = current
      .filter((i) => i.type === "expense" && i.category === budget.category)
      .reduce((sum, i) => sum + i.amount, 0);
    return {
      ...budget,
      spent,
      remaining: budget.limit - spent,
      progress: budget.limit > 0 ? spent / budget.limit : 0,
    };
  });
}

export interface MonthlyTotal {
  key: string; // yyyy-mm
  label: string; // jan.
  total: number;
}

/** Série mensuelle des dépenses sur les N derniers mois, chronologique, mois vides inclus à 0. */
export function monthlyExpenseSeries(transactions: Transaction[], monthCount: number, reference = new Date()): MonthlyTotal[] {
  const series: MonthlyTotal[] = [];
  for (let offset = monthCount - 1; offset >= 0; offset--) {
    const monthDate = new Date(reference.getFullYear(), reference.getMonth() - offset, 1);
    const key = toIsoDate(monthDate).slice(0, 7);
    const total = transactions
      .filter((i) => i.type === "expense" && monthKey(i.date) === key)
      .reduce((sum, i) => sum + i.amount, 0);
    series.push({ key, label: new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(parseIsoDate(`${key}-15`)), total });
  }
  return series;
}

/** Applique une transaction aux soldes. Volontairement sans plancher : un solde négatif doit se voir. */
export function applyToAccounts(accounts: Account[], transaction: Transaction): Account[] {
  const direction = transaction.type === "income" ? 1 : -1;
  return accounts.map((account) =>
    account.id === transaction.accountId
      ? { ...account, balance: account.balance + direction * transaction.amount }
      : account,
  );
}

export function totalBalance(accounts: Account[]): number {
  return accounts.reduce((sum, account) => sum + account.balance, 0);
}

export function savingsProgress(saved: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(1, Math.max(0, saved / target));
}
