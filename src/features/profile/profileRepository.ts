import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import { financialGoalOptions, type ProfileInput, type UserProfile } from "../../types/user-data";
import type { ProfileRow } from "../../types/supabase";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

export function isProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Partial<UserProfile>;
  return typeof profile.name === "string" && typeof profile.monthlyIncome === "number" &&
    typeof profile.monthlyBudget === "number" && typeof profile.mainGoal === "string" &&
    financialGoalOptions.includes(profile.mainGoal as UserProfile["mainGoal"]) && profile.currency === "₽" &&
    typeof profile.createdAt === "string";
}

export function readLocalProfile() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.profile);
    if (!saved) return null;
    const parsed: unknown = JSON.parse(saved);
    return isProfile(parsed) ? parsed : null;
  } catch {
    removeStorageItem(STORAGE_KEYS.profile);
    return null;
  }
}

export function writeLocalProfile(profile: UserProfile | null) {
  if (profile) writeStorageItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  else removeStorageItem(STORAGE_KEYS.profile);
}

function fromRow(row: ProfileRow): UserProfile {
  return {
    name: row.name ?? "",
    monthlyIncome: Number(row.monthly_income ?? 0),
    monthlyBudget: Number(row.monthly_budget ?? 80_000),
    mainGoal: financialGoalOptions.includes(row.main_goal as UserProfile["mainGoal"])
      ? row.main_goal as UserProfile["mainGoal"]
      : "Просто понять, куда уходят деньги" as UserProfile["mainGoal"],
    currency: "₽",
    createdAt: row.created_at,
  };
}

function toRow(input: ProfileInput, userId: string) {
  return {
    id: userId,
    user_id: userId,
    name: input.name,
    monthly_income: input.monthlyIncome,
    monthly_budget: input.monthlyBudget,
    main_goal: input.mainGoal,
    currency: input.currency,
    updated_at: new Date().toISOString(),
  };
}

export const profileRepository = {
  async get(context: RepositoryContext): Promise<UserProfile | null> {
    if (!context.supabase || !context.userId) return readLocalProfile();
    const { data, error } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw error;
    return data ? fromRow(data as ProfileRow) : null;
  },

  async save(context: RepositoryContext, input: ProfileInput, current?: UserProfile | null): Promise<UserProfile> {
    if (!context.supabase || !context.userId) {
      const profile: UserProfile = { ...input, createdAt: current?.createdAt ?? new Date().toISOString() };
      writeLocalProfile(profile);
      return profile;
    }
    const { data, error } = await context.supabase
      .from("profiles")
      .upsert(toRow(input, context.userId), { onConflict: "user_id" })
      .select("*")
      .single();
    if (error) throw error;
    return fromRow(data as ProfileRow);
  },

  async clearLocal() {
    writeLocalProfile(null);
  },

  async migrateLocalToSupabase(context: RepositoryContext) {
    const local = readLocalProfile();
    if (!local || !context.supabase || !context.userId) return false;
    await this.save(context, local, local);
    return true;
  },
};
