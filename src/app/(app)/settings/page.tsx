"use client";

import { Check, RotateCcw, Save, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { useProfile } from "../../../store/profile-store";
import { financialGoalOptions, type MainFinancialGoal } from "../../../types/user-data";

export default function SettingsPage() {
  const { profile, ready, saveProfile, clearProfile } = useProfile();
  const [name, setName] = useState("");
  const [income, setIncome] = useState("");
  const [budget, setBudget] = useState("80000");
  const [mainGoal, setMainGoal] = useState<MainFinancialGoal>("Просто понять, куда уходят деньги");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const timer = window.setTimeout(() => { setName(profile.name); setIncome(String(profile.monthlyIncome)); setBudget(String(profile.monthlyBudget)); setMainGoal(profile.mainGoal); }, 0);
    return () => window.clearTimeout(timer);
  }, [profile]);

  if (!ready) return <ExpenseLoadingState />;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || Number(income) <= 0 || Number(budget) <= 0) return;
    saveProfile({ name: name.trim(), monthlyIncome: Number(income), monthlyBudget: Number(budget), mainGoal, currency: "₽" });
    setSaved(true); window.setTimeout(() => setSaved(false), 2000);
  }

  function cancelChanges() {
    setName(profile?.name ?? "");
    setIncome(profile ? String(profile.monthlyIncome) : "");
    setBudget(profile ? String(profile.monthlyBudget) : "80000");
    setMainGoal(profile?.mainGoal ?? "Просто понять, куда уходят деньги");
  }

  return <div className="settings-page app-page">
    {!profile && <section className="settings-notice"><span>Профиль ещё не заполнен</span><p>Сохраните настройки здесь или пройдите короткое знакомство.</p><a href="/onboarding">Настроить профиль</a></section>}
    <form className="app-panel settings-form" onSubmit={submit}>
      <div className="app-section-head"><div><span>Локальный профиль</span><h2>Основные настройки</h2></div><span className="currency-badge">₽</span></div>
      <div className="settings-grid">
        <label><span>Имя</span><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Ваше имя" /></label>
        <label><span>Ежемесячный доход</span><div className="input-with-currency"><input required min="1" type="number" value={income} onChange={(event) => setIncome(event.target.value)} placeholder="120000" /><b>₽</b></div></label>
        <label><span>Месячный лимит расходов</span><div className="input-with-currency"><input required min="1" type="number" value={budget} onChange={(event) => setBudget(event.target.value)} /><b>₽</b></div></label>
        <label><span>Валюта</span><select disabled><option>₽ Российский рубль</option></select></label>
        <label className="settings-goal"><span>Главная финансовая цель</span><select value={mainGoal} onChange={(event) => setMainGoal(event.target.value as MainFinancialGoal)}>{financialGoalOptions.map((goal) => <option key={goal}>{goal}</option>)}</select></label>
      </div>
      <div className="settings-actions"><button type="submit" className="settings-save">{saved ? <><Check />Сохранено</> : <><Save />Сохранить</>}</button><button type="button" className="settings-cancel" onClick={cancelChanges}><X />Отмена</button>{profile && <button type="button" className="settings-reset" onClick={() => { if (window.confirm("Удалить локальный профиль?")) clearProfile(); }}><RotateCcw />Сбросить профиль</button>}</div>
      <p className="settings-footnote">Изменения сохраняются только в памяти этого браузера.</p>
    </form>
  </div>;
}
