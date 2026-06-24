import type { RecurringFrequency, RecurringPayment } from "../types/recurring";

function localDate(date: string) {
  return new Date(`${date}T12:00:00`);
}

export function todayInputValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function addRecurringInterval(date: string, frequency: RecurringFrequency) {
  const next = localDate(date);
  if (frequency === "weekly") next.setDate(next.getDate() + 7);
  if (frequency === "monthly") next.setMonth(next.getMonth() + 1);
  if (frequency === "yearly") next.setFullYear(next.getFullYear() + 1);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
}

export function monthlyEquivalent(payment: Pick<RecurringPayment, "amount" | "frequency">) {
  if (payment.frequency === "weekly") return Math.round(payment.amount * 52 / 12);
  if (payment.frequency === "yearly") return Math.round(payment.amount / 12);
  return payment.amount;
}

export function recurringMonthlyTotal(payments: RecurringPayment[]) {
  return payments.filter((payment) => payment.isActive).reduce((sum, payment) => sum + monthlyEquivalent(payment), 0);
}

export function sortUpcomingRecurring(payments: RecurringPayment[]) {
  return [...payments].sort((a, b) => a.nextPaymentDate.localeCompare(b.nextPaymentDate) || b.createdAt.localeCompare(a.createdAt));
}

export function formatRecurringDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(localDate(value));
}
