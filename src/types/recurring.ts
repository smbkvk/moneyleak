export type RecurringFrequency = "weekly" | "monthly" | "yearly";

export type RecurringPayment = {
  id: string;
  title: string;
  amount: number;
  category: string;
  description: string;
  frequency: RecurringFrequency;
  nextPaymentDate: string;
  isActive: boolean;
  createdAt: string;
};

export type NewRecurringPayment = Omit<RecurringPayment, "id" | "createdAt">;

export const recurringFrequencyLabels: Record<RecurringFrequency, string> = {
  weekly: "Еженедельно",
  monthly: "Ежемесячно",
  yearly: "Ежегодно",
};
