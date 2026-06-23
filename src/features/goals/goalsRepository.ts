import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import type { GoalRow } from "../../types/supabase";
import type { NewSavingGoal, SavingGoal } from "../../types/user-data";
import { createExpenseId } from "../expenses/expensesRepository";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

export function isGoal(value: unknown): value is SavingGoal {
  if (!value || typeof value !== "object") return false;
  const goal = value as Partial<SavingGoal>;
  return typeof goal.id === "string" && typeof goal.title === "string" && typeof goal.targetAmount === "number" &&
    goal.targetAmount > 0 && typeof goal.currentAmount === "number" && typeof goal.deadline === "string" && typeof goal.createdAt === "string";
}

export function readLocalGoals() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.goals);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isGoal) : [];
  } catch {
    removeStorageItem(STORAGE_KEYS.goals);
    return [];
  }
}

export function writeLocalGoals(goals: SavingGoal[]) {
  writeStorageItem(STORAGE_KEYS.goals, JSON.stringify(goals));
}

function fromRow(row: GoalRow): SavingGoal {
  return {
    id: row.id,
    title: row.title,
    targetAmount: Number(row.target_amount),
    currentAmount: Number(row.current_amount ?? 0),
    deadline: row.deadline ?? "",
    createdAt: row.created_at,
  };
}

function toInsert(goal: NewSavingGoal | SavingGoal, userId: string) {
  return {
    user_id: userId,
    title: goal.title,
    target_amount: goal.targetAmount,
    current_amount: goal.currentAmount,
    deadline: goal.deadline || null,
  };
}

export const goalsRepository = {
  async list(context: RepositoryContext): Promise<SavingGoal[]> {
    if (!context.supabase || !context.userId) return readLocalGoals();
    const { data, error } = await context.supabase.from("goals").select("*").eq("user_id", context.userId).order("created_at", { ascending: false });
    if (error) throw error;
    return (data as GoalRow[] | null ?? []).map(fromRow);
  },

  async add(context: RepositoryContext, goal: NewSavingGoal): Promise<SavingGoal> {
    if (!context.supabase || !context.userId) {
      const created: SavingGoal = { ...goal, id: createExpenseId("goal"), createdAt: new Date().toISOString() };
      writeLocalGoals([...readLocalGoals(), created]);
      return created;
    }
    const { data, error } = await context.supabase.from("goals").insert(toInsert(goal, context.userId)).select("*").single();
    if (error) throw error;
    return fromRow(data as GoalRow);
  },

  async remove(context: RepositoryContext, id: string) {
    if (!context.supabase || !context.userId) {
      writeLocalGoals(readLocalGoals().filter((goal) => goal.id !== id));
      return;
    }
    const { error } = await context.supabase.from("goals").delete().eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async updateAmount(context: RepositoryContext, id: string, amount: number) {
    if (!context.supabase || !context.userId) {
      writeLocalGoals(readLocalGoals().map((goal) => goal.id === id ? { ...goal, currentAmount: Math.max(0, Math.min(amount, goal.targetAmount)) } : goal));
      return;
    }
    const { error } = await context.supabase.from("goals").update({ current_amount: amount }).eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async clearLocal() {
    writeLocalGoals([]);
  },

  async migrateLocalToSupabase(context: RepositoryContext) {
    if (!context.supabase || !context.userId) throw new Error("Supabase не настроен или пользователь не вошёл.");
    const local = readLocalGoals();
    if (!local.length) return 0;
    const { data: existing, error: readError } = await context.supabase.from("goals").select("title,target_amount,deadline").eq("user_id", context.userId);
    if (readError) throw readError;
    const existingKeys = new Set((existing as Array<Pick<GoalRow, "title" | "target_amount" | "deadline">> | null ?? []).map((goal) => `${goal.title}|${Number(goal.target_amount)}|${goal.deadline ?? ""}`));
    const rows = local.filter((goal) => !existingKeys.has(`${goal.title}|${goal.targetAmount}|${goal.deadline}`)).map((goal) => toInsert(goal, context.userId!));
    if (!rows.length) return 0;
    const { error } = await context.supabase.from("goals").insert(rows);
    if (error) throw error;
    return rows.length;
  },
};
