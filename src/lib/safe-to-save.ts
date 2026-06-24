import type { CategoryBudget } from "../types/category";
import type { RecurringPayment } from "../types/recurring";
import { formatMoney } from "./expense-analytics";

function daysUntil(date: string) {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const target = new Date(`${date}T12:00:00`).getTime();
  return Math.ceil((target - start) / 86_400_000);
}

export function calculateSafeToSaveAmount(params: {
  totalIncomeThisMonth: number;
  totalSpentThisMonth: number;
  monthlyBudget: number;
  activeRecurringPayments: RecurringPayment[];
  categoryBudgets?: CategoryBudget[];
}) {
  const availableMoney = params.totalIncomeThisMonth - params.totalSpentThisMonth;
  const remainingBudget = params.monthlyBudget - params.totalSpentThisMonth;
  const upcomingRecurringTotal = params.activeRecurringPayments
    .filter((payment) => {
      const days = daysUntil(payment.nextPaymentDate);
      return days >= 0 && days <= 14;
    })
    .reduce((sum, payment) => sum + payment.amount, 0);
  const categoryRiskReserve = (params.categoryBudgets ?? []).length ? 0 : 0;
  const safeBase = Math.min(availableMoney, remainingBudget) - upcomingRecurringTotal - categoryRiskReserve;
  const safeToSave = Math.max(0, Math.floor(safeBase));
  const recommendedAmount = safeToSave > 0 ? Math.round(safeToSave * 0.4) : 0;
  const message = safeToSave > 0
    ? `Сейчас можно безопасно отложить около ${formatMoney(recommendedAmount)} без риска выйти за лимит.`
    : "Сейчас лучше не откладывать: свободный остаток съедают расходы или ближайшие списания.";
  return {
    availableMoney,
    remainingBudget,
    upcomingRecurringTotal,
    safeToSave,
    recommendedAmount,
    message,
  };
}
