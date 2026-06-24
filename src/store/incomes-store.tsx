"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { incomesRepository, readLocalIncomes, writeLocalIncomes } from "../features/incomes/incomesRepository";
import { monthKey, sortByDateDesc } from "../lib/expense-analytics";
import { getSupabaseClient } from "../lib/supabase/client";
import type { Income, IncomeAnalytics, NewIncome } from "../types/income";
import { useAuth } from "./auth-store";

type IncomesContextValue = IncomeAnalytics & {
  ready: boolean;
  syncing: boolean;
  error: string;
  addIncome: (income: NewIncome) => Promise<Income>;
  updateIncome: (id: string, income: Partial<NewIncome>) => void;
  deleteIncome: (id: string) => void;
  clearIncomes: () => void;
};

const IncomesContext = createContext<IncomesContextValue | null>(null);

function calculateIncomeAnalytics(incomes: Income[]): IncomeAnalytics {
  const currentMonth = monthKey();
  const sorted = sortByDateDesc(incomes);
  const monthlyIncomes = sorted.filter((income) => income.date.startsWith(currentMonth));
  return {
    incomes: sorted,
    monthlyIncomes,
    totalIncomeThisMonth: monthlyIncomes.reduce((sum, income) => sum + income.amount, 0),
    recentIncomes: sorted.slice(0, 5),
  };
}

export function IncomesProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const [incomes, setIncomes] = useState<Income[]>([]);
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
      incomesRepository.list(repositoryContext).then((loaded) => {
        if (!cancelled) {
          setIncomes(loaded);
          setError("");
          setCanPersist(true);
          setReady(true);
        }
      }).catch(() => {
        if (!cancelled) {
          setIncomes(readLocalIncomes());
          setError(repositoryContext.userId ? "Не удалось загрузить доходы из аккаунта. Показан локальный режим." : "");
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
    writeLocalIncomes(incomes);
  }, [canPersist, incomes, repositoryContext.userId]);

  const addIncome = useCallback(async (income: NewIncome) => {
    const optimistic: Income = {
      ...income,
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      createdAt: new Date().toISOString(),
    };
    setIncomes((current) => [optimistic, ...current]);
    setSyncing(true);
    setError("");
    try {
      const created = await incomesRepository.add(repositoryContext, income);
      setIncomes((current) => current.map((item) => item.id === optimistic.id ? created : item));
      return created;
    } catch {
      setError(repositoryContext.userId ? "Не удалось сохранить доход в аккаунт. Он временно показан локально." : "");
      return optimistic;
    } finally {
      setSyncing(false);
    }
  }, [repositoryContext]);

  const updateIncome = useCallback((id: string, updates: Partial<NewIncome>) => {
    setIncomes((current) => current.map((income) => income.id === id ? { ...income, ...updates } : income));
    setSyncing(true);
    void incomesRepository.update(repositoryContext, id, updates)
      .catch(() => setError("Не удалось обновить доход."))
      .finally(() => setSyncing(false));
  }, [repositoryContext]);

  const deleteIncome = useCallback((id: string) => {
    setIncomes((current) => current.filter((income) => income.id !== id));
    setSyncing(true);
    void incomesRepository.remove(repositoryContext, id)
      .catch(() => setError("Не удалось удалить доход."))
      .finally(() => setSyncing(false));
  }, [repositoryContext]);

  const clearIncomes = useCallback(() => {
    setIncomes([]);
    if (!repositoryContext.userId) void incomesRepository.clearLocal();
  }, [repositoryContext.userId]);

  const analytics = useMemo(() => calculateIncomeAnalytics(incomes), [incomes]);

  const value = useMemo<IncomesContextValue>(() => ({
    ...analytics,
    ready,
    syncing,
    error,
    addIncome,
    updateIncome,
    deleteIncome,
    clearIncomes,
  }), [addIncome, analytics, clearIncomes, deleteIncome, error, ready, syncing, updateIncome]);

  return <IncomesContext.Provider value={value}>{children}</IncomesContext.Provider>;
}

export function useIncomes() {
  const context = useContext(IncomesContext);
  if (!context) throw new Error("useIncomes должен использоваться внутри IncomesProvider");
  return context;
}
