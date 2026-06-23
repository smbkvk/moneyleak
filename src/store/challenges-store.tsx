"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { challengesRepository, defaultChallenges, readLocalChallenges, writeLocalChallenges } from "../features/challenges/challengesRepository";
import { getSupabaseClient } from "../lib/supabase/client";
import type { MoneyChallenge } from "../types/user-data";
import { useAuth } from "./auth-store";

type ChallengesContextValue = {
  challenges: MoneyChallenge[];
  ready: boolean;
  startChallenge: (id: string) => void;
  completeChallenge: (id: string) => void;
  resetChallenges: () => void;
};

const ChallengesContext = createContext<ChallengesContextValue | null>(null);

export function ChallengesProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const [challenges, setChallenges] = useState<MoneyChallenge[]>(defaultChallenges);
  const [ready] = useState(true);
  const [canPersist, setCanPersist] = useState(false);
  const supabase = getSupabaseClient();
  const repositoryContext = useMemo(() => ({ supabase: configured ? supabase : null, userId: user?.id ?? null }), [configured, supabase, user?.id]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const load = async () => {
        if (repositoryContext.userId) await challengesRepository.ensureDefaults(repositoryContext);
        return challengesRepository.list(repositoryContext);
      };
      load().then((loaded) => {
        if (!cancelled) {
          setChallenges(loaded.length ? loaded : defaultChallenges);
          setCanPersist(true);
        }
      }).catch(() => {
        if (!cancelled) {
          setChallenges(readLocalChallenges());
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
    if (canPersist && !repositoryContext.userId) writeLocalChallenges(challenges);
  }, [challenges, canPersist, repositoryContext.userId]);

  const startChallenge = useCallback((id: string) => {
    const startDate = new Date().toISOString();
    setChallenges((current) => current.map((challenge) => challenge.id === id ? { ...challenge, status: "active", startDate } : challenge));
    void challengesRepository.updateStatus(repositoryContext, id, "active", startDate);
  }, [repositoryContext]);

  const completeChallenge = useCallback((id: string) => {
    setChallenges((current) => current.map((challenge) => challenge.id === id ? { ...challenge, status: "completed" } : challenge));
    void challengesRepository.updateStatus(repositoryContext, id, "completed");
  }, [repositoryContext]);

  const resetChallenges = useCallback(() => {
    setChallenges(defaultChallenges);
    if (!repositoryContext.userId) void challengesRepository.resetLocal();
  }, [repositoryContext.userId]);

  const value = useMemo(() => ({ challenges, ready, startChallenge, completeChallenge, resetChallenges }), [challenges, ready, startChallenge, completeChallenge, resetChallenges]);
  return <ChallengesContext.Provider value={value}>{children}</ChallengesContext.Provider>;
}

export function useChallenges() {
  const context = useContext(ChallengesContext);
  if (!context) throw new Error("useChallenges должен использоваться внутри ChallengesProvider");
  return context;
}
