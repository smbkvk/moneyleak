"use client";

import { CalendarClock, Check, Plus, Power, ReceiptText, Trash2, X } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { confirmDestructiveAction } from "../../../lib/confirm-action";
import { formatMoney } from "../../../lib/expense-analytics";
import { addRecurringInterval, formatRecurringDate, monthlyEquivalent, todayInputValue } from "../../../lib/recurring-utils";
import { useCategories } from "../../../store/categories-store";
import { useExpenses } from "../../../store/expenses-store";
import { useRecurringPayments } from "../../../store/recurring-store";
import type { NewRecurringPayment, RecurringFrequency, RecurringPayment } from "../../../types/recurring";
import { recurringFrequencyLabels } from "../../../types/recurring";

type Filter = "all" | "active" | "inactive";

const filterItems: Array<{ label: string; value: Filter }> = [
  { label: "Все", value: "all" },
  { label: "Активные", value: "active" },
  { label: "Отключённые", value: "inactive" },
];

export default function RecurringPage() {
  const { recurringPayments, ready, monthlyRecurringTotal, addRecurringPayment, updateRecurringPayment, deleteRecurringPayment, toggleRecurringPayment } = useRecurringPayments();
  const { expenseCategories } = useCategories();
  const { addExpense } = useExpenses();
  const [filter, setFilter] = useState<Filter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringPayment | null>(null);
  const [message, setMessage] = useState("");
  const categories = expenseCategories.map((category) => category.name);
  const filtered = useMemo(() => recurringPayments.filter((payment) => {
    if (filter === "active") return payment.isActive;
    if (filter === "inactive") return !payment.isActive;
    return true;
  }), [filter, recurringPayments]);

  if (!ready) return <ExpenseLoadingState />;

  function addCharge(payment: RecurringPayment) {
    const expenseDate = payment.nextPaymentDate || todayInputValue();
    void addExpense({
      amount: payment.amount,
      category: payment.category,
      description: payment.title || payment.description,
      date: expenseDate,
    });
    updateRecurringPayment(payment.id, { nextPaymentDate: addRecurringInterval(expenseDate, payment.frequency) });
    setMessage(`Списание добавлено: ${payment.title}`);
    window.setTimeout(() => setMessage(""), 2400);
  }

  return <div className="recurring-page app-page">
    <section className="income-hero">
      <div><span>Плановые списания</span><strong>{formatMoney(monthlyRecurringTotal)}</strong><p>Регулярные платежи — это будущие расходы. Они попадут в фактические расходы только после добавления списания.</p></div>
      <button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus />Добавить платёж</button>
    </section>

    <div className="leaks-summary-row">
      <article><span>Активные</span><strong>{recurringPayments.filter((payment) => payment.isActive).length}</strong></article>
      <article><span>В месяц</span><strong>{formatMoney(monthlyRecurringTotal)}</strong></article>
      <article><span>Ближайшие</span><strong>{recurringPayments.filter((payment) => payment.isActive).slice(0, 3).length}</strong></article>
    </div>

    <div className="category-filters" aria-label="Фильтр регулярных платежей">
      {filterItems.map((item) => <button key={item.value} className={filter === item.value ? "active" : ""} onClick={() => setFilter(item.value)}>{item.label}</button>)}
    </div>

    <section className="app-panel expenses-list-panel">
      <div className="app-section-head"><div><span>{filtered.length} платежей</span><h2>Регулярные платежи</h2></div></div>
      {!recurringPayments.length ? <div className="empty-state"><span>0 ₽</span><h3>Пока нет регулярных платежей</h3><p>Добавьте подписки и обязательные списания, чтобы MoneyLeak заранее показывал будущие траты.</p><button onClick={() => setModalOpen(true)}>Добавить регулярный платёж</button></div> :
        filtered.length ? <div className="recurring-list">{filtered.map((payment) => <RecurringCard key={payment.id} payment={payment} onCharge={() => addCharge(payment)} onEdit={() => { setEditing(payment); setModalOpen(true); }} onDelete={() => { if (confirmDestructiveAction({ title: "Удалить регулярный платёж?", description: `Платёж «${payment.title}» будет удалён.` })) deleteRecurringPayment(payment.id); }} onToggle={() => toggleRecurringPayment(payment.id)} />)}</div> :
        <div className="empty-state compact"><span>0</span><h3>Ничего не найдено</h3><p>Измените фильтр регулярных платежей.</p></div>}
    </section>

    {message && <div className="app-toast" role="status">✓ {message}</div>}
    {modalOpen && <RecurringModal payment={editing} categories={categories} onClose={() => { setModalOpen(false); setEditing(null); }} onSubmit={(payment) => {
      if (editing) updateRecurringPayment(editing.id, payment);
      else void addRecurringPayment(payment);
      setMessage(editing ? "Регулярный платёж обновлён" : "Регулярный платёж добавлен");
      window.setTimeout(() => setMessage(""), 2400);
      setModalOpen(false);
      setEditing(null);
    }} />}
  </div>;
}

function RecurringCard({ payment, onCharge, onEdit, onDelete, onToggle }: { payment: RecurringPayment; onCharge: () => void; onEdit: () => void; onDelete: () => void; onToggle: () => void }) {
  return <article className={`recurring-card ${payment.isActive ? "" : "inactive"}`}>
    <div className="recurring-card-head">
      <span className="app-icon cyan"><CalendarClock /></span>
      <div><strong>{payment.title}</strong><small>{payment.category} · {recurringFrequencyLabels[payment.frequency]}</small></div>
      <b>{formatMoney(payment.amount)}</b>
    </div>
    <p>{payment.description || "Плановое списание"}</p>
    <div className="recurring-meta"><span>Следующее: {formatRecurringDate(payment.nextPaymentDate)}</span><span>≈ {formatMoney(monthlyEquivalent(payment))}/мес</span></div>
    <div className="recurring-actions">
      <button onClick={onCharge} disabled={!payment.isActive}><ReceiptText />Добавить списание</button>
      <button onClick={onToggle}><Power />{payment.isActive ? "Отключить" : "Включить"}</button>
      <button onClick={onEdit}>Изменить</button>
      <button className="danger" onClick={onDelete}><Trash2 />Удалить</button>
    </div>
  </article>;
}

function RecurringModal({ payment, categories, onClose, onSubmit }: { payment: RecurringPayment | null; categories: string[]; onClose: () => void; onSubmit: (payment: NewRecurringPayment) => void }) {
  const [title, setTitle] = useState(payment?.title ?? "");
  const [amount, setAmount] = useState(payment ? String(payment.amount) : "");
  const [category, setCategory] = useState(payment?.category ?? categories[0] ?? "Подписки");
  const [description, setDescription] = useState(payment?.description ?? "");
  const [frequency, setFrequency] = useState<RecurringFrequency>(payment?.frequency ?? "monthly");
  const [nextPaymentDate, setNextPaymentDate] = useState(payment?.nextPaymentDate ?? todayInputValue());
  const [isActive, setIsActive] = useState(payment?.isActive ?? true);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(amount.replace(/\s/g, "").replace(",", "."));
    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || !category || !nextPaymentDate) {
      setError("Укажите название, сумму, категорию и дату.");
      return;
    }
    onSubmit({ title: title.trim(), amount: parsedAmount, category, description: description.trim(), frequency, nextPaymentDate, isActive });
  }

  return <div className="modal-backdrop" role="presentation"><section className="expense-modal" role="dialog" aria-modal="true"><div className="modal-head"><div><span>{payment ? "Редактирование" : "Новый платёж"}</span><h2>{payment ? "Изменить платёж" : "Добавить регулярный платёж"}</h2></div><button onClick={onClose} aria-label="Закрыть"><X /></button></div><form onSubmit={submit}><label><span>Название *</span><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Яндекс Плюс" autoFocus /></label><label className="amount-field"><span>Сумма *</span><div className={error ? "field-error" : ""}><input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="399" /><b>₽</b></div></label><div className="form-grid"><label><span>Категория *</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label><span>Частота</span><select value={frequency} onChange={(event) => setFrequency(event.target.value as RecurringFrequency)}><option value="weekly">Еженедельно</option><option value="monthly">Ежемесячно</option><option value="yearly">Ежегодно</option></select></label></div><label><span>Следующая дата *</span><input type="date" value={nextPaymentDate} onChange={(event) => setNextPaymentDate(event.target.value)} /></label><label><span>Описание</span><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Необязательная заметка" /></label><label className="checkbox-line"><input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} /><span>Платёж активен</span></label>{error && <small className="validation-error">{error}</small>}<button className="save-expense" type="submit"><Check />Сохранить</button></form></section></div>;
}
