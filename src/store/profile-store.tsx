"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../lib/local-storage";
import { STORAGE_KEYS } from "../lib/storage-keys";
import { financialGoalOptions, type ProfileInput, type UserProfile } from "../types/user-data";

type ProfileContextValue = {
  profile: UserProfile | null;
  ready: boolean;
  saveProfile: (input: ProfileInput) => void;
  clearProfile: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

function isProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Partial<UserProfile>;
  return typeof profile.name === "string" && typeof profile.monthlyIncome === "number" &&
    typeof profile.monthlyBudget === "number" && typeof profile.mainGoal === "string" &&
    financialGoalOptions.includes(profile.mainGoal as UserProfile["mainGoal"]) && profile.currency === "₽" &&
    typeof profile.createdAt === "string";
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [ready] = useState(true);
  const [canPersist, setCanPersist] = useState(false);

  useEffect(() => {
    let loaded: UserProfile | null = null;
    try {
      const saved = readStorageItem(STORAGE_KEYS.profile);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (isProfile(parsed)) loaded = parsed;
      }
    } catch {
      removeStorageItem(STORAGE_KEYS.profile);
    }
    const timer = window.setTimeout(() => {
      setProfile(loaded);
      setCanPersist(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!canPersist) return;
    if (profile) writeStorageItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    else removeStorageItem(STORAGE_KEYS.profile);
  }, [profile, canPersist]);

  const saveProfile = useCallback((input: ProfileInput) => setProfile((current) => ({ ...input, createdAt: current?.createdAt ?? new Date().toISOString() })), []);
  const clearProfile = useCallback(() => setProfile(null), []);
  const value = useMemo(() => ({ profile, ready, saveProfile, clearProfile }), [profile, ready, saveProfile, clearProfile]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile должен использоваться внутри ProfileProvider");
  return context;
}
