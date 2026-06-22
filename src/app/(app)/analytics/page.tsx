"use client";

import { CalendarRange, Coffee, Lightbulb, Pizza, TrendingUp } from "lucide-react";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { buildCategoryGradient, formatMoney } from "../../../lib/expense-analytics";
import { useExpenses } from "../../../store/expenses-store";

export default function AnalyticsPage() {
  const { ready, expenses, totalSpentThisMonth, spendingByCategory, topCategory, dailySpendingTrend, weekendAverage, weekdayAverage } = useExpenses();
  const maxDaily = Math.max(...dailySpendingTrend.map((day) => day.amount), 1);
  const coffee = spendingByCategory.find((item) => item.category === "Кофе")?.amount ?? 0;
  const taxi = spendingByCategory.find((item) => item.category === "Такси")?.amount ?? 0;
  const insights: Array<{ title: string; text: string; tone: string; icon: typeof Coffee }> = [];
  if (topCategory) insights.push({ title: topCategory.category === "Доставка" ? "Больше всего денег уходит на доставку" : `Главная категория месяца — ${topCategory.category.toLocaleLowerCase("ru-RU")}`, text: `${topCategory.percent}% всех расходов — ${formatMoney(topCategory.amount)}.`, tone: "orange", icon: Pizza });
  if (weekendAverage > weekdayAverage && weekendAverage > 0) insights.push({ title: "По выходным траты выше обычного", text: `В среднем ${formatMoney(weekendAverage)} против ${formatMoney(weekdayAverage)} в будни.`, tone: "cyan", icon: TrendingUp });
  if (coffee > 3000) insights.push({ title: `Кофе кажется мелочью, но за месяц вышло ${formatMoney(coffee)}`, text: "Попробуйте два дня в неделю брать кофе с собой.", tone: "lime", icon: Coffee });
  if (taxi > 4000) insights.push({ title: "Такси стало заметной статьёй расходов", text: `За месяц потрачено ${formatMoney(taxi)}. Короткие поездки дают самый простой потенциал экономии.`, tone: "violet", icon: Lightbulb });

  if (!ready) return <ExpenseLoadingState />;

  return (
    <div className="analytics-page app-page">
      <section className="analytics-highlight"><div><span>Расходы за текущий месяц</span><strong>{formatMoney(totalSpentThisMonth)}</strong><small>{expenses.length ? `${expenses.length} операций учтено` : "Ждём первую операцию"}</small></div><TrendingUp /></section>
      {!expenses.length && <section className="app-panel"><EmptyExpensesState compact /></section>}

      <div className="analytics-grid">
        <section className="app-panel analytics-breakdown">
          <div className="app-section-head"><div><span>Структура расходов</span><h2>По категориям</h2></div><button><CalendarRange />Текущий месяц</button></div>
          {spendingByCategory.length ? <div className="analytics-donut-row"><div className="donut-chart large" style={{ background: buildCategoryGradient(spendingByCategory) }}><div><strong>{formatMoney(totalSpentThisMonth)}</strong><span>100% расходов</span></div></div><div className="analytics-legend">{spendingByCategory.map((item) => <div key={item.category}><i style={{ background: item.color }} /><span>{item.category}<small>{formatMoney(item.amount)}</small></span><b>{item.percent}%</b></div>)}</div></div> : <div className="mini-empty tall">Нет данных для диаграммы</div>}
        </section>

        <section className="app-panel trend-panel">
          <div className="app-section-head"><div><span>Последние 14 дней</span><h2>Динамика по дням</h2></div><strong>{dailySpendingTrend.filter((day) => day.amount > 0).length} дней с тратами</strong></div>
          <div className="daily-chart" aria-label="График ежедневных расходов">{dailySpendingTrend.map((day) => <div key={day.date}><span style={{ height: `${day.amount ? Math.max(5, day.amount / maxDaily * 100) : 2}%` }} className={day.isWeekend ? "weekend" : ""} title={`${day.label}: ${formatMoney(day.amount)}`} /><small>{day.label}</small></div>)}</div>
          <div className="chart-caption"><span>{dailySpendingTrend[0]?.label} число</span><span>Сегодня</span></div>
        </section>
      </div>

      <section className="app-panel top-categories"><div className="app-section-head"><div><span>Лидеры месяца</span><h2>Топ категорий</h2></div></div>{spendingByCategory.length ? <div className="top-category-grid">{spendingByCategory.slice(0, 3).map((item, index) => <article key={item.category}><span>0{index + 1}</span><div><strong>{item.category}</strong><small>{formatMoney(item.amount)}</small></div><b>{item.percent}%</b></article>)}</div> : <div className="mini-empty">Топ появится после добавления расходов</div>}</section>

      <section className="insights-section"><div className="app-section-head"><div><span>Что заметил MoneyLeak</span><h2>Простые выводы</h2></div></div>{insights.length ? <div className="insights-grid">{insights.map((insight) => { const Icon = insight.icon; return <article key={insight.title}><span className={`app-icon ${insight.tone}`}><Icon /></span><div><strong>{insight.title}</strong><p>{insight.text}</p></div></article>; })}</div> : <div className="app-panel positive-empty"><strong>Пока всё спокойно</strong><p>Добавьте больше расходов — выводы станут точнее и полезнее.</p></div>}</section>
    </div>
  );
}
