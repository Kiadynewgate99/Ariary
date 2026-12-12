import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  applyToAccounts,
  calculateTotals,
  categoryTotals,
  computeBudgets,
  filterByMonth,
  totalBalance,
} from "./calculations";
import { accountKindMeta, createZeroFinance, presetBudgetLimits, type FinanceData } from "./defaults";
import { loadFinanceFor, saveFinanceFor } from "./storage";
import { useSession } from "@/lib/session-store";
import type { Account, Budget, BudgetLimit, CategoryName, NewTransactionInput, SavingsGoal, Transaction } from "./types";

// État financier PAR COMPTE : chaque identifiant charge ses données, un nouveau compte démarre à zéro.
export interface SetupInput {
  accounts: Account[];
  budgetLimits: BudgetLimit[];
  savingsGoal: SavingsGoal | null;
}

type FinanceContextValue = {
  transactions: Transaction[];
  accounts: Account[];
  budgets: Budget[];
  savingsGoal: SavingsGoal | null;
  totals: { income: number; expenses: number; savings: number };
  categorySpending: ReturnType<typeof categoryTotals>;
  totalBalance: number;
  accountName: (accountId: string) => string;
  /** Prêt à afficher : session résolue et données du compte chargées (ou aucun compte connecté). */
  ready: boolean;
  /** Compte connecté jamais configuré : l'assistant de démarrage doit passer en premier. */
  needsSetup: boolean;
  isAddOpen: boolean;
  openAdd: () => void;
  closeAdd: () => void;
  addTransaction: (input: NewTransactionInput) => void;
  addAccount: (input: { name: string; kind: Account["kind"]; balance: number }) => void;
  updateBudgetLimit: (category: CategoryName, limit: number) => void;
  completeSetup: (input: SetupInput) => void;
  resetData: () => void;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const accountKey = session?.identifier ?? null;

  const [data, setData] = useState<FinanceData>(() => createZeroFinance());
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [setupCompleted, setSetupCompleted] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Charge les données du compte courant ; un identifiant inconnu reste à zéro avec assistant requis.
  useEffect(() => {
    if (!accountKey) {
      setLoadedKey(null);
      setSetupCompleted(false);
      setData(createZeroFinance());
      return;
    }
    let cancelled = false;
    loadFinanceFor(accountKey).then((persisted) => {
      if (cancelled) return;
      if (persisted) {
        setData({
          transactions: persisted.transactions,
          accounts: persisted.accounts,
          budgetLimits: persisted.budgetLimits.length ? persisted.budgetLimits : presetBudgetLimits,
          savingsGoal: persisted.savingsGoal,
        });
        setSetupCompleted(persisted.setupCompleted);
      } else {
        setData(createZeroFinance());
        setSetupCompleted(false);
      }
      setLoadedKey(accountKey);
    });
    return () => { cancelled = true; };
  }, [accountKey]);

  // Persiste uniquement les données du compte chargé (jamais pendant un changement de compte).
  useEffect(() => {
    if (!accountKey || loadedKey !== accountKey || !setupCompleted) return;
    saveFinanceFor(accountKey, { ...data, setupCompleted });
  }, [accountKey, loadedKey, setupCompleted, data]);

  const ready = accountKey === null || loadedKey === accountKey;
  const needsSetup = accountKey !== null && loadedKey === accountKey && !setupCompleted;

  const addTransaction = useCallback((input: NewTransactionInput) => {
    const now = new Date();
    const transaction: Transaction = {
      id: createId("tx"),
      type: input.type,
      amount: input.amount,
      category: input.category,
      accountId: input.accountId,
      description: input.description.trim() || (input.type === "income" ? "Nouveau revenu" : "Nouvelle dépense"),
      date: input.date,
      time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    };
    setData((current) => ({
      ...current,
      transactions: [transaction, ...current.transactions],
      accounts: applyToAccounts(current.accounts, transaction),
    }));
  }, []);

  const addAccount = useCallback((input: { name: string; kind: Account["kind"]; balance: number }) => {
    setData((current) => ({
      ...current,
      accounts: [
        ...current.accounts,
        { id: createId("account"), name: input.name.trim(), kind: input.kind, balance: input.balance, detail: accountKindMeta[input.kind].detail },
      ],
    }));
  }, []);

  const updateBudgetLimit = useCallback((category: CategoryName, limit: number) => {
    setData((current) => ({
      ...current,
      budgetLimits: current.budgetLimits.map((b) => (b.category === category ? { ...b, limit } : b)),
    }));
  }, []);

  const completeSetup = useCallback((input: SetupInput) => {
    setData({ transactions: [], accounts: input.accounts, budgetLimits: input.budgetLimits, savingsGoal: input.savingsGoal });
    setSetupCompleted(true);
  }, []);

  // Remise à zéro du compte courant uniquement.
  const resetData = useCallback(() => {
    setData(createZeroFinance());
    setSetupCompleted(true);
  }, []);

  const { transactions, accounts, budgetLimits, savingsGoal } = data;

  const value = useMemo<FinanceContextValue>(() => {
    const currentMonth = filterByMonth(transactions);
    return {
      transactions,
      accounts,
      budgets: computeBudgets(budgetLimits, transactions),
      savingsGoal,
      totals: calculateTotals(currentMonth),
      categorySpending: categoryTotals(currentMonth),
      totalBalance: totalBalance(accounts),
      accountName: (accountId) => accounts.find((a) => a.id === accountId)?.name ?? "Compte",
      ready,
      needsSetup,
      isAddOpen,
      openAdd: () => setIsAddOpen(true),
      closeAdd: () => setIsAddOpen(false),
      addTransaction,
      addAccount,
      updateBudgetLimit,
      completeSetup,
      resetData,
    };
  }, [transactions, accounts, budgetLimits, savingsGoal, ready, needsSetup, isAddOpen, addTransaction, addAccount, updateBudgetLimit, completeSetup, resetData]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance doit être utilisé dans FinanceProvider");
  return context;
}
