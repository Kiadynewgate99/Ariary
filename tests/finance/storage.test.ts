import { describe, expect, it } from "vitest";

import { createDefaultAccounts, createZeroFinance } from "../../lib/finance/defaults";
import { accountStorageKey } from "../../lib/finance/storage";

describe("isolation par compte", () => {
  it("normalise l'identifiant (casse et espaces ignorés)", () => {
    expect(accountStorageKey(" Andry@Exemple.com ")).toBe(accountStorageKey("andry@exemple.com"));
    expect(accountStorageKey("+261 34 00 111 22")).toBe(accountStorageKey("+261340011122"));
  });

  it("chaque compte a sa propre clé", () => {
    expect(accountStorageKey("andry@exemple.com")).not.toBe(accountStorageKey("miora@exemple.com"));
  });

  it("un nouveau compte démarre à zéro", () => {
    const fresh = createZeroFinance();
    expect(fresh.transactions).toEqual([]);
    expect(fresh.savingsGoal).toBeNull();
    expect(fresh.accounts).toHaveLength(4);
    expect(fresh.accounts.every((a) => a.balance === 0)).toBe(true);
    expect(createDefaultAccounts({ Cash: 5000 }).find((a) => a.kind === "Cash")?.balance).toBe(5000);
  });
});
