"use client";

import { ArrowLeft, ArrowRight, Check, PiggyBank, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useProfile } from "../../store/profile-store";
import { financialGoalOptions, type MainFinancialGoal } from "../../types/user-data";
import "./onboarding.css";

export default function OnboardingPage() {
  const router = useRouter();
  const { saveProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [monthlyBudget, setMonthlyBudget] = useState("80000");
  const [mainGoal, setMainGoal] = useState<MainFinancialGoal>("Просто понять, куда уходят деньги");
  const [error, setError] = useState("");

  function next() {
    if (step === 1 && !name.trim()) return setError("Введите имя, чтобы мы могли обращаться к вам");
    if (step === 2 && (Number(monthlyIncome) <= 0 || Number(monthlyBudget) <= 0)) return setError("Доход и лимит должны быть больше нуля");
    setError(""); setStep((current) => Math.min(3, current + 1));
  }

  function complete(event: FormEvent) {
    event.preventDefault();
    saveProfile({ name: name.trim(), monthlyIncome: Number(monthlyIncome), monthlyBudget: Number(monthlyBudget), mainGoal, currency: "₽" });
    router.push("/dashboard");
  }

  return (
    <main className="onboarding-page">
      <div className="onboarding-orb" />
      <header><Link href="/" className="onboarding-brand"><span>₽</span>Money<em>Leak</em></Link><Link href="/dashboard">Пропустить</Link></header>
      <section className="onboarding-card">
        <div className="onboarding-progress"><div>{[1,2,3].map((item) => <span key={item} className={item <= step ? "active" : ""}>{item < step ? <Check /> : item}</span>)}</div><p>Шаг {step} из 3</p></div>
        <form onSubmit={complete}>
          {step === 1 && <div className="onboarding-step"><span className="step-icon"><Sparkles /></span><small>Давайте познакомимся</small><h1>Как вас зовут?</h1><p>Имя будет использоваться только внутри приложения на этом устройстве.</p><label><span>Ваше имя</span><input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Например, Алексей" /></label></div>}
          {step === 2 && <div className="onboarding-step"><span className="step-icon"><PiggyBank /></span><small>Финансовая основа</small><h1>Настроим ваш месяц</h1><p>Эти значения помогут рассчитывать остаток бюджета и прогнозировать цели.</p><div className="onboarding-money-grid"><label><span>Ежемесячный доход</span><div><input inputMode="numeric" value={monthlyIncome} onChange={(event) => setMonthlyIncome(event.target.value)} placeholder="120 000" /><b>₽</b></div></label><label><span>Лимит расходов</span><div><input inputMode="numeric" value={monthlyBudget} onChange={(event) => setMonthlyBudget(event.target.value)} /><b>₽</b></div></label></div><div className="currency-note"><span>Валюта</span><strong>₽ Российский рубль</strong></div></div>}
          {step === 3 && <div className="onboarding-step"><span className="step-icon"><PiggyBank /></span><small>Ваш фокус</small><h1>Что сейчас важнее всего?</h1><p>MoneyLeak будет учитывать этот приоритет в подсказках.</p><div className="goal-options">{financialGoalOptions.map((goal) => <label key={goal} className={mainGoal === goal ? "selected" : ""}><input type="radio" name="mainGoal" checked={mainGoal === goal} onChange={() => setMainGoal(goal)} /><span>{goal}</span><i>{mainGoal === goal && <Check />}</i></label>)}</div></div>}
          {error && <div className="onboarding-error">{error}</div>}
          <div className="onboarding-actions">{step > 1 && <button type="button" className="back" onClick={() => setStep((current) => current - 1)}><ArrowLeft />Назад</button>}{step < 3 ? <button type="button" className="next" onClick={next}>Продолжить<ArrowRight /></button> : <button type="submit" className="next">Готово<ArrowRight /></button>}</div>
        </form>
      </section>
      <p className="onboarding-privacy">Все данные хранятся только локально в вашем браузере.</p>
    </main>
  );
}
