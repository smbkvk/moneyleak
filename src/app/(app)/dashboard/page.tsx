"use client";

import { ArrowRight, Crosshair, Settings2, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";
import { ExpenseCard, StatCard } from "../../../components/app/cards";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { challengeProgress } from "../../../lib/challenge-utils";
import { buildCategoryGradient, formatMoney, MONTHLY_BUDGET } from "../../../lib/expense-analytics";
import { goalProgress, predictGoal } from "../../../lib/goal-utils";
import { calculateMonthlyReview } from "../../../lib/monthly-review";
import { useChallenges } from "../../../store/challenges-store";
import { useExpenses } from "../../../store/expenses-store";
import { useGoals } from "../../../store/goals-store";
import { useProfile } from "../../../store/profile-store";

export default function DashboardPage() {
  const expenseData = useExpenses(); const { profile, ready: profileReady } = useProfile(); const { goals, ready: goalsReady } = useGoals(); const { challenges, ready: challengesReady } = useChallenges();
  const { expenses, totalSpentThisMonth, recentExpenses, spendingByCategory, detectedLeaks } = expenseData;
  if (!expenseData.ready || !profileReady || !goalsReady || !challengesReady) return <ExpenseLoadingState />;
  const budget = profile?.monthlyBudget ?? MONTHLY_BUDGET; const income = profile?.monthlyIncome ?? 0; const remaining = Math.max(0, budget - totalSpentThisMonth); const budgetPercent = budget ? Math.round(totalSpentThisMonth / budget * 100) : 0;
  const mainLeak = detectedLeaks[0] ?? null; const activeGoal = goals.find((goal) => goal.currentAmount < goal.targetAmount) ?? goals[0] ?? null; const activeChallenge = challenges.find((challenge) => challenge.status === "active") ?? null;
  const monthlyReview = calculateMonthlyReview({ analytics: expenseData, profile, monthlyBudget: budget, goals, challenges });
  const biggestInsight = monthlyReview.insights[0];
  let recommendation = "Явных утечек нет. Можно сфокусироваться на цели накопления.";
  if (mainLeak?.category === "Доставка") recommendation = "Доставка — главная утечка месяца. Попробуйте челлендж на 7 дней без доставки.";
  if (budgetPercent >= 80) recommendation = "Вы уже близко к месячному лимиту. Новые крупные покупки лучше отложить.";

  return <div className="dashboard-page app-page">
    {!profile && <section className="onboarding-cta"><span className="app-icon lime"><Settings2 /></span><div><small>Настройте MoneyLeak под себя</small><strong>Укажите доход, бюджет и финансовую цель</strong><p>Это займёт меньше минуты и сделает прогнозы точнее.</p></div><Link href="/onboarding">Начать <ArrowRight /></Link></section>}
    <section className="app-welcome-banner"><div><span>Добрый вечер{profile?.name ? `, ${profile.name}` : ""}</span><h2>{expenses.length ? <>Ваши финансы теперь <em>под контролем</em></> : <>Начните видеть деньги <em>яснее</em></>}</h2><p>{profile ? `Фокус: ${profile.mainGoal.toLocaleLowerCase("ru-RU")}.` : "Добавьте расходы или завершите настройку профиля."}</p></div><div className="welcome-score"><strong>{expenses.length ? Math.max(35, 100 - Math.round(totalSpentThisMonth / Math.max(budget, 1) * 60)) : "—"}</strong><span>финансовый<br />пульс</span></div></section>
    {!expenses.length && <section className="app-panel"><EmptyExpensesState compact /></section>}
    <section className="stats-grid"><StatCard label="Доход" value={formatMoney(income)} detail={profile ? "Из профиля" : "Заполните профиль"} tone="cyan" /><StatCard label="Бюджет" value={formatMoney(budget)} detail="Лимит на месяц" tone="violet" /><StatCard label="Потрачено" value={formatMoney(totalSpentThisMonth)} detail={`${Math.min(999, budgetPercent)}% бюджета`} /><StatCard label="Осталось" value={formatMoney(remaining)} detail="До месячного лимита" tone="lime" /></section>
    <div className="dashboard-main-grid">
      <section className="app-panel category-preview"><div className="app-section-head"><div><span>Расходы по категориям</span><h2>Куда уходят деньги</h2></div><Link href="/analytics">Подробнее <ArrowRight /></Link></div>{spendingByCategory.length ? <div className="category-visual"><div className="donut-chart" style={{ background: buildCategoryGradient(spendingByCategory) }}><div><strong>{formatMoney(totalSpentThisMonth)}</strong><span>всего</span></div></div><div className="category-list">{spendingByCategory.slice(0,5).map((item) => <div key={item.category}><i style={{ background: item.color }} /><span>{item.category}</span><b>{item.percent}%</b></div>)}</div></div> : <div className="mini-empty">Категории появятся после добавления расходов</div>}</section>
      <section className="app-panel dashboard-leak"><div className="app-section-head"><div><span>Главная утечка</span><h2>{mainLeak?.category ?? "Всё спокойно"}</h2></div><span className={`app-icon ${mainLeak ? "orange" : "lime"}`}><Crosshair /></span></div>{mainLeak ? <><strong>{formatMoney(mainLeak.amount)}<small> за месяц</small></strong><p>Потенциал экономии — <b>{formatMoney(mainLeak.saving)}</b>.</p><div className="leak-meter"><span style={{ width: "74%" }} /></div><Link href="/leaks">Все утечки <ArrowRight /></Link></> : <div className="positive-empty"><strong>Явных утечек нет</strong><p>Продолжайте следить за расходами — вы отлично справляетесь.</p></div>}</section>
    </div>
    <section className={`recommendation-card ${budgetPercent >= 80 ? "warning" : ""}`}><span className="app-icon violet"><Sparkles /></span><div><small>Рекомендация</small><strong>{recommendation}</strong></div>{mainLeak?.category === "Доставка" && <Link href="/challenges">Открыть челлендж <ArrowRight /></Link>}</section>
    <section className="review-preview-card">
      <span className="app-icon lime"><Sparkles /></span>
      <div><small>Финансовый разбор месяца</small><strong>{monthlyReview.healthScore.value}/100 · {monthlyReview.healthScore.status}</strong><p>{biggestInsight?.description ?? "Добавьте расходы, чтобы получить первый персональный вывод."}</p></div>
      <Link href="/review">Открыть разбор <ArrowRight /></Link>
    </section>
    <div className="dashboard-lower-grid">
      <section className="app-panel recent-expenses"><div className="app-section-head"><div><span>Последние операции</span><h2>Недавние расходы</h2></div><Link href="/expenses">Все расходы <ArrowRight /></Link></div>{recentExpenses.length ? <div>{recentExpenses.slice(0,4).map((expense) => <ExpenseCard key={expense.id} expense={expense} />)}</div> : <div className="mini-empty">Здесь появятся последние операции</div>}</section>
      <div className="dashboard-side-stack">
        <section className="app-panel dashboard-goal"><div className="app-section-head"><div><span>Активная цель</span><h2>{activeGoal?.title ?? "Цель не выбрана"}</h2></div><strong>{activeGoal ? goalProgress(activeGoal) : 0}%</strong></div>{activeGoal ? <><div className="app-progress"><span style={{ width: `${goalProgress(activeGoal)}%` }} /></div><div className="goal-values"><strong>{formatMoney(activeGoal.currentAmount)}</strong><span>из {formatMoney(activeGoal.targetAmount)}</span></div><p>{predictGoal(activeGoal, budget, totalSpentThisMonth)}</p></> : <div className="mini-empty">Добавьте цель и следите за прогрессом</div>}<Link href="/goals">Открыть цели <ArrowRight /></Link></section>
        {activeChallenge ? <Link className="challenge-banner" href="/challenges"><span className="app-icon violet"><Trophy /></span><div><small>Активный челлендж</small><strong>{activeChallenge.title}</strong><span>Прогресс: {challengeProgress(activeChallenge)}%</span></div><ArrowRight /></Link> : <Link className="challenge-banner" href="/challenges"><span className="app-icon violet"><Trophy /></span><div><small>Новый шаг</small><strong>Выберите челлендж</strong><span>Начните экономить без давления</span></div><ArrowRight /></Link>}
      </div>
    </div>
  </div>;
}
