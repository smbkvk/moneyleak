"use client";

import { Search, SlidersHorizontal, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ExpenseCard } from "../../../components/app/cards";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { formatMoney, MONTHLY_BUDGET } from "../../../lib/expense-analytics";
import { useExpenses } from "../../../store/expenses-store";
import { useProfile } from "../../../store/profile-store";
import { expenseCategories, type ExpenseCategory } from "../../../types/expense";

type FilterCategory = "Все" | ExpenseCategory;

export default function ExpensesPage() {
  const { expenses, ready, totalSpentThisMonth, deleteExpense, clearExpenses } = useExpenses();
  const { profile } = useProfile();
  const [category, setCategory] = useState<FilterCategory>("Все");
  const [search, setSearch] = useState("");
  const filters: FilterCategory[] = ["Все", ...expenseCategories];
  const filtered = useMemo(() => expenses.filter((expense) => {
    const categoryMatches = category === "Все" || expense.category === category;
    const searchMatches = !search.trim() || expense.description.toLocaleLowerCase("ru-RU").includes(search.toLocaleLowerCase("ru-RU")) || expense.category.toLocaleLowerCase("ru-RU").includes(search.toLocaleLowerCase("ru-RU"));
    return categoryMatches && searchMatches;
  }), [expenses, category, search]);
  const monthlyBudget = profile?.monthlyBudget ?? MONTHLY_BUDGET;
  const remaining = Math.max(0, monthlyBudget - totalSpentThisMonth);
  const budgetPercent = Math.min(100, Math.round((totalSpentThisMonth / monthlyBudget) * 100));

  if (!ready) return <ExpenseLoadingState />;

  return (
    <div className="expenses-page app-page">
      <section className="expense-summary">
        <div><span>Потрачено в этом месяце</span><strong>{formatMoney(totalSpentThisMonth)}</strong><small>{totalSpentThisMonth ? `${budgetPercent}% месячного бюджета` : "Бюджет пока не затронут"}</small></div>
        <div className="expense-summary-bar"><span style={{ width: `${budgetPercent}%` }} /></div>
        <div className="expense-summary-bottom"><span>Бюджет: {formatMoney(monthlyBudget)}</span><span>Осталось: {formatMoney(remaining)}</span></div>
      </section>

      <section className="expense-tools">
        <label className="expense-search"><Search /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Поиск расходов" placeholder="Поиск по расходам" /></label>
        <button aria-label="Дополнительные фильтры"><SlidersHorizontal /></button>
      </section>

      <div className="category-filters" aria-label="Фильтр по категориям">
        {filters.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}
      </div>

      <section className="app-panel expenses-list-panel">
        <div className="app-section-head expenses-heading"><div><span>{filtered.length} операций</span><h2>{category === "Все" ? "Все расходы" : category}</h2></div>{expenses.length > 0 && <div className="expense-list-actions"><button className="danger" onClick={() => { if (window.confirm("Удалить все локальные расходы?")) clearExpenses(); }}><Trash2 />Очистить</button></div>}</div>
        {!expenses.length ? <EmptyExpensesState /> : filtered.length ? <div>{filtered.map((expense) => <ExpenseCard key={expense.id} expense={expense} onDelete={deleteExpense} />)}</div> : <div className="empty-state compact"><span>0 ₽</span><h3>Ничего не найдено</h3><p>Измените категорию или поисковый запрос.</p></div>}
      </section>
    </div>
  );
}
