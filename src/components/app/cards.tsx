"use client";

import {
  ArrowRight, BookOpen, Car, Check, Coffee, Gamepad2, GraduationCap, Lightbulb, Package,
  Pizza, Play, ReceiptText, Save, ShoppingBag, Trash2, TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { challengeDaysLabel, challengeProgress } from "../../lib/challenge-utils";
import { goalProgress, goalRemaining } from "../../lib/goal-utils";
import { categoryMeta, formatExpenseDate, formatMoney } from "../../lib/expense-analytics";
import type { DetectedLeak, Expense, ExpenseCategory } from "../../types/expense";
import type { MoneyChallenge, SavingGoal } from "../../types/user-data";

const categoryIcons: Record<ExpenseCategory, typeof Coffee> = {
  "Еда": ShoppingBag, "Доставка": Pizza, "Такси": Car, "Кофе": Coffee, "Маркетплейсы": Package,
  "Подписки": ReceiptText, "Развлечения": Gamepad2, "Учёба": GraduationCap, "Другое": BookOpen,
};

export function StatCard({ label, value, detail, tone = "default" }: { label: string; value: string; detail: string; tone?: "default" | "lime" | "cyan" | "violet" }) {
  return <article className={`app-stat-card ${tone}`}><span>{label}</span><strong>{value}</strong><small><TrendingUp />{detail}</small></article>;
}

export function ExpenseCard({ expense, onDelete }: { expense: Expense; onDelete?: (id: string) => void }) {
  const Icon = categoryIcons[expense.category]; const title = expense.description || expense.category;
  return <article className="app-expense-card"><span className={`app-icon ${categoryMeta[expense.category].tone}`}><Icon /></span><div><strong>{title}</strong><small>{expense.category} · {formatExpenseDate(expense.date)}</small></div><b>−{formatMoney(expense.amount)}</b>{onDelete && <button className="delete-expense" onClick={() => onDelete(expense.id)} aria-label={`Удалить расход «${title}»`}><Trash2 /></button>}</article>;
}

export function LeakCard({ leak, featured = false }: { leak: DetectedLeak; featured?: boolean }) {
  const Icon = categoryIcons[leak.category]; const tone = categoryMeta[leak.category].tone;
  return <article className={`app-leak-card ${featured ? "featured" : ""}`}><div className="leak-card-head"><span className={`app-icon ${tone}`}><Icon /></span><div><small>Утечка · {leak.severity}</small><h3>{leak.category}</h3></div><strong>{formatMoney(leak.amount)}<small>/мес</small></strong></div><p>{leak.reason}</p><div className="saving-potential"><span>Можно сохранить 30%</span><strong>+{formatMoney(leak.saving)}</strong></div><div className="recommendation"><Lightbulb /><p>{leak.recommendation}</p></div></article>;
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

const challengeStatusLabel = { not_started: "Доступен", active: "Активен", completed: "Завершён", failed: "Не пройден" } as const;

export function ChallengeCard({ challenge, onStart, onComplete }: { challenge: MoneyChallenge; onStart: () => void; onComplete: () => void }) {
  const Icon = categoryIcons[challenge.category]; const progress = challengeProgress(challenge); const tone = categoryMeta[challenge.category].tone;
  return <article className="app-challenge-card">
    <div className="challenge-card-top"><span className={`app-icon ${tone}`}><Icon /></span><span className={`challenge-status ${challenge.status === "active" ? "active" : challenge.status === "completed" ? "done" : ""}`}>{challengeStatusLabel[challenge.status]}</span></div>
    <h3>{challenge.title}</h3><p>{challenge.durationDays === 1 ? "Найдите и отключите подписки, которыми больше не пользуетесь." : `Не тратьте деньги в категории «${challenge.category}» в течение ${challenge.durationDays} дней.`}</p>
    <div className="app-progress"><span style={{ width: `${progress}%` }} /></div><div className="challenge-progress"><span>{challengeDaysLabel(challenge)}</span><span>{progress}%</span></div>
    <div className="challenge-saving"><span>Экономия до</span><strong>{formatMoney(challenge.estimatedSavings)}</strong></div>
    {challenge.status === "not_started" || challenge.status === "failed" ? <button onClick={onStart}><Play />Начать челлендж<ArrowRight /></button> : challenge.status === "active" ? <button onClick={onComplete}><Check />Завершить<ArrowRight /></button> : <button disabled><Check />Завершено</button>}
  </article>;
}
