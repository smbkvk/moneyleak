export const expenseCategories = [
  "Еда",
  "Доставка",
  "Такси",
  "Кофе",
  "Маркетплейсы",
  "Подписки",
  "Развлечения",
  "Учёба",
  "Другое",
] as const;

export type ExpenseCategory = (typeof expenseCategories)[number];

export type Expense = {
  id: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: string;
  createdAt: string;
};

export type NewExpense = Omit<Expense, "id" | "createdAt">;

export type CategorySpending = {
  category: ExpenseCategory;
  amount: number;
  percent: number;
  color: string;
};

export type DailySpending = {
  date: string;
  label: string;
  amount: number;
  isWeekend: boolean;
};

export type DetectedLeak = {
  category: ExpenseCategory;
  amount: number;
  saving: number;
  threshold: number;
  reason: string;
  recommendation: string;
  severity: "Высокая" | "Средняя";
};

export type ExpenseAnalytics = {
  monthlyExpenses: Expense[];
  totalSpentThisMonth: number;
  spendingByCategory: CategorySpending[];
  recentExpenses: Expense[];
  topCategory: CategorySpending | null;
  dailySpendingTrend: DailySpending[];
  detectedLeaks: DetectedLeak[];
  weekendAverage: number;
  weekdayAverage: number;
};
