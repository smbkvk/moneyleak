"use client";

import { Database, Plus, Sparkles } from "lucide-react";
import { useExpenses } from "../../store/expenses-store";
import { OPEN_EXPENSE_MODAL_EVENT } from "./app-shell";

export function ExpenseLoadingState() {
  return <div className="expense-loading" aria-label="Загрузка расходов"><i /><i /><i /></div>;
}

export function EmptyExpensesState({ compact = false }: { compact?: boolean }) {
  const { loadDemoData } = useExpenses();
  const openModal = () => window.dispatchEvent(new Event(OPEN_EXPENSE_MODAL_EVENT));
  return <div className={`empty-state interactive ${compact ? "compact" : ""}`}>
    <span><Sparkles /></span><h3>Расходов пока нет</h3><p>Добавьте первую операцию вручную или загрузите готовый набор для знакомства с MoneyLeak.</p>
    <div><button className="empty-primary" onClick={openModal}><Plus />Добавить расход</button><button onClick={loadDemoData}><Database />Загрузить демо-данные</button></div>
  </div>;
}
