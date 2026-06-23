"use client";

import { Flame, Trophy } from "lucide-react";
import { ChallengeCard } from "../../../components/app/cards";
import { ExpenseLoadingState } from "../../../components/app/expense-state";
import { formatMoney } from "../../../lib/expense-analytics";
import { useChallenges } from "../../../store/challenges-store";

export default function ChallengesPage() {
  const { challenges, ready, startChallenge, completeChallenge } = useChallenges();
  if (!ready) return <ExpenseLoadingState />;
  const active = challenges.filter((challenge) => challenge.status === "active"); const completed = challenges.filter((challenge) => challenge.status === "completed"); const available = challenges.filter((challenge) => challenge.status === "not_started" || challenge.status === "failed");
  const saved = completed.reduce((sum, challenge) => sum + challenge.estimatedSavings, 0);
  const render = (items: typeof challenges) => <div className="challenges-grid">{items.map((challenge) => <ChallengeCard key={challenge.id} challenge={challenge} onStart={() => startChallenge(challenge.id)} onComplete={() => completeChallenge(challenge.id)} />)}</div>;
  return <div className="challenges-page app-page">
    <section className="challenges-hero"><div><span>{active.length ? `Активно: ${active.length}` : "Выберите первый челлендж"}</span><h2>Экономить легче, когда это <em>игра</em></h2><p>Небольшие задания превращают полезные решения в устойчивые привычки.</p></div><div className="streak"><Flame /><strong>{active.length}</strong><span>сейчас активно</span></div></section>
    <div className="challenge-stats"><article><Trophy /><div><strong>{completed.length}</strong><span>завершено</span></div></article><article><strong>{formatMoney(saved)}</strong><span>сэкономлено</span></article><article><strong>{active.length}</strong><span>в процессе</span></article></div>
    {active.length > 0 && <section><div className="app-section-head"><div><span>Не сбавляйте темп</span><h2>Активные</h2></div></div>{render(active)}</section>}
    <section><div className="app-section-head"><div><span>Выберите следующий шаг</span><h2>Доступные челленджи</h2></div></div>{available.length ? render(available) : <div className="app-panel mini-empty">Все доступные челленджи уже начаты</div>}</section>
    {completed.length > 0 && <section><div className="app-section-head"><div><span>Ваши победы</span><h2>Завершённые</h2></div></div>{render(completed)}</section>}
  </div>;
}
