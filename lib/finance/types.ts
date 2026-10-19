// Types du domaine financier : aucune logique d'UI ici.
export type TransactionType = "expense" | "income";

export type CategoryName = "Alimentation" | "Transport" | "Internet" | "Loisirs" | "Autres";

/** Type de canal d'un compte (les comptes créés par l'utilisateur gardent un libellé libre). */
export type AccountKind = "Cash" | "Bank" | "MVola" | "Orange Money";

export interface Account {
  id: string;
  name: string;
  kind: AccountKind;
  balance: number;
  detail: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // toujours positif, en Ariary entiers
  category: CategoryName;
  accountId: string;
  description: string;
  date: string; // ISO yyyy-mm-dd
  time: string; // hh:mm
}

export interface BudgetLimit {
  category: CategoryName;
  limit: number;
}

export interface Budget extends BudgetLimit {
  spent: number;
  remaining: number;
  progress: number; // spent / limit, peut dépasser 1
}

export interface SavingsGoal {
  title: string;
  saved: number;
  target: number;
  deadline: string;
}

export interface NewTransactionInput {
  type: TransactionType;
  amount: number;
  category: CategoryName;
  accountId: string;
  description: string;
  date: string; // ISO yyyy-mm-dd
}

export interface NewAccountInput {
  name: string;
  kind: AccountKind;
  balance: number;
}
