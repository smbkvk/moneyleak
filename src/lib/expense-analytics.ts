import type {
  CategorySpending,
  DailySpending,
  DetectedLeak,
  Expense,
  ExpenseAnalytics,
  ExpenseCategory,
} from "../types/expense";
import { expenseCategories } from "../types/expense";

export const MONTHLY_BUDGET = 80_000;
export const MOCK_MONTHLY_INCOME = 142_000;

export const categoryMeta: Record<string, { color: string; tone: "lime" | "cyan" | "violet" | "orange" | "blue" }> = {
  "Еда": { color: "#b8f34b", tone: "lime" },
  "Доставка": { color: "#ff9f66", tone: "orange" },
  "Такси": { color: "#4be5d1", tone: "cyan" },
  "Кофе": { color: "#a8df43", tone: "lime" },
  "Маркетплейсы": { color: "#9f8cff", tone: "violet" },
  "Подписки": { color: "#72a7ff", tone: "blue" },
  "Развлечения": { color: "#c879ff", tone: "violet" },
  "Учёба": { color: "#5b9dff", tone: "blue" },
  "Другое": { color: "#64726b", tone: "cyan" },
};

const fallbackColors = ["#b8f34b", "#4be5d1", "#9f8cff", "#ff9f66", "#72a7ff", "#c879ff"];

export function getCategoryMeta(category: string) {
  if (categoryMeta[category]) return categoryMeta[category];
  const index = Math.abs([...category].reduce((sum, char) => sum + char.charCodeAt(0), 0)) % fallbackColors.length;
  const tones = ["lime", "cyan", "violet", "orange", "blue", "violet"] as const;
  return { color: fallbackColors[index], tone: tones[index] };
}

const leakRules: Partial<Record<ExpenseCategory, { threshold: number; reason: string; recommendation: string }>> = {
  "Доставка": {
    threshold: 5_000,
    reason: "На готовую еду ушло заметно больше комфортного уровня.",
    recommendation: "Запланируйте домашние ужины на несколько дней и оставьте один вечер для доставки.",
  },
  "Такси": {
    threshold: 4_000,
    reason: "Такси стало регулярной статьёй расходов.",
    recommendation: "Замените пару коротких поездок в неделю общественным транспортом или прогулкой.",
  },
  "Кофе": {
    threshold: 3_000,
    reason: "Небольшие покупки кофе накопились в заметную сумму.",
    recommendation: "Берите кофе с собой два дня в неделю — привычка останется, а траты снизятся.",
  },
  "Маркетплейсы": {
    threshold: 5_000,
    reason: "Онлайн-покупки занимают слишком большую долю месячных расходов.",
    recommendation: "Используйте правило 24 часов перед необязательной покупкой.",
  },
  "Подписки": {
    threshold: 1_500,
    reason: "Регулярные списания выше обычного набора подписок.",
    recommendation: "Проверьте последние списания и отключите сервисы, которыми давно не пользуетесь.",
  },
};

function localDate(date: string) {
  return new Date(`${date}T12:00:00`);
}

export function monthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function formatMoney(value: number) {
  return `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value)} ₽`;
}

export function formatExpenseDate(value: string) {
  const date = localDate(value);
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  if (todayKey === dateKey) return "Сегодня";
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;
  if (yesterdayKey === dateKey) return "Вчера";
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(date);
}

export function sortByDateDesc<T extends { date: string; createdAt: string }>(items: T[]) {
  return [...items].sort((a, b) => {
    const dateDifference = b.date.localeCompare(a.date);
    return dateDifference || b.createdAt.localeCompare(a.createdAt);
  });
}

export function sortExpenses(expenses: Expense[]) {
  return sortByDateDesc(expenses);
}

function buildDailyTrend(expenses: Expense[], now: Date): DailySpending[] {
  const days: DailySpending[] = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const amount = expenses.filter((expense) => expense.date === key).reduce((sum, expense) => sum + expense.amount, 0);
    days.push({
      date: key,
      label: String(date.getDate()),
      amount,
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
    });
  }
  return days;
}

export function calculateExpenseAnalytics(expenses: Expense[], now = new Date()): ExpenseAnalytics {
  const currentMonth = monthKey(now);
  const monthlyExpenses = sortExpenses(expenses.filter((expense) => expense.date.startsWith(currentMonth)));
  const totalSpentThisMonth = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const categoryNames = Array.from(new Set([...expenseCategories, ...monthlyExpenses.map((expense) => expense.category)]));
  const spendingByCategory = categoryNames
    .map<CategorySpending>((category) => {
      const amount = monthlyExpenses.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amount, 0);
      const meta = getCategoryMeta(category);
      return {
        category,
        amount,
        percent: totalSpentThisMonth ? Math.round((amount / totalSpentThisMonth) * 100) : 0,
        color: meta.color,
      };
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const detectedLeaks = spendingByCategory.reduce<DetectedLeak[]>((result, item) => {
    const rule = leakRules[item.category];
    if (rule && item.amount > rule.threshold) {
      result.push({
        category: item.category,
        amount: item.amount,
        saving: Math.round(item.amount * 0.3),
        threshold: rule.threshold,
        reason: rule.reason,
        recommendation: rule.recommendation,
        severity: item.amount > rule.threshold * 1.6 ? "Высокая" : "Средняя",
      });
    }
    return result;
  }, []);

  const dailySpendingTrend = buildDailyTrend(monthlyExpenses, now);
  const weekendDays = dailySpendingTrend.filter((day) => day.isWeekend);
  const weekdayDays = dailySpendingTrend.filter((day) => !day.isWeekend);

  return {
    monthlyExpenses,
    totalSpentThisMonth,
    spendingByCategory,
    recentExpenses: sortExpenses(expenses).slice(0, 5),
    topCategory: spendingByCategory[0] ?? null,
    dailySpendingTrend,
    detectedLeaks,
    weekendAverage: weekendDays.length ? weekendDays.reduce((sum, day) => sum + day.amount, 0) / weekendDays.length : 0,
    weekdayAverage: weekdayDays.length ? weekdayDays.reduce((sum, day) => sum + day.amount, 0) / weekdayDays.length : 0,
  };
}

export function buildCategoryGradient(categories: CategorySpending[]) {
  if (!categories.length) return "conic-gradient(#26322b 0 100%)";
  let cursor = 0;
  const stops = categories.map((category) => {
    const start = cursor;
    cursor += category.percent;
    return `${category.color} ${start}% ${cursor}%`;
  });
  if (cursor < 100) stops.push(`#26322b ${cursor}% 100%`);
  return `conic-gradient(${stops.join(", ")})`;
}
