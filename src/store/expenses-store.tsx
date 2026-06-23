"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { expensesRepository, readLocalExpenses, writeLocalExpenses } from "../features/expenses/expensesRepository";
import { calculateExpenseAnalytics, monthKey } from "../lib/expense-analytics";
import { getSupabaseClient } from "../lib/supabase/client";
import type { Expense, ExpenseAnalytics, NewExpense } from "../types/expense";
import { useAuth } from "./auth-store";

type ExpensesContextValue = ExpenseAnalytics & {
  expenses: Expense[];
  ready: boolean;
  syncing: boolean;
  error: string;
  addExpense: (expense: NewExpense) => Promise<Expense>;
  deleteExpense: (id: string) => void;
  updateExpense: (id: string, expense: Partial<NewExpense>) => void;
  clearExpenses: () => void;
  loadDemoData: () => void;
};

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

function createDemoExpenses(): Expense[] {
  const currentMonth = monthKey();
  const today = new Date();
  const maxDay = Math.max(1, today.getDate());
  const items: Array<[number, Expense["category"], string, number]> = [
    [1460, "Доставка", "Самокат", 0], [390, "Кофе", "Дринкит", 0], [870, "Такси", "Яндекс Go", 1],
    [3240, "Маркетплейсы", "Ozon", 2], [399, "Подписки", "Кинопоиск", 3], [2185, "Еда", "ВкусВилл", 4],
    [4590, "Учёба", "Онлайн-курс", 5], [1200, "Развлечения", "Кино", 6], [2390, "Доставка", "Яндекс Еда", 7],
    [680, "Кофе", "Кофе с друзьями", 8], [1540, "Такси", "Поездки по городу", 9], [2780, "Доставка", "Ужин домой", 10],
    [1290, "Кофе", "Кофе навынос", 11], [2190, "Маркетплейсы", "Wildberries", 12], [799, "Подписки", "Музыка и облако", 13],
  ];
  return items.map(([amount, category, description, offset], index) => {
    const day = Math.max(1, maxDay - offset);
    return {
      id: `demo-${index + 1}`,
      amount,
      category,
      description,
      date: `${currentMonth}-${String(day).padStart(2, "0")}`,
      createdAt: new Date(today.getTime() - index * 60_000).toISOString(),
    };
  });
}

export function ExpensesProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [ready] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [canPersist, setCanPersist] = useState(false);
  const supabase = getSupabaseClient();
  const repositoryContext = useMemo(() => ({ supabase: configured ? supabase : null, userId: user?.id ?? null }), [configured, supabase, user?.id]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      expensesRepository.list(repositoryContext).then((loaded) => {
        if (!cancelled) {
          setExpenses(loaded);
          setError("");
          setCanPersist(true);
        }
      }).catch(() => {
        if (!cancelled) {
          setExpenses(readLocalExpenses());
          setError(repositoryContext.userId ? "Не удалось загрузить данные из аккаунта. Показан локальный режим." : "");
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
    if (!canPersist || repositoryContext.userId) return;
    writeLocalExpenses(expenses);
  }, [expenses, canPersist, repositoryContext.userId]);

  const addExpense = useCallback(async (expense: NewExpense) => {
    const optimistic: Expense = {
      ...expense,
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      createdAt: new Date().toISOString(),
    };
    setExpenses((current) => [optimistic, ...current]);
    setSyncing(true);
    setError("");
    try {
      const created = await expensesRepository.add(repositoryContext, expense);
      setExpenses((current) => current.map((item) => item.id === optimistic.id ? created : item));
      setSyncing(false);
      return created;
    } catch {
      setSyncing(false);
      setError(repositoryContext.userId ? "Не удалось сохранить расход в аккаунт. Он временно показан локально." : "");
      return optimistic;
    }
  }, [repositoryContext]);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((current) => current.filter((expense) => expense.id !== id));
    setSyncing(true);
    void expensesRepository.remove(repositoryContext, id).catch(() => setError("Не удалось удалить расход. Обновите страницу и попробуйте ещё раз.")).finally(() => setSyncing(false));
  }, [repositoryContext]);

  const updateExpense = useCallback((id: string, updates: Partial<NewExpense>) => {
    setExpenses((current) => current.map((expense) => expense.id === id ? { ...expense, ...updates } : expense));
    setSyncing(true);
    void expensesRepository.update(repositoryContext, id, updates).catch(() => setError("Не удалось обновить расход.")).finally(() => setSyncing(false));
  }, [repositoryContext]);

  const clearExpenses = useCallback(() => {
    setExpenses([]);
    if (!repositoryContext.userId) void expensesRepository.clearLocal();
  }, [repositoryContext.userId]);

  const loadDemoData = useCallback(() => {
    const demo = createDemoExpenses();
    setExpenses(demo);
    if (!repositoryContext.userId) writeLocalExpenses(demo);
  }, [repositoryContext.userId]);

  const analytics = useMemo(() => calculateExpenseAnalytics(expenses), [expenses]);

  const value = useMemo<ExpensesContextValue>(() => ({
    expenses, ready, syncing, error, addExpense, deleteExpense, updateExpense, clearExpenses, loadDemoData, ...analytics,
  }), [expenses, ready, syncing, error, addExpense, deleteExpense, updateExpense, clearExpenses, loadDemoData, analytics]);

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses() {
  const context = useContext(ExpensesContext);
  if (!context) throw new Error("useExpenses должен использоваться внутри ExpensesProvider");
  return context;
}
