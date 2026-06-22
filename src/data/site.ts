import {
  ChartNoAxesCombined,
  Crosshair,
  Flag,
  Lightbulb,
  ReceiptText,
  Trophy,
} from "lucide-react";
import type { Feature, NavItem } from "../types";

export const navigation: NavItem[] = [
  { label: "Обзор", href: "/dashboard" },
  { label: "Расходы", href: "/expenses" },
  { label: "Аналитика", href: "/analytics" },
  { label: "Утечки", href: "/leaks" },
  { label: "Цели", href: "/goals" },
  { label: "Челленджи", href: "/challenges" },
];

export const features: Feature[] = [
  {
    title: "Учёт расходов",
    description: "Добавляйте траты за секунды и держите весь месяц перед глазами.",
    icon: ReceiptText,
    accent: "lime",
    tag: "Каждый рубль на виду",
  },
  {
    title: "Поиск утечек",
    description: "Находите подписки, импульсивные покупки и мелкие привычки, которые незаметно съедают бюджет.",
    icon: Crosshair,
    accent: "cyan",
    tag: "Замечайте скрытое",
  },
  {
    title: "Умные рекомендации",
    description: "Получайте простые советы на основе ваших трат — без скучных финансовых лекций.",
    icon: Lightbulb,
    accent: "violet",
    tag: "Понятный следующий шаг",
  },
  {
    title: "Цели накоплений",
    description: "Разбивайте большие планы на понятные этапы и наблюдайте за прогрессом.",
    icon: Flag,
    accent: "cyan",
    tag: "Прогресс наглядно",
  },
  {
    title: "Челленджи",
    description: "Проходите небольшие задания, которые помогают полезным финансовым привычкам закрепиться.",
    icon: Trophy,
    accent: "lime",
    tag: "Маленькие победы",
  },
  {
    title: "Понятная аналитика",
    description: "Следите за ежедневными привычками и месячными изменениями без сложных таблиц.",
    icon: ChartNoAxesCombined,
    accent: "violet",
    tag: "Ясность без шума",
  },
];
