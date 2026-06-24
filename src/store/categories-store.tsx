"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { categoriesRepository, defaultCategories, readLocalCategories, readLocalCategoryBudgets, writeLocalCategories, writeLocalCategoryBudgets } from "../features/categories/categoriesRepository";
import { getSupabaseClient } from "../lib/supabase/client";
import type { CategoryBudget, CategoryType, FinanceCategory, NewFinanceCategory } from "../types/category";
import { useAuth } from "./auth-store";

type CategoriesContextValue = {
  categories: FinanceCategory[];
  expenseCategories: FinanceCategory[];
  incomeCategories: FinanceCategory[];
  budgets: CategoryBudget[];
  ready: boolean;
  syncing: boolean;
  error: string;
  addCategory: (category: NewFinanceCategory) => Promise<FinanceCategory>;
  updateCategory: (id: string, updates: Partial<NewFinanceCategory>) => void;
  deleteCategory: (id: string) => void;
  setCategoryBudget: (category: string, monthlyLimit: number) => Promise<CategoryBudget>;
  deleteCategoryBudget: (id: string) => void;
  findCategory: (name: string, type?: CategoryType) => FinanceCategory | undefined;
};

const CategoriesContext = createContext<CategoriesContextValue | null>(null);

export function CategoriesProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const [categories, setCategories] = useState<FinanceCategory[]>(defaultCategories);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [ready, setReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [canPersist, setCanPersist] = useState(false);
  const supabase = getSupabaseClient();
  const repositoryContext = useMemo(() => ({ supabase: configured ? supabase : null, userId: user?.id ?? null }), [configured, supabase, user?.id]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const [loadedCategories, loadedBudgets] = await Promise.all([
          categoriesRepository.list(repositoryContext),
          categoriesRepository.listBudgets(repositoryContext),
        ]);
        if (!cancelled) {
          setCategories(loadedCategories.length ? loadedCategories : defaultCategories);
          setBudgets(loadedBudgets);
          setError("");
          setCanPersist(true);
          setReady(true);
        }
      } catch {
        if (!cancelled) {
          setCategories(readLocalCategories());
          setBudgets(readLocalCategoryBudgets());
          setError(repositoryContext.userId ? "Не удалось загрузить категории из аккаунта. Показаны локальные данные." : "");
          setCanPersist(true);
          setReady(true);
        }
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authReady, repositoryContext]);

  useEffect(() => {
    if (!canPersist || repositoryContext.userId) return;
    writeLocalCategories(categories);
    writeLocalCategoryBudgets(budgets);
  }, [budgets, canPersist, categories, repositoryContext.userId]);

  const addCategory = useCallback(async (category: NewFinanceCategory) => {
    const optimistic: FinanceCategory = {
      ...category,
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `category-${Date.now()}`,
      isDefault: category.isDefault ?? false,
      createdAt: new Date().toISOString(),
    };
    setCategories((current) => [...current, optimistic]);
    setSyncing(true);
    setError("");
    try {
      const created = await categoriesRepository.add(repositoryContext, category);
      setCategories((current) => current.map((item) => item.id === optimistic.id ? created : item));
      return created;
    } catch {
      setError(repositoryContext.userId ? "Не удалось сохранить категорию в аккаунт. Она временно показана локально." : "");
      return optimistic;
    } finally {
      setSyncing(false);
    }
  }, [repositoryContext]);

  const updateCategory = useCallback((id: string, updates: Partial<NewFinanceCategory>) => {
    setCategories((current) => current.map((category) => category.id === id ? { ...category, ...updates } : category));
    setSyncing(true);
    void categoriesRepository.update(repositoryContext, id, updates)
      .catch(() => setError("Не удалось обновить категорию."))
      .finally(() => setSyncing(false));
  }, [repositoryContext]);

  const deleteCategory = useCallback((id: string) => {
    setCategories((current) => current.filter((category) => category.id !== id || category.isDefault));
    setSyncing(true);
    void categoriesRepository.remove(repositoryContext, id)
      .catch(() => setError("Не удалось удалить категорию."))
      .finally(() => setSyncing(false));
  }, [repositoryContext]);

  const setCategoryBudget = useCallback(async (category: string, monthlyLimit: number) => {
    const existing = budgets.find((budget) => budget.category === category);
    const optimistic: CategoryBudget = existing
      ? { ...existing, monthlyLimit }
      : { id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `budget-${Date.now()}`, category, monthlyLimit, createdAt: new Date().toISOString() };
    setBudgets((current) => existing ? current.map((budget) => budget.id === existing.id ? optimistic : budget) : [optimistic, ...current]);
    setSyncing(true);
    setError("");
    try {
      const saved = await categoriesRepository.upsertBudget(repositoryContext, { category, monthlyLimit });
      setBudgets((current) => current.map((budget) => budget.id === optimistic.id || budget.category === category ? saved : budget));
      return saved;
    } catch {
      setError(repositoryContext.userId ? "Не удалось сохранить лимит в аккаунт. Он временно показан локально." : "");
      return optimistic;
    } finally {
      setSyncing(false);
    }
  }, [budgets, repositoryContext]);

  const deleteCategoryBudget = useCallback((id: string) => {
    setBudgets((current) => current.filter((budget) => budget.id !== id));
    setSyncing(true);
    void categoriesRepository.removeBudget(repositoryContext, id)
      .catch(() => setError("Не удалось удалить лимит."))
      .finally(() => setSyncing(false));
  }, [repositoryContext]);

  const expenseCats = useMemo(() => categories.filter((category) => category.type === "expense"), [categories]);
  const incomeCats = useMemo(() => categories.filter((category) => category.type === "income"), [categories]);
  const findCategory = useCallback((name: string, type?: CategoryType) => categories.find((category) => category.name === name && (!type || category.type === type)), [categories]);

  const value = useMemo<CategoriesContextValue>(() => ({
    categories,
    expenseCategories: expenseCats,
    incomeCategories: incomeCats,
    budgets,
    ready,
    syncing,
    error,
    addCategory,
    updateCategory,
    deleteCategory,
    setCategoryBudget,
    deleteCategoryBudget,
    findCategory,
  }), [addCategory, budgets, categories, deleteCategory, deleteCategoryBudget, error, expenseCats, findCategory, incomeCats, ready, setCategoryBudget, syncing, updateCategory]);

  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export function useCategories() {
  const context = useContext(CategoriesContext);
  if (!context) throw new Error("useCategories должен использоваться внутри CategoriesProvider");
  return context;
}
