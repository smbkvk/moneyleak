"use client";

import {
  BarChart3,
  Crosshair,
  Flag,
  LayoutDashboard,
  ReceiptText,
  Repeat,
  Settings,
  Sparkles,
  Tags,
  Trophy,
  ListChecks,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const appNavigation = [
  { label: "Главная", href: "/dashboard", icon: LayoutDashboard },
  { label: "Расходы", href: "/expenses", icon: ReceiptText },
  { label: "Аналитика", href: "/analytics", icon: BarChart3 },
  { label: "Утечки", href: "/leaks", icon: Crosshair },
  { label: "Цели", href: "/goals", icon: Flag },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="app-bottom-nav" aria-label="Навигация приложения">
      {appNavigation.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return <Link key={item.href} href={item.href} className={active ? "active" : ""}><Icon /><span>{item.label}</span></Link>;
      })}
    </nav>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="app-sidebar">
      <Link href="/" className="app-brand" aria-label="MoneyLeak — лендинг"><span>₽</span><strong>Money<em>Leak</em></strong></Link>
      <nav aria-label="Навигация приложения">
        {appNavigation.map((item) => {
          const Icon = item.icon;
          return <Link key={item.href} href={item.href} className={pathname === item.href ? "active" : ""}><Icon /><span>{item.label}</span></Link>;
        })}
        <Link href="/operations" className={pathname === "/operations" ? "active" : ""}><ListChecks /><span>Операции</span></Link>
        <Link href="/income" className={pathname === "/income" ? "active" : ""}><WalletCards /><span>Доходы</span></Link>
        <Link href="/recurring" className={pathname === "/recurring" ? "active" : ""}><Repeat /><span>Регулярные</span></Link>
        <Link href="/categories" className={pathname === "/categories" ? "active" : ""}><Tags /><span>Категории</span></Link>
        <Link href="/review" className={pathname === "/review" ? "active" : ""}><Sparkles /><span>Финразбор</span></Link>
        <Link href="/challenges" className={pathname === "/challenges" ? "active" : ""}><Trophy /><span>Челленджи</span><i>5</i></Link>
        <Link href="/settings" className={pathname === "/settings" ? "active" : ""}><Settings /><span>Настройки</span></Link>
      </nav>
      <div className="sidebar-tip"><Crosshair /><div><strong>Демо или аккаунт</strong><span>Без входа данные остаются на устройстве, после входа — в Supabase.</span></div></div>
    </aside>
  );
}
