import type { ExpenseCategory } from "./expense";

export const financialGoalOptions = [
  "Накопить",
  "Меньше тратить на доставку",
  "Контролировать импульсивные покупки",
  "Создать финансовую подушку",
  "Просто понять, куда уходят деньги",
] as const;

export type MainFinancialGoal = (typeof financialGoalOptions)[number];

export type UserProfile = {
  name: string;
  monthlyIncome: number;
  monthlyBudget: number;
  mainGoal: MainFinancialGoal;
  currency: "₽";
  createdAt: string;
};

export type ProfileInput = Omit<UserProfile, "createdAt">;

export type SavingGoal = {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  createdAt: string;
};

export type NewSavingGoal = Omit<SavingGoal, "id" | "createdAt">;

export type ChallengeStatus = "not_started" | "active" | "completed" | "failed";

export type MoneyChallenge = {
  id: string;
  title: string;
  category: ExpenseCategory;
  durationDays: number;
  estimatedSavings: number;
  startDate: string | null;
  endDate: string | null;
  status: ChallengeStatus;
  createdAt?: string;
  completedAt?: string | null;
  failedAt?: string | null;
  failReason?: string | null;
  violationsCount?: number;
};
