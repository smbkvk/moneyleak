"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { profileRepository, readLocalProfile, writeLocalProfile } from "../features/profile/profileRepository";
import { getSupabaseClient } from "../lib/supabase/client";
import type { ProfileInput, UserProfile } from "../types/user-data";
import { useAuth } from "./auth-store";

type ProfileContextValue = {
  profile: UserProfile | null;
  ready: boolean;
  saveProfile: (input: ProfileInput) => Promise<void>;
  clearProfile: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [ready] = useState(true);
  const [canPersist, setCanPersist] = useState(false);
  const supabase = getSupabaseClient();
  const repositoryContext = useMemo(() => ({ supabase: configured ? supabase : null, userId: user?.id ?? null }), [configured, supabase, user?.id]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      profileRepository.get(repositoryContext).then((loaded) => {
        if (!cancelled) {
          setProfile(loaded);
          setCanPersist(true);
        }
      }).catch(() => {
        if (!cancelled) {
          setProfile(readLocalProfile());
          setCanPersist(true);
        }
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authReady, repositoryContext]);

  useEffect(() => {
    if (!canPersist || repositoryContext.userId) return;
    writeLocalProfile(profile);
  }, [profile, canPersist, repositoryContext.userId]);

  const saveProfile = useCallback(async (input: ProfileInput) => {
    const optimistic: UserProfile = { ...input, createdAt: profile?.createdAt ?? new Date().toISOString() };
    setProfile(optimistic);
    try {
      const saved = await profileRepository.save(repositoryContext, input, profile);
      setProfile(saved);
    } catch {
      setProfile(optimistic);
    }
  }, [profile, repositoryContext]);

  const clearProfile = useCallback(() => {
    setProfile(null);
    if (!repositoryContext.userId) void profileRepository.clearLocal();
  }, [repositoryContext.userId]);

  const value = useMemo(() => ({ profile, ready, saveProfile, clearProfile }), [profile, ready, saveProfile, clearProfile]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile должен использоваться внутри ProfileProvider");
  return context;
}
