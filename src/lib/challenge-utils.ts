import type { MoneyChallenge } from "../types/user-data";

export function challengeProgress(challenge: MoneyChallenge, now = new Date()) {
  if (challenge.status === "completed") return 100;
  if (challenge.status === "not_started" || !challenge.startDate) return 0;
  const start = new Date(challenge.startDate);
  const elapsedDays = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86_400_000));
  return Math.min(100, Math.round((elapsedDays / challenge.durationDays) * 100));
}

export function challengeDaysLabel(challenge: MoneyChallenge, now = new Date()) {
  if (challenge.status === "not_started") return `${challenge.durationDays} дн.`;
  if (challenge.status === "completed") return "Завершён";
  if (!challenge.startDate) return "Не начат";
  const elapsed = Math.max(0, Math.floor((now.getTime() - new Date(challenge.startDate).getTime()) / 86_400_000));
  return `${Math.min(elapsed, challenge.durationDays)} из ${challenge.durationDays} дней`;
}
