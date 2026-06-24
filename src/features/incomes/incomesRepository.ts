import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import type { Income, NewIncome } from "../../types/income";
import type { IncomeRow } from "../../types/supabase";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

export function createIncomeId(prefix = "income") {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${prefix}-${Date.now()}-${Math.random()}`;
}

export function isIncome(value: unknown): value is Income {
  if (!value || typeof value !== "object") return false;
  const income = value as Partial<Income>;
  return typeof income.id === "string" && typeof income.amount === "number" && income.amount > 0 &&
    typeof income.source === "string" && typeof income.description === "string" &&
    typeof income.date === "string" && typeof income.createdAt === "string";
}

export function readLocalIncomes() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.incomes);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isIncome) : [];
  } catch {
    removeStorageItem(STORAGE_KEYS.incomes);
    return [];
  }
}

export function writeLocalIncomes(incomes: Income[]) {
  writeStorageItem(STORAGE_KEYS.incomes, JSON.stringify(incomes));
}

function fromRow(row: IncomeRow): Income {
  return {
    id: row.id,
    amount: Number(row.amount),
    source: row.source,
    description: row.description ?? "",
    date: row.date,
    createdAt: row.created_at,
  };
}

function toInsert(income: NewIncome | Income, userId: string) {
  return {
    user_id: userId,
    amount: income.amount,
    source: income.source,
    description: income.description,
    date: income.date,
  };
}

export const incomesRepository = {
  async list(context: RepositoryContext): Promise<Income[]> {
    if (!context.supabase || !context.userId) return readLocalIncomes();
    const { data, error } = await context.supabase
      .from("incomes")
      .select("*")
      .eq("user_id", context.userId)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as IncomeRow[] | null ?? []).map(fromRow);
  },

  async add(context: RepositoryContext, income: NewIncome): Promise<Income> {
    if (!context.supabase || !context.userId) {
      const created: Income = { ...income, id: createIncomeId(), createdAt: new Date().toISOString() };
      writeLocalIncomes([created, ...readLocalIncomes()]);
      return created;
    }
    const { data, error } = await context.supabase.from("incomes").insert(toInsert(income, context.userId)).select("*").single();
    if (error) throw error;
    return fromRow(data as IncomeRow);
  },

  async update(context: RepositoryContext, id: string, updates: Partial<NewIncome>) {
    if (!context.supabase || !context.userId) {
      writeLocalIncomes(readLocalIncomes().map((income) => income.id === id ? { ...income, ...updates } : income));
      return;
    }
    const { error } = await context.supabase
      .from("incomes")
      .update({ amount: updates.amount, source: updates.source, description: updates.description, date: updates.date })
      .eq("id", id)
      .eq("user_id", context.userId);
    if (error) throw error;
  },

  async remove(context: RepositoryContext, id: string) {
    if (!context.supabase || !context.userId) {
      writeLocalIncomes(readLocalIncomes().filter((income) => income.id !== id));
      return;
    }
    const { error } = await context.supabase.from("incomes").delete().eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async clearLocal() {
    writeLocalIncomes([]);
  },
};
