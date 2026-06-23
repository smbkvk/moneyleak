"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { goalsRepository, readLocalGoals, writeLocalGoals } from "../features/goals/goalsRepository";
import { getSupabaseClient } from "../lib/supabase/client";
import type { NewSavingGoal, SavingGoal } from "../types/user-data";
import { useAuth } from "./auth-store";

type GoalsContextValue = {
  goals: SavingGoal[];
  ready: boolean;
  addGoal: (goal: NewSavingGoal) => void;
  deleteGoal: (id: string) => void;
  updateGoalAmount: (id: string, amount: number) => void;
  clearGoals: () => void;
};

const GoalsContext = createContext<GoalsContextValue | null>(null);

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [ready] = useState(true);
  const [canPersist, setCanPersist] = useState(false);
  const supabase = getSupabaseClient();
  const repositoryContext = useMemo(() => ({ supabase: configured ? supabase : null, userId: user?.id ?? null }), [configured, supabase, user?.id]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      goalsRepository.list(repositoryContext).then((loaded) => {
        if (!cancelled) {
          setGoals(loaded);
          setCanPersist(true);
        }
      }).catch(() => {
        if (!cancelled) {
          setGoals(readLocalGoals());
          setCanPersist(true);
        }
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authReady, repositoryContext]);

  useEffect(() => {
    if (canPersist && !repositoryContext.userId) writeLocalGoals(goals);
  }, [goals, canPersist, repositoryContext.userId]);

  const addGoal = useCallback((goal: NewSavingGoal) => {
    const optimistic: SavingGoal = {
      ...goal,
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `goal-${Date.now()}-${Math.random()}`,
      createdAt: new Date().toISOString(),
    };
    setGoals((current) => [...current, optimistic]);
    void goalsRepository.add(repositoryContext, goal).then((created) => setGoals((current) => current.map((item) => item.id === optimistic.id ? created : item)));
  }, [repositoryContext]);

  const deleteGoal = useCallback((id: string) => {
    setGoals((current) => current.filter((goal) => goal.id !== id));
    void goalsRepository.remove(repositoryContext, id);
  }, [repositoryContext]);

  const updateGoalAmount = useCallback((id: string, amount: number) => {
    setGoals((current) => current.map((goal) => goal.id === id ? { ...goal, currentAmount: Math.max(0, Math.min(amount, goal.targetAmount)) } : goal));
    void goalsRepository.updateAmount(repositoryContext, id, amount);
  }, [repositoryContext]);

  const clearGoals = useCallback(() => {
    setGoals([]);
    if (!repositoryContext.userId) void goalsRepository.clearLocal();
  }, [repositoryContext.userId]);

  const value = useMemo(() => ({ goals, ready, addGoal, deleteGoal, updateGoalAmount, clearGoals }), [goals, ready, addGoal, deleteGoal, updateGoalAmount, clearGoals]);
  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const context = useContext(GoalsContext);
  if (!context) throw new Error("useGoals должен использоваться внутри GoalsProvider");
  return context;
}
