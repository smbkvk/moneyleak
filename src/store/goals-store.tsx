"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../lib/local-storage";
import { STORAGE_KEYS } from "../lib/storage-keys";
import type { NewSavingGoal, SavingGoal } from "../types/user-data";

type GoalsContextValue = {
  goals: SavingGoal[];
  ready: boolean;
  addGoal: (goal: NewSavingGoal) => void;
  deleteGoal: (id: string) => void;
  updateGoalAmount: (id: string, amount: number) => void;
};

const GoalsContext = createContext<GoalsContextValue | null>(null);

function isGoal(value: unknown): value is SavingGoal {
  if (!value || typeof value !== "object") return false;
  const goal = value as Partial<SavingGoal>;
  return typeof goal.id === "string" && typeof goal.title === "string" && typeof goal.targetAmount === "number" &&
    goal.targetAmount > 0 && typeof goal.currentAmount === "number" && typeof goal.deadline === "string" && typeof goal.createdAt === "string";
}

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [ready] = useState(true);
  const [canPersist, setCanPersist] = useState(false);
  useEffect(() => {
    let loaded: SavingGoal[] = [];
    try {
      const saved = readStorageItem(STORAGE_KEYS.goals);
      if (saved) { const parsed: unknown = JSON.parse(saved); if (Array.isArray(parsed)) loaded = parsed.filter(isGoal); }
    } catch { removeStorageItem(STORAGE_KEYS.goals); }
    const timer = window.setTimeout(() => {
      setGoals(loaded);
      setCanPersist(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (canPersist) writeStorageItem(STORAGE_KEYS.goals, JSON.stringify(goals)); }, [goals, canPersist]);
  const addGoal = useCallback((goal: NewSavingGoal) => setGoals((current) => [...current, { ...goal, id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `goal-${Date.now()}-${Math.random()}`, createdAt: new Date().toISOString() }]), []);
  const deleteGoal = useCallback((id: string) => setGoals((current) => current.filter((goal) => goal.id !== id)), []);
  const updateGoalAmount = useCallback((id: string, amount: number) => setGoals((current) => current.map((goal) => goal.id === id ? { ...goal, currentAmount: Math.max(0, Math.min(amount, goal.targetAmount)) } : goal)), []);
  const value = useMemo(() => ({ goals, ready, addGoal, deleteGoal, updateGoalAmount }), [goals, ready, addGoal, deleteGoal, updateGoalAmount]);
  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const context = useContext(GoalsContext);
  if (!context) throw new Error("useGoals должен использоваться внутри GoalsProvider");
  return context;
}
