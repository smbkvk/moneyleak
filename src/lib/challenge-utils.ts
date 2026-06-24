import type { Expense } from "../types/expense";
import type { MoneyChallenge } from "../types/user-data";

const DAY_MS = 86_400_000;

function asDay(date: string | Date) {
  const value = typeof date === "string" ? new Date(`${date.slice(0, 10)}T12:00:00`) : date;
  return new Date(value.getFullYear(), value.getMonth(), value.getDate(), 12, 0, 0);
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function dateInputValue(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function challengeProgress(challenge: MoneyChallenge, now = new Date()): number {
  if (challenge.status === "completed") return 100;
  if (challenge.status === "failed") return Math.min(100, challenge.startDate ? challengeProgress({ ...challenge, status: "active" }, now) : 0);
  if (challenge.status === "not_started" || !challenge.startDate) return 0;
  const start = asDay(challenge.startDate);
  const end = challenge.endDate ? asDay(challenge.endDate) : addDays(start, challenge.durationDays);
  const total = Math.max(1, end.getTime() - start.getTime());
  const elapsed = Math.max(0, asDay(now).getTime() - start.getTime());
  return Math.min(100, Math.round((elapsed / total) * 100));
}

export function challengeDaysLeft(challenge: MoneyChallenge, now = new Date()) {
  if (!challenge.startDate) return challenge.durationDays;
  const end = challenge.endDate ? asDay(challenge.endDate) : addDays(asDay(challenge.startDate), challenge.durationDays);
  return Math.max(0, Math.ceil((end.getTime() - asDay(now).getTime()) / DAY_MS));
}

export function challengeDaysLabel(challenge: MoneyChallenge, now = new Date()) {
  if (challenge.status === "not_started") return `${challenge.durationDays} дн.`;
  if (challenge.status === "completed") return "Завершён";
  if (challenge.status === "failed") return "Провален";
  const left = challengeDaysLeft(challenge, now);
  return left > 0 ? `Осталось ${left} дн.` : "Можно завершить";
}

export function startChallengeState(challenge: MoneyChallenge, now = new Date()): MoneyChallenge {
  const start = asDay(now);
  const end = addDays(start, challenge.durationDays);
  return {
    ...challenge,
    status: "active",
    startDate: dateInputValue(start),
    endDate: dateInputValue(end),
    completedAt: null,
    failedAt: null,
    failReason: null,
    violationsCount: 0,
  };
}

export function expenseViolatesChallenge(expense: Expense, challenge: MoneyChallenge) {
  if (challenge.status !== "active" || !challenge.startDate) return false;
  if (expense.category !== challenge.category) return false;
  const start = asDay(challenge.startDate).getTime();
  const end = challenge.endDate ? asDay(challenge.endDate).getTime() : addDays(asDay(challenge.startDate), challenge.durationDays).getTime();
  const expenseDate = asDay(expense.date).getTime();
  return expenseDate >= start && expenseDate <= end;
}

export function refreshChallengeState(challenge: MoneyChallenge, expenses: Expense[], now = new Date()): MoneyChallenge {
  if (challenge.status !== "active" || !challenge.startDate) return challenge;
  const violations = expenses.filter((expense) => expenseViolatesChallenge(expense, challenge));
  if (violations.length > 0) {
    return {
      ...challenge,
      status: "failed",
      failedAt: new Date().toISOString(),
      violationsCount: violations.length,
      failReason: `Добавлен расход в категории ${challenge.category} во время челленджа.`,
    };
  }
  const end = challenge.endDate ? asDay(challenge.endDate) : addDays(asDay(challenge.startDate), challenge.durationDays);
  if (asDay(now).getTime() > end.getTime()) {
    return {
      ...challenge,
      status: "completed",
      completedAt: new Date().toISOString(),
      violationsCount: 0,
    };
  }
  return challenge;
}
