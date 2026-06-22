import { ShieldCheck, Sparkles } from "lucide-react";
import { LeakCard } from "../../../components/app/cards";
import { formatMoney, leaks } from "../../../data/app-data";

export default function LeaksPage() {
  const totalSaving = leaks.reduce((sum, leak) => sum + leak.saving, 0);
  return (
    <div className="leaks-page app-page">
      <section className="leaks-hero">
        <div className="leaks-hero-icon"><Sparkles /></div>
        <div><span>Найдено 5 утечек</span><h2>Можно сохранять ещё <em>{formatMoney(totalSaving)}</em> в месяц</h2><p>MoneyLeak проанализировал ваши повторяющиеся траты и нашёл места, где можно сэкономить без жёстких ограничений.</p></div>
        <div className="leak-score"><strong>74</strong><span>из 100</span><small>Контроль расходов</small></div>
      </section>

      <div className="leaks-summary-row"><article><span>Всего на утечки</span><strong>44 090 ₽</strong></article><article><span>Потенциал экономии</span><strong>{formatMoney(totalSaving)}</strong></article><article><span>За год</span><strong>{formatMoney(totalSaving * 12)}</strong></article></div>

      <section className="leaks-list">
        <div className="app-section-head"><div><span>Персональный разбор</span><h2>Ваши денежные утечки</h2></div></div>
        <div className="leak-cards-grid">{leaks.map((leak, index) => <LeakCard key={leak.title} leak={leak} featured={index === 0} />)}</div>
      </section>

      <section className="privacy-note"><ShieldCheck /><div><strong>Только анализ мок-данных</strong><p>MoneyLeak пока не подключён к банку и не хранит реальные финансовые данные.</p></div></section>
    </div>
  );
}
