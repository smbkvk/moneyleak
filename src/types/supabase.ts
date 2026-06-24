import type { ChallengeStatus, MainFinancialGoal } from "./user-data";
import type { RecurringFrequency } from "./recurring";
import type { GoalContributionType } from "./goal-contribution";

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
  category: string;
  description: string | null;
  date: string;
  created_at: string;
};

export type IncomeRow = {
  id: string;
  user_id: string;
  amount: number;
  source: string;
  description: string | null;
  date: string;
  created_at: string;
};

export type CategoryRow = {
  id: string;
  user_id: string | null;
  name: string;
  type: "expense" | "income" | string;
  icon: string | null;
  color: string | null;
  is_default: boolean | null;
  created_at: string;
};

export type CategoryBudgetRow = {
  id: string;
  user_id: string;
  category: string;
  monthly_limit: number;
  created_at: string;
};

export type RecurringPaymentRow = {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  category: string;
  description: string | null;
  frequency: RecurringFrequency | string;
  next_payment_date: string;
  is_active: boolean | null;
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

export type GoalContributionRow = {
  id: string;
  user_id: string;
  goal_id: string;
  amount: number;
  type: GoalContributionType | string;
  description: string | null;
  date: string;
  created_at: string;
};

export type ChallengeRow = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  duration_days: number;
  estimated_savings: number | null;
  start_date: string | null;
  end_date: string | null;
  status: ChallengeStatus;
  completed_at: string | null;
  failed_at: string | null;
  fail_reason: string | null;
  violations_count: number | null;
  created_at: string;
};
