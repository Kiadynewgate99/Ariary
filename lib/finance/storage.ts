import AsyncStorage from "@react-native-async-storage/async-storage";

import type { FinanceData } from "./defaults";

// Persistance cloisonnée par compte : la clé dérive de l'identifiant, jamais partagée entre comptes.
export interface PersistedFinance extends FinanceData {
  version: 2;
  setupCompleted: boolean;
}

/** Clé de stockage stable pour un identifiant (« Andry@X.com » et « andry@x.com » = même compte). */
export function accountStorageKey(identifier: string): string {
  const normalized = identifier.trim().toLowerCase().replace(/\s+/g, "");
  return `ariary-finance-v2:${normalized}`;
}

export async function loadFinanceFor(identifier: string): Promise<PersistedFinance | null> {
  try {
    const raw = await AsyncStorage.getItem(accountStorageKey(identifier));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedFinance;
    if (parsed.version !== 2 || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.accounts)) return null;
    return {
      ...parsed,
      budgetLimits: Array.isArray(parsed.budgetLimits) ? parsed.budgetLimits : [],
      savingsGoal: parsed.savingsGoal ?? null,
      setupCompleted: parsed.setupCompleted === true,
    };
  } catch {
    return null; // données illisibles : le compte repartira de zéro plutôt que planter
  }
}

export async function saveFinanceFor(identifier: string, data: FinanceData & { setupCompleted: boolean }): Promise<void> {
  try {
    const payload: PersistedFinance = { version: 2, ...data };
    await AsyncStorage.setItem(accountStorageKey(identifier), JSON.stringify(payload));
  } catch {
    // Échec d'écriture non bloquant.
  }
}
