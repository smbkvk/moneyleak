"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { recurringRepository, readLocalRecurringPayments, writeLocalRecurringPayments } from "../features/recurring/recurringRepository";
import { recurringMonthlyTotal, sortUpcomingRecurring } from "../lib/recurring-utils";
import { getSupabaseClient } from "../lib/supabase/client";
import type { NewRecurringPayment, RecurringPayment } from "../types/recurring";
import { useAuth } from "./auth-store";

type RecurringContextValue = {
  recurringPayments: RecurringPayment[];
  activeRecurringPayments: RecurringPayment[];
  upcomingRecurringPayments: RecurringPayment[];
  monthlyRecurringTotal: number;
  ready: boolean;
  syncing: boolean;
  error: string;
  addRecurringPayment: (payment: NewRecurringPayment) => Promise<RecurringPayment>;
  updateRecurringPayment: (id: string, updates: Partial<NewRecurringPayment>) => void;
  deleteRecurringPayment: (id: string) => void;
  toggleRecurringPayment: (id: string) => void;
};

const RecurringContext = createContext<RecurringContextValue | null>(null);

export function RecurringProvider({ children }: { children: React.ReactNode }) {
  const { user, configured, ready: authReady } = useAuth();
  const [recurringPayments, setRecurringPayments] = useState<RecurringPayment[]>([]);
  const [ready, setReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [canPersist, setCanPersist] = useState(false);
  const supabase = getSupabaseClient();
  const repositoryContext = useMemo(() => ({ supabase: configured ? supabase : null, userId: user?.id ?? null }), [configured, supabase, user?.id]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      recurringRepository.list(repositoryContext).then((loaded) => {
        if (!cancelled) {
          setRecurringPayments(loaded);
          setError("");
          setCanPersist(true);
          setReady(true);
        }
      }).catch(() => {
        if (!cancelled) {
          setRecurringPayments(readLocalRecurringPayments());
          setError(repositoryContext.userId ? "Не удалось загрузить регулярные платежи из аккаунта. Показан локальный режим." : "");
          setCanPersist(true);
          setReady(true);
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
    writeLocalRecurringPayments(recurringPayments);
  }, [canPersist, recurringPayments, repositoryContext.userId]);

  const addRecurringPayment = useCallback(async (payment: NewRecurringPayment) => {
    const optimistic: RecurringPayment = {
      ...payment,
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `recurring-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setRecurringPayments((current) => sortUpcomingRecurring([optimistic, ...current]));
    setSyncing(true);
    setError("");
    try {
      const created = await recurringRepository.add(repositoryContext, payment);
      setRecurringPayments((current) => sortUpcomingRecurring(current.map((item) => item.id === optimistic.id ? created : item)));
      return created;
    } catch {
      setError(repositoryContext.userId ? "Не удалось сохранить регулярный платёж в аккаунт. Он временно показан локально." : "");
      return optimistic;
    } finally {
      setSyncing(false);
    }
  }, [repositoryContext]);

  const updateRecurringPayment = useCallback((id: string, updates: Partial<NewRecurringPayment>) => {
    setRecurringPayments((current) => sortUpcomingRecurring(current.map((payment) => payment.id === id ? { ...payment, ...updates } : payment)));
    setSyncing(true);
    void recurringRepository.update(repositoryContext, id, updates)
      .catch(() => setError("Не удалось обновить регулярный платёж."))
      .finally(() => setSyncing(false));
  }, [repositoryContext]);

  const deleteRecurringPayment = useCallback((id: string) => {
    setRecurringPayments((current) => current.filter((payment) => payment.id !== id));
    setSyncing(true);
    void recurringRepository.remove(repositoryContext, id)
      .catch(() => setError("Не удалось удалить регулярный платёж."))
      .finally(() => setSyncing(false));
  }, [repositoryContext]);

  const toggleRecurringPayment = useCallback((id: string) => {
    const payment = recurringPayments.find((item) => item.id === id);
    if (!payment) return;
    updateRecurringPayment(id, { isActive: !payment.isActive });
  }, [recurringPayments, updateRecurringPayment]);

  const activeRecurringPayments = useMemo(() => sortUpcomingRecurring(recurringPayments.filter((payment) => payment.isActive)), [recurringPayments]);
  const upcomingRecurringPayments = useMemo(() => activeRecurringPayments.slice(0, 5), [activeRecurringPayments]);
  const monthlyRecurringTotal = useMemo(() => recurringMonthlyTotal(recurringPayments), [recurringPayments]);

  const value = useMemo<RecurringContextValue>(() => ({
    recurringPayments: sortUpcomingRecurring(recurringPayments),
    activeRecurringPayments,
    upcomingRecurringPayments,
    monthlyRecurringTotal,
    ready,
    syncing,
    error,
    addRecurringPayment,
    updateRecurringPayment,
    deleteRecurringPayment,
    toggleRecurringPayment,
  }), [activeRecurringPayments, addRecurringPayment, deleteRecurringPayment, error, monthlyRecurringTotal, ready, recurringPayments, syncing, toggleRecurringPayment, upcomingRecurringPayments, updateRecurringPayment]);

  return <RecurringContext.Provider value={value}>{children}</RecurringContext.Provider>;
}

export function useRecurringPayments() {
  const context = useContext(RecurringContext);
  if (!context) throw new Error("useRecurringPayments должен использоваться внутри RecurringProvider");
  return context;
}
