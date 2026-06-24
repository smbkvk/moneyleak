"use client";

import { Bot, BrainCircuit, Crown, Download, Layers3, Sparkles, Users } from "lucide-react";
import Link from "next/link";

const premiumFeatures = [
  { title: "AI-разбор привычек", description: "Персональные выводы по повторяющимся тратам и сценариям месяца.", icon: BrainCircuit },
  { title: "Авто-категоризация", description: "MoneyLeak сам будет предлагать категории для новых операций.", icon: Bot },
  { title: "Расширенный прогноз", description: "Больше сценариев: что будет с целями при разных лимитах.", icon: Sparkles },
  { title: "Экспорт расширенной аналитики", description: "Глубокие отчёты для таблиц и личного финансового архива.", icon: Download },
  { title: "Несколько бюджетов", description: "Отдельные лимиты для дома, поездок, учёбы и проектов.", icon: Layers3 },
  { title: "Семейный режим", description: "Общие цели и понятная картина расходов для нескольких людей.", icon: Users },
];

export default function PremiumPage() {
  return (
    <div className="app-page premium-page">
      <section className="premium-hero">
        <span><Crown /> Premium</span>
        <h2>MoneyLeak станет умнее, когда вы будете готовы</h2>
        <p>Сейчас все базовые функции остаются доступными. Premium — это заготовка для будущих продвинутых возможностей без подключённой оплаты.</p>
        <button type="button" disabled>Скоро</button>
      </section>

      <section className="premium-grid">
        {premiumFeatures.map((feature) => {
          const Icon = feature.icon;
          return (
            <article className="premium-card" key={feature.title}>
              <div>
                <span><Icon /></span>
                <em>Premium</em>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          );
        })}
      </section>

      <section className="premium-note">
        <h3>Без сюрпризов</h3>
        <p>Платежей, подписок и ограничений здесь пока нет. Эта страница нужна, чтобы заранее показать направление продукта.</p>
        <Link href="/settings">Вернуться в настройки</Link>
      </section>
    </div>
  );
}
