"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { confirmDestructiveAction } from "../../../lib/confirm-action";
import { formatMoney } from "../../../lib/expense-analytics";
import { useCategories } from "../../../store/categories-store";
import { useExpenses } from "../../../store/expenses-store";
import { useIncomes } from "../../../store/incomes-store";
import { useRecurringPayments } from "../../../store/recurring-store";
import type { CategoryType, FinanceCategory } from "../../../types/category";

const colors = ["#b8f34b", "#4be5d1", "#9f8cff", "#ff9f66", "#72a7ff", "#c879ff"];

export default function CategoriesPage() {
  const { expenseCategories, incomeCategories, budgets, ready, addCategory, updateCategory, deleteCategory, setCategoryBudget, deleteCategoryBudget } = useCategories();
  const { expenses, updateExpense } = useExpenses();
  const { incomes, updateIncome } = useIncomes();
  const { recurringPayments, updateRecurringPayment } = useRecurringPayments();
  const [type, setType] = useState<CategoryType>("expense");
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("●");
  const [color, setColor] = useState(colors[0]);
  const [budgetCategory, setBudgetCategory] = useState(expenseCategories[0]?.name ?? "Доставка");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [budgetError, setBudgetError] = useState("");
  const [message, setMessage] = useState("");

  const expenseUsedCounts = useMemo(() => expenses.reduce<Record<string, number>>((acc, expense) => {
    acc[expense.category] = (acc[expense.category] ?? 0) + 1;
    return acc;
  }, {}), [expenses]);

  const incomeUsedCounts = useMemo(() => incomes.reduce<Record<string, number>>((acc, income) => {
    acc[income.source] = (acc[income.source] ?? 0) + 1;
    return acc;
  }, {}), [incomes]);

  if (!ready) return <ExpenseLoadingState />;

  function showMessage(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 1800);
  }

  function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setCategoryError("Введите название категории.");
      return;
    }
    if ([...expenseCategories, ...incomeCategories].some((item) => item.type === type && item.name.toLocaleLowerCase("ru-RU") === cleanName.toLocaleLowerCase("ru-RU"))) {
      setCategoryError("Такая категория уже есть.");
      return;
    }
    setCategoryError("");
    void addCategory({ name: cleanName, type, icon, color });
    setName("");
    showMessage("Категория добавлена");
  }

  function submitBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const limit = Number(budgetAmount.replace(/\s/g, "").replace(",", "."));
    if (!budgetCategory || !Number.isFinite(limit) || limit <= 0) {
      setBudgetError("Укажите категорию и лимит больше 0.");
      return;
    }
    setBudgetError("");
    void setCategoryBudget(budgetCategory, limit);
    setBudgetAmount("");
    showMessage("Лимит сохранён");
  }

  function removeCategory(category: FinanceCategory) {
    if (category.isDefault) return;
    const expenseCount = expenses.filter((expense) => expense.category === category.name).length;
    const incomeCount = incomes.filter((income) => income.source === category.name).length;
    const recurringCount = recurringPayments.filter((payment) => payment.category === category.name).length;
    const budgetCount = budgets.filter((budget) => budget.category === category.name).length;
    const description = expenseCount || incomeCount || recurringCount || budgetCount
      ? `Связанные данные будут перенесены в «Другое»: расходов — ${expenseCount}, доходов — ${incomeCount}, регулярных платежей — ${recurringCount}, лимитов — ${budgetCount}.`
      : "Категория будет удалена без возможности восстановления.";
    if (!confirmDestructiveAction({ title: `Удалить категорию «${category.name}»?`, description })) return;

    if (category.type === "expense") {
      expenses.filter((expense) => expense.category === category.name).forEach((expense) => updateExpense(expense.id, { category: "Другое" }));
      recurringPayments.filter((payment) => payment.category === category.name).forEach((payment) => updateRecurringPayment(payment.id, { category: "Другое" }));
    } else {
      incomes.filter((income) => income.source === category.name).forEach((income) => updateIncome(income.id, { source: "Другое" }));
    }
    budgets.filter((budget) => budget.category === category.name).forEach((budget) => deleteCategoryBudget(budget.id));
    deleteCategory(category.id);
    showMessage("Категория удалена");
  }

  return <div className="categories-page app-page">
    <section className="income-hero">
      <div><span>Гибкая структура</span><strong>Категории и лимиты</strong><p>Добавляйте свои категории, источники дохода и месячные лимиты для контроля утечек.</p></div>
    </section>

    <section className="app-panel">
      <div className="app-section-head"><div><span>Новая категория</span><h2>Добавить категорию</h2></div></div>
      <form className="settings-form compact-form" onSubmit={submitCategory}>
        <div className="form-grid">
          <label><span>Тип</span><select value={type} onChange={(event) => setType(event.target.value as CategoryType)}><option value="expense">Расход</option><option value="income">Доход</option></select></label>
          <label><span>Название</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Например, Спорт" /></label>
        </div>
        <div className="form-grid">
          <label><span>Иконка</span><input value={icon} onChange={(event) => setIcon(event.target.value.slice(0, 2))} /></label>
          <label><span>Цвет</span><select value={color} onChange={(event) => setColor(event.target.value)}>{colors.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        </div>
        {categoryError && <small className="validation-error">{categoryError}</small>}
        <button className="save-expense" type="submit"><Plus />Добавить категорию</button>
      </form>
    </section>

    <section className="app-panel">
      <div className="app-section-head"><div><span>Месячный лимит</span><h2>Лимит по категории</h2></div></div>
      <form className="settings-form compact-form" onSubmit={submitBudget}>
        <div className="form-grid">
          <label><span>Категория</span><select value={budgetCategory} onChange={(event) => setBudgetCategory(event.target.value)}>{expenseCategories.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label>
          <label><span>Лимит</span><div className="inline-money"><input value={budgetAmount} onChange={(event) => setBudgetAmount(event.target.value)} inputMode="decimal" placeholder="8000" /><b>₽</b></div></label>
        </div>
        {budgetError && <small className="validation-error">{budgetError}</small>}
        <button className="save-expense" type="submit"><Save />Сохранить лимит</button>
      </form>
      <div className="budget-list">{budgets.length ? budgets.map((budget) => <article key={budget.id}><div><strong>{budget.category}</strong><span>{formatMoney(budget.monthlyLimit)} / месяц</span></div><button onClick={() => { if (confirmDestructiveAction({ title: "Удалить лимит?", description: `Лимит для категории «${budget.category}» будет удалён.` })) deleteCategoryBudget(budget.id); }}><Trash2 />Удалить</button></article>) : <div className="mini-empty">Лимиты появятся здесь после сохранения.</div>}</div>
    </section>

    <CategoryGroup title="Категории расходов" items={expenseCategories} usedCounts={expenseUsedCounts} countLabel="расходов" onRemove={removeCategory} onRename={(id, value) => updateCategory(id, { name: value })} />
    <CategoryGroup title="Источники доходов" items={incomeCategories} usedCounts={incomeUsedCounts} countLabel="доходов" onRemove={removeCategory} onRename={(id, value) => updateCategory(id, { name: value })} />
    {message && <div className="app-toast" role="status">✓ {message}</div>}
  </div>;
}

function CategoryGroup({ title, items, usedCounts, countLabel, onRemove, onRename }: { title: string; items: FinanceCategory[]; usedCounts: Record<string, number>; countLabel: string; onRemove: (category: FinanceCategory) => void; onRename: (id: string, value: string) => void }) {
  return <section className="app-panel categories-list"><div className="app-section-head"><div><span>{items.length} шт.</span><h2>{title}</h2></div></div><div>{items.map((category) => <article key={category.id}><span style={{ color: category.color }}>{category.icon}</span><input value={category.name} disabled={category.isDefault} onChange={(event) => onRename(category.id, event.target.value)} /><small>{category.isDefault ? "Базовая" : "Своя"}{usedCounts[category.name] ? ` · ${usedCounts[category.name]} ${countLabel}` : ""}</small><button disabled={category.isDefault} onClick={() => onRemove(category)}><Trash2 />Удалить</button></article>)}</div></section>;
}
