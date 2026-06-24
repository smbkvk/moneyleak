"use client";

import {
  BarChart3,
  Crosshair,
  Crown,
  Flag,
  LayoutDashboard,
  ListChecks,
  Menu,
  ReceiptText,
  Repeat,
  Settings,
  Sparkles,
  Tags,
  Trophy,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const appNavigation = [
  { label: "Главная", href: "/dashboard", icon: LayoutDashboard },
  { label: "Операции", href: "/operations", icon: ListChecks },
  { label: "Аналитика", href: "/analytics", icon: BarChart3 },
  { label: "Утечки", href: "/leaks", icon: Crosshair },
  { label: "Ещё", href: "/more", icon: Menu },
];

const sidebarGroups = [
  {
    title: "Обзор",
    links: [
      { label: "Главная", href: "/dashboard", icon: LayoutDashboard },
      { label: "Операции", href: "/operations", icon: ListChecks },
    ],
  },
  {
    title: "Деньги",
    links: [
      { label: "Расходы", href: "/expenses", icon: ReceiptText },
      { label: "Доходы", href: "/income", icon: WalletCards },
      { label: "Категории", href: "/categories", icon: Tags },
      { label: "Регулярные", href: "/recurring", icon: Repeat },
    ],
  },
  {
    title: "Планирование",
    links: [
      { label: "Цели", href: "/goals", icon: Flag },
      { label: "Челленджи", href: "/challenges", icon: Trophy },
    ],
  },
  {
    title: "Анализ",
    links: [
      { label: "Аналитика", href: "/analytics", icon: BarChart3 },
      { label: "Утечки", href: "/leaks", icon: Crosshair },
      { label: "Финразбор", href: "/review", icon: Sparkles },
    ],
  },
  {
    title: "Настройки",
    links: [
      { label: "Настройки", href: "/settings", icon: Settings },
      { label: "Premium", href: "/premium", icon: Crown, badge: "Скоро" },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="app-bottom-nav" aria-label="Навигация приложения">
      {appNavigation.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} className={active ? "active" : ""}>
            <Icon />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="app-sidebar">
      <Link href="/" className="app-brand" aria-label="MoneyLeak — лендинг">
        <span>₽</span>
        <strong>Money<em>Leak</em></strong>
      </Link>
      <nav aria-label="Навигация приложения">
        {sidebarGroups.map((group) => (
          <div className="sidebar-group" key={group.title}>
            <p>{group.title}</p>
            {group.links.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className={isActive(pathname, item.href) ? "active" : ""}>
                  <Icon />
                  <span>{item.label}</span>
                  {"badge" in item && item.badge ? <i>{item.badge}</i> : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="sidebar-tip">
        <Crosshair />
        <div>
          <strong>Демо или аккаунт</strong>
          <span>Без входа данные остаются на устройстве, после входа — в Supabase.</span>
        </div>
      </div>
    </aside>
  );
}
