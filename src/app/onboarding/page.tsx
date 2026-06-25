"use client";

import { ArrowLeft, ArrowRight, Check, Flag, PiggyBank, ReceiptText, Sparkles, WalletCards } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useCategories } from "../../store/categories-store";
import { useExpenses } from "../../store/expenses-store";
import { useGoals } from "../../store/goals-store";
import { useIncomes } from "../../store/incomes-store";
import { useProfile } from "../../store/profile-store";
import { financialGoalOptions, type MainFinancialGoal } from "../../types/user-data";
import "./onboarding.css";

const totalSteps = 6;

function todayInputValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function defaultDeadline() {
  const date = new Date();
  date.setMonth(date.getMonth() + 6);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseAmount(value: string) {
  return Number(value.replace(/\s/g, "").replace(",", "."));
}

export default function OnboardingPage() {
  const router = useRouter();
  const { saveProfile } = useProfile();
  const { addGoal } = useGoals();
  const { addIncome } = useIncomes();
  const { addExpense } = useExpenses();
  const { expenseCategories, incomeCategories } = useCategories();

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [monthlyBudget, setMonthlyBudget] = useState("80000");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [mainGoal, setMainGoal] = useState<MainFinancialGoal>(financialGoalOptions[4]);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalDeadline, setGoalDeadline] = useState(defaultDeadline);
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeSource, setIncomeSource] = useState("Зарплата");
  const [incomeDate, setIncomeDate] = useState(todayInputValue);
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Доставка");
  const [expenseDescription, setExpenseDescription] = useState("");
  const [expenseDate, setExpenseDate] = useState(todayInputValue);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const expenseNames = useMemo(() => expenseCategories.map((category) => category.name), [expenseCategories]);
  const incomeNames = useMemo(() => incomeCategories.map((category) => category.name), [incomeCategories]);

  function validateCurrentStep() {
    if (step === 1 && !name.trim()) return "Введите имя — так MoneyLeak будет обращаться к вам по-человечески.";
    if (step === 2 && parseAmount(monthlyBudget) <= 0) return "Месячный лимит должен быть больше нуля.";
    if (step === 2 && monthlyIncome.trim() && parseAmount(monthlyIncome) < 0) return "Ожидаемый доход не может быть отрицательным.";
    if (step === 3 && goalTitle.trim() && parseAmount(goalTarget) <= 0) return "Если добавляете цель, укажите сумму больше нуля.";
    if (step === 4 && incomeAmount.trim() && parseAmount(incomeAmount) <= 0) return "Если добавляете доход, сумма должна быть больше нуля.";
    if (step === 5 && expenseAmount.trim() && parseAmount(expenseAmount) <= 0) return "Если добавляете расход, сумма должна быть больше нуля.";
    return "";
  }

  function next() {
    const nextError = validateCurrentStep();
    if (nextError) {
      setError(nextError);
      return;
    }
    setError("");
    setStep((current) => Math.min(totalSteps, current + 1));
  }

  function skipOptionalStep() {
    setError("");
    setStep((current) => Math.min(totalSteps, current + 1));
  }

  async function complete() {
    const nextError = validateCurrentStep();
    if (nextError) {
      setError(nextError);
      return;
    }
    setSaving(true);
    await saveProfile({
      name: name.trim(),
      monthlyIncome: monthlyIncome.trim() ? parseAmount(monthlyIncome) : 0,
      monthlyBudget: parseAmount(monthlyBudget),
      mainGoal,
      currency: "₽" as never,
    });
    if (goalTitle.trim() && parseAmount(goalTarget) > 0) {
      addGoal({ title: goalTitle.trim(), targetAmount: parseAmount(goalTarget), currentAmount: 0, deadline: goalDeadline });
    }
    if (incomeAmount.trim() && parseAmount(incomeAmount) > 0) {
      await addIncome({ amount: parseAmount(incomeAmount), source: incomeSource, description: "Добавлено во время онбординга", date: incomeDate });
    }
    if (expenseAmount.trim() && parseAmount(expenseAmount) > 0) {
      await addExpense({ amount: parseAmount(expenseAmount), category: expenseCategory, description: expenseDescription.trim(), date: expenseDate });
    }
    router.push("/dashboard");
  }

  return (
    <main className="onboarding-page">
      <div className="onboarding-orb" />
      <header>
        <Link href="/" className="onboarding-brand"><span>₽</span>Money<em>Leak</em></Link>
        <Link href="/dashboard">Пропустить</Link>
      </header>

      <section className="onboarding-card">
        <div className="onboarding-progress">
          <div>{Array.from({ length: totalSteps }, (_, index) => index + 1).map((item) => <span key={item} className={item <= step ? "active" : ""}>{item < step ? <Check /> : item}</span>)}</div>
          <p>Шаг {step} из {totalSteps}</p>
        </div>

        {step === 1 && (
          <div className="onboarding-step">
            <span className="step-icon"><Sparkles /></span>
            <small>Познакомимся</small>
            <h1>Как вас зовут?</h1>
            <p>Имя нужно только для приветствия и более живых подсказок внутри приложения.</p>
            <label><span>Ваше имя</span><input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Например, Алексей" /></label>
          </div>
        )}

        {step === 2 && (
          <div className="onboarding-step">
            <span className="step-icon"><PiggyBank /></span>
            <small>Настроим лимит</small>
            <h1>Каким должен быть ваш месяц?</h1>
            <p>Лимит расходов влияет на остаток бюджета, рекомендации и прогноз по целям. Реальные поступления лучше добавлять отдельными доходами.</p>
            <div className="onboarding-money-grid">
              <label><span>Месячный лимит расходов *</span><div><input inputMode="numeric" value={monthlyBudget} onChange={(event) => setMonthlyBudget(event.target.value)} /><b>₽</b></div></label>
              <label><span>Ожидаемый доход — необязательно</span><div><input inputMode="numeric" value={monthlyIncome} onChange={(event) => setMonthlyIncome(event.target.value)} placeholder="Можно оставить пустым" /><b>₽</b></div></label>
            </div>
            <div className="currency-note"><span>Валюта</span><strong>₽ Российский рубль</strong></div>
          </div>
        )}

        {step === 3 && (
          <div className="onboarding-step">
            <span className="step-icon"><Flag /></span>
            <small>Добавим первую цель</small>
            <h1>На что хочется накопить?</h1>
            <p>Этот шаг можно пропустить. Цель поможет сразу увидеть, как расходы влияют на накопления.</p>
            <div className="onboarding-money-grid">
              <label><span>Название цели</span><input value={goalTitle} onChange={(event) => setGoalTitle(event.target.value)} placeholder="Новый ноутбук" /></label>
              <label><span>Сумма цели</span><div><input inputMode="numeric" value={goalTarget} onChange={(event) => setGoalTarget(event.target.value)} placeholder="180 000" /><b>₽</b></div></label>
            </div>
            <label><span>Дедлайн</span><input type="date" value={goalDeadline} onChange={(event) => setGoalDeadline(event.target.value)} /></label>
          </div>
        )}

        {step === 4 && (
          <div className="onboarding-step">
            <span className="step-icon"><WalletCards /></span>
            <small>Добавим первое поступление</small>
            <h1>Есть доход за этот месяц?</h1>
            <p>Необязательно, но так MoneyLeak точнее покажет остаток денег.</p>
            <div className="onboarding-money-grid">
              <label><span>Сумма дохода</span><div><input inputMode="numeric" value={incomeAmount} onChange={(event) => setIncomeAmount(event.target.value)} placeholder="80 000" /><b>₽</b></div></label>
              <label><span>Источник</span><select value={incomeSource} onChange={(event) => setIncomeSource(event.target.value)}>{(incomeNames.length ? incomeNames : ["Зарплата", "Подработка", "Подарок"]).map((source) => <option key={source}>{source}</option>)}</select></label>
            </div>
            <label><span>Дата</span><input type="date" value={incomeDate} onChange={(event) => setIncomeDate(event.target.value)} /></label>
          </div>
        )}

        {step === 5 && (
          <div className="onboarding-step">
            <span className="step-icon"><ReceiptText /></span>
            <small>Добавим первую трату</small>
            <h1>С чего начнём отслеживание?</h1>
            <p>Можно добавить любую недавнюю трату — приложение сразу начнёт строить аналитику.</p>
            <div className="onboarding-money-grid">
              <label><span>Сумма расхода</span><div><input inputMode="numeric" value={expenseAmount} onChange={(event) => setExpenseAmount(event.target.value)} placeholder="850" /><b>₽</b></div></label>
              <label><span>Категория</span><select value={expenseCategory} onChange={(event) => setExpenseCategory(event.target.value)}>{(expenseNames.length ? expenseNames : ["Доставка", "Кофе", "Такси"]).map((category) => <option key={category}>{category}</option>)}</select></label>
            </div>
            <label><span>Описание</span><input value={expenseDescription} onChange={(event) => setExpenseDescription(event.target.value)} placeholder="Например, ужин домой" /></label>
            <label><span>Дата</span><input type="date" value={expenseDate} onChange={(event) => setExpenseDate(event.target.value)} /></label>
          </div>
        )}

        {step === 6 && (
          <div className="onboarding-step onboarding-finish">
            <span className="step-icon"><Check /></span>
            <small>Готово</small>
            <h1>MoneyLeak настроен</h1>
            <p>Профиль, лимит и первые данные будут сохранены в текущем режиме: в аккаунт Supabase после входа или локально в демо-режиме.</p>
            <div className="onboarding-summary">
              <span>Лимит месяца <strong>{parseAmount(monthlyBudget).toLocaleString("ru-RU")} ₽</strong></span>
              <span>Фокус <strong>{mainGoal}</strong></span>
              <span>Первые данные <strong>{[goalTitle.trim() && "цель", incomeAmount.trim() && "доход", expenseAmount.trim() && "расход"].filter(Boolean).join(", ") || "можно добавить позже"}</strong></span>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="goal-options onboarding-goal-options">
            {financialGoalOptions.map((goal) => (
              <label key={goal} className={mainGoal === goal ? "selected" : ""}>
                <input type="radio" name="mainGoal" checked={mainGoal === goal} onChange={() => setMainGoal(goal)} />
                <span>{goal}</span>
                <i>{mainGoal === goal && <Check />}</i>
              </label>
            ))}
          </div>
        )}

        {error && <div className="onboarding-error">{error}</div>}

        <div className="onboarding-actions">
          {step > 1 && <button type="button" className="back" onClick={() => setStep((current) => current - 1)}><ArrowLeft />Назад</button>}
          {step >= 3 && step <= 5 && <button type="button" className="back" onClick={skipOptionalStep}>Пропустить</button>}
          {step < totalSteps ? <button type="button" className="next" onClick={next}>Продолжить<ArrowRight /></button> : <button type="button" className="next" onClick={() => void complete()} disabled={saving}>{saving ? "Сохраняем..." : "Перейти в приложение"}<ArrowRight /></button>}
        </div>
      </section>

      <p className="onboarding-privacy">Данные сохраняются в выбранном режиме хранения. Без входа — только в этом браузере.</p>
    </main>
  );
}
