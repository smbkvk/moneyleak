"use client";

import { Check, Database, RotateCcw, Save, UploadCloud, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { challengesRepository } from "../../../features/challenges/challengesRepository";
import { expensesRepository, readLocalExpenses } from "../../../features/expenses/expensesRepository";
import { goalsRepository } from "../../../features/goals/goalsRepository";
import { profileRepository } from "../../../features/profile/profileRepository";
import { getSupabaseClient } from "../../../lib/supabase/client";
import { useAuth } from "../../../store/auth-store";
import { useChallenges } from "../../../store/challenges-store";
import { useExpenses } from "../../../store/expenses-store";
import { useGoals } from "../../../store/goals-store";
import { useProfile } from "../../../store/profile-store";
import { financialGoalOptions, type MainFinancialGoal } from "../../../types/user-data";

const defaultGoal = financialGoalOptions[4];

export default function SettingsPage() {
  const { profile, ready, saveProfile, clearProfile } = useProfile();
  const { user, configured } = useAuth();
  const { expenses, clearExpenses } = useExpenses();
  const { clearGoals } = useGoals();
  const { resetChallenges } = useChallenges();
  const [name, setName] = useState("");
  const [income, setIncome] = useState("");
  const [budget, setBudget] = useState("80000");
  const [mainGoal, setMainGoal] = useState<MainFinancialGoal>(defaultGoal);
  const [saved, setSaved] = useState(false);
  const [dataMessage, setDataMessage] = useState("");
  const [migrating, setMigrating] = useState(false);
  const [localExpenseCount, setLocalExpenseCount] = useState(0);

  useEffect(() => {
    if (!profile) return;
    const timer = window.setTimeout(() => {
      setName(profile.name);
      setIncome(String(profile.monthlyIncome));
      setBudget(String(profile.monthlyBudget));
      setMainGoal(profile.mainGoal);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [profile]);

  useEffect(() => {
    const timer = window.setTimeout(() => setLocalExpenseCount(readLocalExpenses().length), 0);
    return () => window.clearTimeout(timer);
  }, [expenses.length]);

  if (!ready) return <ExpenseLoadingState />;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || Number(income) <= 0 || Number(budget) <= 0) return;
    void saveProfile({ name: name.trim(), monthlyIncome: Number(income), monthlyBudget: Number(budget), mainGoal, currency: "₽" });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  function cancelChanges() {
    setName(profile?.name ?? "");
    setIncome(profile ? String(profile.monthlyIncome) : "");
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
      setDataMessage(`Готово: перенесено расходов — ${expenseCount}, целей — ${goalCount}, челленджей — ${challengeCount}${profileMoved ? ", профиль обновлён" : ""}.`);
    } catch {
      setDataMessage("Не удалось перенести данные. Проверьте настройки Supabase и попробуйте ещё раз.");
    } finally {
      setMigrating(false);
    }
  }

  function clearLocalData() {
    if (!window.confirm("Очистить локальные данные на этом устройстве?")) return;
    void expensesRepository.clearLocal();
    void goalsRepository.clearLocal();
    void challengesRepository.resetLocal();
    void profileRepository.clearLocal();
    if (!user) {
      clearExpenses();
      clearGoals();
      resetChallenges();
      clearProfile();
    }
    setLocalExpenseCount(0);
    setDataMessage("Локальные данные очищены.");
  }

  const storageMode = user && configured ? "Аккаунт подключён" : "Демо-режим";

  return (
    <div className="settings-page app-page">
      {!profile && <section className="settings-notice"><span>Профиль ещё не заполнен</span><p>Сохраните настройки здесь или пройдите короткое знакомство.</p><a href="/onboarding">Настроить профиль</a></section>}
      <form className="app-panel settings-form" onSubmit={submit}>
        <div className="app-section-head"><div><span>{storageMode}</span><h2>Основные настройки</h2></div><span className="currency-badge">₽</span></div>
        <div className="settings-grid">
          <label><span>Имя</span><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Ваше имя" /></label>
          <label><span>Ежемесячный доход</span><div className="input-with-currency"><input required min="1" type="number" value={income} onChange={(event) => setIncome(event.target.value)} placeholder="120000" /><b>₽</b></div></label>
          <label><span>Месячный лимит расходов</span><div className="input-with-currency"><input required min="1" type="number" value={budget} onChange={(event) => setBudget(event.target.value)} /><b>₽</b></div></label>
          <label><span>Валюта</span><select disabled><option>₽ Российский рубль</option></select></label>
          <label className="settings-goal"><span>Главная финансовая цель</span><select value={mainGoal} onChange={(event) => setMainGoal(event.target.value as MainFinancialGoal)}>{financialGoalOptions.map((goal) => <option key={goal}>{goal}</option>)}</select></label>
        </div>
        <div className="settings-actions"><button type="submit" className="settings-save">{saved ? <><Check />Сохранено</> : <><Save />Сохранить</>}</button><button type="button" className="settings-cancel" onClick={cancelChanges}><X />Отмена</button>{profile && <button type="button" className="settings-reset" onClick={() => { if (window.confirm("Удалить профиль?")) clearProfile(); }}><RotateCcw />Сбросить профиль</button>}</div>
        <p className="settings-footnote">Изменения сохраняются в активном режиме: локально или в подключённом аккаунте.</p>
      </form>

      <section className="app-panel settings-data-panel">
        <div className="app-section-head"><div><span>Данные</span><h2>Хранение и перенос</h2></div><span className={`mode-pill ${user && configured ? "connected" : ""}`}>{storageMode}</span></div>
        <div className="data-mode-grid">
          <article><Database /><div><span>Текущий режим</span><strong>{storageMode}</strong><p>{user && configured ? "Данные берутся из Supabase для текущего аккаунта." : "Supabase не подключён или вход не выполнен. Работает локальный режим."}</p></div></article>
          <article><Database /><div><span>Локальные расходы</span><strong>{localExpenseCount}</strong><p>Это данные, сохранённые в памяти этого браузера.</p></div></article>
        </div>
        <div className="settings-actions data-actions">
          <button type="button" className="settings-reset" onClick={clearLocalData}><X />Очистить локальные данные</button>
          {user && configured && <button type="button" className="settings-save" onClick={() => void migrateLocalData()} disabled={migrating}><UploadCloud />{migrating ? "Переносим..." : "Перенести локальные данные в аккаунт"}</button>}
        </div>
        {dataMessage && <p className="settings-data-message">{dataMessage}</p>}
      </section>
    </div>
  );
}
