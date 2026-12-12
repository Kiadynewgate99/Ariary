import { describe, expect, it } from "vitest";

import {
  applyToAccounts,
  calculateTotals,
  categoryTotals,
  computeBudgets,
  filterTransactions,
  groupTransactionsByDay,
  monthlyExpenseSeries,
} from "../../lib/finance/calculations";
import { formatCurrency, formatDayLabel, formatSignedCurrency, parseAmountInput, parseDateInput } from "../../lib/finance/format";
import type { Account, Transaction } from "../../lib/finance/types";

const reference = new Date(2026, 11, 12); // 12 déc. 2026

const tx = (partial: Partial<Transaction>): Transaction => ({
  id: partial.id ?? "x",
  type: "expense",
  amount: 1000,
  category: "Alimentation",
  accountId: "cash",
  description: "Test",
  date: "2026-12-12",
  time: "12:00",
  ...partial,
});

const sample: Transaction[] = [
  tx({ id: "1", type: "income", amount: 100000, category: "Autres", accountId: "bank", date: "2026-12-01" }),
  tx({ id: "2", amount: 25000, date: "2026-12-12", time: "12:00" }),
  tx({ id: "3", amount: 5000, category: "Transport", date: "2026-12-11", time: "13:00" }),
  tx({ id: "4", amount: 99999, date: "2026-11-05", time: "09:00" }), // mois précédent
];

const accounts: Account[] = [
  { id: "cash", name: "Cash", kind: "Cash", balance: 10000, detail: "" },
  { id: "bank", name: "Banque", kind: "Bank", balance: 50000, detail: "" },
];

describe("calculs mensuels", () => {
  it("totaux du mois courant uniquement", () => {
    expect(calculateTotals(sample.filter((t) => t.date.startsWith("2026-12")))).toEqual({
      income: 100000,
      expenses: 30000,
      savings: 70000,
    });
  });

  it("budgets dérivés des transactions, dépassement visible", () => {
    const budgets = computeBudgets(
      [{ category: "Alimentation", limit: 20000 }, { category: "Transport", limit: 80000 }],
      sample,
      reference,
    );
    const food = budgets.find((b) => b.category === "Alimentation");
    expect(food?.spent).toBe(25000);
    expect(food?.remaining).toBe(-5000);
    expect(food?.progress).toBeCloseTo(1.25);
  });

  it("catégories sans revenu et série mensuelle chronologique", () => {
    expect(categoryTotals(sample).find((c) => c.category === "Internet")?.amount).toBe(0);
    const series = monthlyExpenseSeries(sample, 3, reference);
    expect(series.map((m) => m.key)).toEqual(["2026-10", "2026-11", "2026-12"]);
    expect(series[1].total).toBe(99999);
    expect(series[2].total).toBe(30000);
  });
});

describe("soldes et groupes", () => {
  it("applique une dépense sans plancher artificiel", () => {
    const updated = applyToAccounts(accounts, tx({ amount: 25000 }));
    expect(updated.find((a) => a.id === "cash")?.balance).toBe(-15000);
  });

  it("regroupe par jour avec net et libellés relatifs", () => {
    const groups = groupTransactionsByDay(sample, reference);
    expect(groups[0].label).toBe("Aujourd'hui");
    expect(groups[0].net).toBe(-25000);
    expect(groups[1].label).toBe("Hier");
    expect(formatDayLabel("2026-12-12", reference)).toBe("Aujourd'hui");
  });

  it("filtre par type et par nom de compte", () => {
    expect(filterTransactions(sample, accounts, { type: "income" })).toHaveLength(1);
    expect(filterTransactions(sample, accounts, { query: "banque" }).map((t) => t.id)).toEqual(["1"]);
  });
});

describe("format et saisie", () => {
  it("montants signés et formatés", () => {
    expect(formatSignedCurrency(15000, "expense")).toContain("15");
    expect(formatSignedCurrency(100000, "income")).toContain("+");
    expect(formatCurrency(1250000)).toContain("Ar");
  });

  it("parse les saisies françaises et rejette les dates impossibles", () => {
    expect(parseAmountInput("25 000")).toBe(25000);
    expect(parseAmountInput("25,5")).toBe(25.5);
    expect(parseAmountInput("abc")).toBeNull();
    expect(parseDateInput("12/12/2026")).toBe("2026-12-12");
    expect(parseDateInput("31/02/2026")).toBeNull();
  });
});
