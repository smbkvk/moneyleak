"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { challengesRepository, defaultChallenges, readLocalChallenges, writeLocalChallenges } from "../features/challenges/challengesRepository";
import { refreshChallengeState, startChallengeState } from "../lib/challenge-utils";
import { getSupabaseClient } from "../lib/supabase/client";
import type { MoneyChallenge } from "../types/user-data";
import { useAuth } from "./auth-store";
import { useExpenses } from "./expenses-store";

type ChallengesContextValue = {
  challenges: MoneyChallenge[];
  ready: boolean;
  startChallenge: (id: string) => void;
  completeChallenge: (id: string) => void;
  resetChallenge: (id: string) => void;
  resetChallenges: () => void;
};

const ChallengesContext = createContext<ChallengesContextValue | null>(null);

export function ChallengesProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const { expenses } = useExpenses();
  const [challenges, setChallenges] = useState<MoneyChallenge[]>(defaultChallenges);
  const [ready, setReady] = useState(false);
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
          const refreshed = (loaded.length ? loaded : defaultChallenges).map((challenge) => refreshChallengeState(challenge, expenses));
          setChallenges(refreshed);
          setCanPersist(true);
          setReady(true);
        }
      }).catch(() => {
        if (!cancelled) {
          setChallenges(readLocalChallenges().map((challenge) => refreshChallengeState(challenge, expenses)));
          setCanPersist(true);
          setReady(true);
        }
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authReady, expenses, repositoryContext]);

  useEffect(() => {
    if (!canPersist) return;
    const refreshed = challenges.map((challenge) => refreshChallengeState(challenge, expenses));
    const changed = JSON.stringify(refreshed) !== JSON.stringify(challenges);
    if (!changed) return;
    const timer = window.setTimeout(() => setChallenges(refreshed), 0);
    refreshed.forEach((challenge, index) => {
      const previous = challenges[index];
      if (previous && previous.status !== challenge.status) {
        void challengesRepository.update(repositoryContext, challenge.id, {
          status: challenge.status,
          completedAt: challenge.completedAt,
          failedAt: challenge.failedAt,
          failReason: challenge.failReason,
          violationsCount: challenge.violationsCount,
        });
      }
    });
    return () => window.clearTimeout(timer);
  }, [canPersist, challenges, expenses, repositoryContext]);

  useEffect(() => {
    if (canPersist && !repositoryContext.userId) writeLocalChallenges(challenges);
  }, [challenges, canPersist, repositoryContext.userId]);

  const startChallenge = useCallback((id: string) => {
    const next = challenges.map((challenge) => challenge.id === id ? startChallengeState(challenge) : challenge);
    setChallenges(next);
    const started = next.find((challenge) => challenge.id === id);
    if (started) {
      void challengesRepository.update(repositoryContext, id, {
        status: started.status,
        startDate: started.startDate,
        endDate: started.endDate,
        completedAt: null,
        failedAt: null,
        failReason: null,
        violationsCount: 0,
      });
    }
  }, [challenges, repositoryContext]);

  const completeChallenge = useCallback((id: string) => {
    const challenge = challenges.find((item) => item.id === id);
    if (!challenge || (challenge.violationsCount ?? 0) > 0) return;
    const completedAt = new Date().toISOString();
    setChallenges((current) => current.map((item) => item.id === id ? { ...item, status: "completed", completedAt } : item));
    void challengesRepository.update(repositoryContext, id, { status: "completed", completedAt });
  }, [challenges, repositoryContext]);

  const resetChallenge = useCallback((id: string) => {
    const template = defaultChallenges.find((challenge) => challenge.id === id);
    if (!template) return;
    setChallenges((current) => current.map((challenge) => challenge.id === id ? template : challenge));
    void challengesRepository.update(repositoryContext, id, {
      status: "not_started",
      startDate: null,
      endDate: null,
      completedAt: null,
      failedAt: null,
      failReason: null,
      violationsCount: 0,
    });
  }, [repositoryContext]);

  const resetChallenges = useCallback(() => {
    setChallenges(defaultChallenges);
    if (!repositoryContext.userId) void challengesRepository.resetLocal();
  }, [repositoryContext.userId]);

  const value = useMemo(() => ({ challenges, ready, startChallenge, completeChallenge, resetChallenge, resetChallenges }), [challenges, ready, startChallenge, completeChallenge, resetChallenge, resetChallenges]);
  return <ChallengesContext.Provider value={value}>{children}</ChallengesContext.Provider>;
}

export function useChallenges() {
  const context = useContext(ChallengesContext);
  if (!context) throw new Error("useChallenges должен использоваться внутри ChallengesProvider");
  return context;
}
