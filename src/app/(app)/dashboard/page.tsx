"use client";

import { ArrowRight, CalendarClock, Crosshair, ListChecks, PiggyBank, Plus, Repeat, Settings2, Sparkles, Trophy, WalletCards } from "lucide-react";
import Link from "next/link";
import { ExpenseCard, StatCard } from "../../../components/app/cards";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { OPEN_EXPENSE_MODAL_EVENT, OPEN_INCOME_MODAL_EVENT } from "../../../components/app/app-shell";
import { challengeProgress } from "../../../lib/challenge-utils";
import { buildCategoryGradient, formatExpenseDate, formatMoney, MONTHLY_BUDGET } from "../../../lib/expense-analytics";
import { goalProgress, predictGoal } from "../../../lib/goal-utils";
import { calculateMonthlyReview } from "../../../lib/monthly-review";
import { formatRecurringDate } from "../../../lib/recurring-utils";
import { calculateSafeToSaveAmount } from "../../../lib/safe-to-save";
import { useCategories } from "../../../store/categories-store";
import { useChallenges } from "../../../store/challenges-store";
import { useExpenses } from "../../../store/expenses-store";
import { useGoals } from "../../../store/goals-store";
import { useIncomes } from "../../../store/incomes-store";
import { useProfile } from "../../../store/profile-store";
import { useRecurringPayments } from "../../../store/recurring-store";

export default function DashboardPage() {
  const expenseData = useExpenses();
  const incomeData = useIncomes();
  const { profile, ready: profileReady } = useProfile();
  const { goals, ready: goalsReady } = useGoals();
  const { challenges, ready: challengesReady } = useChallenges();
  const { budgets, expenseCategories } = useCategories();
  const { activeRecurringPayments, upcomingRecurringPayments, monthlyRecurringTotal, ready: recurringReady } = useRecurringPayments();
  const { expenses, totalSpentThisMonth, recentExpenses, spendingByCategory, detectedLeaks } = expenseData;
  const { totalIncomeThisMonth, recentIncomes } = incomeData;
  if (!expenseData.ready || !incomeData.ready || !profileReady || !goalsReady || !challengesReady || !recurringReady) return <ExpenseLoadingState />;

  const budget = profile?.monthlyBudget ?? MONTHLY_BUDGET;
  const remainingMoney = totalIncomeThisMonth - totalSpentThisMonth;
  const remainingBudget = budget - totalSpentThisMonth;
  const budgetPercent = budget ? Math.round(totalSpentThisMonth / budget * 100) : 0;
  const mainLeak = detectedLeaks[0] ?? null;
  const activeGoal = goals.find((goal) => goal.currentAmount < goal.targetAmount) ?? goals[0] ?? null;
  const activeChallenge = challenges.find((challenge) => challenge.status === "active") ?? null;
  const monthlyReview = calculateMonthlyReview({ analytics: expenseData, profile, monthlyBudget: budget, goals, challenges, totalIncomeThisMonth, monthlyRecurringTotal });
  const safeToSave = calculateSafeToSaveAmount({ totalIncomeThisMonth, totalSpentThisMonth, monthlyBudget: budget, activeRecurringPayments, categoryBudgets: budgets });
  const biggestInsight = monthlyReview.insights[0];
  const recentOperations = [
    ...recentExpenses.map((expense) => ({ id: `e-${expense.id}`, type: "expense" as const, date: expense.date, createdAt: expense.createdAt, title: expense.description || expense.category, category: expense.category, amount: -expense.amount })),
    ...recentIncomes.map((income) => ({ id: `i-${income.id}`, type: "income" as const, date: income.date, createdAt: income.createdAt, title: income.description || income.source, category: income.source, amount: income.amount })),
  ].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const setupItems = [
    { label: "Добавить доход", done: incomeData.incomes.length > 0, action: () => window.dispatchEvent(new Event(OPEN_INCOME_MODAL_EVENT)) },
    { label: "Добавить расход", done: expenses.length > 0, action: () => window.dispatchEvent(new Event(OPEN_EXPENSE_MODAL_EVENT)) },
    { label: "Создать цель", done: goals.length > 0, href: "/goals" },
    { label: "Настроить категории", done: budgets.length > 0 || expenseCategories.some((category) => !category.isDefault), href: "/categories" },
    { label: "Запустить челлендж", done: challenges.some((challenge) => challenge.status === "active" || challenge.status === "completed"), href: "/challenges" },
  ];
  const incompleteSetupItems = setupItems.filter((item) => !item.done);

  let recommendation = "Явных утечек нет. Можно сфокусироваться на цели накопления.";
  if (mainLeak?.category === "Доставка") recommendation = "Доставка — главная утечка месяца. Попробуйте челлендж на 7 дней без доставки.";
  if (budgetPercent >= 80) recommendation = "Вы уже близко к месячному лимиту. Новые крупные покупки лучше отложить.";
  if (totalIncomeThisMonth > 0 && totalSpentThisMonth > totalIncomeThisMonth) recommendation = "Расходы выше доходов. Стоит пересмотреть крупные траты и лимиты по категориям.";

  return <div className="dashboard-page app-page">
    {!profile && <section className="onboarding-cta"><span className="app-icon lime"><Settings2 /></span><div><small>Настройте MoneyLeak под себя</small><strong>Укажите ожидаемый доход, лимит и финансовую цель</strong><p>Реальные доходы можно добавлять отдельными поступлениями.</p></div><Link href="/onboarding">Начать <ArrowRight /></Link></section>}
    {incompleteSetupItems.length > 0 && <section className="first-steps-card"><div className="app-section-head"><div><span>Первые шаги</span><h2>Настройте MoneyLeak под себя</h2></div><strong>{setupItems.length - incompleteSetupItems.length}/{setupItems.length}</strong></div><div className="first-steps-list">{setupItems.map((item) => item.href ? <Link key={item.label} href={item.href} className={item.done ? "done" : ""}><span>{item.done ? "✓" : "•"}</span>{item.label}<ArrowRight /></Link> : <button key={item.label} type="button" className={item.done ? "done" : ""} onClick={item.action}><span>{item.done ? "✓" : "•"}</span>{item.label}<ArrowRight /></button>)}</div></section>}
    <section className="app-welcome-banner"><div><span>Добрый день{profile?.name ? `, ${profile.name}` : ""}</span><h2>{expenses.length || totalIncomeThisMonth ? <>Финансы стали <em>понятнее</em></> : <>Начните видеть деньги <em>яснее</em></>}</h2><p>{profile ? `Фокус: ${profile.mainGoal.toLocaleLowerCase("ru-RU")}.` : "Добавьте доходы, расходы или завершите настройку профиля."}</p></div><div className="welcome-score"><strong>{monthlyReview.healthScore.value}</strong><span>финансовый<br />пульс</span></div></section>
    {!expenses.length && !totalIncomeThisMonth && <section className="app-panel"><EmptyExpensesState compact /></section>}

    <section className="dashboard-actions">
      <button onClick={() => window.dispatchEvent(new Event(OPEN_EXPENSE_MODAL_EVENT))}><Plus />Добавить расход</button>
      <button onClick={() => window.dispatchEvent(new Event(OPEN_INCOME_MODAL_EVENT))}><WalletCards />Добавить доход</button>
      <Link href="/operations"><ListChecks />Все операции</Link>
      <Link href="/goals"><PiggyBank />Добавить цель</Link>
      <Link href="/recurring"><Repeat />Регулярный платёж</Link>
    </section>

    <section className="stats-grid">
      <StatCard label="Доход за месяц" value={formatMoney(totalIncomeThisMonth)} detail={totalIncomeThisMonth ? "По операциям дохода" : "Добавьте поступление"} tone="cyan" />
      <StatCard label="Потрачено" value={formatMoney(totalSpentThisMonth)} detail={`${Math.min(999, budgetPercent)}% лимита`} />
      <StatCard label="Остаток денег" value={formatMoney(remainingMoney)} detail="Доход минус расходы" tone={remainingMoney >= 0 ? "lime" : "violet"} />
      <StatCard label="Остаток лимита" value={formatMoney(remainingBudget)} detail={`Лимит: ${formatMoney(budget)}`} tone="lime" />
    </section>

    <div className="dashboard-main-grid">
      <section className="app-panel category-preview"><div className="app-section-head"><div><span>Расходы по категориям</span><h2>Куда уходят деньги</h2></div><Link href="/analytics">Подробнее <ArrowRight /></Link></div>{spendingByCategory.length ? <div className="category-visual"><div className="donut-chart" style={{ background: buildCategoryGradient(spendingByCategory) }}><div><strong>{formatMoney(totalSpentThisMonth)}</strong><span>всего</span></div></div><div className="category-list">{spendingByCategory.slice(0,5).map((item) => <div key={item.category}><i style={{ background: item.color }} /><span>{item.category}</span><b>{item.percent}%</b></div>)}</div></div> : <div className="mini-empty">Категории появятся после добавления расходов</div>}</section>
      <section className="app-panel dashboard-leak"><div className="app-section-head"><div><span>Главная утечка</span><h2>{mainLeak?.category ?? "Всё спокойно"}</h2></div><span className={`app-icon ${mainLeak ? "orange" : "lime"}`}><Crosshair /></span></div>{mainLeak ? <><strong>{formatMoney(mainLeak.amount)}<small> за месяц</small></strong><p>Потенциал экономии — <b>{formatMoney(mainLeak.saving)}</b>.</p><div className="leak-meter"><span style={{ width: "74%" }} /></div><Link href="/leaks">Все утечки <ArrowRight /></Link></> : <div className="positive-empty"><strong>Явных утечек нет</strong><p>Продолжайте следить за расходами — вы отлично справляетесь.</p></div>}</section>
    </div>

    <section className={`recommendation-card ${budgetPercent >= 80 ? "warning" : ""}`}><span className="app-icon violet"><Sparkles /></span><div><small>Рекомендация</small><strong>{recommendation}</strong></div>{mainLeak?.category === "Доставка" && <Link href="/challenges">Открыть челлендж <ArrowRight /></Link>}</section>
    <section className="recommendation-card safe-save-card"><span className="app-icon lime"><PiggyBank /></span><div><small>Можно отложить</small><strong>{safeToSave.message}</strong><p>Учли доходы, расходы, месячный лимит и ближайшие регулярные списания.</p></div><Link href="/goals">{goals.length ? "Отложить в цель" : "Добавить цель"} <ArrowRight /></Link></section>
    <section className="review-preview-card"><span className="app-icon lime"><Sparkles /></span><div><small>Финансовый разбор месяца</small><strong>{monthlyReview.healthScore.value}/100 · {monthlyReview.healthScore.status}</strong><p>{biggestInsight?.description ?? "Добавьте доходы и расходы, чтобы получить первый персональный вывод."}</p></div><Link href="/review">Открыть разбор <ArrowRight /></Link></section>

    <div className="dashboard-lower-grid">
      <section className="app-panel recent-expenses"><div className="app-section-head"><div><span>Последние операции</span><h2>Расходы и доходы</h2></div><Link href="/expenses">Расходы <ArrowRight /></Link></div>{recentOperations.length ? <div>{recentOperations.map((operation) => operation.type === "expense" ? <ExpenseCard key={operation.id} expense={{ id: operation.id, amount: Math.abs(operation.amount), category: operation.category, description: operation.title, date: operation.date, createdAt: operation.createdAt }} /> : <article key={operation.id} className="app-expense-card income-card"><span className="app-icon lime">+</span><div><strong>{operation.title}</strong><small>{operation.category} · {formatExpenseDate(operation.date)}</small></div><b>+{formatMoney(operation.amount)}</b></article>)}</div> : <div className="mini-empty">Здесь появятся последние операции</div>}</section>
      <div className="dashboard-side-stack">
        <section className="app-panel dashboard-goal"><div className="app-section-head"><div><span>Активная цель</span><h2>{activeGoal?.title ?? "Цель не выбрана"}</h2></div><strong>{activeGoal ? goalProgress(activeGoal) : 0}%</strong></div>{activeGoal ? <><div className="app-progress"><span style={{ width: `${goalProgress(activeGoal)}%` }} /></div><div className="goal-values"><strong>{formatMoney(activeGoal.currentAmount)}</strong><span>из {formatMoney(activeGoal.targetAmount)}</span></div><p>{predictGoal(activeGoal, budget, totalSpentThisMonth)}</p></> : <div className="mini-empty">Добавьте цель и следите за прогрессом</div>}<Link href="/goals">Открыть цели <ArrowRight /></Link></section>
        <section className="app-panel recurring-preview"><div className="app-section-head"><div><span>Ближайшие списания</span><h2>{formatMoney(monthlyRecurringTotal)}/мес</h2></div><span className="app-icon cyan"><CalendarClock /></span></div>{upcomingRecurringPayments.length ? <div className="recurring-mini-list">{upcomingRecurringPayments.slice(0, 3).map((payment) => <div key={payment.id}><strong>{payment.title}</strong><span>{formatMoney(payment.amount)} · {formatRecurringDate(payment.nextPaymentDate)}</span></div>)}</div> : <div className="mini-empty">Регулярных платежей пока нет</div>}<Link href="/recurring">{upcomingRecurringPayments.length ? "Управлять платежами" : "Добавить регулярный платёж"} <ArrowRight /></Link></section>
        {activeChallenge ? <Link className="challenge-banner" href="/challenges"><span className="app-icon violet"><Trophy /></span><div><small>Активный челлендж</small><strong>{activeChallenge.title}</strong><span>Прогресс: {challengeProgress(activeChallenge)}%</span></div><ArrowRight /></Link> : <Link className="challenge-banner" href="/challenges"><span className="app-icon violet"><Trophy /></span><div><small>Новый шаг</small><strong>Выберите челлендж</strong><span>Начните экономить без давления</span></div><ArrowRight /></Link>}
      </div>
    </div>
  </div>;
}
