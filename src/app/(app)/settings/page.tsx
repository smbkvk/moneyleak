"use client";

import { Check, Crown, Database, Repeat, RotateCcw, Save, Tags, UploadCloud, WalletCards, X } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { readLocalCategoryBudgets, readLocalCategories } from "../../../features/categories/categoriesRepository";
import { challengesRepository } from "../../../features/challenges/challengesRepository";
import { expensesRepository, readLocalExpenses } from "../../../features/expenses/expensesRepository";
import { goalsRepository } from "../../../features/goals/goalsRepository";
import { incomesRepository, readLocalIncomes } from "../../../features/incomes/incomesRepository";
import { profileRepository } from "../../../features/profile/profileRepository";
import { getSupabaseClient } from "../../../lib/supabase/client";
import { clearDemoData, hasLocalFinanceData, seedDemoData } from "../../../lib/demo-data";
import { useAuth } from "../../../store/auth-store";
import { useCategories } from "../../../store/categories-store";
import { useChallenges } from "../../../store/challenges-store";
import { useExpenses } from "../../../store/expenses-store";
import { useGoalContributions } from "../../../store/goal-contributions-store";
import { useGoals } from "../../../store/goals-store";
import { useIncomes } from "../../../store/incomes-store";
import { useProfile } from "../../../store/profile-store";
import { useRecurringPayments } from "../../../store/recurring-store";
import { financialGoalOptions, type MainFinancialGoal } from "../../../types/user-data";

const defaultGoal = financialGoalOptions[4];

export default function SettingsPage() {
  const { profile, ready, saveProfile, clearProfile } = useProfile();
  const { user, configured } = useAuth();
  const { expenses, clearExpenses } = useExpenses();
  const { incomes, clearIncomes } = useIncomes();
  const { goals, clearGoals } = useGoals();
  const { contributions: goalContributions, clearContributions } = useGoalContributions();
  const { challenges, resetChallenges } = useChallenges();
  const { categories, budgets } = useCategories();
  const { recurringPayments } = useRecurringPayments();
  const [name, setName] = useState("");
  const [income, setIncome] = useState("");
  const [budget, setBudget] = useState("80000");
  const [mainGoal, setMainGoal] = useState<MainFinancialGoal>(defaultGoal);
  const [saved, setSaved] = useState(false);
  const [dataMessage, setDataMessage] = useState("");
  const [migrating, setMigrating] = useState(false);
  const [localCounts, setLocalCounts] = useState({ expenses: 0, incomes: 0, categories: 0, budgets: 0 });

  useEffect(() => {
    if (!profile) return;
    const timer = window.setTimeout(() => {
      setName(profile.name);
      setIncome(String(profile.monthlyIncome || ""));
      setBudget(String(profile.monthlyBudget));
      setMainGoal(profile.mainGoal);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [profile]);

  useEffect(() => {
    const timer = window.setTimeout(() => setLocalCounts({
      expenses: readLocalExpenses().length,
      incomes: readLocalIncomes().length,
      categories: readLocalCategories().filter((category) => !category.isDefault).length,
      budgets: readLocalCategoryBudgets().length,
    }), 0);
    return () => window.clearTimeout(timer);
  }, [expenses.length, incomes.length]);

  if (!ready) return <ExpenseLoadingState />;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || Number(budget) <= 0) return;
    void saveProfile({ name: name.trim(), monthlyIncome: Number(income) || 0, monthlyBudget: Number(budget), mainGoal, currency: "₽" });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  function cancelChanges() {
    setName(profile?.name ?? "");
    setIncome(profile ? String(profile.monthlyIncome || "") : "");
    setBudget(profile ? String(profile.monthlyBudget) : "80000");
    setMainGoal(profile?.mainGoal ?? defaultGoal);
  }

  async function migrateLocalData() {
    if (!user || !configured) return;
    setMigrating(true);
    setDataMessage("");
    try {
      const context = { supabase: getSupabaseClient(), userId: user.id };
      const [expenseCount, goalCount, challengeCount, profileMoved] = await Promise.all([
        expensesRepository.migrateLocalToSupabase(context),
        goalsRepository.migrateLocalToSupabase(context),
        challengesRepository.migrateLocalToSupabase(context),
        profileRepository.migrateLocalToSupabase(context),
      ]);
      setDataMessage(`Готово: перенесено расходов — ${expenseCount}, целей — ${goalCount}, челленджей — ${challengeCount}${profileMoved ? ", профиль обновлён" : ""}. Доходы и категории сохранятся в аккаунт после следующего изменения.`);
    } catch {
      setDataMessage("Не удалось перенести данные. Проверьте настройки Supabase и попробуйте ещё раз.");
    } finally {
      setMigrating(false);
    }
  }

  function clearLocalData() {
    if (!window.confirm("Очистить локальные данные на этом устройстве?")) return;
    clearDemoData();
    void expensesRepository.clearLocal();
    void incomesRepository.clearLocal();
    void goalsRepository.clearLocal();
    void challengesRepository.resetLocal();
    void profileRepository.clearLocal();
    if (!user) {
      clearExpenses();
      clearIncomes();
      clearGoals();
      clearContributions();
      resetChallenges();
      clearProfile();
    }
    setLocalCounts({ expenses: 0, incomes: 0, categories: 0, budgets: 0 });
    setDataMessage("Локальные данные очищены.");
  }

  function loadDemoData() {
    if (user && configured) {
      setDataMessage("Демо-данные не загружаются в аккаунт, чтобы не смешивать их с реальными данными. Выйдите из аккаунта или используйте демо-режим.");
      return;
    }
    if (hasLocalFinanceData() && !window.confirm("Заменить текущие локальные данные демо-набором? Это перезапишет данные в демо-режиме на этом устройстве.")) return;
    seedDemoData();
    setDataMessage("Демо-данные загружены. Обновляем приложение...");
    window.setTimeout(() => window.location.reload(), 450);
  }

  function removeDemoData() {
    if (!window.confirm("Очистить локальные демо-данные на этом устройстве?")) return;
    clearDemoData();
    setDataMessage("Демо-данные очищены. Обновляем приложение...");
    window.setTimeout(() => window.location.reload(), 450);
  }

  const storageMode = user && configured ? "Аккаунт подключён" : "Демо-режим";

  function downloadFile(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function csvCell(value: unknown) {
    const text = String(value ?? "");
    return `"${text.replaceAll('"', '""')}"`;
  }

  function exportExpensesCsv() {
    const rows = [["Дата", "Сумма", "Категория", "Описание", "Создано"], ...expenses.map((expense) => [expense.date, expense.amount, expense.category, expense.description, expense.createdAt])];
    downloadFile("moneyleak-expenses.csv", rows.map((row) => row.map(csvCell).join(",")).join("\n"), "text/csv;charset=utf-8");
  }

  function exportIncomesCsv() {
    const rows = [["Дата", "Сумма", "Источник", "Описание", "Создано"], ...incomes.map((incomeItem) => [incomeItem.date, incomeItem.amount, incomeItem.source, incomeItem.description, incomeItem.createdAt])];
    downloadFile("moneyleak-incomes.csv", rows.map((row) => row.map(csvCell).join(",")).join("\n"), "text/csv;charset=utf-8");
  }

  function exportOperationsCsv() {
    const operations = [
      ...expenses.map((expense) => ["Расход", expense.date, -expense.amount, expense.category, expense.description, expense.createdAt]),
      ...incomes.map((incomeItem) => ["Доход", incomeItem.date, incomeItem.amount, incomeItem.source, incomeItem.description, incomeItem.createdAt]),
    ].sort((a, b) => String(b[1]).localeCompare(String(a[1])) || String(b[5]).localeCompare(String(a[5])));
    const rows = [["Тип", "Дата", "Сумма", "Категория/источник", "Описание", "Создано"], ...operations];
    downloadFile("moneyleak-operations.csv", rows.map((row) => row.map(csvCell).join(",")).join("\n"), "text/csv;charset=utf-8");
  }

  function exportBackupJson() {
    downloadFile("moneyleak-backup.json", JSON.stringify({
      exportedAt: new Date().toISOString(),
      profile,
      expenses,
      incomes,
      goals,
      goalContributions,
      challenges,
      categories,
      categoryBudgets: budgets,
      recurringPayments,
    }, null, 2), "application/json;charset=utf-8");
  }

  return (
    <div className="settings-page app-page">
      {!profile && <section className="settings-notice"><span>Профиль ещё не заполнен</span><p>Сохраните настройки здесь или пройдите короткое знакомство.</p><Link href="/onboarding">Настроить профиль</Link></section>}
      <form className="app-panel settings-form" onSubmit={submit}>
        <div className="app-section-head"><div><span>{storageMode}</span><h2>Основные настройки</h2></div><span className="currency-badge">₽</span></div>
        <p className="settings-footnote">Доходы лучше добавлять по факту поступления денег. Так MoneyLeak точнее считает остаток. Поле ожидаемого дохода ниже — необязательная справочная оценка для старых профилей.</p>
        <div className="settings-grid">
          <label><span>Имя</span><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Ваше имя" /></label>
          <label><span>Ожидаемый доход — необязательно</span><div className="input-with-currency"><input min="0" type="number" value={income} onChange={(event) => setIncome(event.target.value)} placeholder="Можно оставить пустым" /><b>₽</b></div></label>
          <label><span>Месячный лимит расходов</span><div className="input-with-currency"><input required min="1" type="number" value={budget} onChange={(event) => setBudget(event.target.value)} /><b>₽</b></div></label>
          <label><span>Валюта</span><select disabled><option>₽ Российский рубль</option></select></label>
          <label className="settings-goal"><span>Главная финансовая цель</span><select value={mainGoal} onChange={(event) => setMainGoal(event.target.value as MainFinancialGoal)}>{financialGoalOptions.map((goal) => <option key={goal}>{goal}</option>)}</select></label>
        </div>
        <div className="settings-actions"><button type="submit" className="settings-save">{saved ? <><Check />Сохранено</> : <><Save />Сохранить</>}</button><button type="button" className="settings-cancel" onClick={cancelChanges}><X />Отмена</button>{profile && <button type="button" className="settings-reset" onClick={() => { if (window.confirm("Удалить профиль?")) clearProfile(); }}><RotateCcw />Сбросить профиль</button>}</div>
      </form>

      <section className="settings-shortcuts">
        <Link href="/income"><WalletCards />Управлять доходами</Link>
        <Link href="/recurring"><Repeat />Регулярные платежи</Link>
        <Link href="/categories"><Tags />Управлять категориями</Link>
        <Link href="/categories"><Tags />Управлять лимитами</Link>
        <Link href="/premium"><Crown />Premium <span className="premium-inline-badge">Скоро</span></Link>
      </section>

      <section className="settings-notice">
        <span>Будущие списания</span>
        <p>Добавьте подписки и обязательные платежи, чтобы MoneyLeak заранее учитывал будущие списания.</p>
        <Link href="/recurring">Открыть регулярные платежи</Link>
      </section>

      <section className="app-panel settings-data-panel">
        <div className="app-section-head"><div><span>Экспорт данных</span><h2>Резервная копия и CSV</h2></div></div>
        <p className="settings-footnote">Экспорт помогает сохранить резервную копию данных. Файл скачивается только на ваше устройство.</p>
        <div className="settings-actions data-actions export-actions">
          <button type="button" className="settings-save" onClick={exportExpensesCsv}>Скачать расходы CSV</button>
          <button type="button" className="settings-save" onClick={exportIncomesCsv}>Скачать доходы CSV</button>
          <button type="button" className="settings-save" onClick={exportOperationsCsv}>Скачать операции CSV</button>
          <button type="button" className="settings-save" onClick={exportBackupJson}>Скачать полный архив JSON</button>
        </div>
      </section>

      <section className="app-panel settings-data-panel">
        <div className="app-section-head"><div><span>Данные</span><h2>Хранение и перенос</h2></div><span className={`mode-pill ${user && configured ? "connected" : ""}`}>{storageMode}</span></div>
        <div className="data-mode-grid">
          <article><Database /><div><span>Текущий режим</span><strong>{storageMode}</strong><p>{user && configured ? "Данные берутся из Supabase для текущего аккаунта." : "Supabase не подключён или вход не выполнен. Работает локальный режим."}</p></div></article>
          <article><Database /><div><span>Локальные данные</span><strong>{localCounts.expenses + localCounts.incomes}</strong><p>Расходы: {localCounts.expenses}, доходы: {localCounts.incomes}, свои категории: {localCounts.categories}, лимиты: {localCounts.budgets}.</p></div></article>
        </div>
        <div className="settings-actions data-actions">
          <button type="button" className="settings-save" onClick={loadDemoData}><Database />Загрузить демо-данные</button>
          <button type="button" className="settings-cancel" onClick={removeDemoData}>Очистить демо-данные</button>
          <button type="button" className="settings-reset" onClick={clearLocalData}><X />Очистить локальные данные</button>
          {user && configured && <button type="button" className="settings-save" onClick={() => void migrateLocalData()} disabled={migrating}><UploadCloud />{migrating ? "Переносим..." : "Перенести локальные данные в аккаунт"}</button>}
        </div>
        {dataMessage && <p className="settings-data-message">{dataMessage}</p>}
      </section>
    </div>
  );
}
