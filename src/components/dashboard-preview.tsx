import { ArrowDownRight, ArrowUpRight, Coffee, ShoppingBag, Sparkles, Utensils } from "lucide-react";

const bars = [42, 64, 38, 78, 55, 91, 66, 74, 48, 83, 62, 96];

export function DashboardPreview() {
  return (
    <div className="dashboard-wrap" id="dashboard">
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div className="dashboard-card">
        <div className="dashboard-top">
          <div>
            <span className="eyebrow">Обзор за июнь</span>
            <p className="balance">84 320<span> ₽</span></p>
            <small>Доступно для трат</small>
          </div>
          <button className="period-pill">Этот месяц⌄</button>
        </div>

        <div className="metric-row">
          <div className="metric"><span><ArrowUpRight /> Доход</span><strong>142 000 ₽</strong></div>
          <div className="metric"><span><ArrowDownRight /> Потрачено</span><strong>57 680 ₽</strong></div>
          <div className="metric metric-highlight"><span>Сбережено</span><strong>42%</strong></div>
        </div>

        <div className="chart-panel" id="analytics">
          <div className="chart-heading"><div><span>Динамика расходов</span><strong>18 640 ₽</strong></div><span className="down-badge">↓ 12,4%</span></div>
          <div className="bar-chart" aria-label="Пример графика расходов за месяц">
            {bars.map((height, index) => <span key={index} style={{ height: `${height}%` }} className={index === 11 ? "active" : ""} />)}
          </div>
          <div className="chart-labels"><span>1 июн</span><span>15 июн</span><span>30 июн</span></div>
        </div>

        <div className="transaction-panel" id="expenses">
          <div className="panel-title"><strong>Последние траты</strong><a href="#features">Все операции</a></div>
          <div className="transaction"><span className="transaction-icon lime"><Coffee /></span><div><strong>Кофейня у дома</strong><small>Сегодня · Еда и напитки</small></div><b>−340 ₽</b></div>
          <div className="transaction"><span className="transaction-icon cyan"><ShoppingBag /></span><div><strong>Городской маркет</strong><small>Вчера · Покупки</small></div><b>−2 180 ₽</b></div>
          <div className="transaction"><span className="transaction-icon violet"><Utensils /></span><div><strong>Лапша и точка</strong><small>18 июня · Рестораны</small></div><b>−1 460 ₽</b></div>
        </div>
      </div>

      <div className="leak-alert" id="leaks">
        <span><Sparkles /></span>
        <div><small>Найдена утечка</small><strong>2 990 ₽/мес</strong><p>на ненужных подписках</p></div>
      </div>
    </div>
  );
}
