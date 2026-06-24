"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { goalContributionsRepository, readLocalGoalContributions, writeLocalGoalContributions } from "../features/goals/goalContributionsRepository";
import { getSupabaseClient } from "../lib/supabase/client";
import type { GoalContribution, NewGoalContribution } from "../types/goal-contribution";
import { useAuth } from "./auth-store";
import { useGoals } from "./goals-store";

type GoalContributionsContextValue = {
  contributions: GoalContribution[];
  ready: boolean;
  syncing: boolean;
  error: string;
  addContribution: (contribution: NewGoalContribution) => Promise<GoalContribution | null>;
  deleteContribution: (id: string) => void;
  getGoalContributions: (goalId: string) => GoalContribution[];
  clearContributions: () => void;
};

const GoalContributionsContext = createContext<GoalContributionsContextValue | null>(null);

export function GoalContributionsProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const { goals, updateGoalAmount } = useGoals();
  const [contributions, setContributions] = useState<GoalContribution[]>([]);
  const [ready, setReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [canPersist, setCanPersist] = useState(false);
  const supabase = getSupabaseClient();
  const repositoryContext = useMemo(() => ({ supabase: configured ? supabase : null, userId: user?.id ?? null }), [configured, supabase, user?.id]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      goalContributionsRepository.list(repositoryContext).then((loaded) => {
        if (!cancelled) {
          setContributions(loaded);
          setError("");
          setCanPersist(true);
          setReady(true);
        }
      }).catch(() => {
        if (!cancelled) {
          setContributions(readLocalGoalContributions());
          setError(repositoryContext.userId ? "Не удалось загрузить историю целей из аккаунта. Показан локальный режим." : "");
          setCanPersist(true);
          setReady(true);
        }
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authReady, repositoryContext]);

  useEffect(() => {
    if (!canPersist || repositoryContext.userId) return;
    writeLocalGoalContributions(contributions);
  }, [canPersist, contributions, repositoryContext.userId]);

  const addContribution = useCallback(async (contribution: NewGoalContribution) => {
    const goal = goals.find((item) => item.id === contribution.goalId);
    if (!goal) {
      setError("Цель не найдена.");
      return null;
    }
    if (contribution.amount <= 0) {
      setError("Сумма должна быть больше 0.");
      return null;
    }
    if (contribution.type === "withdraw" && contribution.amount > goal.currentAmount) {
      setError("Нельзя снять больше, чем уже накоплено.");
      return null;
    }
    const nextAmount = contribution.type === "deposit"
      ? Math.min(goal.targetAmount, goal.currentAmount + contribution.amount)
      : Math.max(0, goal.currentAmount - contribution.amount);
    const optimistic: GoalContribution = {
      ...contribution,
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `goal-contribution-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setContributions((current) => [optimistic, ...current]);
    updateGoalAmount(goal.id, nextAmount);
    setSyncing(true);
    setError("");
    try {
      const created = await goalContributionsRepository.add(repositoryContext, contribution);
      setContributions((current) => current.map((item) => item.id === optimistic.id ? created : item));
      return created;
    } catch {
      setError(repositoryContext.userId ? "Не удалось сохранить вклад в аккаунт. Он временно показан локально." : "");
      return optimistic;
    } finally {
      setSyncing(false);
    }
  }, [goals, repositoryContext, updateGoalAmount]);

  const deleteContribution = useCallback((id: string) => {
    const contribution = contributions.find((item) => item.id === id);
    if (!contribution) return;
    const goal = goals.find((item) => item.id === contribution.goalId);
    if (goal) {
      const reversedAmount = contribution.type === "deposit"
        ? Math.max(0, goal.currentAmount - contribution.amount)
        : Math.min(goal.targetAmount, goal.currentAmount + contribution.amount);
      updateGoalAmount(goal.id, reversedAmount);
    }
    setContributions((current) => current.filter((item) => item.id !== id));
    setSyncing(true);
    void goalContributionsRepository.remove(repositoryContext, id)
      .catch(() => setError("Не удалось удалить запись истории."))
      .finally(() => setSyncing(false));
  }, [contributions, goals, repositoryContext, updateGoalAmount]);

  const getGoalContributions = useCallback((goalId: string) => contributions.filter((contribution) => contribution.goalId === goalId), [contributions]);

  const clearContributions = useCallback(() => {
    setContributions([]);
    if (!repositoryContext.userId) void goalContributionsRepository.clearLocal();
  }, [repositoryContext.userId]);

  const value = useMemo<GoalContributionsContextValue>(() => ({
    contributions,
    ready,
    syncing,
    error,
    addContribution,
    deleteContribution,
    getGoalContributions,
    clearContributions,
  }), [addContribution, clearContributions, contributions, deleteContribution, error, getGoalContributions, ready, syncing]);

  return <GoalContributionsContext.Provider value={value}>{children}</GoalContributionsContext.Provider>;
}

export function useGoalContributions() {
  const context = useContext(GoalContributionsContext);
  if (!context) throw new Error("useGoalContributions должен использоваться внутри GoalContributionsProvider");
  return context;
}
