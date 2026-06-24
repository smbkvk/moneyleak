export const incomeSources = [
  "Зарплата",
  "Подработка",
  "Стипендия",
  "Перевод",
  "Подарок",
  "Возврат долга",
  "Другое",
] as const;

export type IncomeSource = string;

export type Income = {
  id: string;
  amount: number;
  source: IncomeSource;
  description: string;
  date: string;
  createdAt: string;
};

export type NewIncome = Omit<Income, "id" | "createdAt">;

export type IncomeAnalytics = {
  incomes: Income[];
  monthlyIncomes: Income[];
  totalIncomeThisMonth: number;
  recentIncomes: Income[];
};
