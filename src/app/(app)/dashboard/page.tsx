"use client";

import { ArrowRight, Crosshair, Trophy } from "lucide-react";
import Link from "next/link";
import { ExpenseCard, StatCard } from "../../../components/app/cards";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { goals } from "../../../data/app-data";
import { buildCategoryGradient, formatMoney, MOCK_MONTHLY_INCOME, MONTHLY_BUDGET } from "../../../lib/expense-analytics";
import { useExpenses } from "../../../store/expenses-store";

export default function DashboardPage() {
  const { ready, expenses, totalSpentThisMonth, recentExpenses, spendingByCategory, detectedLeaks } = useExpenses();
  const goal = goals[0];
  const goalPercent = Math.round((goal.saved / goal.target) * 100);
  const mainLeak = detectedLeaks[0] ?? null;
  const remaining = Math.max(0, MONTHLY_BUDGET - totalSpentThisMonth);
  const totalPotentialSaving = detectedLeaks.reduce((sum, leak) => sum + leak.saving, 0);

  if (!ready) return <ExpenseLoadingState />;

  return (
    <div className="dashboard-page app-page">
      <section className="app-welcome-banner">
        <div><span>Добрый вечер, Алексей</span><h2>{expenses.length ? <>Ваши расходы теперь <em>под контролем</em></> : <>Начните видеть деньги <em>яснее</em></>}</h2><p>{expenses.length ? `В этом месяце учтено ${expenses.length} операций.` : "Добавьте первый расход или загрузите демо-данные."}</p></div>
        <div className="welcome-score"><strong>{expenses.length ? Math.max(35, 100 - Math.round(totalSpentThisMonth / 1000)) : "—"}</strong><span>финансовый<br />пульс</span></div>
      </section>

      {!expenses.length && <section className="app-panel"><EmptyExpensesState compact /></section>}

      <section className="stats-grid" aria-label="Финансовый обзор за месяц">
        <StatCard label="Доход" value={formatMoney(MOCK_MONTHLY_INCOME)} detail="Мок-значение" tone="cyan" />
        <StatCard label="Потрачено" value={formatMoney(totalSpentThisMonth)} detail={`${Math.min(100, Math.round(totalSpentThisMonth / MONTHLY_BUDGET * 100))}% бюджета`} />
        <StatCard label="Осталось" value={formatMoney(remaining)} detail={`Бюджет ${formatMoney(MONTHLY_BUDGET)}`} tone="lime" />
        <StatCard label="Можно сэкономить" value={formatMoney(totalPotentialSaving)} detail={`${detectedLeaks.length} утечек найдено`} tone="violet" />
      </section>

      <div className="dashboard-main-grid">
        <section className="app-panel category-preview">
          <div className="app-section-head"><div><span>Расходы по категориям</span><h2>Куда уходят деньги</h2></div><Link href="/analytics">Подробнее <ArrowRight /></Link></div>
          {spendingByCategory.length ? <div className="category-visual"><div className="donut-chart" style={{ background: buildCategoryGradient(spendingByCategory) }}><div><strong>{formatMoney(totalSpentThisMonth)}</strong><span>всего</span></div></div><div className="category-list">{spendingByCategory.slice(0, 5).map((item) => <div key={item.category}><i style={{ background: item.color }} /><span>{item.category}</span><b>{item.percent}%</b></div>)}</div></div> : <div className="mini-empty">Категории появятся после добавления расходов</div>}
        </section>

        <section className="app-panel dashboard-leak">
          <div className="app-section-head"><div><span>Главная утечка месяца</span><h2>{mainLeak?.category ?? "Всё спокойно"}</h2></div><span className={`app-icon ${mainLeak ? "orange" : "lime"}`}><Crosshair /></span></div>
          {mainLeak ? <><strong>{formatMoney(mainLeak.amount)}<small> за месяц</small></strong><p>Если снизить траты на 30%, можно сохранить <b>{formatMoney(mainLeak.saving)}</b>.</p><div className="leak-meter"><span style={{ width: "74%" }} /></div><Link href="/leaks">Разобраться с утечкой <ArrowRight /></Link></> : <div className="positive-empty"><strong>Явных утечек нет</strong><p>{expenses.length ? "Продолжайте следить за расходами — вы отлично справляетесь." : "Добавьте расходы, чтобы MoneyLeak смог найти повторяющиеся траты."}</p></div>}
        </section>
      </div>

      <div className="dashboard-lower-grid">
        <section className="app-panel recent-expenses">
          <div className="app-section-head"><div><span>Последние операции</span><h2>Недавние расходы</h2></div><Link href="/expenses">Все расходы <ArrowRight /></Link></div>
          {recentExpenses.length ? <div>{recentExpenses.slice(0, 4).map((expense) => <ExpenseCard key={expense.id} expense={expense} />)}</div> : <div className="mini-empty">Здесь появятся последние операции</div>}
        </section>

        <div className="dashboard-side-stack">
          <section className="app-panel dashboard-goal">
            <div className="app-section-head"><div><span>Ближайшая цель</span><h2>{goal.title}</h2></div><strong>{goalPercent}%</strong></div>
            <div className="app-progress"><span style={{ width: `${goalPercent}%` }} /></div>
            <div className="goal-values"><strong>{formatMoney(goal.saved)}</strong><span>из {formatMoney(goal.target)}</span></div>
            <p>При текущем темпе — ещё 4 месяца</p><Link href="/goals">Открыть цели <ArrowRight /></Link>
          </section>
          <Link className="challenge-banner" href="/challenges"><span className="app-icon violet"><Trophy /></span><div><small>Челлендж недели</small><strong>7 дней без доставки</strong><span>Экономия до 2 900 ₽</span></div><ArrowRight /></Link>
        </div>
      </div>
    </div>
  );
}
