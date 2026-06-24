"use client";

import { ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { LeakCard } from "../../../components/app/cards";
import { EmptyExpensesState, ExpenseLoadingState } from "../../../components/app/expense-state";
import { formatMoney } from "../../../lib/expense-analytics";
import { useExpenses } from "../../../store/expenses-store";
import { useRecurringPayments } from "../../../store/recurring-store";

export default function LeaksPage() {
  const { ready, expenses, detectedLeaks } = useExpenses();
  const { activeRecurringPayments, monthlyRecurringTotal } = useRecurringPayments();
  const recurringSubscriptions = activeRecurringPayments.filter((payment) => payment.category === "Подписки").reduce((sum, payment) => sum + payment.amount, 0);
  const totalSaving = detectedLeaks.reduce((sum, leak) => sum + leak.saving, 0);
  const totalLeaks = detectedLeaks.reduce((sum, leak) => sum + leak.amount, 0);
  if (!ready) return <ExpenseLoadingState />;

  return (
    <div className="leaks-page app-page">
      <section className="leaks-hero">
        <div className="leaks-hero-icon"><Sparkles /></div>
        <div><span>{detectedLeaks.length ? `Найдено утечек: ${detectedLeaks.length}` : "Анализ завершён"}</span><h2>{detectedLeaks.length ? <>Можно сохранять ещё <em>{formatMoney(totalSaving)}</em> в месяц</> : <>Явных утечек <em>не найдено</em></>}</h2><p>{detectedLeaks.length ? "MoneyLeak нашёл категории, где можно сэкономить без жёстких ограничений." : "В этом месяце явных утечек не найдено. Продолжайте следить за расходами."}</p></div>
        <div className="leak-score"><strong>{detectedLeaks.length ? Math.max(35, 90 - detectedLeaks.length * 9) : 96}</strong><span>из 100</span><small>Контроль расходов</small></div>
      </section>

      {!expenses.length && <section className="app-panel"><EmptyExpensesState compact /></section>}

      <div className="leaks-summary-row"><article><span>Всего на утечки</span><strong>{formatMoney(totalLeaks)}</strong></article><article><span>Потенциал экономии</span><strong>{formatMoney(totalSaving)}</strong></article><article><span>За год</span><strong>{formatMoney(totalSaving * 12)}</strong></article></div>

      <section className="leaks-list">
        <div className="app-section-head"><div><span>Персональный разбор</span><h2>Ваши денежные утечки</h2></div></div>
        {detectedLeaks.length ? <div className="leak-cards-grid">{detectedLeaks.map((leak, index) => <LeakCard key={leak.category} leak={leak} featured={index === 0} />)}</div> : <div className="app-panel positive-leaks-empty"><Sparkles /><h3>Явных утечек пока нет</h3><p>Продолжайте добавлять расходы. Если доставка, такси, кофе, маркетплейсы или подписки выйдут за комфортный уровень, MoneyLeak покажет это здесь.</p><Link href="/expenses">Добавить расходы</Link></div>}
      </section>

      {recurringSubscriptions > 1500 && <section className="app-panel dashboard-leak"><div className="app-section-head"><div><span>Регулярная утечка</span><h2>Подписки</h2></div><Sparkles /></div><strong>{formatMoney(recurringSubscriptions)}<small> планово в месяц</small></strong><p>Регулярные платежи могут тихо съедать бюджет ещё до фактических расходов. Общий активный план: {formatMoney(monthlyRecurringTotal)}.</p><Link href="/recurring">Проверить регулярные платежи</Link></section>}

      <section className="privacy-note"><ShieldCheck /><div><strong>Режим хранения зависит от аккаунта</strong><p>Без входа данные остаются в этом браузере. После входа MoneyLeak сохраняет операции в Supabase.</p></div></section>
    </div>
  );
}
