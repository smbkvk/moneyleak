import { defaultCategories, writeLocalCategories, writeLocalCategoryBudgets } from "../features/categories/categoriesRepository";
import { defaultChallenges, writeLocalChallenges } from "../features/challenges/challengesRepository";
import { writeLocalExpenses } from "../features/expenses/expensesRepository";
import { writeLocalGoalContributions } from "../features/goals/goalContributionsRepository";
import { writeLocalGoals } from "../features/goals/goalsRepository";
import { writeLocalIncomes } from "../features/incomes/incomesRepository";
import { writeLocalProfile } from "../features/profile/profileRepository";
import { writeLocalRecurringPayments } from "../features/recurring/recurringRepository";
import { readStorageItem } from "./local-storage";
import { STORAGE_KEYS } from "./storage-keys";
import { financialGoalOptions, type MoneyChallenge, type SavingGoal, type UserProfile } from "../types/user-data";
import type { CategoryBudget, FinanceCategory } from "../types/category";
import type { Expense } from "../types/expense";
import type { GoalContribution } from "../types/goal-contribution";
import type { Income } from "../types/income";
import type { RecurringPayment } from "../types/recurring";

function currentMonthDate(day: number) {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(Math.min(day, 28)).padStart(2, "0")}`;
}

function nextMonthDate(day: number) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + 1, Math.min(day, 28));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function iso(offsetMinutes = 0) {
  return new Date(Date.now() - offsetMinutes * 60_000).toISOString();
}

export function buildDemoData() {
  const profile: UserProfile = {
    name: "Алекс",
    monthlyIncome: 125_000,
    monthlyBudget: 82_000,
    mainGoal: financialGoalOptions[1],
    currency: "₽" as UserProfile["currency"],
    createdAt: iso(900),
  };

  const incomes: Income[] = [
    { id: "demo-income-salary", amount: 125_000, source: "Зарплата", description: "Основной доход", date: currentMonthDate(3), createdAt: iso(840) },
    { id: "demo-income-side", amount: 12_000, source: "Подработка", description: "Разовый проект", date: currentMonthDate(12), createdAt: iso(820) },
  ];

  const expenses: Expense[] = [
    { id: "demo-expense-1", amount: 2450, category: "Доставка", description: "Ужин домой", date: currentMonthDate(4), createdAt: iso(760) },
    { id: "demo-expense-2", amount: 1780, category: "Доставка", description: "Обед в офис", date: currentMonthDate(7), createdAt: iso(740) },
    { id: "demo-expense-3", amount: 3190, category: "Маркетплейсы", description: "Импульсивная покупка", date: currentMonthDate(8), createdAt: iso(720) },
    { id: "demo-expense-4", amount: 640, category: "Кофе", description: "Кофе навынос", date: currentMonthDate(9), createdAt: iso(700) },
    { id: "demo-expense-5", amount: 920, category: "Такси", description: "Поздняя поездка", date: currentMonthDate(10), createdAt: iso(680) },
    { id: "demo-expense-6", amount: 3800, category: "Доставка", description: "Выходные с доставкой", date: currentMonthDate(12), createdAt: iso(660) },
    { id: "demo-expense-7", amount: 1290, category: "Кофе", description: "Кофе и десерт", date: currentMonthDate(13), createdAt: iso(640) },
    { id: "demo-expense-8", amount: 2690, category: "Такси", description: "Поездки по городу", date: currentMonthDate(14), createdAt: iso(620) },
    { id: "demo-expense-9", amount: 4590, category: "Маркетплейсы", description: "Wildberries", date: currentMonthDate(16), createdAt: iso(600) },
    { id: "demo-expense-10", amount: 899, category: "Подписки", description: "Музыка и облако", date: currentMonthDate(17), createdAt: iso(580) },
    { id: "demo-expense-11", amount: 2180, category: "Еда", description: "Продукты", date: currentMonthDate(18), createdAt: iso(560) },
    { id: "demo-expense-12", amount: 1750, category: "Развлечения", description: "Кино", date: currentMonthDate(19), createdAt: iso(540) },
  ];

  const goals: SavingGoal[] = [
    { id: "demo-goal-laptop", title: "Новый ноутбук", targetAmount: 180_000, currentAmount: 42_000, deadline: nextMonthDate(24), createdAt: iso(500) },
  ];

  const goalContributions: GoalContribution[] = [
    { id: "demo-contribution-1", goalId: "demo-goal-laptop", amount: 30_000, type: "deposit", description: "Старт накопления", date: currentMonthDate(5), createdAt: iso(490) },
    { id: "demo-contribution-2", goalId: "demo-goal-laptop", amount: 12_000, type: "deposit", description: "После подработки", date: currentMonthDate(12), createdAt: iso(480) },
  ];

  const categories: FinanceCategory[] = [
    ...defaultCategories,
    { id: "demo-category-health", name: "Здоровье", type: "expense", icon: "💊", color: "#22c55e", isDefault: false, createdAt: iso(470) },
  ];

  const categoryBudgets: CategoryBudget[] = [
    { id: "demo-budget-delivery", category: "Доставка", monthlyLimit: 7000, createdAt: iso(460) },
    { id: "demo-budget-coffee", category: "Кофе", monthlyLimit: 2500, createdAt: iso(450) },
  ];

  const challenges: MoneyChallenge[] = defaultChallenges.map((challenge) => (
    challenge.id === "delivery-7"
      ? { ...challenge, status: "active", startDate: currentMonthDate(Math.max(1, new Date().getDate() - 2)), endDate: null, createdAt: iso(440) }
      : challenge
  ));

  const recurringPayments: RecurringPayment[] = [
    { id: "demo-recurring-music", title: "Музыка", amount: 299, category: "Подписки", description: "Ежемесячная подписка", frequency: "monthly", nextPaymentDate: nextMonthDate(5), isActive: true, createdAt: iso(430) },
    { id: "demo-recurring-cloud", title: "Облако", amount: 599, category: "Подписки", description: "Хранилище файлов", frequency: "monthly", nextPaymentDate: nextMonthDate(11), isActive: true, createdAt: iso(420) },
  ];

  return { profile, incomes, expenses, goals, goalContributions, categories, categoryBudgets, challenges, recurringPayments };
}

export function hasLocalFinanceData() {
  return [
    STORAGE_KEYS.profile,
    STORAGE_KEYS.expenses,
    STORAGE_KEYS.incomes,
    STORAGE_KEYS.goals,
    STORAGE_KEYS.goalContributions,
    STORAGE_KEYS.categories,
    STORAGE_KEYS.categoryBudgets,
    STORAGE_KEYS.challenges,
    STORAGE_KEYS.recurringPayments,
  ].some((key) => {
    const value = readStorageItem(key);
    return Boolean(value && value !== "[]" && value !== "null");
  });
}

export function seedDemoData() {
  const demo = buildDemoData();
  writeLocalProfile(demo.profile);
  writeLocalIncomes(demo.incomes);
  writeLocalExpenses(demo.expenses);
  writeLocalGoals(demo.goals);
  writeLocalGoalContributions(demo.goalContributions);
  writeLocalCategories(demo.categories);
  writeLocalCategoryBudgets(demo.categoryBudgets);
  writeLocalChallenges(demo.challenges);
  writeLocalRecurringPayments(demo.recurringPayments);
}

export function clearDemoData() {
  writeLocalProfile(null);
  writeLocalIncomes([]);
  writeLocalExpenses([]);
  writeLocalGoals([]);
  writeLocalGoalContributions([]);
  writeLocalCategories(defaultCategories);
  writeLocalCategoryBudgets([]);
  writeLocalChallenges(defaultChallenges);
  writeLocalRecurringPayments([]);
}
