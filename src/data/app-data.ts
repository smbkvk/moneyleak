import { Car, Coffee, Package, Pizza } from "lucide-react";
import { formatMoney } from "../lib/expense-analytics";

export { formatMoney };

export type Goal = {
  title: string;
  saved: number;
  target: number;
  deadline: string;
  prediction: string;
  boost: string;
  tone: "lime" | "cyan" | "violet";
};

export const goals: Goal[] = [
  { title: "Новый ноутбук", saved: 118000, target: 180000, deadline: "Октябрь 2026", prediction: "При текущем темпе цель будет достигнута через 4 месяца", boost: "Если сократить доставку, можно ускориться на 3 недели", tone: "lime" },
  { title: "Поездка", saved: 81600, target: 120000, deadline: "Сентябрь 2026", prediction: "Осталось накопить 38 400 ₽", boost: "Отказ от двух поездок на такси в неделю приблизит цель на 12 дней", tone: "cyan" },
  { title: "Финансовая подушка", saved: 145000, target: 300000, deadline: "Март 2027", prediction: "Подушка покроет уже 2,4 месяца обычных расходов", boost: "Направляйте сюда 50% от найденных утечек", tone: "violet" },
];

export type Challenge = {
  title: string;
  description: string;
  progress: number;
  progressLabel: string;
  saving: number;
  status: "Активен" | "Доступен" | "Завершён";
  icon: typeof Coffee;
  tone: "lime" | "cyan" | "violet" | "orange" | "blue";
};

export const challenges: Challenge[] = [
  { title: "7 дней без доставки", description: "Готовьте дома или берите еду с собой всю неделю.", progress: 57, progressLabel: "4 из 7 дней", saving: 2900, status: "Активен", icon: Pizza, tone: "orange" },
  { title: "Неделя без такси", description: "Пешком, велосипед или общественный транспорт.", progress: 0, progressLabel: "Можно начать сегодня", saving: 2200, status: "Доступен", icon: Car, tone: "cyan" },
  { title: "Месяц без маркетплейсов", description: "Пауза от импульсивных онлайн-покупок на 30 дней.", progress: 100, progressLabel: "30 из 30 дней", saving: 8600, status: "Завершён", icon: Package, tone: "violet" },
  { title: "3 дня без кофе навынос", description: "Домашний кофе тоже умеет бодрить — проверим.", progress: 0, progressLabel: "3 дня", saving: 1200, status: "Доступен", icon: Coffee, tone: "lime" },
];
