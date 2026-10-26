import type { Account, AccountKind, BudgetLimit, SavingsGoal, Transaction } from "./types";

// Point de départ de tout nouveau compte : zéro transaction, soldes à zéro, limites proposées modifiables.
export const accountKindMeta: Record<AccountKind, { name: string; detail: string; icon: string; color: string }> = {
  Cash: { name: "Cash", detail: "Portefeuille physique", icon: "account-balance-wallet", color: "#3A9B78" },
  Bank: { name: "Banque", detail: "Compte bancaire", icon: "account-balance", color: "#4A83B7" },
  MVola: { name: "MVola", detail: "Mobile money", icon: "phone-android", color: "#D59F36" },
  "Orange Money": { name: "Orange Money", detail: "Mobile money", icon: "account-balance-wallet", color: "#E27638" },
};

export const accountKinds = Object.keys(accountKindMeta) as AccountKind[];

const defaultIds: Record<AccountKind, string> = {
  Cash: "cash",
  Bank: "bank",
  MVola: "mvola",
  "Orange Money": "orange",
};

export function createDefaultAccounts(balances: Partial<Record<AccountKind, number>> = {}): Account[] {
  return accountKinds.map((kind) => ({
    id: defaultIds[kind],
    name: accountKindMeta[kind].name,
    kind,
    detail: accountKindMeta[kind].detail,
    balance: balances[kind] ?? 0,
  }));
}

export const presetBudgetLimits: BudgetLimit[] = [
  { category: "Alimentation", limit: 150000 },
  { category: "Transport", limit: 80000 },
  { category: "Internet", limit: 50000 },
  { category: "Loisirs", limit: 40000 },
];

export interface FinanceData {
  transactions: Transaction[];
  accounts: Account[];
  budgetLimits: BudgetLimit[];
  savingsGoal: SavingsGoal | null;
}

/** État vierge d'un nouveau compte (ou après « tout recommencer à zéro »). */
export function createZeroFinance(): FinanceData {
  return {
    transactions: [],
    accounts: createDefaultAccounts(),
    budgetLimits: presetBudgetLimits,
    savingsGoal: null,
  };
}
