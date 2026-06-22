import { ArrowRight, Crosshair, Trophy } from "lucide-react";
import Link from "next/link";
import { ExpenseCard, StatCard } from "../../../components/app/cards";
import { categorySpending, expenses, formatMoney, goals, leaks } from "../../../data/app-data";

export default function DashboardPage() {
  const goal = goals[0];
  const goalPercent = Math.round((goal.saved / goal.target) * 100);
  const mainLeak = leaks[0];
  return (
    <div className="dashboard-page app-page">
      <section className="app-welcome-banner">
        <div><span>Добрый вечер, Алексей</span><h2>В этом месяце вы тратите <em>осознаннее</em></h2><p>Расходы на 12% ниже, чем в мае. Отличный темп.</p></div>
        <div className="welcome-score"><strong>82</strong><span>финансовый<br />пульс</span></div>
      </section>

      <section className="stats-grid" aria-label="Финансовый обзор за месяц">
        <StatCard label="Доход" value="142 000 ₽" detail="+8% к маю" tone="cyan" />
        <StatCard label="Потрачено" value="57 680 ₽" detail="−12% к маю" />
        <StatCard label="Осталось" value="84 320 ₽" detail="59% дохода" tone="lime" />
        <StatCard label="Сэкономлено" value="18 400 ₽" detail="+3 200 ₽ к плану" tone="violet" />
      </section>

      <div className="dashboard-main-grid">
        <section className="app-panel category-preview">
          <div className="app-section-head"><div><span>Расходы по категориям</span><h2>Куда уходят деньги</h2></div><Link href="/analytics">Подробнее <ArrowRight /></Link></div>
          <div className="category-visual"><div className="donut-chart"><div><strong>57 680 ₽</strong><span>всего</span></div></div><div className="category-list">{categorySpending.slice(0, 4).map((category) => <div key={category.name}><i style={{ background: category.color }} /><span>{category.name}</span><b>{category.percent}%</b></div>)}</div></div>
        </section>

        <section className="app-panel dashboard-leak">
          <div className="app-section-head"><div><span>Главная утечка месяца</span><h2>{mainLeak.title}</h2></div><span className="app-icon orange"><Crosshair /></span></div>
          <strong>{formatMoney(mainLeak.amount)}<small> за июнь</small></strong>
          <p>Если снизить траты на 30%, можно сохранить <b>{formatMoney(mainLeak.saving)}</b>.</p>
          <div className="leak-meter"><span style={{ width: "74%" }} /></div>
          <Link href="/leaks">Разобраться с утечкой <ArrowRight /></Link>
        </section>
      </div>

      <div className="dashboard-lower-grid">
        <section className="app-panel recent-expenses">
          <div className="app-section-head"><div><span>Последние операции</span><h2>Недавние расходы</h2></div><Link href="/expenses">Все расходы <ArrowRight /></Link></div>
          <div>{expenses.slice(0, 4).map((expense) => <ExpenseCard key={expense.id} expense={expense} />)}</div>
        </section>

        <div className="dashboard-side-stack">
          <section className="app-panel dashboard-goal">
            <div className="app-section-head"><div><span>Ближайшая цель</span><h2>{goal.title}</h2></div><strong>{goalPercent}%</strong></div>
            <div className="app-progress"><span style={{ width: `${goalPercent}%` }} /></div>
            <div className="goal-values"><strong>{formatMoney(goal.saved)}</strong><span>из {formatMoney(goal.target)}</span></div>
            <p>При текущем темпе — ещё 4 месяца</p>
            <Link href="/goals">Открыть цели <ArrowRight /></Link>
          </section>
          <Link className="challenge-banner" href="/challenges"><span className="app-icon violet"><Trophy /></span><div><small>Челлендж недели</small><strong>7 дней без доставки</strong><span>Экономия до 2 900 ₽</span></div><ArrowRight /></Link>
        </div>
      </div>
    </div>
  );
}
