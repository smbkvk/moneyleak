"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { calculateExpenseAnalytics, monthKey } from "../lib/expense-analytics";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../lib/local-storage";
import { STORAGE_KEYS } from "../lib/storage-keys";
import type { Expense, ExpenseAnalytics, NewExpense } from "../types/expense";
import { expenseCategories } from "../types/expense";

type ExpensesContextValue = ExpenseAnalytics & {
  expenses: Expense[];
  ready: boolean;
  addExpense: (expense: NewExpense) => Expense;
  deleteExpense: (id: string) => void;
  updateExpense: (id: string, expense: Partial<NewExpense>) => void;
  clearExpenses: () => void;
  loadDemoData: () => void;
};

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== "object") return false;
  const expense = value as Partial<Expense>;
  return typeof expense.id === "string" && typeof expense.amount === "number" && expense.amount > 0 &&
    typeof expense.category === "string" && expenseCategories.includes(expense.category as Expense["category"]) &&
    typeof expense.description === "string" && typeof expense.date === "string" && typeof expense.createdAt === "string";
}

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
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [ready] = useState(true);
  const [canPersist, setCanPersist] = useState(false);

  useEffect(() => {
    let loadedExpenses: Expense[] = [];
    try {
      const saved = readStorageItem(STORAGE_KEYS.expenses);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) loadedExpenses = parsed.filter(isExpense);
      }
    } catch {
      removeStorageItem(STORAGE_KEYS.expenses);
    }
    const hydrationTimer = window.setTimeout(() => {
      setExpenses(loadedExpenses);
      setCanPersist(true);
    }, 0);
    return () => window.clearTimeout(hydrationTimer);
  }, []);

  useEffect(() => {
    if (!canPersist) return;
    writeStorageItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
  }, [expenses, canPersist]);

  const addExpense = useCallback((expense: NewExpense) => {
    const created: Expense = {
      ...expense,
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      createdAt: new Date().toISOString(),
    };
    setExpenses((current) => [created, ...current]);
    return created;
  }, []);

  const deleteExpense = useCallback((id: string) => setExpenses((current) => current.filter((expense) => expense.id !== id)), []);
  const updateExpense = useCallback((id: string, updates: Partial<NewExpense>) => setExpenses((current) => current.map((expense) => expense.id === id ? { ...expense, ...updates } : expense)), []);
  const clearExpenses = useCallback(() => setExpenses([]), []);
  const loadDemoData = useCallback(() => setExpenses(createDemoExpenses()), []);
  const analytics = useMemo(() => calculateExpenseAnalytics(expenses), [expenses]);

  const value = useMemo<ExpensesContextValue>(() => ({
    expenses, ready, addExpense, deleteExpense, updateExpense, clearExpenses, loadDemoData, ...analytics,
  }), [expenses, ready, addExpense, deleteExpense, updateExpense, clearExpenses, loadDemoData, analytics]);

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses() {
  const context = useContext(ExpensesContext);
  if (!context) throw new Error("useExpenses должен использоваться внутри ExpensesProvider");
  return context;
}
