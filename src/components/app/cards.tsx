import { ArrowRight, Lightbulb, Play, TrendingUp } from "lucide-react";
import type { Challenge, Expense, Goal, Leak } from "../../data/app-data";
import { formatMoney } from "../../data/app-data";

export function StatCard({ label, value, detail, tone = "default" }: { label: string; value: string; detail: string; tone?: "default" | "lime" | "cyan" | "violet" }) {
  return <article className={`app-stat-card ${tone}`}><span>{label}</span><strong>{value}</strong><small><TrendingUp />{detail}</small></article>;
}

export function ExpenseCard({ expense }: { expense: Expense }) {
  const Icon = expense.icon;
  return <article className="app-expense-card"><span className={`app-icon ${expense.tone}`}><Icon /></span><div><strong>{expense.title}</strong><small>{expense.category} · {expense.date}, {expense.time}</small></div><b>−{formatMoney(expense.amount)}</b></article>;
}

export function LeakCard({ leak, featured = false }: { leak: Leak; featured?: boolean }) {
  const Icon = leak.icon;
  return <article className={`app-leak-card ${featured ? "featured" : ""}`}>
    <div className="leak-card-head"><span className={`app-icon ${leak.tone}`}><Icon /></span><div><small>Утечка · {leak.severity}</small><h3>{leak.title}</h3></div><strong>{formatMoney(leak.amount)}<small>/мес</small></strong></div>
    <p>{leak.reason}</p>
    <div className="saving-potential"><span>Можно сохранить</span><strong>+{formatMoney(leak.saving)}</strong></div>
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
