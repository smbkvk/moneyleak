import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import type { ExpenseCategory } from "../../types/expense";
import type { ChallengeRow } from "../../types/supabase";
import type { ChallengeStatus, MoneyChallenge } from "../../types/user-data";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

export const defaultChallenges: MoneyChallenge[] = [
  { id: "delivery-7", title: "7 дней без доставки", category: "Доставка" as ExpenseCategory, durationDays: 7, estimatedSavings: 2900, startDate: null, endDate: null, status: "not_started", violationsCount: 0 },
  { id: "taxi-7", title: "Неделя без такси", category: "Такси" as ExpenseCategory, durationDays: 7, estimatedSavings: 2200, startDate: null, endDate: null, status: "not_started", violationsCount: 0 },
  { id: "marketplaces-30", title: "Месяц без маркетплейсов", category: "Маркетплейсы" as ExpenseCategory, durationDays: 30, estimatedSavings: 8600, startDate: null, endDate: null, status: "not_started", violationsCount: 0 },
  { id: "coffee-3", title: "3 дня без кофе навынос", category: "Кофе" as ExpenseCategory, durationDays: 3, estimatedSavings: 1200, startDate: null, endDate: null, status: "not_started", violationsCount: 0 },
  { id: "subscriptions-1", title: "Проверить подписки", category: "Подписки" as ExpenseCategory, durationDays: 1, estimatedSavings: 990, startDate: null, endDate: null, status: "not_started", violationsCount: 0 },
];

export function isChallenge(value: unknown): value is MoneyChallenge {
  if (!value || typeof value !== "object") return false;
  const challenge = value as Partial<MoneyChallenge>;
  return typeof challenge.id === "string" && typeof challenge.title === "string" && typeof challenge.category === "string" &&
    typeof challenge.durationDays === "number" && typeof challenge.estimatedSavings === "number" &&
    (challenge.startDate === null || typeof challenge.startDate === "string" || challenge.startDate === undefined) &&
    (challenge.endDate === null || typeof challenge.endDate === "string" || challenge.endDate === undefined) &&
    ["not_started", "active", "completed", "failed"].includes(challenge.status ?? "");
}

export function readLocalChallenges() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.challenges);
    if (!saved) return defaultChallenges;
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return defaultChallenges;
    const savedChallenges = parsed.filter(isChallenge);
    const byId = new Map<string, MoneyChallenge>();
    defaultChallenges.forEach((challenge) => byId.set(challenge.id, challenge));
    savedChallenges.forEach((challenge) => byId.set(challenge.id, { ...challenge, endDate: challenge.endDate ?? null, violationsCount: challenge.violationsCount ?? 0 }));
    return Array.from(byId.values());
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
    category: row.category || "Другое",
    durationDays: row.duration_days,
    estimatedSavings: Number(row.estimated_savings ?? 0),
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status,
    completedAt: row.completed_at,
    failedAt: row.failed_at,
    failReason: row.fail_reason,
    violationsCount: row.violations_count ?? 0,
    createdAt: row.created_at,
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
    end_date: challenge.endDate,
    status: challenge.status,
    completed_at: challenge.completedAt ?? null,
    failed_at: challenge.failedAt ?? null,
    fail_reason: challenge.failReason ?? null,
    violations_count: challenge.violationsCount ?? 0,
  };
}

export type ChallengeUpdate = Partial<Pick<MoneyChallenge, "status" | "startDate" | "endDate" | "completedAt" | "failedAt" | "failReason" | "violationsCount">>;

function toUpdate(updates: ChallengeUpdate) {
  return {
    status: updates.status,
    start_date: updates.startDate,
    end_date: updates.endDate,
    completed_at: updates.completedAt,
    failed_at: updates.failedAt,
    fail_reason: updates.failReason,
    violations_count: updates.violationsCount,
  };
}

export const challengesRepository = {
  async list(context: RepositoryContext): Promise<MoneyChallenge[]> {
    if (!context.supabase || !context.userId) return readLocalChallenges();
    const { data, error } = await context.supabase.from("challenges").select("*").eq("user_id", context.userId).order("created_at", { ascending: true });
    if (error) throw error;
    const loaded = (data as ChallengeRow[] | null ?? []).map(fromRow);
    return loaded.length ? loaded : defaultChallenges;
  },

  async ensureDefaults(context: RepositoryContext) {
    if (!context.supabase || !context.userId) return;
    const current = await this.list(context);
    if (current.some((challenge) => challenge.createdAt)) return;
    const { error } = await context.supabase.from("challenges").insert(defaultChallenges.map((challenge) => toInsert(challenge, context.userId!)));
    if (error) throw error;
  },

  async update(context: RepositoryContext, id: string, updates: ChallengeUpdate) {
    if (!context.supabase || !context.userId) {
      writeLocalChallenges(readLocalChallenges().map((challenge) => challenge.id === id ? { ...challenge, ...updates } : challenge));
      return;
    }
    const { error } = await context.supabase.from("challenges").update(toUpdate(updates)).eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async updateStatus(context: RepositoryContext, id: string, status: ChallengeStatus, startDate?: string | null) {
    await this.update(context, id, { status, startDate: startDate === undefined ? undefined : startDate });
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
