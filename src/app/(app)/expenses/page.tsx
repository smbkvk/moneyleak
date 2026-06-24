"use client";

import { Check, Search, SlidersHorizontal, Trash2, X } from "lucide-react";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { ExpenseCard } from "../../../components/app/cards";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { formatMoney, MONTHLY_BUDGET, monthKey } from "../../../lib/expense-analytics";
import { parseQuickExpense } from "../../../lib/quick-parse";
import { useCategories } from "../../../store/categories-store";
import { useExpenses } from "../../../store/expenses-store";
import { useProfile } from "../../../store/profile-store";
import type { Expense } from "../../../types/expense";

type FilterCategory = "Все" | string;
type SortMode = "newest" | "highest" | "category";

export default function ExpensesPage() {
  const { expenses, ready, totalSpentThisMonth, addExpense, deleteExpense, updateExpense, clearExpenses } = useExpenses();
  const { expenseCategories } = useCategories();
  const { profile } = useProfile();
  const [category, setCategory] = useState<FilterCategory>("Все");
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState(monthKey());
  const [sort, setSort] = useState<SortMode>("newest");
  const [editing, setEditing] = useState<Expense | null>(null);
  const [quickExpense, setQuickExpense] = useState("");
  const [quickMessage, setQuickMessage] = useState("");
  const categoryNames = expenseCategories.map((item) => item.name);
  const filters: FilterCategory[] = ["Все", ...categoryNames];

  const filtered = useMemo(() => {
    const prepared = expenses.filter((expense) => {
      const categoryMatches = category === "Все" || expense.category === category;
      const searchMatches = !search.trim() || expense.description.toLocaleLowerCase("ru-RU").includes(search.toLocaleLowerCase("ru-RU")) || expense.category.toLocaleLowerCase("ru-RU").includes(search.toLocaleLowerCase("ru-RU"));
      const monthMatches = !month || expense.date.startsWith(month);
      return categoryMatches && searchMatches && monthMatches;
    });
    return [...prepared].sort((a, b) => {
      if (sort === "highest") return b.amount - a.amount;
      if (sort === "category") return a.category.localeCompare(b.category, "ru-RU") || b.date.localeCompare(a.date);
      return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
    });
  }, [category, expenses, month, search, sort]);

  const monthlyBudget = profile?.monthlyBudget ?? MONTHLY_BUDGET;
  const remaining = Math.max(0, monthlyBudget - totalSpentThisMonth);
  const budgetPercent = monthlyBudget > 0 ? Math.min(100, Math.round((totalSpentThisMonth / monthlyBudget) * 100)) : 0;

  if (!ready) return <ExpenseLoadingState />;

  function submitQuickExpense() {
    const parsed = parseQuickExpense(quickExpense, categoryNames);
    if (!parsed) {
      setQuickMessage("Не получилось распознать расход. Начните со суммы, например: 850 доставка роллы");
      return;
    }
    void addExpense(parsed);
    setQuickExpense("");
    setQuickMessage(`Добавлено: ${formatMoney(parsed.amount)} · ${parsed.category}`);
  }

  return (
    <div className="expenses-page app-page">
      <section className="expense-summary">
        <div><span>Потрачено в этом месяце</span><strong>{formatMoney(totalSpentThisMonth)}</strong><small>{totalSpentThisMonth ? `${budgetPercent}% месячного лимита` : "Лимит пока не затронут"}</small></div>
        <div className="expense-summary-bar"><span style={{ width: `${budgetPercent}%` }} /></div>
        <div className="expense-summary-bottom"><span>Лимит: {formatMoney(monthlyBudget)}</span><span>Осталось лимита: {formatMoney(remaining)}</span></div>
      </section>

      <section className="app-panel quick-entry-card">
        <div className="app-section-head"><div><span>Быстро</span><h2>Добавить расход строкой</h2></div></div>
        <div className="quick-line-input"><label><span>Например: 850 доставка роллы</span><div><input value={quickExpense} onChange={(event) => setQuickExpense(event.target.value)} placeholder="230 кофе латте" /><button type="button" onClick={submitQuickExpense}>Добавить</button></div></label></div>
        {quickMessage && <p className="quick-entry-message">{quickMessage}</p>}
      </section>

      <section className="expense-tools">
        <label className="expense-search"><Search /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Поиск расходов" placeholder="Поиск по описанию или категории" /></label>
        <button aria-label="Дополнительные фильтры"><SlidersHorizontal /></button>
      </section>

      <section className="transaction-filters">
        <label><span>Месяц</span><input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
        <label><span>Сортировка</span><select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}><option value="newest">Сначала новые</option><option value="highest">Сначала крупные</option><option value="category">По категории</option></select></label>
      </section>

      <div className="category-filters" aria-label="Фильтр по категориям">
        {filters.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}
        <Link href="/categories">+ Категория</Link>
      </div>

      <section className="app-panel expenses-list-panel">
        <div className="app-section-head expenses-heading"><div><span>{filtered.length} операций</span><h2>{category === "Все" ? "Все расходы" : category}</h2></div>{expenses.length > 0 && <div className="expense-list-actions"><button className="danger" onClick={() => { if (window.confirm("Удалить все локальные расходы?")) clearExpenses(); }}><Trash2 />Очистить</button></div>}</div>
        {!expenses.length ? <EmptyExpensesState /> : filtered.length ? <div>{filtered.map((expense) => <ExpenseCard key={expense.id} expense={expense} onDelete={deleteExpense} onEdit={setEditing} />)}</div> : <div className="empty-state compact"><span>0 ₽</span><h3>Ничего не найдено</h3><p>Измените категорию, месяц или поисковый запрос.</p></div>}
      </section>

      {editing && <EditExpenseModal expense={editing} categories={categoryNames} onClose={() => setEditing(null)} onSave={(updates) => { updateExpense(editing.id, updates); setEditing(null); }} />}
    </div>
  );
}

function EditExpenseModal({ expense, categories, onClose, onSave }: { expense: Expense; categories: string[]; onClose: () => void; onSave: (updates: Partial<Omit<Expense, "id" | "createdAt">>) => void }) {
  const [amount, setAmount] = useState(String(expense.amount));
  const [category, setCategory] = useState(expense.category);
  const [description, setDescription] = useState(expense.description);
  const [date, setDate] = useState(expense.date);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(amount.replace(/\s/g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0 || !category || !date) {
      setError("Укажите сумму больше 0, категорию и дату.");
      return;
    }
    setError("");
    onSave({ amount: parsed, category, description: description.trim(), date });
  }

  return <div className="modal-backdrop" role="presentation"><section className="expense-modal" role="dialog" aria-modal="true"><div className="modal-head"><div><span>Редактирование</span><h2>Изменить расход</h2></div><button onClick={onClose} aria-label="Закрыть"><X /></button></div><form onSubmit={submit}><label className="amount-field"><span>Сумма</span><div className={error ? "field-error" : ""}><input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" /><b>₽</b></div></label><div className="form-grid"><label><span>Категория</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label><span>Дата</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label></div><label><span>Описание</span><input value={description} onChange={(event) => setDescription(event.target.value)} /></label>{error && <small className="validation-error">{error}</small>}<button className="save-expense" type="submit"><Check />Сохранить</button></form></section></div>;
}
