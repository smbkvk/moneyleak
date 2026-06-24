"use client";

import { CalendarDays, Flag, Plus, ReceiptText, Repeat, WalletCards, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { parseQuickExpense, parseQuickIncome } from "../../lib/quick-parse";
import { useAuth } from "../../store/auth-store";
import { useCategories } from "../../store/categories-store";
import { useExpenses } from "../../store/expenses-store";
import { useIncomes } from "../../store/incomes-store";
import { useProfile } from "../../store/profile-store";
import { useRecurringPayments } from "../../store/recurring-store";
import { BottomNav, Sidebar } from "./app-navigation";

export const OPEN_EXPENSE_MODAL_EVENT = "moneyleak:open-expense-modal";
export const OPEN_INCOME_MODAL_EVENT = "moneyleak:open-income-modal";

const defaultIncomeSources = ["Зарплата", "Подработка", "Стипендия", "Перевод", "Подарок", "Возврат долга", "Другое"];

const titles: Record<string, { title: string; eyebrow: string }> = {
  "/dashboard": { title: "Главная", eyebrow: "Ваш финансовый обзор" },
  "/expenses": { title: "Расходы", eyebrow: "Все траты в одном месте" },
  "/income": { title: "Доходы", eyebrow: "Поступления и источники денег" },
  "/operations": { title: "Операции", eyebrow: "Доходы и расходы в одной ленте" },
  "/recurring": { title: "Регулярные платежи", eyebrow: "Подписки и будущие списания" },
  "/analytics": { title: "Аналитика", eyebrow: "Понятно о ваших привычках" },
  "/leaks": { title: "Денежные утечки", eyebrow: "Здесь можно сохранить больше" },
  "/goals": { title: "Цели", eyebrow: "Прогресс, который мотивирует" },
  "/challenges": { title: "Челленджи", eyebrow: "Маленькие шаги к большим целям" },
  "/review": { title: "Финансовый разбор", eyebrow: "Персональные выводы месяца" },
  "/settings": { title: "Настройки", eyebrow: "Ваш профиль и данные" },
  "/categories": { title: "Категории", eyebrow: "Расходы, доходы и лимиты" },
  "/more": { title: "Ещё", eyebrow: "Все разделы MoneyLeak" },
  "/premium": { title: "Premium", eyebrow: "Будущие возможности MoneyLeak" },
};

function todayInputValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const page = titles[pathname] ?? titles["/dashboard"];
  const { addExpense, ready, syncing, error: expenseError } = useExpenses();
  const { expenseCategories, incomeCategories, syncing: categoriesSyncing, error: categoriesError } = useCategories();
  const { addIncome, syncing: incomesSyncing, error: incomesError } = useIncomes();
  const { syncing: recurringSyncing, error: recurringError } = useRecurringPayments();
  const { profile } = useProfile();
  const { email, user, configured, ready: authReady, signOut } = useAuth();
  const expenseNames = useMemo(() => expenseCategories.map((item) => item.name), [expenseCategories]);
  const incomeNames = useMemo(() => incomeCategories.map((item) => item.name), [incomeCategories]);
  const defaultCategory = expenseNames[0] ?? "Доставка";
  const defaultIncomeSource = incomeNames[0] ?? "Зарплата";

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [actionSheetOpen, setActionSheetOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayInputValue);
  const [quickExpense, setQuickExpense] = useState("");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeSource, setIncomeSource] = useState(defaultIncomeSource);
  const [incomeDescription, setIncomeDescription] = useState("");
  const [incomeDate, setIncomeDate] = useState(todayInputValue);
  const [quickIncome, setQuickIncome] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; category?: string; date?: string }>({});
  const [toast, setToast] = useState("");

  useEffect(() => {
    const openExpenseModal = () => setExpenseModalOpen(true);
    const openIncomeModal = () => setIncomeModalOpen(true);
    window.addEventListener(OPEN_EXPENSE_MODAL_EVENT, openExpenseModal);
    window.addEventListener(OPEN_INCOME_MODAL_EVENT, openIncomeModal);
    return () => {
      window.removeEventListener(OPEN_EXPENSE_MODAL_EVENT, openExpenseModal);
      window.removeEventListener(OPEN_INCOME_MODAL_EVENT, openIncomeModal);
    };
  }, []);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }

  function closeExpenseModal() {
    setExpenseModalOpen(false);
    setErrors({});
  }

  function submitQuickExpense() {
    const parsed = parseQuickExpense(quickExpense, expenseNames);
    if (!parsed) {
      showToast("Не получилось распознать расход");
      return;
    }
    void addExpense(parsed);
    setQuickExpense("");
    setExpenseModalOpen(false);
    showToast("Расход добавлен");
  }

  function submitQuickIncome() {
    const parsed = parseQuickIncome(quickIncome, incomeNames.length ? incomeNames : defaultIncomeSources);
    if (!parsed) {
      showToast("Не получилось распознать доход");
      return;
    }
    void addIncome(parsed);
    setQuickIncome("");
    setIncomeModalOpen(false);
    showToast("Доход добавлен");
  }

  function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(amount.replace(/\s/g, "").replace(",", "."));
    const nextErrors: typeof errors = {};
    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) nextErrors.amount = "Введите сумму больше 0";
    if (!category) nextErrors.category = "Выберите категорию";
    if (!date) nextErrors.date = "Укажите дату";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    void addExpense({ amount: parsedAmount, category, description: description.trim(), date });
    setAmount("");
    setDescription("");
    setCategory(defaultCategory);
    setDate(todayInputValue());
    setExpenseModalOpen(false);
    showToast("Расход добавлен");
  }

  function submitIncome(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(incomeAmount.replace(/\s/g, "").replace(",", "."));
    if (!incomeAmount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0 || !incomeSource || !incomeDate) {
      showToast("Укажите сумму, источник и дату");
      return;
    }
    void addIncome({ amount: parsedAmount, source: incomeSource, description: incomeDescription.trim(), date: incomeDate });
    setIncomeAmount("");
    setIncomeDescription("");
    setIncomeSource(defaultIncomeSource);
    setIncomeDate(todayInputValue());
    setIncomeModalOpen(false);
    showToast("Доход добавлен");
  }

  const monthLabel = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(new Date());

  if (!authReady) {
    return <div className="app-experience"><div className="app-auth-loading"><span>MoneyLeak</span><strong>Загружаем приложение</strong><p>Проверяем режим хранения и готовим ваши данные.</p></div></div>;
  }

  const modeText = user && configured ? "Данные сохраняются в аккаунт." : "Вы в демо-режиме. Войдите, чтобы сохранить данные в аккаунте.";
  const syncError = expenseError || incomesError || categoriesError || recurringError;

  return (
    <div className="app-experience">
      <Sidebar />
      <div className="app-stage">
        <header className="app-topbar">
          <div><span>{page.eyebrow}</span><h1>{page.title}</h1></div>
          <div className="app-topbar-actions">
            <button className="month-button"><CalendarDays />{monthLabel}</button>
            {user ? <button className="auth-top-button" onClick={() => void signOut()}>Выйти</button> : <Link href="/auth/login" className="auth-top-button">Войти</Link>}
            <Link href="/settings" className="avatar-button" aria-label="Открыть настройки профиля">{email ? email.slice(0, 2).toUpperCase() : profile?.name ? profile.name.slice(0, 2).toUpperCase() : "АК"}</Link>
          </div>
        </header>
        <div className={`app-mode-banner ${user && configured ? "connected" : ""}`}><span>{modeText}</span>{!user && <Link href="/auth/login">Войти</Link>}</div>
        {(syncing || incomesSyncing || categoriesSyncing || recurringSyncing) && <div className="app-sync-banner">Сохраняем изменения...</div>}
        {syncError && <div className="app-sync-banner error">{syncError}</div>}
        <div className="app-content">{children}</div>
      </div>
      <button className="quick-add" disabled={!ready} onClick={() => setActionSheetOpen(true)} aria-label="Быстро добавить операцию"><Plus /><span>Добавить</span></button>
      <BottomNav />
      {toast && <div className="app-toast" role="status">✓ {toast}</div>}

      {actionSheetOpen && (
        <div className="modal-backdrop action-sheet-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActionSheetOpen(false); }}>
          <section className="action-sheet" role="dialog" aria-modal="true" aria-label="Быстрое добавление">
            <button onClick={() => { setActionSheetOpen(false); setExpenseModalOpen(true); }}><ReceiptText />Добавить расход</button>
            <button onClick={() => { setActionSheetOpen(false); setIncomeModalOpen(true); }}><WalletCards />Добавить доход</button>
            <Link href="/recurring" onClick={() => setActionSheetOpen(false)}><Repeat />Регулярный платёж</Link>
            <Link href="/goals" onClick={() => setActionSheetOpen(false)}><Flag />Добавить цель</Link>
          </section>
        </div>
      )}

      {expenseModalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeExpenseModal(); }}>
          <section className="expense-modal" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
            <div className="modal-head"><div><span>Новая операция</span><h2 id="expense-modal-title">Добавить расход</h2></div><button onClick={closeExpenseModal} aria-label="Закрыть"><X /></button></div>
            <div className="quick-line-input"><label><span>Быстрый ввод</span><div><input value={quickExpense} onChange={(event) => setQuickExpense(event.target.value)} placeholder="850 доставка роллы" /><button type="button" onClick={submitQuickExpense}>Добавить</button></div></label></div>
            <form onSubmit={submitExpense} noValidate>
              <label className="amount-field"><span>Сумма *</span><div className={errors.amount ? "field-error" : ""}><input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="0" aria-label="Сумма расхода" autoFocus /><b>₽</b></div>{errors.amount && <small className="validation-error">{errors.amount}</small>}</label>
              <div className="form-grid">
                <label><span>Категория *</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{expenseCategories.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select>{errors.category && <small className="validation-error">{errors.category}</small>}<Link className="form-helper-link" href="/categories">Добавить категорию</Link></label>
                <label><span>Дата *</span><input value={date} onChange={(event) => setDate(event.target.value)} type="date" />{errors.date && <small className="validation-error">{errors.date}</small>}</label>
              </div>
              <label><span>Описание</span><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Например, ужин с друзьями" /></label>
              <button className="save-expense" type="submit">Добавить расход</button>
              <p>В демо-режиме данные остаются в этом браузере. После входа они сохраняются в аккаунт.</p>
            </form>
          </section>
        </div>
      )}

      {incomeModalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIncomeModalOpen(false); }}>
          <section className="expense-modal" role="dialog" aria-modal="true" aria-labelledby="income-modal-title">
            <div className="modal-head"><div><span>Новое поступление</span><h2 id="income-modal-title">Добавить доход</h2></div><button onClick={() => setIncomeModalOpen(false)} aria-label="Закрыть"><X /></button></div>
            <div className="quick-line-input"><label><span>Быстрый ввод</span><div><input value={quickIncome} onChange={(event) => setQuickIncome(event.target.value)} placeholder="45000 зарплата" /><button type="button" onClick={submitQuickIncome}>Добавить</button></div></label></div>
            <form onSubmit={submitIncome} noValidate>
              <label className="amount-field"><span>Сумма *</span><div><input value={incomeAmount} onChange={(event) => setIncomeAmount(event.target.value)} inputMode="decimal" placeholder="0" /><b>₽</b></div></label>
              <div className="form-grid">
                <label><span>Источник *</span><select value={incomeSource} onChange={(event) => setIncomeSource(event.target.value)}>{(incomeNames.length ? incomeNames : defaultIncomeSources).map((item) => <option key={item}>{item}</option>)}</select></label>
                <label><span>Дата *</span><input value={incomeDate} onChange={(event) => setIncomeDate(event.target.value)} type="date" /></label>
              </div>
              <label><span>Описание</span><input value={incomeDescription} onChange={(event) => setIncomeDescription(event.target.value)} placeholder="Например, аванс или перевод" /></label>
              <button className="save-expense" type="submit">Добавить доход</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
