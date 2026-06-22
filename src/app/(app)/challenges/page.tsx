import { Flame, Trophy } from "lucide-react";
import { ChallengeCard } from "../../../components/app/cards";
import { challenges } from "../../../data/app-data";

export default function ChallengesPage() {
  return (
    <div className="challenges-page app-page">
      <section className="challenges-hero"><div><span>Серия: 4 дня</span><h2>Экономить легче, когда это <em>игра</em></h2><p>Выбирайте небольшие задания, следите за прогрессом и превращайте сэкономленные деньги в новые возможности.</p></div><div className="streak"><Flame /><strong>4</strong><span>дня подряд</span></div></section>

      <div className="challenge-stats"><article><Trophy /><div><strong>6</strong><span>завершено</span></div></article><article><strong>18 400 ₽</strong><span>сэкономлено</span></article><article><strong>12</strong><span>дней рекорд</span></article></div>

      <section>
        <div className="app-section-head"><div><span>Выберите следующий шаг</span><h2>Челленджи</h2></div></div>
        <div className="challenges-grid">{challenges.map((challenge) => <ChallengeCard key={challenge.title} challenge={challenge} />)}</div>
      </section>
    </div>
  );
}
