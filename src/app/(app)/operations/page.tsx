"use client";

import { ArrowDownCircle, ArrowUpCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { formatExpenseDate, formatMoney, monthKey } from "../../../lib/expense-analytics";
import { useExpenses } from "../../../store/expenses-store";
import { useIncomes } from "../../../store/incomes-store";

type OperationType = "expense" | "income";
type Operation = {
  id: string;
  type: OperationType;
  amount: number;
  categoryOrSource: string;
  description: string;
  date: string;
  createdAt: string;
};

type Filter = "all" | "income" | "expense";
type SortMode = "newest" | "oldest" | "highest";

const filterLabels: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "Все" },
  { value: "income", label: "Доходы" },
  { value: "expense", label: "Расходы" },
];

export default function OperationsPage() {
  const { expenses, ready: expensesReady } = useExpenses();
  const { incomes, ready: incomesReady } = useIncomes();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState(monthKey());
  const [sort, setSort] = useState<SortMode>("newest");

  const operations = useMemo<Operation[]>(() => [
    ...expenses.map((expense) => ({
      id: `expense-${expense.id}`,
      type: "expense" as const,
      amount: expense.amount,
      categoryOrSource: expense.category,
      description: expense.description,
      date: expense.date,
      createdAt: expense.createdAt,
    })),
    ...incomes.map((income) => ({
      id: `income-${income.id}`,
      type: "income" as const,
      amount: income.amount,
      categoryOrSource: income.source,
      description: income.description,
      date: income.date,
      createdAt: income.createdAt,
    })),
  ], [expenses, incomes]);

  const filtered = useMemo(() => {
    const query = search.toLocaleLowerCase("ru-RU").trim();
    return operations
      .filter((operation) => filter === "all" || operation.type === filter)
      .filter((operation) => !month || operation.date.startsWith(month))
      .filter((operation) => !query || operation.description.toLocaleLowerCase("ru-RU").includes(query) || operation.categoryOrSource.toLocaleLowerCase("ru-RU").includes(query))
      .sort((a, b) => {
        if (sort === "highest") return b.amount - a.amount;
        if (sort === "oldest") return a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);
        return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
      });
  }, [filter, month, operations, search, sort]);

  const incomeTotal = operations.filter((operation) => operation.type === "income" && operation.date.startsWith(month)).reduce((sum, operation) => sum + operation.amount, 0);
  const expenseTotal = operations.filter((operation) => operation.type === "expense" && operation.date.startsWith(month)).reduce((sum, operation) => sum + operation.amount, 0);

  if (!expensesReady || !incomesReady) return <ExpenseLoadingState />;

  return <div className="operations-page app-page">
    <section className="income-hero operations-hero">
      <div><span>Единая лента</span><strong>Операции</strong><p>Доходы и расходы в одном месте: видно, что пришло, что ушло и как меняется остаток месяца.</p></div>
      <div className="operation-balance"><span>Баланс месяца</span><strong className={incomeTotal - expenseTotal >= 0 ? "lime-text" : "danger-text"}>{formatMoney(incomeTotal - expenseTotal)}</strong></div>
    </section>

    <div className="leaks-summary-row">
      <article><span>Доходы</span><strong className="lime-text">{formatMoney(incomeTotal)}</strong></article>
      <article><span>Расходы</span><strong>{formatMoney(expenseTotal)}</strong></article>
      <article><span>Операций</span><strong>{filtered.length}</strong></article>
    </div>

    <section className="expense-tools">
      <label className="expense-search"><Search /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Поиск операций" placeholder="Поиск по описанию, категории или источнику" /></label>
    </section>

    <section className="transaction-filters">
      <label><span>Месяц</span><input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
      <label><span>Сортировка</span><select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}><option value="newest">Сначала новые</option><option value="oldest">Сначала старые</option><option value="highest">Сначала крупные</option></select></label>
    </section>

    <div className="category-filters" aria-label="Фильтр операций">
      {filterLabels.map((item) => <button key={item.value} className={filter === item.value ? "active" : ""} onClick={() => setFilter(item.value)}>{item.label}</button>)}
    </div>

    <section className="app-panel expenses-list-panel">
      <div className="app-section-head"><div><span>{filtered.length} операций</span><h2>Лента операций</h2></div></div>
      {!operations.length ? <div className="empty-state"><span>0 ₽</span><h3>Пока нет операций</h3><p>Добавьте доход или расход, чтобы MoneyLeak начал анализировать финансы.</p></div> :
        filtered.length ? <div>{filtered.map((operation) => <OperationCard key={operation.id} operation={operation} />)}</div> :
        <div className="empty-state compact"><span>0 ₽</span><h3>Ничего не найдено</h3><p>Измените фильтр, месяц или поисковый запрос.</p></div>}
    </section>
  </div>;
}

function OperationCard({ operation }: { operation: Operation }) {
  const positive = operation.type === "income";
  const Icon = positive ? ArrowUpCircle : ArrowDownCircle;
  return <article className={`app-expense-card operation-card ${positive ? "positive" : "negative"}`}>
    <span className={`app-icon ${positive ? "lime" : "orange"}`}><Icon /></span>
    <div><strong>{operation.description || operation.categoryOrSource}</strong><small>{positive ? "Доход" : "Расход"} · {operation.categoryOrSource} · {formatExpenseDate(operation.date)}</small></div>
    <b>{positive ? "+" : "−"}{formatMoney(operation.amount)}</b>
  </article>;
}
