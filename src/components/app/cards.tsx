"use client";

import {
  ArrowRight, BookOpen, Car, Check, Coffee, Gamepad2, GraduationCap, Lightbulb, Package,
  Pizza, Play, ReceiptText, Save, ShoppingBag, Tags, Trash2, TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { challengeDaysLabel, challengeProgress } from "../../lib/challenge-utils";
import { confirmDestructiveAction } from "../../lib/confirm-action";
import { getCategoryMeta, formatExpenseDate, formatMoney } from "../../lib/expense-analytics";
import { goalProgress, goalRemaining } from "../../lib/goal-utils";
import type { DetectedLeak, Expense } from "../../types/expense";
import type { MoneyChallenge, SavingGoal } from "../../types/user-data";

function CategoryIcon({ category }: { category: string }) {
  if (category === "Еда") return <ShoppingBag />;
  if (category === "Доставка") return <Pizza />;
  if (category === "Такси") return <Car />;
  if (category === "Кофе") return <Coffee />;
  if (category === "Маркетплейсы") return <Package />;
  if (category === "Подписки") return <ReceiptText />;
  if (category === "Развлечения") return <Gamepad2 />;
  if (category === "Учёба") return <GraduationCap />;
  if (category === "Другое") return <BookOpen />;
  return <Tags />;
}

export function StatCard({ label, value, detail, tone = "default" }: { label: string; value: string; detail: string; tone?: "default" | "lime" | "cyan" | "violet" }) {
  return <article className={`app-stat-card ${tone}`}><span>{label}</span><strong>{value}</strong><small><TrendingUp />{detail}</small></article>;
}

export function ExpenseCard({ expense, onDelete, onEdit }: { expense: Expense; onDelete?: (id: string) => void; onEdit?: (expense: Expense) => void }) {
  const meta = getCategoryMeta(expense.category);
  const title = expense.description || expense.category;
  function deleteExpense() {
    if (!onDelete) return;
    if (confirmDestructiveAction({ title: "Удалить расход?", description: `Расход «${title}» будет удалён без возможности восстановления.` })) onDelete(expense.id);
  }
  return <article className="app-expense-card"><span className={`app-icon ${meta.tone}`}><CategoryIcon category={expense.category} /></span><div><strong>{title}</strong><small>{expense.category} · {formatExpenseDate(expense.date)}</small></div><b>−{formatMoney(expense.amount)}</b>{onEdit && <button className="delete-expense edit" onClick={() => onEdit(expense)} aria-label={`Редактировать расход «${title}»`}>✎</button>}{onDelete && <button className="delete-expense" onClick={deleteExpense} aria-label={`Удалить расход «${title}»`}><Trash2 /></button>}</article>;
}

export function LeakCard({ leak, featured = false }: { leak: DetectedLeak; featured?: boolean }) {
  const tone = getCategoryMeta(leak.category).tone;
  return <article className={`app-leak-card ${featured ? "featured" : ""}`}><div className="leak-card-head"><span className={`app-icon ${tone}`}><CategoryIcon category={leak.category} /></span><div><small>Утечка · {leak.severity}</small><h3>{leak.category}</h3></div><strong>{formatMoney(leak.amount)}<small>/мес</small></strong></div><p>{leak.reason}</p><div className="saving-potential"><span>Можно сохранить 30%</span><strong>+{formatMoney(leak.saving)}</strong></div><div className="recommendation"><Lightbulb /><p>{leak.recommendation}</p></div></article>;
}

export function GoalCard({ goal, prediction, onUpdate, onDelete }: { goal: SavingGoal; prediction: string; onUpdate: (amount: number) => void; onDelete: () => void }) {
  const [amount, setAmount] = useState(String(goal.currentAmount));
  const [saved, setSaved] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => setAmount(String(goal.currentAmount)), 0); return () => window.clearTimeout(timer); }, [goal.currentAmount]);
  const percent = goalProgress(goal);
  function saveAmount() { onUpdate(Number(amount) || 0); setSaved(true); window.setTimeout(() => setSaved(false), 1500); }
  return <article className="app-goal-card lime">
    <div className="goal-card-head"><div><span>Цель</span><h3>{goal.title}</h3></div><strong>{percent}%</strong></div>
    <div className="app-progress"><span style={{ width: `${percent}%` }} /></div>
    <div className="goal-values"><strong>{formatMoney(goal.currentAmount)}</strong><span>из {formatMoney(goal.targetAmount)}</span></div>
    <div className="goal-update"><label><span>Уже накоплено</span><div><input min="0" max={goal.targetAmount} type="number" value={amount} onChange={(event) => setAmount(event.target.value)} /><b>₽</b></div></label><button onClick={saveAmount} aria-label="Сохранить накопленную сумму">{saved ? <Check /> : <Save />}</button></div>
    <p>{prediction}</p><small>Осталось: {formatMoney(goalRemaining(goal))}</small>
    <div className="goal-deadline"><span>Срок: <b>{new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(new Date(`${goal.deadline}T12:00:00`))}</b></span><button onClick={onDelete}><Trash2 />Удалить</button></div>
  </article>;
}

const challengeStatusLabel = { not_started: "Доступен", active: "Активен", completed: "Завершён", failed: "Провален" } as const;

export function ChallengeCard({ challenge, onStart, onComplete, onReset }: { challenge: MoneyChallenge; onStart: () => void; onComplete: () => void; onReset?: () => void }) {
  const progress = challengeProgress(challenge);
  const tone = getCategoryMeta(challenge.category).tone;
  const hasViolations = (challenge.violationsCount ?? 0) > 0;
  return <article className={`app-challenge-card ${challenge.status}`}>
    <div className="challenge-card-top"><span className={`app-icon ${tone}`}><CategoryIcon category={challenge.category} /></span><span className={`challenge-status ${challenge.status === "active" ? "active" : challenge.status === "completed" ? "done" : challenge.status === "failed" ? "failed" : ""}`}>{challengeStatusLabel[challenge.status]}</span></div>
    <h3>{challenge.title}</h3><p>{challenge.durationDays === 1 ? "Проверьте и отключите подписки, которыми больше не пользуетесь." : `Не тратьте деньги в категории «${challenge.category}» в течение ${challenge.durationDays} дней.`}</p>
    <div className="app-progress"><span style={{ width: `${progress}%` }} /></div><div className="challenge-progress"><span>{challengeDaysLabel(challenge)}</span><span>{progress}%</span></div>
    <div className="challenge-saving"><span>{challenge.status === "completed" ? "Сэкономлено до" : "Экономия до"}</span><strong>{formatMoney(challenge.estimatedSavings)}</strong></div>
    {challenge.status !== "not_started" && <div className={`challenge-violations ${hasViolations ? "danger" : ""}`}><span>Нарушений: {challenge.violationsCount ?? 0}</span>{challenge.failReason && <small>{challenge.failReason}</small>}</div>}
    {challenge.status === "not_started" ? <button onClick={onStart}><Play />Начать челлендж<ArrowRight /></button> :
      challenge.status === "failed" ? <button onClick={onReset ?? onStart}><Play />Попробовать снова<ArrowRight /></button> :
      challenge.status === "active" ? <button onClick={onComplete} disabled={hasViolations}><Check />Завершить досрочно<ArrowRight /></button> :
      <button onClick={onReset} disabled={!onReset}><Check />Сбросить</button>}
  </article>;
}
