import { CalendarRange, Coffee, Lightbulb, Pizza, TrendingUp } from "lucide-react";
import { categorySpending, dailySpending, formatMoney } from "../../../data/app-data";

export default function AnalyticsPage() {
  return (
    <div className="analytics-page app-page">
      <section className="analytics-highlight">
        <div><span>Расходы за июнь</span><strong>57 680 ₽</strong><small>−12% по сравнению с маем</small></div>
        <TrendingUp />
      </section>

      <div className="analytics-grid">
        <section className="app-panel analytics-breakdown">
          <div className="app-section-head"><div><span>Структура расходов</span><h2>По категориям</h2></div><button><CalendarRange />Июнь</button></div>
          <div className="analytics-donut-row"><div className="donut-chart large"><div><strong>57 680 ₽</strong><span>100% расходов</span></div></div><div className="analytics-legend">{categorySpending.map((category) => <div key={category.name}><i style={{ background: category.color }} /><span>{category.name}<small>{formatMoney(category.value)}</small></span><b>{category.percent}%</b></div>)}</div></div>
        </section>

        <section className="app-panel trend-panel">
          <div className="app-section-head"><div><span>Последние 14 дней</span><h2>Динамика по дням</h2></div><strong>−8%</strong></div>
          <div className="daily-chart" aria-label="График ежедневных расходов">{dailySpending.map((height, index) => <div key={index}><span style={{ height: `${height}%` }} className={index === 6 || index === 12 ? "weekend" : ""} /><small>{index % 2 === 0 ? index + 8 : ""}</small></div>)}</div>
          <div className="chart-caption"><span>8 июня</span><span>21 июня</span></div>
        </section>
      </div>

      <section className="app-panel top-categories">
        <div className="app-section-head"><div><span>Лидеры месяца</span><h2>Топ категорий</h2></div></div>
        <div className="top-category-grid">{categorySpending.slice(0, 3).map((category, index) => <article key={category.name}><span>0{index + 1}</span><div><strong>{category.name}</strong><small>{formatMoney(category.value)}</small></div><b>{category.percent}%</b></article>)}</div>
      </section>

      <section className="insights-section">
        <div className="app-section-head"><div><span>Что заметил MoneyLeak</span><h2>Простые выводы</h2></div></div>
        <div className="insights-grid">
          <article><span className="app-icon orange"><Pizza /></span><div><strong>Больше всего денег уходит на доставку</strong><p>Это 26% всех расходов за месяц. Потенциал экономии — 3 720 ₽.</p></div></article>
          <article><span className="app-icon cyan"><TrendingUp /></span><div><strong>По выходным траты выше обычного</strong><p>В среднем на 34%. Главные категории — рестораны и такси.</p></div></article>
          <article><span className="app-icon lime"><Coffee /></span><div><strong>Кофе кажется мелочью, но за месяц вышло 4 600 ₽</strong><p>Это почти стоимость месячного абонемента в спортзал.</p></div></article>
          <article><span className="app-icon violet"><Lightbulb /></span><div><strong>Хорошая новость: вы движетесь в правильную сторону</strong><p>Общие расходы снижаются второй месяц подряд.</p></div></article>
        </div>
      </section>
    </div>
  );
}
