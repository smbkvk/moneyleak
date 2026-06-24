"use client";

import { ArrowRight, BadgeCheck, Copy, Flag, Lightbulb, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useMemo, useState } from "react";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { buildCategoryGradient, formatMoney, MONTHLY_BUDGET } from "../../../lib/expense-analytics";
import { calculateMonthlyReview } from "../../../lib/monthly-review";
import { calculateSafeToSaveAmount } from "../../../lib/safe-to-save";
import { useCategories } from "../../../store/categories-store";
import { useChallenges } from "../../../store/challenges-store";
import { useExpenses } from "../../../store/expenses-store";
import { useGoals } from "../../../store/goals-store";
import { useIncomes } from "../../../store/incomes-store";
import { useProfile } from "../../../store/profile-store";
import { useRecurringPayments } from "../../../store/recurring-store";
import type { FinancialInsight } from "../../../types/review";

const severityLabel: Record<FinancialInsight["severity"], string> = {
  good: "Хорошо",
  warning: "Внимание",
  danger: "Риск",
  neutral: "Заметка",
};

function currentMonthLabel() {
  return new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(new Date());
}

export default function ReviewPage() {
  const expenseData = useExpenses();
  const { totalIncomeThisMonth, ready: incomesReady } = useIncomes();
  const { budgets } = useCategories();
  const { activeRecurringPayments, monthlyRecurringTotal, ready: recurringReady } = useRecurringPayments();
  const { profile, ready: profileReady } = useProfile();
  const { goals, ready: goalsReady } = useGoals();
  const { challenges, ready: challengesReady } = useChallenges();
  const [copied, setCopied] = useState(false);
  const budget = profile?.monthlyBudget ?? MONTHLY_BUDGET;
  const review = useMemo(() => calculateMonthlyReview({
    analytics: expenseData,
    profile,
    monthlyBudget: budget,
    totalIncomeThisMonth,
    goals,
    challenges,
    categoryBudgets: budgets,
    monthlyRecurringTotal,
  }), [budgets, challenges, expenseData, goals, monthlyRecurringTotal, profile, budget, totalIncomeThisMonth]);
  const safeToSave = useMemo(() => calculateSafeToSaveAmount({
    totalIncomeThisMonth,
    totalSpentThisMonth: expenseData.totalSpentThisMonth,
    monthlyBudget: budget,
    activeRecurringPayments,
    categoryBudgets: budgets,
  }), [activeRecurringPayments, budget, budgets, expenseData.totalSpentThisMonth, totalIncomeThisMonth]);

  if (!expenseData.ready || !incomesReady || !profileReady || !goalsReady || !challengesReady || !recurringReady) return <ExpenseLoadingState />;

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(review.shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  if (!expenseData.monthlyExpenses.length && !totalIncomeThisMonth) {
    return <div className="review-page app-page"><section className="review-hero"><div><span>Финразбор</span><h2>MoneyLeak ждёт первые данные</h2><p>Пока мало данных для разбора. Добавьте доход и несколько расходов, и MoneyLeak покажет первые выводы.</p></div><Sparkles /></section><section className="app-panel"><EmptyExpensesState compact /></section></div>;
  }

  return (
    <div className="review-page app-page">
      <section className="review-hero"><div><span>Финансовый разбор месяца</span><h2>Вот что MoneyLeak понял о ваших деньгах</h2><p>Это не AI — пока честная rule-based аналитика по вашим операциям, лимитам, целям и челленджам.</p></div><div className="review-hero-score"><strong>{review.healthScore.value}</strong><span>{review.healthScore.status}</span></div></section>

      <section className="review-section">
        <div className="app-section-head"><div><span>Итоги месяца</span><h2>Короткая сводка</h2></div><strong>{currentMonthLabel()}</strong></div>
        <div className="review-summary-grid">
          <article><span>Доход за месяц</span><strong>{formatMoney(review.totalIncomeThisMonth)}</strong></article>
          <article><span>Потрачено</span><strong>{formatMoney(review.spentThisMonth)}</strong></article>
          <article><span>Остаток денег</span><strong className={review.remainingMoney < 0 ? "danger-text" : ""}>{formatMoney(review.remainingMoney)}</strong></article>
          <article><span>Остаток лимита</span><strong className={review.remainingBudget < 0 ? "danger-text" : ""}>{formatMoney(review.remainingBudget)}</strong></article>
          <article><span>Бюджет использован</span><strong>{Math.min(999, review.budgetUsagePercent)}%</strong></article>
          <article><span>Потенциальная экономия</span><strong className="lime-text">{formatMoney(review.potentialSavings)}</strong></article>
          <article><span>Регулярные платежи</span><strong>{formatMoney(monthlyRecurringTotal)}</strong></article>
        </div>
      </section>

      <section className="review-health-card"><div className="health-ring" style={{ "--score": `${review.healthScore.value}%` } as CSSProperties}><div><strong>{review.healthScore.value}</strong><span>/100</span></div></div><div><span>Финансовое здоровье</span><h2>{review.healthScore.status}</h2><p>{review.healthScore.explanation}</p><div className="review-progress"><span style={{ width: `${review.healthScore.value}%` }} /></div></div></section>

      <section className="review-goal-impact">
        <span className="app-icon lime"><Flag /></span>
        <div><small>Сколько можно отложить</small><h2>{safeToSave.recommendedAmount > 0 ? formatMoney(safeToSave.recommendedAmount) : "Пока лучше не откладывать"}</h2><p>{safeToSave.message}</p><p>Расчёт: свободные деньги и остаток лимита минус ближайшие регулярные списания на 14 дней ({formatMoney(safeToSave.upcomingRecurringTotal)}).</p></div>
        <Link href="/goals">Цели <ArrowRight /></Link>
      </section>

      <section className="review-two-column">
        <div className="app-panel"><div className="app-section-head"><div><span>Структура</span><h2>Куда ушли деньги</h2></div></div><div className="category-visual review-category-visual"><div className="donut-chart" style={{ background: buildCategoryGradient(expenseData.spendingByCategory) }}><div><strong>{formatMoney(expenseData.totalSpentThisMonth)}</strong><span>всего</span></div></div><div className="category-list">{expenseData.spendingByCategory.slice(0, 5).map((item) => <div key={item.category}><i style={{ background: item.color }} /><span>{item.category}</span><b>{item.percent}%</b></div>)}</div></div></div>
        <div className="app-panel"><div className="app-section-head"><div><span>Утечки</span><h2>{review.biggestLeakName === "нет явной утечки" ? "Явных утечек нет" : review.biggestLeakName}</h2></div></div><p className="review-panel-text">{review.potentialSavings > 0 ? `Если сократить найденные утечки на 30%, можно сохранить около ${formatMoney(review.potentialSavings)}.` : "В этом месяце траты выглядят аккуратно. Продолжайте следить за привычками."}</p><Link className="review-inline-link" href="/leaks">Открыть утечки <ArrowRight /></Link></div>
      </section>

      <section className="review-section"><div className="app-section-head"><div><span>Персональные выводы</span><h2>Что заметно по привычкам</h2></div></div><div className="review-insights-grid">{review.insights.map((insight) => <article className={`review-insight ${insight.severity}`} key={`${insight.title}-${insight.category ?? "common"}`}><div><Lightbulb /><span>{severityLabel[insight.severity]}</span></div><h3>{insight.title}</h3><p>{insight.description}</p>{insight.category && <small>{insight.category}</small>}</article>)}</div></section>

      <section className="review-section"><div className="app-section-head"><div><span>Что сделать дальше</span><h2>Рекомендации</h2></div></div><div className="review-recommendations">{review.recommendations.map((recommendation) => <article key={recommendation.title}><span className="app-icon lime"><Target /></span><div><h3>{recommendation.title}</h3><p>{recommendation.description}</p><small>{recommendation.expectedEffect}</small></div>{recommendation.href && <Link href={recommendation.href}>Открыть <ArrowRight /></Link>}</article>)}</div></section>

      <section className="review-goal-impact"><span className="app-icon cyan"><Flag /></span><div><small>Как траты влияют на цели</small><h2>{review.goalImpact.hasGoals ? review.goalImpact.goalTitle : "Цель пока не добавлена"}</h2>{review.goalImpact.hasGoals ? <><p>Осталось накопить: <b>{formatMoney(review.goalImpact.remainingAmount ?? 0)}</b>. Возможная экономия по лимиту: <b>{formatMoney(review.goalImpact.possibleMonthlySavings)}</b>.</p><p>{review.goalImpact.prediction}</p>{review.goalImpact.leakAcceleration && <p>{review.goalImpact.leakAcceleration}</p>}</> : <p>Добавьте финансовую цель, чтобы MoneyLeak показывал влияние расходов на накопления.</p>}</div><Link href="/goals">Цели <ArrowRight /></Link></section>

      <section className="monthly-share-card"><div className="share-card-top"><span><BadgeCheck /> Карточка месяца</span><strong>{currentMonthLabel()}</strong></div><h2>{review.sharePhrase}</h2><div className="share-card-stats"><div><span>Доход</span><strong>{formatMoney(review.totalIncomeThisMonth)}</strong></div><div><span>Потрачено</span><strong>{formatMoney(review.spentThisMonth)}</strong></div><div><span>Здоровье</span><strong>{review.healthScore.value}/100</strong></div></div><button onClick={copyReport}><Copy />{copied ? "Отчёт скопирован." : "Скопировать текст отчёта"}</button></section>
      {copied && <div className="app-toast" role="status">✓ Отчёт скопирован.</div>}
    </div>
  );
}
