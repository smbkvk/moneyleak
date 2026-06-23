import type { SavingGoal } from "../types/user-data";

export function goalProgress(goal: SavingGoal) {
  if (goal.targetAmount <= 0) return 0;
  return Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
}

export function goalRemaining(goal: SavingGoal) {
  return Math.max(0, goal.targetAmount - goal.currentAmount);
}

export function predictGoal(goal: SavingGoal, monthlyBudget: number, totalSpentThisMonth: number) {
  const remaining = goalRemaining(goal);
  if (remaining <= 0) return "Цель достигнута — отличный результат!";
  const possibleMonthlySavings = monthlyBudget - totalSpentThisMonth;
  if (possibleMonthlySavings <= 0) return "Сейчас цель не двигается: расходы съедают весь бюджет.";
  const months = Math.max(1, Math.ceil(remaining / possibleMonthlySavings));
  return `При текущем темпе цель будет достигнута примерно через ${months} ${pluralMonths(months)}.`;
}

function pluralMonths(value: number) {
  const lastTwo = value % 100;
  const last = value % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return "месяцев";
  if (last === 1) return "месяц";
  if (last >= 2 && last <= 4) return "месяца";
  return "месяцев";
}
