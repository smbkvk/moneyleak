"use client";

import {
  ChevronRight,
  Crown,
  Flag,
  ReceiptText,
  Repeat,
  Settings,
  Sparkles,
  Tags,
  Trophy,
  WalletCards,
} from "lucide-react";
import Link from "next/link";

const moneyLinks = [
  { href: "/income", title: "Доходы", description: "Поступления и источники денег", icon: WalletCards },
  { href: "/expenses", title: "Расходы", description: "Все траты, фильтры и удаление", icon: ReceiptText },
  { href: "/categories", title: "Категории", description: "Свои категории и лимиты", icon: Tags },
  { href: "/recurring", title: "Регулярные платежи", description: "Подписки и будущие списания", icon: Repeat },
];

const planningLinks = [
  { href: "/goals", title: "Цели", description: "Накопления и взносы", icon: Flag },
  { href: "/challenges", title: "Челленджи", description: "Короткие вызовы против лишних трат", icon: Trophy },
  { href: "/review", title: "Финразбор", description: "Правила и выводы по месяцу", icon: Sparkles },
];

const serviceLinks = [
  { href: "/settings", title: "Настройки", description: "Профиль, экспорт и режим хранения", icon: Settings },
  { href: "/premium", title: "Premium", description: "Будущие продвинутые функции", icon: Crown, badge: "Скоро" },
];

function LinkCard({ item }: { item: (typeof moneyLinks)[number] & { badge?: string } }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} className="more-card">
      <span className="more-card-icon"><Icon /></span>
      <span>
        <strong>{item.title}</strong>
        <small>{item.description}</small>
      </span>
      {item.badge ? <em>{item.badge}</em> : <ChevronRight />}
    </Link>
  );
}

export default function MorePage() {
  return (
    <div className="app-page more-page">
      <section className="more-hero">
        <span>Навигация</span>
        <h2>Все инструменты под рукой</h2>
        <p>Основные разделы остались в нижнем меню, а всё остальное собрано здесь — без перегруза на телефоне.</p>
      </section>

      <section className="more-section">
        <h3>Деньги</h3>
        <div className="more-grid">{moneyLinks.map((item) => <LinkCard key={item.href} item={item} />)}</div>
      </section>

      <section className="more-section">
        <h3>Планирование и анализ</h3>
        <div className="more-grid">{planningLinks.map((item) => <LinkCard key={item.href} item={item} />)}</div>
      </section>

      <section className="more-section">
        <h3>Сервис</h3>
        <div className="more-grid">{serviceLinks.map((item) => <LinkCard key={item.href} item={item} />)}</div>
      </section>
    </div>
  );
}
