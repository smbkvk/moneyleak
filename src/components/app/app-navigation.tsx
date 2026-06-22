"use client";

import {
  BarChart3,
  Crosshair,
  Flag,
  LayoutDashboard,
  ReceiptText,
  Trophy,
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
        <Link href="/challenges" className={pathname === "/challenges" ? "active" : ""}><Trophy /><span>Челленджи</span><i>3</i></Link>
      </nav>
      <div className="sidebar-tip"><Crosshair /><div><strong>Потенциал месяца</strong><span>Можно сохранить 12 460 ₽</span></div></div>
    </aside>
  );
}
