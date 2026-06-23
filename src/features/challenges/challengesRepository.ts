import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import type { ExpenseCategory } from "../../types/expense";
import { expenseCategories } from "../../types/expense";
import type { ChallengeRow } from "../../types/supabase";
import type { ChallengeStatus, MoneyChallenge } from "../../types/user-data";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

export const defaultChallenges: MoneyChallenge[] = [
  { id: "delivery-7", title: "7 дней без доставки", category: "Доставка" as ExpenseCategory, durationDays: 7, estimatedSavings: 2900, startDate: null, status: "not_started" },
  { id: "taxi-7", title: "Неделя без такси", category: "Такси" as ExpenseCategory, durationDays: 7, estimatedSavings: 2200, startDate: null, status: "not_started" },
  { id: "marketplaces-30", title: "Месяц без маркетплейсов", category: "Маркетплейсы" as ExpenseCategory, durationDays: 30, estimatedSavings: 8600, startDate: null, status: "not_started" },
  { id: "coffee-3", title: "3 дня без кофе навынос", category: "Кофе" as ExpenseCategory, durationDays: 3, estimatedSavings: 1200, startDate: null, status: "not_started" },
  { id: "subscriptions-1", title: "Проверить подписки", category: "Подписки" as ExpenseCategory, durationDays: 1, estimatedSavings: 990, startDate: null, status: "not_started" },
];

export function isChallenge(value: unknown): value is MoneyChallenge {
  if (!value || typeof value !== "object") return false;
  const challenge = value as Partial<MoneyChallenge>;
  return typeof challenge.id === "string" && typeof challenge.title === "string" && typeof challenge.category === "string" &&
    typeof challenge.durationDays === "number" && typeof challenge.estimatedSavings === "number" &&
    (challenge.startDate === null || typeof challenge.startDate === "string") && ["not_started", "active", "completed", "failed"].includes(challenge.status ?? "");
}

export function readLocalChallenges() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.challenges);
    if (!saved) return defaultChallenges;
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.every(isChallenge) ? parsed : defaultChallenges;
  } catch {
    removeStorageItem(STORAGE_KEYS.challenges);
    return defaultChallenges;
  }
}

export function writeLocalChallenges(challenges: MoneyChallenge[]) {
  writeStorageItem(STORAGE_KEYS.challenges, JSON.stringify(challenges));
}

function fromRow(row: ChallengeRow): MoneyChallenge {
  return {
    id: row.id,
    title: row.title,
    category: expenseCategories.includes(row.category as ExpenseCategory) ? row.category as ExpenseCategory : "Другое" as ExpenseCategory,
    durationDays: row.duration_days,
    estimatedSavings: Number(row.estimated_savings ?? 0),
    startDate: row.start_date,
    status: row.status,
  };
}

function toInsert(challenge: MoneyChallenge, userId: string) {
  return {
    user_id: userId,
    title: challenge.title,
    category: challenge.category,
    duration_days: challenge.durationDays,
    estimated_savings: challenge.estimatedSavings,
    start_date: challenge.startDate,
    status: challenge.status,
  };
}

export const challengesRepository = {
  async list(context: RepositoryContext): Promise<MoneyChallenge[]> {
    if (!context.supabase || !context.userId) return readLocalChallenges();
    const { data, error } = await context.supabase.from("challenges").select("*").eq("user_id", context.userId).order("created_at", { ascending: true });
    if (error) throw error;
    return (data as ChallengeRow[] | null ?? []).map(fromRow);
  },

  async ensureDefaults(context: RepositoryContext) {
    if (!context.supabase || !context.userId) return;
    const current = await this.list(context);
    if (current.length) return;
    const { error } = await context.supabase.from("challenges").insert(defaultChallenges.map((challenge) => toInsert(challenge, context.userId!)));
    if (error) throw error;
  },

  async updateStatus(context: RepositoryContext, id: string, status: ChallengeStatus, startDate?: string | null) {
    if (!context.supabase || !context.userId) {
      writeLocalChallenges(readLocalChallenges().map((challenge) => challenge.id === id ? { ...challenge, status, startDate: startDate === undefined ? challenge.startDate : startDate } : challenge));
      return;
    }
    const update: { status: ChallengeStatus; start_date?: string | null } = { status };
    if (startDate !== undefined) update.start_date = startDate;
    const { error } = await context.supabase.from("challenges").update(update).eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async resetLocal() {
    writeLocalChallenges(defaultChallenges);
  },

  async migrateLocalToSupabase(context: RepositoryContext) {
    if (!context.supabase || !context.userId) throw new Error("Supabase не настроен или пользователь не вошёл.");
    const local = readLocalChallenges();
    if (!local.length) return 0;
    const { data: existing, error: readError } = await context.supabase.from("challenges").select("title,category,duration_days").eq("user_id", context.userId);
    if (readError) throw readError;
    const existingKeys = new Set((existing as Array<Pick<ChallengeRow, "title" | "category" | "duration_days">> | null ?? []).map((challenge) => `${challenge.title}|${challenge.category}|${challenge.duration_days}`));
    const rows = local.filter((challenge) => !existingKeys.has(`${challenge.title}|${challenge.category}|${challenge.durationDays}`)).map((challenge) => toInsert(challenge, context.userId!));
    if (!rows.length) return 0;
    const { error } = await context.supabase.from("challenges").insert(rows);
    if (error) throw error;
    return rows.length;
  },
};
