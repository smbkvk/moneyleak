import type { ChallengeStatus, MainFinancialGoal } from "./user-data";
import type { ExpenseCategory } from "./expense";

export type ProfileRow = {
  id: string;
  user_id: string;
  name: string | null;
  monthly_income: number | null;
  monthly_budget: number | null;
  main_goal: MainFinancialGoal | string | null;
  currency: string | null;
  created_at: string;
  updated_at: string | null;
};

export type ExpenseRow = {
  id: string;
  user_id: string;
  amount: number;
  category: ExpenseCategory | string;
  description: string | null;
  date: string;
  created_at: string;
};

export type GoalRow = {
  id: string;
  user_id: string;
  title: string;
  target_amount: number;
  current_amount: number | null;
  deadline: string | null;
  created_at: string;
};

export type ChallengeRow = {
  id: string;
  user_id: string;
  title: string;
  category: ExpenseCategory | string;
  duration_days: number;
  estimated_savings: number | null;
  start_date: string | null;
  status: ChallengeStatus;
  created_at: string;
};
