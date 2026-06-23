"use client";

import { ChallengesProvider } from "../../store/challenges-store";
import { ExpensesProvider } from "../../store/expenses-store";
import { GoalsProvider } from "../../store/goals-store";
import { ProfileProvider } from "../../store/profile-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <ProfileProvider><ExpensesProvider><GoalsProvider><ChallengesProvider>{children}</ChallengesProvider></GoalsProvider></ExpensesProvider></ProfileProvider>;
}
