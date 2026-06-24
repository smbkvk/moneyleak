"use client";

import { Database, Plus, Sparkles } from "lucide-react";
import { hasLocalFinanceData, seedDemoData } from "../../lib/demo-data";
import { useAuth } from "../../store/auth-store";
import { OPEN_EXPENSE_MODAL_EVENT } from "./app-shell";

export function ExpenseLoadingState() {
  return <div className="expense-loading" aria-label="Загрузка расходов"><i /><i /><i /></div>;
}

export function EmptyExpensesState({ compact = false }: { compact?: boolean }) {
  const { user, configured } = useAuth();
  const openModal = () => window.dispatchEvent(new Event(OPEN_EXPENSE_MODAL_EVENT));
  function loadDemoData() {
    if (user && configured) {
      window.alert("Демо-данные доступны только в локальном демо-режиме, чтобы не смешивать их с аккаунтом.");
      return;
    }
    if (hasLocalFinanceData() && !window.confirm("Заменить текущие локальные данные демо-набором?")) return;
    seedDemoData();
    window.location.reload();
  }
  return <div className={`empty-state interactive ${compact ? "compact" : ""}`}>
    <span><Sparkles /></span>
    <h3>Пока нет расходов</h3>
    <p>Добавьте первую трату, и MoneyLeak начнёт искать финансовые утечки, строить аналитику и давать полезные подсказки.</p>
    <div><button className="empty-primary" onClick={openModal}><Plus />Добавить расход</button><button onClick={loadDemoData}><Database />Загрузить демо-данные</button></div>
  </div>;
}
