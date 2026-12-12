import type { TransactionType } from "./types";

// Formatage fr-FR des montants et dates. Fonctions pures, testables sans UI.
const numberFormatter = new Intl.NumberFormat("fr-FR");

export function formatCurrency(amount: number): string {
  return `${numberFormatter.format(Math.round(amount))} Ar`;
}

/** Montant signé pour les listes : « - 15 000 Ar » / « + 100 000 Ar ». */
export function formatSignedCurrency(amount: number, type: TransactionType): string {
  return `${type === "income" ? "+" : "-"} ${formatCurrency(amount)}`;
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)} %`;
}

/** Variation relative lisible, ou null si la référence est nulle (non affichable). */
export function formatVariation(current: number, previous: number): string | null {
  if (previous === 0) return null;
  const variation = ((current - previous) / Math.abs(previous)) * 100;
  const sign = variation > 0 ? "+" : variation < 0 ? "-" : "";
  return `${sign}${Math.abs(Math.round(variation))} %`;
}

export function formatDateLabel(isoDate: string): string {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(
    parseIsoDate(isoDate),
  );
}

/** Libellé de groupe : Aujourd'hui / Hier / date complète. */
export function formatDayLabel(isoDate: string, today = new Date()): string {
  const day = parseIsoDate(isoDate);
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(today) - startOfDay(day)) / 86_400_000);
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  return formatDateLabel(isoDate);
}

export function parseIsoDate(isoDate: string): Date {
  // Midi local pour éviter les décalages de fuseau horaire.
  return new Date(`${isoDate}T12:00:00`);
}

export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDateInput(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}/${isoDate.slice(0, 4)}`;
}

/** « 12/12/2026 » -> ISO, ou null si la date n'existe pas. */
export function parseDateInput(input: string): string | null {
  const match = input.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const isReal =
    date.getFullYear() === Number(year) && date.getMonth() === Number(month) - 1 && date.getDate() === Number(day);
  return isReal ? toIsoDate(date) : null;
}

/** Saisie utilisateur « 25 000 » / « 25,5 » -> nombre, ou null si illisible. */
export function parseAmountInput(input: string): number | null {
  const normalized = input.replace(/[\s\u202f]/g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** Regroupe les chiffres saisis par milliers pendant la frappe. */
export function formatAmountInput(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 12);
  return digits ? numberFormatter.format(Number(digits)) : "";
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?";
}
