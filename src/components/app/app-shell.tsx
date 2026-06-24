"use client";

import { CalendarDays, Plus, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../store/auth-store";
import { useCategories } from "../../store/categories-store";
import { useExpenses } from "../../store/expenses-store";
import { useIncomes } from "../../store/incomes-store";
import { useProfile } from "../../store/profile-store";
import { BottomNav, Sidebar } from "./app-navigation";

export const OPEN_EXPENSE_MODAL_EVENT = "moneyleak:open-expense-modal";

const titles: Record<string, { title: string; eyebrow: string }> = {
  "/dashboard": { title: "Главная", eyebrow: "Ваш финансовый обзор" },
  "/expenses": { title: "Расходы", eyebrow: "Все траты в одном месте" },
  "/income": { title: "Доходы", eyebrow: "Поступления и источники денег" },
  "/analytics": { title: "Аналитика", eyebrow: "Понятно о ваших привычках" },
  "/leaks": { title: "Денежные утечки", eyebrow: "Здесь можно сохранить больше" },
  "/goals": { title: "Цели", eyebrow: "Прогресс, который мотивирует" },
  "/challenges": { title: "Челленджи", eyebrow: "Маленькие шаги к большим целям" },
  "/review": { title: "Финансовый разбор", eyebrow: "Персональные выводы месяца" },
  "/settings": { title: "Настройки", eyebrow: "Ваш профиль и данные" },
  "/categories": { title: "Категории", eyebrow: "Расходы, доходы и лимиты" },
};

function todayInputValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const page = titles[pathname] ?? titles["/dashboard"];
  const { addExpense, ready, syncing, error: expenseError } = useExpenses();
  const { expenseCategories, syncing: categoriesSyncing, error: categoriesError } = useCategories();
  const { syncing: incomesSyncing, error: incomesError } = useIncomes();
  const { profile } = useProfile();
  const { email, user, configured, ready: authReady, signOut } = useAuth();
  const defaultCategory = useMemo(() => expenseCategories[0]?.name ?? "Доставка", [expenseCategories]);
  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayInputValue);
  const [errors, setErrors] = useState<{ amount?: string; category?: string; date?: string }>({});
  const [toast, setToast] = useState("");

  useEffect(() => {
    const openModal = () => setModalOpen(true);
    window.addEventListener(OPEN_EXPENSE_MODAL_EVENT, openModal);
    return () => window.removeEventListener(OPEN_EXPENSE_MODAL_EVENT, openModal);
  }, []);

  function closeModal() {
    setModalOpen(false);
    setErrors({});
  }

  function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(amount.replace(",", "."));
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
    setModalOpen(false);
    setToast("Расход добавлен");
    window.setTimeout(() => setToast(""), 2400);
  }

  const monthLabel = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(new Date());

  if (!authReady) {
    return <div className="app-experience"><div className="app-auth-loading"><span>MoneyLeak</span><strong>Загружаем приложение</strong><p>Проверяем режим хранения и готовим ваши данные.</p></div></div>;
  }

  const modeText = user && configured ? "Данные сохраняются в аккаунт." : "Вы в демо-режиме. Войдите, чтобы сохранить данные в аккаунте.";
  const syncError = expenseError || incomesError || categoriesError;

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
        {(syncing || incomesSyncing || categoriesSyncing) && <div className="app-sync-banner">Сохраняем изменения...</div>}
        {syncError && <div className="app-sync-banner error">{syncError}</div>}
        <div className="app-content">{children}</div>
      </div>
      <button className="quick-add" disabled={!ready} onClick={() => setModalOpen(true)} aria-label="Добавить расход"><Plus /><span>Добавить расход</span></button>
      <BottomNav />
      {toast && <div className="app-toast" role="status">✓ {toast}</div>}

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <section className="expense-modal" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
            <div className="modal-head"><div><span>Новая операция</span><h2 id="expense-modal-title">Добавить расход</h2></div><button onClick={closeModal} aria-label="Закрыть"><X /></button></div>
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
    </div>
  );
}
