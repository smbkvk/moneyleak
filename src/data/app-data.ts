import {
  Bike,
  BookOpen,
  Car,
  Coffee,
  Gamepad2,
  Package,
  Pizza,
  Receipt,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

export const categories = [
  "Все",
  "Еда",
  "Доставка",
  "Такси",
  "Кофе",
  "Маркетплейсы",
  "Подписки",
  "Развлечения",
  "Учёба",
  "Другое",
] as const;

export type ExpenseCategory = Exclude<(typeof categories)[number], "Все">;

export type Expense = {
  id: number;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  time: string;
  icon: typeof Coffee;
  tone: "lime" | "cyan" | "violet" | "orange" | "blue";
};

export const expenses: Expense[] = [
  { id: 1, title: "Самокат", category: "Доставка", amount: 1460, date: "Сегодня", time: "20:14", icon: Bike, tone: "orange" },
  { id: 2, title: "Дринкит", category: "Кофе", amount: 390, date: "Сегодня", time: "09:42", icon: Coffee, tone: "lime" },
  { id: 3, title: "Яндекс Go", category: "Такси", amount: 870, date: "Вчера", time: "23:10", icon: Car, tone: "cyan" },
  { id: 4, title: "Ozon", category: "Маркетплейсы", amount: 3240, date: "Вчера", time: "18:35", icon: Package, tone: "violet" },
  { id: 5, title: "Кинопоиск", category: "Подписки", amount: 399, date: "19 июня", time: "12:00", icon: Receipt, tone: "blue" },
  { id: 6, title: "ВкусВилл", category: "Еда", amount: 2185, date: "18 июня", time: "19:22", icon: ShoppingBag, tone: "lime" },
  { id: 7, title: "Яндекс Практикум", category: "Учёба", amount: 4590, date: "17 июня", time: "10:05", icon: BookOpen, tone: "blue" },
  { id: 8, title: "Кино", category: "Развлечения", amount: 1200, date: "15 июня", time: "21:30", icon: Gamepad2, tone: "violet" },
];

export type Leak = {
  title: string;
  amount: number;
  saving: number;
  reason: string;
  recommendation: string;
  icon: typeof Coffee;
  tone: Expense["tone"];
  severity: "Высокая" | "Средняя" | "Низкая";
};

export const leaks: Leak[] = [
  { title: "Доставка", amount: 12400, saving: 3720, reason: "18 заказов за месяц, 7 из них — после 21:00.", recommendation: "Планируйте ужины на 3 дня вперёд и оставьте один вечер для доставки.", icon: Pizza, tone: "orange", severity: "Высокая" },
  { title: "Такси", amount: 8900, saving: 2670, reason: "Чаще всего такси вызывается на маршрутах короче 4 км.", recommendation: "Два коротких маршрута в неделю замените общественным транспортом.", icon: Car, tone: "cyan", severity: "Высокая" },
  { title: "Кофе", amount: 4600, saving: 1840, reason: "Средняя покупка небольшая, но их уже 14 за месяц.", recommendation: "Берите кофе с собой два дня в неделю — привычка останется, траты снизятся.", icon: Coffee, tone: "lime", severity: "Средняя" },
  { title: "Маркетплейсы", amount: 15200, saving: 3040, reason: "Пять покупок были оформлены менее чем через час после добавления в корзину.", recommendation: "Введите правило 24 часов перед оформлением необязательной покупки.", icon: Package, tone: "violet", severity: "Средняя" },
  { title: "Подписки", amount: 2990, saving: 1190, reason: "Двумя сервисами вы не пользовались больше месяца.", recommendation: "Отключите неиспользуемые сервисы и оставьте только одну видеоподписку.", icon: Sparkles, tone: "blue", severity: "Низкая" },
];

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
  tone: Expense["tone"];
};

export const challenges: Challenge[] = [
  { title: "7 дней без доставки", description: "Готовьте дома или берите еду с собой всю неделю.", progress: 57, progressLabel: "4 из 7 дней", saving: 2900, status: "Активен", icon: Pizza, tone: "orange" },
  { title: "Неделя без такси", description: "Пешком, велосипед или общественный транспорт.", progress: 0, progressLabel: "Можно начать сегодня", saving: 2200, status: "Доступен", icon: Car, tone: "cyan" },
  { title: "Месяц без маркетплейсов", description: "Пауза от импульсивных онлайн-покупок на 30 дней.", progress: 100, progressLabel: "30 из 30 дней", saving: 8600, status: "Завершён", icon: Package, tone: "violet" },
  { title: "3 дня без кофе навынос", description: "Домашний кофе тоже умеет бодрить — проверим.", progress: 0, progressLabel: "3 дня", saving: 1200, status: "Доступен", icon: Coffee, tone: "lime" },
];

export const categorySpending = [
  { name: "Доставка", value: 12400, percent: 26, color: "#ff9f66" },
  { name: "Маркетплейсы", value: 10200, percent: 21, color: "#9f8cff" },
  { name: "Такси", value: 8900, percent: 19, color: "#4be5d1" },
  { name: "Еда", value: 7600, percent: 16, color: "#b8f34b" },
  { name: "Другое", value: 8580, percent: 18, color: "#64726b" },
];

export const dailySpending = [32, 58, 41, 72, 48, 86, 95, 38, 52, 44, 78, 61, 88, 54];

export function formatMoney(value: number) {
  return `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
}
