import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import type { Expense, ExpenseCategory, NewExpense } from "../../types/expense";
import { expenseCategories } from "../../types/expense";
import type { ExpenseRow } from "../../types/supabase";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

export function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== "object") return false;
  const expense = value as Partial<Expense>;
  return typeof expense.id === "string" && typeof expense.amount === "number" && expense.amount > 0 &&
    typeof expense.category === "string" && expenseCategories.includes(expense.category as ExpenseCategory) &&
    typeof expense.description === "string" && typeof expense.date === "string" && typeof expense.createdAt === "string";
}

export function createExpenseId(prefix = "expense") {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${prefix}-${Date.now()}-${Math.random()}`;
}

export function readLocalExpenses() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.expenses);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isExpense) : [];
  } catch {
    removeStorageItem(STORAGE_KEYS.expenses);
    return [];
  }
}

export function writeLocalExpenses(expenses: Expense[]) {
  writeStorageItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
}

function fromRow(row: ExpenseRow): Expense {
  return {
    id: row.id,
    amount: Number(row.amount),
    category: expenseCategories.includes(row.category as ExpenseCategory) ? row.category as ExpenseCategory : "Другое" as ExpenseCategory,
    description: row.description ?? "",
    date: row.date,
    createdAt: row.created_at,
  };
}

function toInsert(expense: NewExpense | Expense, userId: string) {
  return {
    user_id: userId,
    amount: expense.amount,
    category: expense.category,
    description: expense.description,
    date: expense.date,
  };
}

export const expensesRepository = {
  async list(context: RepositoryContext): Promise<Expense[]> {
    if (!context.supabase || !context.userId) return readLocalExpenses();
    const { data, error } = await context.supabase
      .from("expenses")
      .select("*")
      .eq("user_id", context.userId)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as ExpenseRow[] | null ?? []).map(fromRow);
  },

  async add(context: RepositoryContext, expense: NewExpense): Promise<Expense> {
    if (!context.supabase || !context.userId) {
      const created: Expense = { ...expense, id: createExpenseId(), createdAt: new Date().toISOString() };
      writeLocalExpenses([created, ...readLocalExpenses()]);
      return created;
    }
    const { data, error } = await context.supabase
      .from("expenses")
      .insert(toInsert(expense, context.userId))
      .select("*")
      .single();
    if (error) throw error;
    return fromRow(data as ExpenseRow);
  },

  async remove(context: RepositoryContext, id: string) {
    if (!context.supabase || !context.userId) {
      writeLocalExpenses(readLocalExpenses().filter((expense) => expense.id !== id));
      return;
    }
    const { error } = await context.supabase.from("expenses").delete().eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async update(context: RepositoryContext, id: string, updates: Partial<NewExpense>) {
    if (!context.supabase || !context.userId) {
      writeLocalExpenses(readLocalExpenses().map((expense) => expense.id === id ? { ...expense, ...updates } : expense));
      return;
    }
    const { error } = await context.supabase.from("expenses").update({
      amount: updates.amount,
      category: updates.category,
      description: updates.description,
      date: updates.date,
    }).eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async clearLocal() {
    writeLocalExpenses([]);
  },

  async migrateLocalToSupabase(context: RepositoryContext) {
    if (!context.supabase || !context.userId) throw new Error("Supabase не настроен или пользователь не вошёл.");
    const local = readLocalExpenses();
    if (!local.length) return 0;
    const { data: existing, error: readError } = await context.supabase
      .from("expenses")
      .select("amount,category,description,date")
      .eq("user_id", context.userId);
    if (readError) throw readError;
    const existingKeys = new Set((existing as Array<Pick<ExpenseRow, "amount" | "category" | "description" | "date">> | null ?? [])
      .map((expense) => `${Number(expense.amount)}|${expense.category}|${expense.description ?? ""}|${expense.date}`));
    const rows = local
      .filter((expense) => !existingKeys.has(`${expense.amount}|${expense.category}|${expense.description}|${expense.date}`))
      .map((expense) => toInsert(expense, context.userId!));
    if (!rows.length) return 0;
    const { error } = await context.supabase.from("expenses").insert(rows);
    if (error) throw error;
    return rows.length;
  },
};
