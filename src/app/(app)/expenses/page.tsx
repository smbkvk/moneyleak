"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { ExpenseCard } from "../../../components/app/cards";
import { categories, expenses, formatMoney } from "../../../data/app-data";

export default function ExpensesPage() {
  const [category, setCategory] = useState<(typeof categories)[number]>("Все");
  const filtered = useMemo(() => category === "Все" ? expenses : expenses.filter((expense) => expense.category === category), [category]);
  return (
    <div className="expenses-page app-page">
      <section className="expense-summary">
        <div><span>Потрачено в июне</span><strong>57 680 ₽</strong><small>На 7 820 ₽ меньше, чем в мае</small></div>
        <div className="expense-summary-bar"><span style={{ width: "64%" }} /></div>
        <div className="expense-summary-bottom"><span>Лимит: 90 000 ₽</span><span>Осталось: 32 320 ₽</span></div>
      </section>

      <section className="expense-tools">
        <label className="expense-search"><Search /><input aria-label="Поиск расходов" placeholder="Поиск по расходам" /></label>
        <button aria-label="Дополнительные фильтры"><SlidersHorizontal /></button>
      </section>

      <div className="category-filters" aria-label="Фильтр по категориям">
        {categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}
      </div>

      <section className="app-panel expenses-list-panel">
        <div className="app-section-head"><div><span>{filtered.length} операций</span><h2>{category === "Все" ? "Все расходы" : category}</h2></div><strong>−{formatMoney(filtered.reduce((sum, expense) => sum + expense.amount, 0))}</strong></div>
        {filtered.length ? <div>{filtered.map((expense) => <ExpenseCard key={expense.id} expense={expense} />)}</div> : <div className="empty-state"><span>0 ₽</span><h3>Здесь пока нет расходов</h3><p>Попробуйте выбрать другую категорию или добавьте новую операцию.</p></div>}
      </section>
    </div>
  );
}
