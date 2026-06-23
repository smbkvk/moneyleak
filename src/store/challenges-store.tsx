"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../lib/local-storage";
import { STORAGE_KEYS } from "../lib/storage-keys";
import type { MoneyChallenge } from "../types/user-data";

const defaultChallenges: MoneyChallenge[] = [
  { id: "delivery-7", title: "7 дней без доставки", category: "Доставка", durationDays: 7, estimatedSavings: 2900, startDate: null, status: "not_started" },
  { id: "taxi-7", title: "Неделя без такси", category: "Такси", durationDays: 7, estimatedSavings: 2200, startDate: null, status: "not_started" },
  { id: "marketplaces-30", title: "Месяц без маркетплейсов", category: "Маркетплейсы", durationDays: 30, estimatedSavings: 8600, startDate: null, status: "not_started" },
  { id: "coffee-3", title: "3 дня без кофе навынос", category: "Кофе", durationDays: 3, estimatedSavings: 1200, startDate: null, status: "not_started" },
  { id: "subscriptions-1", title: "Проверить подписки", category: "Подписки", durationDays: 1, estimatedSavings: 990, startDate: null, status: "not_started" },
];

type ChallengesContextValue = {
  challenges: MoneyChallenge[];
  ready: boolean;
  startChallenge: (id: string) => void;
  completeChallenge: (id: string) => void;
};

const ChallengesContext = createContext<ChallengesContextValue | null>(null);

function isChallenge(value: unknown): value is MoneyChallenge {
  if (!value || typeof value !== "object") return false;
  const challenge = value as Partial<MoneyChallenge>;
  return typeof challenge.id === "string" && typeof challenge.title === "string" && typeof challenge.category === "string" &&
    typeof challenge.durationDays === "number" && typeof challenge.estimatedSavings === "number" &&
    (challenge.startDate === null || typeof challenge.startDate === "string") && ["not_started", "active", "completed", "failed"].includes(challenge.status ?? "");
}

export function ChallengesProvider({ children }: { children: React.ReactNode }) {
  const [challenges, setChallenges] = useState<MoneyChallenge[]>(defaultChallenges);
  const [ready] = useState(true);
  const [canPersist, setCanPersist] = useState(false);
  useEffect(() => {
    let loaded = defaultChallenges;
    try {
      const saved = readStorageItem(STORAGE_KEYS.challenges);
      if (saved) { const parsed: unknown = JSON.parse(saved); if (Array.isArray(parsed) && parsed.every(isChallenge)) loaded = parsed; }
    } catch { removeStorageItem(STORAGE_KEYS.challenges); }
    const timer = window.setTimeout(() => {
      setChallenges(loaded);
      setCanPersist(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (canPersist) writeStorageItem(STORAGE_KEYS.challenges, JSON.stringify(challenges)); }, [challenges, canPersist]);
  const startChallenge = useCallback((id: string) => setChallenges((current) => current.map((challenge) => challenge.id === id ? { ...challenge, status: "active", startDate: new Date().toISOString() } : challenge)), []);
  const completeChallenge = useCallback((id: string) => setChallenges((current) => current.map((challenge) => challenge.id === id ? { ...challenge, status: "completed" } : challenge)), []);
  const value = useMemo(() => ({ challenges, ready, startChallenge, completeChallenge }), [challenges, ready, startChallenge, completeChallenge]);
  return <ChallengesContext.Provider value={value}>{children}</ChallengesContext.Provider>;
}

export function useChallenges() {
  const context = useContext(ChallengesContext);
  if (!context) throw new Error("useChallenges должен использоваться внутри ChallengesProvider");
  return context;
}
