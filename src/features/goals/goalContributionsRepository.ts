import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import type { GoalContribution, GoalContributionType, NewGoalContribution } from "../../types/goal-contribution";
import type { GoalContributionRow } from "../../types/supabase";
import { createExpenseId } from "../expenses/expensesRepository";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

function isContributionType(value: unknown): value is GoalContributionType {
  return value === "deposit" || value === "withdraw";
}

export function isGoalContribution(value: unknown): value is GoalContribution {
  if (!value || typeof value !== "object") return false;
  const contribution = value as Partial<GoalContribution>;
  return typeof contribution.id === "string" && typeof contribution.goalId === "string" &&
    typeof contribution.amount === "number" && contribution.amount > 0 &&
    isContributionType(contribution.type) && typeof contribution.description === "string" &&
    typeof contribution.date === "string" && typeof contribution.createdAt === "string";
}

export function readLocalGoalContributions() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.goalContributions);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isGoalContribution) : [];
  } catch {
    removeStorageItem(STORAGE_KEYS.goalContributions);
    return [];
  }
}

export function writeLocalGoalContributions(contributions: GoalContribution[]) {
  writeStorageItem(STORAGE_KEYS.goalContributions, JSON.stringify(contributions));
}

function fromRow(row: GoalContributionRow): GoalContribution {
  return {
    id: row.id,
    goalId: row.goal_id,
    amount: Number(row.amount),
    type: isContributionType(row.type) ? row.type : "deposit",
    description: row.description ?? "",
    date: row.date,
    createdAt: row.created_at,
  };
}

function toInsert(contribution: NewGoalContribution | GoalContribution, userId: string) {
  return {
    user_id: userId,
    goal_id: contribution.goalId,
    amount: contribution.amount,
    type: contribution.type,
    description: contribution.description,
    date: contribution.date,
  };
}

export const goalContributionsRepository = {
  async list(context: RepositoryContext): Promise<GoalContribution[]> {
    if (!context.supabase || !context.userId) return readLocalGoalContributions();
    const { data, error } = await context.supabase
      .from("goal_contributions")
      .select("*")
      .eq("user_id", context.userId)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as GoalContributionRow[] | null ?? []).map(fromRow);
  },

  async add(context: RepositoryContext, contribution: NewGoalContribution): Promise<GoalContribution> {
    if (!context.supabase || !context.userId) {
      const created: GoalContribution = { ...contribution, id: createExpenseId("goal-contribution"), createdAt: new Date().toISOString() };
      writeLocalGoalContributions([created, ...readLocalGoalContributions()]);
      return created;
    }
    const { data, error } = await context.supabase.from("goal_contributions").insert(toInsert(contribution, context.userId)).select("*").single();
    if (error) throw error;
    return fromRow(data as GoalContributionRow);
  },

  async remove(context: RepositoryContext, id: string) {
    if (!context.supabase || !context.userId) {
      writeLocalGoalContributions(readLocalGoalContributions().filter((contribution) => contribution.id !== id));
      return;
    }
    const { error } = await context.supabase.from("goal_contributions").delete().eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async clearLocal() {
    writeLocalGoalContributions([]);
  },
};
