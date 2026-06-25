"use client";

import { Flag, History, Minus, Plus, Sparkles, Trash2, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { confirmDestructiveAction } from "../../../lib/confirm-action";
import { formatExpenseDate, formatMoney, MONTHLY_BUDGET } from "../../../lib/expense-analytics";
import { goalProgress, goalRemaining, predictGoal } from "../../../lib/goal-utils";
import { useExpenses } from "../../../store/expenses-store";
import { useGoalContributions } from "../../../store/goal-contributions-store";
import { useGoals } from "../../../store/goals-store";
import { useProfile } from "../../../store/profile-store";
import type { GoalContributionType } from "../../../types/goal-contribution";
import type { SavingGoal } from "../../../types/user-data";

function todayInputValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function GoalsPage() {
  const { goals, ready, addGoal, deleteGoal } = useGoals();
  const { totalSpentThisMonth } = useExpenses();
  const { profile } = useProfile();
  const { ready: contributionsReady, addContribution, deleteContribution, getGoalContributions, error } = useGoalContributions();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [current, setCurrent] = useState("0");
  const [deadline, setDeadline] = useState("");
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");
  const [contributionGoal, setContributionGoal] = useState<SavingGoal | null>(null);
  const [contributionType, setContributionType] = useState<GoalContributionType>("deposit");
  const [historyGoalId, setHistoryGoalId] = useState<string | null>(null);
  const budget = profile?.monthlyBudget ?? MONTHLY_BUDGET;
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const overall = totalTarget ? Math.round(totalSaved / totalTarget * 100) : 0;

  if (!ready || !contributionsReady) return <ExpenseLoadingState />;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submittedTitle = title.trim();
    const submittedTarget = Number(target.replace(/\s/g, "").replace(",", "."));
    const submittedCurrent = Number(current.replace(/\s/g, "").replace(",", ".")) || 0;
    if (!submittedTitle || !Number.isFinite(submittedTarget) || submittedTarget <= 0 || submittedCurrent < 0 || !deadline) {
      setFormError("Укажите название, сумму цели больше 0 и дату.");
      return;
    }
    setFormError("");
    addGoal({ title: submittedTitle, targetAmount: submittedTarget, currentAmount: Math.max(0, Math.min(submittedCurrent, submittedTarget)), deadline });
    setOpen(false);
    setTitle("");
    setTarget("");
    setCurrent("0");
    setDeadline("");
    setToast("Цель добавлена");
    window.setTimeout(() => setToast(""), 2000);
  }

  return <div className="goals-page app-page">
    <section className="goals-overview"><div><span>Всего накоплено</span><strong>{formatMoney(totalSaved)}</strong><p>{goals.length ? `Вы прошли ${overall}% пути ко всем целям` : "Создайте первую цель и начните движение"}</p><div className="app-progress overview-progress"><span style={{ width: `${Math.min(100, overall)}%` }} /></div><small>Общая цель: {formatMoney(totalTarget)}</small></div></section>
    <section>
      <div className="app-section-head goals-heading"><div><span>{goals.length === 1 ? "1 активная цель" : `${goals.length} активных целей`}</span><h2>К чему вы движетесь</h2></div><button onClick={() => setOpen(true)}><Plus />Новая цель</button></div>
      {goals.length ? <div className="goals-grid">{goals.map((goal) => <GoalProgressCard key={goal.id} goal={goal} prediction={predictGoal(goal, budget, totalSpentThisMonth)} contributions={getGoalContributions(goal.id)} historyOpen={historyGoalId === goal.id} onToggleHistory={() => setHistoryGoalId(historyGoalId === goal.id ? null : goal.id)} onDeposit={() => { setContributionGoal(goal); setContributionType("deposit"); }} onWithdraw={() => { setContributionGoal(goal); setContributionType("withdraw"); }} onDeleteContribution={deleteContribution} onDelete={() => { if (confirmDestructiveAction({ title: `Удалить цель «${goal.title}»?`, description: "Цель и её история взносов будут удалены." })) deleteGoal(goal.id); }} />)}</div> : <div className="app-panel goals-empty"><Flag /><h3>Целей пока нет</h3><p>Добавьте цель, чтобы MoneyLeak рассчитал срок и показывал прогресс.</p><button onClick={() => setOpen(true)}><Plus />Добавить цель</button></div>}
    </section>
    <section className="goal-advice"><span className="app-icon lime"><Sparkles /></span><div><span>Ускоритель целей</span><h3>Свободный лимит — {formatMoney(Math.max(0, budget - totalSpentThisMonth))}</h3><p>Эту сумму можно направить на накопления в конце месяца, если не ожидаются обязательные списания.</p></div><Flag /></section>
    {error && <div className="app-sync-banner error">{error}</div>}
    {toast && <div className="app-toast" role="status">✓ {toast}</div>}
    {open && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section className="expense-modal goal-modal" role="dialog" aria-modal="true"><div className="modal-head"><div><span>Новая цель</span><h2>Что хотите накопить?</h2></div><button onClick={() => setOpen(false)}><X /></button></div><form onSubmit={submit}><label><span>Название *</span><input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Например, новый ноутбук" /></label><div className="form-grid"><label><span>Нужная сумма *</span><input required min="1" inputMode="decimal" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="180000" /></label><label><span>Уже накоплено</span><input min="0" inputMode="decimal" value={current} onChange={(event) => setCurrent(event.target.value)} /></label></div><label><span>Желаемый срок *</span><input required type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} /></label>{formError && <small className="validation-error">{formError}</small>}<button className="save-expense">Сохранить цель</button><button type="button" className="modal-cancel" onClick={() => setOpen(false)}>Отмена</button></form></section></div>}
    {contributionGoal && <ContributionModal goal={contributionGoal} type={contributionType} onClose={() => setContributionGoal(null)} onSubmit={async (amount, description, date) => {
      const created = await addContribution({ goalId: contributionGoal.id, amount, type: contributionType, description, date });
      if (created) {
        setContributionGoal(null);
        setToast(contributionType === "deposit" ? "Цель пополнена" : "Сумма снята с цели");
        window.setTimeout(() => setToast(""), 2000);
      }
    }} />}
  </div>;
}

function GoalProgressCard({ goal, prediction, contributions, historyOpen, onToggleHistory, onDeposit, onWithdraw, onDelete, onDeleteContribution }: {
  goal: SavingGoal;
  prediction: string;
  contributions: ReturnType<typeof useGoalContributions>["contributions"];
  historyOpen: boolean;
  onToggleHistory: () => void;
  onDeposit: () => void;
  onWithdraw: () => void;
  onDelete: () => void;
  onDeleteContribution: (id: string) => void;
}) {
  const percent = goalProgress(goal);
  return <article className="app-goal-card lime">
    <div className="goal-card-head"><div><span>Цель</span><h3>{goal.title}</h3></div><strong>{percent}%</strong></div>
    <div className="app-progress"><span style={{ width: `${percent}%` }} /></div>
    <div className="goal-values"><strong>{formatMoney(goal.currentAmount)}</strong><span>из {formatMoney(goal.targetAmount)}</span></div>
    <p>{prediction}</p><small>Осталось: {formatMoney(goalRemaining(goal))}</small>
    <div className="goal-actions-row"><button onClick={onDeposit}><Plus />Пополнить</button><button onClick={onWithdraw} disabled={goal.currentAmount <= 0}><Minus />Снять</button><button onClick={onToggleHistory}><History />История</button></div>
    {historyOpen && <div className="goal-history">{contributions.length ? contributions.map((contribution) => <article key={contribution.id}><div><strong>{contribution.type === "deposit" ? "+" : "−"}{formatMoney(contribution.amount)}</strong><span>{formatExpenseDate(contribution.date)} · {contribution.description || "Без описания"}</span></div><button onClick={() => { if (confirmDestructiveAction({ title: contribution.type === "deposit" ? "Удалить пополнение?" : "Удалить снятие?", description: `Запись на ${formatMoney(contribution.amount)} будет удалена из истории цели.` })) onDeleteContribution(contribution.id); }}><Trash2 /></button></article>) : <div className="mini-empty">История пока пустая. Пополните цель, чтобы отслеживать прогресс.</div>}</div>}
    <div className="goal-deadline"><span>Срок: <b>{new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(new Date(`${goal.deadline}T12:00:00`))}</b></span><button onClick={onDelete}><Trash2 />Удалить</button></div>
  </article>;
}

function ContributionModal({ goal, type, onClose, onSubmit }: { goal: SavingGoal; type: GoalContributionType; onClose: () => void; onSubmit: (amount: number, description: string, date: string) => void }) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayInputValue());
  const [error, setError] = useState("");
  const title = type === "deposit" ? "Пополнить цель" : "Снять с цели";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(amount.replace(/\s/g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0 || !date) {
      setError("Укажите сумму больше 0 и дату.");
      return;
    }
    if (type === "withdraw" && parsed > goal.currentAmount) {
      setError("Нельзя снять больше, чем уже накоплено.");
      return;
    }
    onSubmit(parsed, description.trim(), date);
  }

  return <div className="modal-backdrop"><section className="expense-modal" role="dialog" aria-modal="true"><div className="modal-head"><div><span>{goal.title}</span><h2>{title}</h2></div><button onClick={onClose}><X /></button></div><form onSubmit={submit}><label className="amount-field"><span>Сумма *</span><div className={error ? "field-error" : ""}><input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" autoFocus /><b>₽</b></div></label><label><span>Описание</span><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder={type === "deposit" ? "Например, отложил с зарплаты" : "Например, срочная покупка"} /></label><label><span>Дата *</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>{error && <small className="validation-error">{error}</small>}<button className="save-expense">{type === "deposit" ? "Пополнить" : "Снять"}</button></form></section></div>;
}
