"use client";

import { CalendarRange, Coffee, Lightbulb, Pizza, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { buildCategoryGradient, formatExpenseDate, formatMoney, getCategoryMeta, monthKey } from "../../../lib/expense-analytics";
import { formatRecurringDate } from "../../../lib/recurring-utils";
import { useCategories } from "../../../store/categories-store";
import { useExpenses } from "../../../store/expenses-store";
import { useIncomes } from "../../../store/incomes-store";
import { useRecurringPayments } from "../../../store/recurring-store";
import type { Expense } from "../../../types/expense";

function monthDate(month: string, day = 1) {
  return new Date(`${month}-${String(day).padStart(2, "0")}T12:00:00`);
}

function daysInMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber, 0).getDate();
}

function dayLabel(dateKey: string) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" }).format(new Date(`${dateKey}T12:00:00`));
}

function weekdayLabel(dateKey: string) {
  return new Intl.DateTimeFormat("ru-RU", { weekday: "long" }).format(new Date(`${dateKey}T12:00:00`));
}

function topCategoryForDay(expenses: Expense[]) {
  const totals = new Map<string, number>();
  expenses.forEach((expense) => totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount));
  return Array.from(totals.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Нет трат";
}

export default function AnalyticsPage() {
  const { budgets } = useCategories();
  const { upcomingRecurringPayments, monthlyRecurringTotal } = useRecurringPayments();
  const { ready: expensesReady, expenses } = useExpenses();
  const { ready: incomesReady, incomes } = useIncomes();
  const [selectedMonth, setSelectedMonth] = useState(monthKey());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const analytics = useMemo(() => {
    const monthlyExpenses = expenses.filter((expense) => expense.date.startsWith(selectedMonth));
    const monthlyIncomes = incomes.filter((income) => income.date.startsWith(selectedMonth));
    const totalSpent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalIncome = monthlyIncomes.reduce((sum, income) => sum + income.amount, 0);
    const daysCount = daysInMonth(selectedMonth);
    const days = Array.from({ length: daysCount }, (_, index) => {
      const key = `${selectedMonth}-${String(index + 1).padStart(2, "0")}`;
      const dayExpenses = monthlyExpenses.filter((expense) => expense.date === key);
      return {
        date: key,
        label: dayLabel(key),
        amount: dayExpenses.reduce((sum, expense) => sum + expense.amount, 0),
        count: dayExpenses.length,
        topCategory: topCategoryForDay(dayExpenses),
      };
    });
    const categoryTotals = Array.from(monthlyExpenses.reduce<Map<string, number>>((map, expense) => {
      map.set(expense.category, (map.get(expense.category) ?? 0) + expense.amount);
      return map;
    }, new Map()).entries()).map(([category, amount]) => {
      const meta = getCategoryMeta(category);
      return { category, amount, percent: totalSpent ? Math.round(amount / totalSpent * 100) : 0, color: meta.color };
    }).sort((a, b) => b.amount - a.amount);
    const categoryCounts = Array.from(monthlyExpenses.reduce<Map<string, number>>((map, expense) => {
      map.set(expense.category, (map.get(expense.category) ?? 0) + 1);
      return map;
    }, new Map()).entries()).sort((a, b) => b[1] - a[1]);
    const mostExpensiveDay = [...days].sort((a, b) => b.amount - a.amount)[0] ?? null;
    const biggestExpense = [...monthlyExpenses].sort((a, b) => b.amount - a.amount)[0] ?? null;
    const weekdayTotals = monthlyExpenses.reduce<Record<string, number>>((acc, expense) => {
      const label = weekdayLabel(expense.date);
      acc[label] = (acc[label] ?? 0) + expense.amount;
      return acc;
    }, {});
    const topWeekday = Object.entries(weekdayTotals).sort((a, b) => b[1] - a[1])[0] ?? null;
    return {
      monthlyExpenses,
      monthlyIncomes,
      totalSpent,
      totalIncome,
      days,
      categoryTotals,
      topCategory: categoryTotals[0] ?? null,
      mostFrequentCategory: categoryCounts[0]?.[0] ?? "Нет данных",
      averagePerDay: daysCount ? totalSpent / daysCount : 0,
      averageCheck: monthlyExpenses.length ? totalSpent / monthlyExpenses.length : 0,
      mostExpensiveDay,
      biggestExpense,
      topWeekday,
    };
  }, [expenses, incomes, selectedMonth]);

  const selectedDayData = analytics.days.find((day) => day.date === selectedDay) ?? analytics.days.find((day) => day.amount > 0) ?? analytics.days[0];
  const maxDaily = Math.max(...analytics.days.map((day) => day.amount), 1);
  const coffee = analytics.categoryTotals.find((item) => item.category === "Кофе")?.amount ?? 0;
  const taxi = analytics.categoryTotals.find((item) => item.category === "Такси")?.amount ?? 0;
  const insights: Array<{ title: string; text: string; tone: string; icon: typeof Coffee }> = [];
  if (analytics.topCategory) insights.push({ title: analytics.topCategory.category === "Доставка" ? "Больше всего денег уходит на доставку" : `Главная категория месяца — ${analytics.topCategory.category.toLocaleLowerCase("ru-RU")}`, text: `${analytics.topCategory.percent}% всех расходов — ${formatMoney(analytics.topCategory.amount)}.`, tone: "orange", icon: Pizza });
  if (coffee > 3000) insights.push({ title: `Кофе кажется мелочью, но за месяц вышло ${formatMoney(coffee)}`, text: "Попробуйте два дня в неделю брать кофе с собой.", tone: "lime", icon: Coffee });
  if (taxi > 4000) insights.push({ title: "Такси стало заметной статьёй расходов", text: `За месяц потрачено ${formatMoney(taxi)}. Короткие поездки дают простой потенциал экономии.`, tone: "violet", icon: Lightbulb });
  budgets.forEach((budget) => {
    const spent = analytics.categoryTotals.find((item) => item.category === budget.category)?.amount ?? 0;
    if (spent > budget.monthlyLimit) insights.push({ title: `Категория ${budget.category} вышла за лимит`, text: `Превышение на ${formatMoney(spent - budget.monthlyLimit)}.`, tone: "orange", icon: Lightbulb });
  });

  if (!expensesReady || !incomesReady) return <ExpenseLoadingState />;

  return (
    <div className="analytics-page app-page">
      <section className="analytics-highlight"><div><span>Аналитика за месяц</span><strong>{formatMoney(analytics.totalSpent)}</strong><small>{analytics.monthlyExpenses.length ? `${analytics.monthlyExpenses.length} операций учтено` : "Ждём первую операцию"}</small></div><TrendingUp /></section>
      {!expenses.length && <section className="app-panel"><EmptyExpensesState compact /></section>}

      <section className="transaction-filters">
        <label><span>Месяц анализа</span><input type="month" value={selectedMonth} onChange={(event) => { setSelectedMonth(event.target.value); setSelectedDay(null); }} /></label>
      </section>

      <section className="leaks-summary-row">
        <article><span>Средний расход в день</span><strong>{formatMoney(analytics.averagePerDay)}</strong></article>
        <article><span>Средний чек</span><strong>{formatMoney(analytics.averageCheck)}</strong></article>
        <article><span>Операций</span><strong>{analytics.monthlyExpenses.length}</strong></article>
      </section>

      <section className="leaks-summary-row">
        <article><span>Самый дорогой день</span><strong>{analytics.mostExpensiveDay?.amount ? dayLabel(analytics.mostExpensiveDay.date) : "Нет данных"}</strong><small>{formatMoney(analytics.mostExpensiveDay?.amount ?? 0)}</small></article>
        <article><span>Частая категория</span><strong>{analytics.mostFrequentCategory}</strong></article>
        <article><span>Крупная трата</span><strong>{analytics.biggestExpense ? formatMoney(analytics.biggestExpense.amount) : "0 ₽"}</strong><small>{analytics.biggestExpense?.category ?? "Нет данных"}</small></article>
      </section>

      <div className="analytics-grid">
        <section className="app-panel analytics-breakdown">
          <div className="app-section-head"><div><span>Расходы по категориям</span><h2>Структура месяца</h2></div><button type="button"><CalendarRange />{new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(monthDate(selectedMonth))}</button></div>
          {analytics.categoryTotals.length ? <div className="analytics-donut-row"><div className="donut-chart large" style={{ background: buildCategoryGradient(analytics.categoryTotals) }}><div><strong>{formatMoney(analytics.totalSpent)}</strong><span>100% расходов</span></div></div><div className="analytics-legend">{analytics.categoryTotals.map((item) => <div key={item.category}><i style={{ background: item.color }} /><span>{item.category}<small>{formatMoney(item.amount)}</small></span><b>{item.percent}%</b></div>)}</div></div> : <div className="mini-empty tall">Нет данных для диаграммы</div>}
        </section>

        <section className="app-panel trend-panel">
          <div className="app-section-head"><div><span>Расходы по дням</span><h2>Дневная динамика</h2></div></div>
          <div className="daily-chart" aria-label="График ежедневных расходов">{analytics.days.map((day) => <button type="button" key={day.date} className={selectedDayData?.date === day.date ? "selected" : ""} onClick={() => setSelectedDay(day.date)}><span style={{ height: `${day.amount ? Math.max(5, day.amount / maxDaily * 100) : 2}%` }} title={`${day.label}: ${formatMoney(day.amount)}`} /><small>{day.label}</small></button>)}</div>
          {selectedDayData && <div className="selected-day-card"><strong>{dayLabel(selectedDayData.date)}</strong><span>{formatMoney(selectedDayData.amount)} · {selectedDayData.count} операций</span><small>Главная категория: {selectedDayData.topCategory}</small></div>}
        </section>
      </div>

      <section className="app-panel top-categories"><div className="app-section-head"><div><span>Топ трат</span><h2>Самые крупные операции</h2></div></div>{analytics.monthlyExpenses.length ? <div className="top-category-grid">{[...analytics.monthlyExpenses].sort((a, b) => b.amount - a.amount).slice(0, 5).map((expense, index) => <article key={expense.id}><span>0{index + 1}</span><div><strong>{expense.description || expense.category}</strong><small>{expense.category} · {formatExpenseDate(expense.date)}</small></div><b>{formatMoney(expense.amount)}</b></article>)}</div> : <div className="mini-empty">Топ появится после добавления расходов</div>}</section>

      <section className="app-panel category-budgets-panel">
        <div className="app-section-head"><div><span>Доходы vs расходы</span><h2>Итог выбранного месяца</h2></div></div>
        <div className="leaks-summary-row nested"><article><span>Доходы</span><strong className="lime-text">{formatMoney(analytics.totalIncome)}</strong></article><article><span>Расходы</span><strong>{formatMoney(analytics.totalSpent)}</strong></article><article><span>Разница</span><strong className={analytics.totalIncome - analytics.totalSpent >= 0 ? "lime-text" : "danger-text"}>{formatMoney(analytics.totalIncome - analytics.totalSpent)}</strong></article></div>
      </section>

      <section className="app-panel category-budgets-panel">
        <div className="app-section-head"><div><span>Лимиты категорий</span><h2>Расходы против лимитов</h2></div></div>
        {budgets.length ? <div className="budget-progress-list">{budgets.map((budget) => {
          const spent = analytics.categoryTotals.find((item) => item.category === budget.category)?.amount ?? 0;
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
