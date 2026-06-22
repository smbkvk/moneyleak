import { Flag, Plus, Sparkles } from "lucide-react";
import { GoalCard } from "../../../components/app/cards";
import { goals } from "../../../data/app-data";

export default function GoalsPage() {
  return (
    <div className="goals-page app-page">
      <section className="goals-overview">
        <div><span>Всего накоплено</span><strong>344 600 ₽</strong><p>Вы уже прошли 57% пути ко всем целям</p></div>
        <div className="goals-ring"><strong>57%</strong><span>общий<br />прогресс</span></div>
      </section>

      <section>
        <div className="app-section-head goals-heading"><div><span>3 активные цели</span><h2>К чему вы движетесь</h2></div><button><Plus />Новая цель</button></div>
        <div className="goals-grid">{goals.map((goal) => <GoalCard key={goal.title} goal={goal} />)}</div>
      </section>

      <section className="goal-advice"><span className="app-icon lime"><Sparkles /></span><div><span>Ускоритель целей</span><h3>Направьте найденные утечки на накопления</h3><p>Если ежемесячно переводить потенциальную экономию в цели, ноутбук станет доступен на 3 недели раньше.</p></div><Flag /></section>
    </div>
  );
}
