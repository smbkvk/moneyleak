"use client";

import { AuthProvider } from "../../store/auth-store";
import { CategoriesProvider } from "../../store/categories-store";
import { ChallengesProvider } from "../../store/challenges-store";
import { ExpensesProvider } from "../../store/expenses-store";
import { GoalContributionsProvider } from "../../store/goal-contributions-store";
import { GoalsProvider } from "../../store/goals-store";
import { IncomesProvider } from "../../store/incomes-store";
import { ProfileProvider } from "../../store/profile-store";
import { RecurringProvider } from "../../store/recurring-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <AuthProvider><ProfileProvider><CategoriesProvider><ExpensesProvider><IncomesProvider><RecurringProvider><GoalsProvider><GoalContributionsProvider><ChallengesProvider>{children}</ChallengesProvider></GoalContributionsProvider></GoalsProvider></RecurringProvider></IncomesProvider></ExpensesProvider></CategoriesProvider></ProfileProvider></AuthProvider>;
}
