"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import { navigation } from "../data/site";
import { Logo } from "./logo";

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Основная навигация">
          {navigation.map((item) => <a key={item.label} href={item.href}>{item.label}</a>)}
        </nav>
        <a className="header-cta" href="/dashboard">Начать <span>↗</span></a>
        <button
          className="menu-button"
          type="button"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="mobile-nav shell" aria-label="Мобильная навигация">
          {navigation.map((item) => (
            <a key={item.label} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
          ))}
          <a className="button button-primary" href="/dashboard" onClick={() => setOpen(false)}>Начать учёт</a>
        </nav>
      )}
    </header>
  );
}
