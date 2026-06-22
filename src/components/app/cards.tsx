import {
  ArrowRight, BookOpen, Car, Coffee, Gamepad2, GraduationCap, Lightbulb, Package,
  Pizza, Play, ReceiptText, ShoppingBag, Trash2, TrendingUp,
} from "lucide-react";
import type { Challenge, Goal } from "../../data/app-data";
import { formatMoney } from "../../lib/expense-analytics";
import { categoryMeta, formatExpenseDate } from "../../lib/expense-analytics";
import type { DetectedLeak, Expense, ExpenseCategory } from "../../types/expense";

const categoryIcons: Record<ExpenseCategory, typeof Coffee> = {
  "Еда": ShoppingBag,
  "Доставка": Pizza,
  "Такси": Car,
  "Кофе": Coffee,
  "Маркетплейсы": Package,
  "Подписки": ReceiptText,
  "Развлечения": Gamepad2,
  "Учёба": GraduationCap,
  "Другое": BookOpen,
};

export function StatCard({ label, value, detail, tone = "default" }: { label: string; value: string; detail: string; tone?: "default" | "lime" | "cyan" | "violet" }) {
  return <article className={`app-stat-card ${tone}`}><span>{label}</span><strong>{value}</strong><small><TrendingUp />{detail}</small></article>;
}

export function ExpenseCard({ expense, onDelete }: { expense: Expense; onDelete?: (id: string) => void }) {
  const Icon = categoryIcons[expense.category];
  const title = expense.description || expense.category;
  return <article className="app-expense-card"><span className={`app-icon ${categoryMeta[expense.category].tone}`}><Icon /></span><div><strong>{title}</strong><small>{expense.category} · {formatExpenseDate(expense.date)}</small></div><b>−{formatMoney(expense.amount)}</b>{onDelete && <button className="delete-expense" onClick={() => onDelete(expense.id)} aria-label={`Удалить расход «${title}»`}><Trash2 /></button>}</article>;
}

export function LeakCard({ leak, featured = false }: { leak: DetectedLeak; featured?: boolean }) {
  const Icon = categoryIcons[leak.category];
  const tone = categoryMeta[leak.category].tone;
  return <article className={`app-leak-card ${featured ? "featured" : ""}`}>
    <div className="leak-card-head"><span className={`app-icon ${tone}`}><Icon /></span><div><small>Утечка · {leak.severity}</small><h3>{leak.category}</h3></div><strong>{formatMoney(leak.amount)}<small>/мес</small></strong></div>
    <p>{leak.reason}</p>
    <div className="saving-potential"><span>Можно сохранить 30%</span><strong>+{formatMoney(leak.saving)}</strong></div>
    <div className="recommendation"><Lightbulb /><p>{leak.recommendation}</p></div>
  </article>;
}

export function GoalCard({ goal }: { goal: Goal }) {
  const percent = Math.round((goal.saved / goal.target) * 100);
  return <article className={`app-goal-card ${goal.tone}`}>
    <div className="goal-card-head"><div><span>Цель</span><h3>{goal.title}</h3></div><strong>{percent}%</strong></div>
    <div className="app-progress"><span style={{ width: `${percent}%` }} /></div>
    <div className="goal-values"><strong>{formatMoney(goal.saved)}</strong><span>из {formatMoney(goal.target)}</span></div>
    <p>{goal.prediction}</p><small>{goal.boost}</small>
    <div className="goal-deadline">Плановый срок: <b>{goal.deadline}</b></div>
  </article>;
}

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const Icon = challenge.icon;
  return <article className="app-challenge-card">
    <div className="challenge-card-top"><span className={`app-icon ${challenge.tone}`}><Icon /></span><span className={`challenge-status ${challenge.status === "Активен" ? "active" : challenge.status === "Завершён" ? "done" : ""}`}>{challenge.status}</span></div>
    <h3>{challenge.title}</h3><p>{challenge.description}</p>
    <div className="app-progress"><span style={{ width: `${challenge.progress}%` }} /></div>
    <div className="challenge-progress"><span>{challenge.progressLabel}</span><span>{challenge.progress}%</span></div>
    <div className="challenge-saving"><span>Экономия до</span><strong>{formatMoney(challenge.saving)}</strong></div>
    <button disabled={challenge.status === "Завершён"}>{challenge.status === "Активен" ? "Продолжить" : challenge.status === "Завершён" ? "Завершено" : <><Play />Начать</>}<ArrowRight /></button>
  </article>;
}
