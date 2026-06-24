import type { ExpenseCategory } from "./expense";

export type InsightSeverity = "good" | "warning" | "danger" | "neutral";

export type FinancialHealthScore = {
  value: number;
  status: "Отлично" | "Нормально" | "Есть риск" | "Нужно срочно разобраться";
  explanation: string;
};

export type FinancialInsight = {
  title: string;
  description: string;
  severity: InsightSeverity;
  category?: ExpenseCategory;
};

export type FinancialRecommendation = {
  title: string;
  description: string;
  expectedEffect: string;
  href?: string;
};

export type GoalImpact = {
  hasGoals: boolean;
  goalTitle?: string;
  remainingAmount?: number;
  possibleMonthlySavings: number;
  prediction: string;
  leakAcceleration?: string;
};

export type MonthlyReview = {
  spentThisMonth: number;
  totalIncomeThisMonth: number;
  remainingMoney: number;
  remainingBudget: number;
  budgetUsagePercent: number;
  topCategoryName: string;
  expenseCount: number;
  potentialSavings: number;
  biggestLeakName: string;
  healthScore: FinancialHealthScore;
  insights: FinancialInsight[];
  recommendations: FinancialRecommendation[];
  goalImpact: GoalImpact;
  sharePhrase: string;
  shareText: string;
};
