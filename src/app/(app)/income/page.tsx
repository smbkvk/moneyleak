"use client";

import { Plus, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { confirmDestructiveAction } from "../../../lib/confirm-action";
import { formatExpenseDate, formatMoney } from "../../../lib/expense-analytics";
import { parseQuickIncome } from "../../../lib/quick-parse";
import { useCategories } from "../../../store/categories-store";
import { useIncomes } from "../../../store/incomes-store";
import type { Income } from "../../../types/income";

type FilterSource = "Все" | string;

function todayInputValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function IncomePage() {
  const { incomes, ready, totalIncomeThisMonth, addIncome, deleteIncome } = useIncomes();
  const { incomeCategories } = useCategories();
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState<FilterSource>("Все");
  const [search, setSearch] = useState("");
  const [quickIncome, setQuickIncome] = useState("");
  const [quickMessage, setQuickMessage] = useState("");
  const sourceNames = incomeCategories.map((item) => item.name);
  const sources = ["Все", ...sourceNames];
  const filtered = useMemo(() => incomes.filter((income) => {
    const sourceMatch = filter === "Все" || income.source === filter;
    const searchMatch = !search.trim() || income.description.toLocaleLowerCase("ru-RU").includes(search.toLocaleLowerCase("ru-RU")) || income.source.toLocaleLowerCase("ru-RU").includes(search.toLocaleLowerCase("ru-RU"));
    return sourceMatch && searchMatch;
  }), [filter, incomes, search]);

  if (!ready) return <ExpenseLoadingState />;

  function submitQuickIncome() {
    const parsed = parseQuickIncome(quickIncome, sourceNames);
    if (!parsed) {
      setQuickMessage("Не получилось распознать доход. Начните со суммы, например: 45000 зарплата");
      return;
    }
    void addIncome(parsed);
    setQuickIncome("");
    setQuickMessage(`Добавлено: ${formatMoney(parsed.amount)} · ${parsed.source}`);
  }

  return <div className="income-page app-page">
    <section className="income-hero">
      <div><span>Доход за месяц</span><strong>{formatMoney(totalIncomeThisMonth)}</strong><p>Поступления считаются как реальные операции, а не только как план в профиле.</p></div>
      <button onClick={() => setModalOpen(true)}><Plus />Добавить доход</button>
    </section>

    <section className="app-panel quick-entry-card">
      <div className="app-section-head"><div><span>Быстро</span><h2>Добавить доход строкой</h2></div></div>
      <div className="quick-line-input"><label><span>Например: 45000 зарплата</span><div><input value={quickIncome} onChange={(event) => setQuickIncome(event.target.value)} placeholder="3000 подработка сайт" /><button type="button" onClick={submitQuickIncome}>Добавить</button></div></label></div>
      {quickMessage && <p className="quick-entry-message">{quickMessage}</p>}
    </section>

    <section className="expense-tools">
      <label className="expense-search"><Search /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск по доходам" aria-label="Поиск доходов" /></label>
      <Link className="auth-top-button" href="/categories">Источники</Link>
    </section>

    <div className="category-filters" aria-label="Фильтр по источникам дохода">
      {sources.map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
    </div>

    <section className="app-panel expenses-list-panel">
      <div className="app-section-head"><div><span>{filtered.length} поступлений</span><h2>Доходы</h2></div></div>
      {!incomes.length ? <div className="empty-state"><span>+0 ₽</span><h3>Пока нет доходов</h3><p>Добавьте первое поступление, чтобы MoneyLeak точнее считал бюджет и остаток денег.</p><button onClick={() => setModalOpen(true)}>Добавить доход</button></div> :
        filtered.length ? <div>{filtered.map((income) => <IncomeCard key={income.id} income={income} onDelete={deleteIncome} />)}</div> :
        <div className="empty-state compact"><span>0 ₽</span><h3>Ничего не найдено</h3><p>Попробуйте другой источник или поиск.</p></div>}
    </section>

    {modalOpen && <IncomeModal sources={sourceNames} onClose={() => setModalOpen(false)} onSubmit={(income) => { void addIncome(income); setModalOpen(false); }} />}
  </div>;
}

function IncomeCard({ income, onDelete }: { income: Income; onDelete: (id: string) => void }) {
  const title = income.description || income.source;
  return <article className="app-expense-card income-card"><span className="app-icon lime">+</span><div><strong>{title}</strong><small>{income.source} · {formatExpenseDate(income.date)}</small></div><b>+{formatMoney(income.amount)}</b><button className="delete-expense" onClick={() => { if (confirmDestructiveAction({ title: "Удалить доход?", description: `Поступление «${title}» будет удалено.` })) onDelete(income.id); }} aria-label="Удалить доход"><Trash2 /></button></article>;
}

function IncomeModal({ sources, onClose, onSubmit }: { sources: string[]; onClose: () => void; onSubmit: (income: { amount: number; source: string; description: string; date: string }) => void }) {
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState(sources[0] ?? "Зарплата");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayInputValue());
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(amount.replace(/\s/g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0 || !source || !date) {
      setError("Укажите сумму, источник и дату.");
      return;
    }
    onSubmit({ amount: parsed, source, description: description.trim(), date });
  }

  return <div className="modal-backdrop" role="presentation"><section className="expense-modal" role="dialog" aria-modal="true"><div className="modal-head"><div><span>Новое поступление</span><h2>Добавить доход</h2></div><button onClick={onClose} aria-label="Закрыть"><X /></button></div><form onSubmit={submit}><label className="amount-field"><span>Сумма *</span><div className={error ? "field-error" : ""}><input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" autoFocus /><b>₽</b></div></label><div className="form-grid"><label><span>Источник *</span><select value={source} onChange={(event) => setSource(event.target.value)}>{sources.map((item) => <option key={item}>{item}</option>)}</select><Link className="form-helper-link" href="/categories">Добавить источник</Link></label><label><span>Дата *</span><input value={date} onChange={(event) => setDate(event.target.value)} type="date" /></label></div><label><span>Описание</span><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Например, аванс или перевод" /></label>{error && <small className="validation-error">{error}</small>}<button className="save-expense" type="submit">Добавить доход</button></form></section></div>;
}
