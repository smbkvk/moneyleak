"use client";

import { CalendarRange, Coffee, Lightbulb, Pizza, TrendingUp } from "lucide-react";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { buildCategoryGradient, formatMoney } from "../../../lib/expense-analytics";
import { useCategories } from "../../../store/categories-store";
import { useExpenses } from "../../../store/expenses-store";
import { useRecurringPayments } from "../../../store/recurring-store";
import { formatRecurringDate } from "../../../lib/recurring-utils";

export default function AnalyticsPage() {
  const { budgets } = useCategories();
  const { upcomingRecurringPayments, monthlyRecurringTotal } = useRecurringPayments();
  const { ready, expenses, totalSpentThisMonth, spendingByCategory, topCategory, dailySpendingTrend, weekendAverage, weekdayAverage } = useExpenses();
  const maxDaily = Math.max(...dailySpendingTrend.map((day) => day.amount), 1);
  const coffee = spendingByCategory.find((item) => item.category === "Кофе")?.amount ?? 0;
  const taxi = spendingByCategory.find((item) => item.category === "Такси")?.amount ?? 0;
  const insights: Array<{ title: string; text: string; tone: string; icon: typeof Coffee }> = [];
  if (topCategory) insights.push({ title: topCategory.category === "Доставка" ? "Больше всего денег уходит на доставку" : `Главная категория месяца — ${topCategory.category.toLocaleLowerCase("ru-RU")}`, text: `${topCategory.percent}% всех расходов — ${formatMoney(topCategory.amount)}.`, tone: "orange", icon: Pizza });
  if (weekendAverage > weekdayAverage && weekendAverage > 0) insights.push({ title: "По выходным траты выше обычного", text: `В среднем ${formatMoney(weekendAverage)} против ${formatMoney(weekdayAverage)} в будни.`, tone: "cyan", icon: TrendingUp });
  if (coffee > 3000) insights.push({ title: `Кофе кажется мелочью, но за месяц вышло ${formatMoney(coffee)}`, text: "Попробуйте два дня в неделю брать кофе с собой.", tone: "lime", icon: Coffee });
  if (taxi > 4000) insights.push({ title: "Такси стало заметной статьёй расходов", text: `За месяц потрачено ${formatMoney(taxi)}. Короткие поездки дают простой потенциал экономии.`, tone: "violet", icon: Lightbulb });
  budgets.forEach((budget) => {
    const spent = spendingByCategory.find((item) => item.category === budget.category)?.amount ?? 0;
    if (spent > budget.monthlyLimit) insights.push({ title: `Категория ${budget.category} вышла за лимит`, text: `Превышение на ${formatMoney(spent - budget.monthlyLimit)}.`, tone: "orange", icon: Lightbulb });
    else if (spent > budget.monthlyLimit * 0.8) insights.push({ title: `Лимит по категории ${budget.category} почти исчерпан`, text: `Использовано ${Math.round(spent / budget.monthlyLimit * 100)}% лимита.`, tone: "violet", icon: Lightbulb });
  });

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

      <section className="app-panel category-budgets-panel">
        <div className="app-section-head"><div><span>Лимиты</span><h2>Расходы против лимитов</h2></div></div>
        {budgets.length ? <div className="budget-progress-list">{budgets.map((budget) => {
          const spent = spendingByCategory.find((item) => item.category === budget.category)?.amount ?? 0;
          const percent = Math.min(140, Math.round(spent / budget.monthlyLimit * 100));
          const danger = spent > budget.monthlyLimit;
          const warning = !danger && spent > budget.monthlyLimit * 0.8;
          return <article key={budget.id} className={danger ? "danger" : warning ? "warning" : ""}><div><strong>{budget.category}</strong><span>{formatMoney(spent)} из {formatMoney(budget.monthlyLimit)}</span></div><div className="app-progress"><span style={{ width: `${Math.min(100, percent)}%` }} /></div><small>{danger ? `Превышен на ${formatMoney(spent - budget.monthlyLimit)}` : warning ? "Лимит почти исчерпан" : "В пределах лимита"}</small></article>;
        })}</div> : <div className="mini-empty">Лимиты можно добавить на странице категорий.</div>}
      </section>

      <section className="app-panel recurring-analytics-panel">
        <div className="app-section-head"><div><span>Плановые списания</span><h2>{formatMoney(monthlyRecurringTotal)}/мес</h2></div></div>
        <p className="review-panel-text">Регулярные платежи — это плановые списания. Они попадут в расходы после добавления списания.</p>
        {upcomingRecurringPayments.length ? <div className="recurring-mini-list">{upcomingRecurringPayments.slice(0, 4).map((payment) => <div key={payment.id}><strong>{payment.title}</strong><span>{formatMoney(payment.amount)} · {formatRecurringDate(payment.nextPaymentDate)}</span></div>)}</div> : <div className="mini-empty">Плановых списаний пока нет.</div>}
      </section>

      <section className="insights-section"><div className="app-section-head"><div><span>Что заметил MoneyLeak</span><h2>Простые выводы</h2></div></div>{insights.length ? <div className="insights-grid">{insights.map((insight) => { const Icon = insight.icon; return <article key={insight.title}><span className={`app-icon ${insight.tone}`}><Icon /></span><div><strong>{insight.title}</strong><p>{insight.text}</p></div></article>; })}</div> : <div className="app-panel positive-empty"><strong>Пока всё спокойно</strong><p>Добавьте больше расходов — выводы станут точнее и полезнее.</p></div>}</section>
    </div>
  );
}
