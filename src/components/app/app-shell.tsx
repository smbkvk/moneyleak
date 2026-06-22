"use client";

import { CalendarDays, Plus, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { FormEvent, useState } from "react";
import { categories } from "../../data/app-data";
import { BottomNav, Sidebar } from "./app-navigation";

const titles: Record<string, { title: string; eyebrow: string }> = {
  "/dashboard": { title: "Главная", eyebrow: "Ваш финансовый обзор" },
  "/expenses": { title: "Расходы", eyebrow: "Все операции в одном месте" },
  "/analytics": { title: "Аналитика", eyebrow: "Понятно о ваших привычках" },
  "/leaks": { title: "Денежные утечки", eyebrow: "Здесь можно сохранить больше" },
  "/goals": { title: "Цели", eyebrow: "Прогресс, который мотивирует" },
  "/challenges": { title: "Челленджи", eyebrow: "Маленькие шаги к большим целям" },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const page = titles[pathname] ?? titles["/dashboard"];
  const [modalOpen, setModalOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
    window.setTimeout(() => { setModalOpen(false); setSaved(false); }, 900);
  }

  return (
    <div className="app-experience">
      <Sidebar />
      <div className="app-stage">
        <header className="app-topbar">
          <div><span>{page.eyebrow}</span><h1>{page.title}</h1></div>
          <div className="app-topbar-actions"><button className="month-button"><CalendarDays />Июнь 2026</button><button className="avatar-button" aria-label="Профиль пользователя">АК</button></div>
        </header>
        <div className="app-content">{children}</div>
      </div>
      <button className="quick-add" onClick={() => setModalOpen(true)} aria-label="Добавить расход"><Plus /><span>Добавить расход</span></button>
      <BottomNav />

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
          <section className="expense-modal" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
            <div className="modal-head"><div><span>Новая операция</span><h2 id="expense-modal-title">Добавить расход</h2></div><button onClick={() => setModalOpen(false)} aria-label="Закрыть"><X /></button></div>
            <form onSubmit={submitExpense}>
              <label className="amount-field"><span>Сумма</span><div><input required inputMode="decimal" placeholder="0" aria-label="Сумма расхода" /><b>₽</b></div></label>
              <div className="form-grid">
                <label><span>Категория</span><select defaultValue="Доставка">{categories.slice(1).map((category) => <option key={category}>{category}</option>)}</select></label>
                <label><span>Дата</span><input required type="date" defaultValue="2026-06-21" /></label>
              </div>
              <label><span>Описание</span><input required placeholder="Например, ужин с друзьями" /></label>
              <button className={`save-expense ${saved ? "saved" : ""}`} type="submit">{saved ? "Расход добавлен ✓" : "Добавить расход"}</button>
              <p>Это демо: данные не сохраняются и никуда не отправляются.</p>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
