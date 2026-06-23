"use client";

import { Flag, Plus, Sparkles, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { GoalCard } from "../../../components/app/cards";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { formatMoney, MONTHLY_BUDGET } from "../../../lib/expense-analytics";
import { predictGoal } from "../../../lib/goal-utils";
import { useExpenses } from "../../../store/expenses-store";
import { useGoals } from "../../../store/goals-store";
import { useProfile } from "../../../store/profile-store";

export default function GoalsPage() {
  const { goals, ready, addGoal, deleteGoal, updateGoalAmount } = useGoals();
  const { totalSpentThisMonth } = useExpenses(); const { profile } = useProfile();
  const [open, setOpen] = useState(false); const [title, setTitle] = useState(""); const [target, setTarget] = useState(""); const [current, setCurrent] = useState("0"); const [deadline, setDeadline] = useState(""); const [toast, setToast] = useState("");
  const budget = profile?.monthlyBudget ?? MONTHLY_BUDGET;
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0); const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0); const overall = totalTarget ? Math.round(totalSaved / totalTarget * 100) : 0;
  if (!ready) return <ExpenseLoadingState />;
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const data = new FormData(event.currentTarget); const submittedTitle = String(data.get("title") ?? "").trim(); const submittedTarget = Number(data.get("target")); const submittedCurrent = Number(data.get("current")) || 0; const submittedDeadline = String(data.get("deadline") ?? ""); if (!submittedTitle || submittedTarget <= 0 || !submittedDeadline) return; addGoal({ title: submittedTitle, targetAmount: submittedTarget, currentAmount: Math.max(0, submittedCurrent), deadline: submittedDeadline }); setOpen(false); setTitle(""); setTarget(""); setCurrent("0"); setDeadline(""); setToast("Цель добавлена"); window.setTimeout(() => setToast(""), 2000); }
  return <div className="goals-page app-page">
    <section className="goals-overview"><div><span>Всего накоплено</span><strong>{formatMoney(totalSaved)}</strong><p>{goals.length ? `Вы прошли ${overall}% пути ко всем целям` : "Создайте первую цель и начните движение"}</p></div><div className="goals-ring"><strong>{overall}%</strong><span>общий<br />прогресс</span></div></section>
    <section><div className="app-section-head goals-heading"><div><span>{goals.length === 1 ? "1 активная цель" : `${goals.length} активных целей`}</span><h2>К чему вы движетесь</h2></div><button onClick={() => setOpen(true)}><Plus />Новая цель</button></div>{goals.length ? <div className="goals-grid">{goals.map((goal) => <GoalCard key={goal.id} goal={goal} prediction={predictGoal(goal, budget, totalSpentThisMonth)} onUpdate={(amount) => updateGoalAmount(goal.id, amount)} onDelete={() => { if (window.confirm(`Удалить цель «${goal.title}»?`)) deleteGoal(goal.id); }} />)}</div> : <div className="app-panel goals-empty"><Flag /><h3>Целей пока нет</h3><p>Добавьте цель, чтобы MoneyLeak рассчитал срок и показывал прогресс.</p><button onClick={() => setOpen(true)}><Plus />Добавить цель</button></div>}</section>
    <section className="goal-advice"><span className="app-icon lime"><Sparkles /></span><div><span>Ускоритель целей</span><h3>Свободный бюджет — {formatMoney(Math.max(0, budget - totalSpentThisMonth))}</h3><p>Эту сумму можно направить на накопления в конце месяца.</p></div><Flag /></section>
    {toast && <div className="app-toast" role="status">✓ {toast}</div>}
    {open && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section className="expense-modal goal-modal" role="dialog" aria-modal="true"><div className="modal-head"><div><span>Новая цель</span><h2>Что хотите накопить?</h2></div><button onClick={() => setOpen(false)}><X /></button></div><form onSubmit={submit}><label><span>Название *</span><input name="title" required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Например, новый ноутбук" /></label><div className="form-grid"><label><span>Нужная сумма *</span><input name="target" required min="1" type="number" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="180000" /></label><label><span>Уже накоплено</span><input name="current" min="0" type="number" value={current} onChange={(event) => setCurrent(event.target.value)} /></label></div><label><span>Желаемый срок *</span><input name="deadline" required type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} /></label><button className="save-expense">Сохранить цель</button><button type="button" className="modal-cancel" onClick={() => setOpen(false)}>Отмена</button></form></section></div>}
  </div>;
}
