import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import { expenseCategories } from "../../types/expense";
import { incomeSources } from "../../types/income";
import type { CategoryBudget, FinanceCategory, NewCategoryBudget, NewFinanceCategory } from "../../types/category";
import type { CategoryBudgetRow, CategoryRow } from "../../types/supabase";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

const defaultExpenseColors = ["#b8f34b", "#ff9f66", "#4be5d1", "#a8df43", "#9f8cff", "#72a7ff", "#c879ff", "#5b9dff", "#64726b"];
const defaultIncomeColors = ["#b8f34b", "#4be5d1", "#72a7ff", "#9f8cff", "#c879ff", "#5b9dff", "#ff9f66"];

export const defaultCategories: FinanceCategory[] = [
  ...expenseCategories.map((name, index) => ({
    id: `expense-${name}`,
    name,
    type: "expense" as const,
    icon: "●",
    color: defaultExpenseColors[index] ?? "#b8f34b",
    isDefault: true,
    createdAt: "default",
  })),
  ...incomeSources.map((name, index) => ({
    id: `income-${name}`,
    name,
    type: "income" as const,
    icon: "●",
    color: defaultIncomeColors[index] ?? "#4be5d1",
    isDefault: true,
    createdAt: "default",
  })),
];

export function createLocalId(prefix: string) {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${prefix}-${Date.now()}-${Math.random()}`;
}

function isCategory(value: unknown): value is FinanceCategory {
  if (!value || typeof value !== "object") return false;
  const category = value as Partial<FinanceCategory>;
  return typeof category.id === "string" && typeof category.name === "string" &&
    (category.type === "expense" || category.type === "income") &&
    typeof category.icon === "string" && typeof category.color === "string" &&
    typeof category.isDefault === "boolean" && typeof category.createdAt === "string";
}

function isBudget(value: unknown): value is CategoryBudget {
  if (!value || typeof value !== "object") return false;
  const budget = value as Partial<CategoryBudget>;
  return typeof budget.id === "string" && typeof budget.category === "string" &&
    typeof budget.monthlyLimit === "number" && budget.monthlyLimit > 0 && typeof budget.createdAt === "string";
}

export function readLocalCategories() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.categories);
    if (!saved) return defaultCategories;
    const parsed: unknown = JSON.parse(saved);
    const custom = Array.isArray(parsed) ? parsed.filter(isCategory) : [];
    const byKey = new Map<string, FinanceCategory>();
    [...defaultCategories, ...custom].forEach((category) => byKey.set(`${category.type}:${category.name}`, category));
    return Array.from(byKey.values());
  } catch {
    removeStorageItem(STORAGE_KEYS.categories);
    return defaultCategories;
  }
}

export function writeLocalCategories(categories: FinanceCategory[]) {
  writeStorageItem(STORAGE_KEYS.categories, JSON.stringify(categories));
}

export function readLocalCategoryBudgets() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.categoryBudgets);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isBudget) : [];
  } catch {
    removeStorageItem(STORAGE_KEYS.categoryBudgets);
    return [];
  }
}

export function writeLocalCategoryBudgets(budgets: CategoryBudget[]) {
  writeStorageItem(STORAGE_KEYS.categoryBudgets, JSON.stringify(budgets));
}

function fromCategoryRow(row: CategoryRow): FinanceCategory {
  return {
    id: row.id,
    name: row.name,
    type: row.type === "income" ? "income" : "expense",
    icon: row.icon ?? "●",
    color: row.color ?? "#b8f34b",
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
  };
}

function fromBudgetRow(row: CategoryBudgetRow): CategoryBudget {
  return {
    id: row.id,
    category: row.category,
    monthlyLimit: Number(row.monthly_limit),
    createdAt: row.created_at,
  };
}

function categoryToInsert(category: NewFinanceCategory | FinanceCategory, userId: string) {
  return {
    user_id: userId,
    name: category.name,
    type: category.type,
    icon: category.icon,
    color: category.color,
    is_default: category.isDefault ?? false,
  };
}

export const categoriesRepository = {
  async list(context: RepositoryContext): Promise<FinanceCategory[]> {
    if (!context.supabase || !context.userId) return readLocalCategories();
    const { data, error } = await context.supabase
      .from("categories")
      .select("*")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    const custom = (data as CategoryRow[] | null ?? []).map(fromCategoryRow);
    const byKey = new Map<string, FinanceCategory>();
    [...defaultCategories, ...custom].forEach((category) => byKey.set(`${category.type}:${category.name}`, category));
    return Array.from(byKey.values());
  },

  async add(context: RepositoryContext, category: NewFinanceCategory): Promise<FinanceCategory> {
    if (!context.supabase || !context.userId) {
      const created: FinanceCategory = { ...category, id: createLocalId("category"), isDefault: category.isDefault ?? false, createdAt: new Date().toISOString() };
      writeLocalCategories([...readLocalCategories(), created]);
      return created;
    }
    const { data, error } = await context.supabase.from("categories").insert(categoryToInsert(category, context.userId)).select("*").single();
    if (error) throw error;
    return fromCategoryRow(data as CategoryRow);
  },

  async update(context: RepositoryContext, id: string, updates: Partial<NewFinanceCategory>) {
    if (!context.supabase || !context.userId) {
      writeLocalCategories(readLocalCategories().map((category) => category.id === id ? { ...category, ...updates } : category));
      return;
    }
    const { error } = await context.supabase
      .from("categories")
      .update({ name: updates.name, type: updates.type, icon: updates.icon, color: updates.color })
      .eq("id", id)
      .eq("user_id", context.userId);
    if (error) throw error;
  },

  async remove(context: RepositoryContext, id: string) {
    if (!context.supabase || !context.userId) {
      writeLocalCategories(readLocalCategories().filter((category) => category.id !== id));
      return;
    }
    const { error } = await context.supabase.from("categories").delete().eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async listBudgets(context: RepositoryContext): Promise<CategoryBudget[]> {
    if (!context.supabase || !context.userId) return readLocalCategoryBudgets();
    const { data, error } = await context.supabase.from("category_budgets").select("*").eq("user_id", context.userId);
    if (error) throw error;
    return (data as CategoryBudgetRow[] | null ?? []).map(fromBudgetRow);
  },

  async upsertBudget(context: RepositoryContext, budget: NewCategoryBudget): Promise<CategoryBudget> {
    if (!context.supabase || !context.userId) {
      const current = readLocalCategoryBudgets();
      const existing = current.find((item) => item.category === budget.category);
      const next: CategoryBudget = existing ? { ...existing, monthlyLimit: budget.monthlyLimit } : { ...budget, id: createLocalId("budget"), createdAt: new Date().toISOString() };
      writeLocalCategoryBudgets(existing ? current.map((item) => item.id === existing.id ? next : item) : [next, ...current]);
      return next;
    }
    const current = await this.listBudgets(context);
    const existing = current.find((item) => item.category === budget.category);
    if (existing) {
      const { data, error } = await context.supabase
        .from("category_budgets")
        .update({ monthly_limit: budget.monthlyLimit })
        .eq("id", existing.id)
        .eq("user_id", context.userId)
        .select("*")
        .single();
      if (error) throw error;
      return fromBudgetRow(data as CategoryBudgetRow);
    }
    const { data, error } = await context.supabase
      .from("category_budgets")
      .insert({ user_id: context.userId, category: budget.category, monthly_limit: budget.monthlyLimit })
      .select("*")
      .single();
    if (error) throw error;
    return fromBudgetRow(data as CategoryBudgetRow);
  },

  async removeBudget(context: RepositoryContext, id: string) {
    if (!context.supabase || !context.userId) {
      writeLocalCategoryBudgets(readLocalCategoryBudgets().filter((budget) => budget.id !== id));
      return;
    }
    const { error } = await context.supabase.from("category_budgets").delete().eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },
};
