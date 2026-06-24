import type { CategoryBudget } from "../types/category";
import type { ExpenseAnalytics, ExpenseCategory } from "../types/expense";
import type { FinancialHealthScore, FinancialInsight, FinancialRecommendation, GoalImpact, MonthlyReview } from "../types/review";
import type { MoneyChallenge, SavingGoal, UserProfile } from "../types/user-data";
import { formatMoney } from "./expense-analytics";
import { goalRemaining } from "./goal-utils";

const CATEGORY_DELIVERY = "Доставка" as ExpenseCategory;
const CATEGORY_TAXI = "Такси" as ExpenseCategory;
const CATEGORY_COFFEE = "Кофе" as ExpenseCategory;
const CATEGORY_MARKETPLACES = "Маркетплейсы" as ExpenseCategory;
const CATEGORY_SUBSCRIPTIONS = "Подписки" as ExpenseCategory;

function clampScore(value: number) {
  return Math.max(0, Math.min(100, value));
}

function categoryAmount(analytics: ExpenseAnalytics, category: ExpenseCategory) {
  return analytics.spendingByCategory.find((item) => item.category === category)?.amount ?? 0;
}

export function calculateFinancialHealthScore(params: {
  totalSpent: number;
  totalIncome: number;
  monthlyBudget: number;
  leakCount: number;
  categoryBudgetOverages: number;
  monthlyRecurringTotal: number;
  hasActiveGoal: boolean;
  completedChallenges: number;
  failedChallenges: number;
}): FinancialHealthScore {
  const { totalSpent, totalIncome, monthlyBudget, leakCount, categoryBudgetOverages, monthlyRecurringTotal, hasActiveGoal, completedChallenges, failedChallenges } = params;
  const budgetUsage = monthlyBudget > 0 ? totalSpent / monthlyBudget : 0;
  const incomeUsage = totalIncome > 0 ? totalSpent / totalIncome : 0;
  let score = 100;

  if (incomeUsage > 1) score -= 25;
  else if (incomeUsage > 0.85) score -= 12;
  if (budgetUsage > 1) score -= 20;
  else if (budgetUsage > 0.8) score -= 12;
  score -= leakCount * 8;
  score -= categoryBudgetOverages * 8;
  if (monthlyRecurringTotal > Math.max(totalIncome, monthlyBudget) * 0.15) score -= 10;
  score -= failedChallenges * 5;
  if (hasActiveGoal) score += 8;
  if (completedChallenges > 0) score += Math.min(10, completedChallenges * 4);

  const value = clampScore(score);
  const status = value >= 80 ? "Отлично" : value >= 60 ? "Нормально" : value >= 40 ? "Есть риск" : "Нужно срочно разобраться";
  const explanation = value >= 80
    ? "Бюджет выглядит здорово: утечки под контролем, а привычки помогают двигаться к целям."
    : value >= 60
      ? "Ситуация рабочая, но часть привычек уже заметно забирает деньги."
      : value >= 40
        ? "Есть риск выйти из бюджета: стоит сократить самые дорогие категории."
        : "Расходы давят на бюджет и доходы. Лучше быстро разобрать крупные траты и утечки.";

  return { value, status, explanation };
}

export function generateInsights(params: {
  analytics: ExpenseAnalytics;
  monthlyBudget: number;
  totalIncomeThisMonth: number;
  categoryBudgets: CategoryBudget[];
  monthlyRecurringTotal: number;
  goals: SavingGoal[];
  challenges: MoneyChallenge[];
}): FinancialInsight[] {
  const { analytics, monthlyBudget, totalIncomeThisMonth, categoryBudgets, monthlyRecurringTotal, goals, challenges } = params;
  const insights: FinancialInsight[] = [];
  const taxi = categoryAmount(analytics, CATEGORY_TAXI);
  const coffee = categoryAmount(analytics, CATEGORY_COFFEE);
  const marketplaces = categoryAmount(analytics, CATEGORY_MARKETPLACES);
  const subscriptions = categoryAmount(analytics, CATEGORY_SUBSCRIPTIONS);
  const budgetUsage = monthlyBudget > 0 ? analytics.totalSpentThisMonth / monthlyBudget : 0;

  if (totalIncomeThisMonth > 0 && analytics.totalSpentThisMonth > totalIncomeThisMonth) {
    insights.push({ title: "Расходы выше доходов", description: "В этом месяце расходы выше доходов. Нужно пересмотреть крупные траты.", severity: "danger" });
  }
  if (totalIncomeThisMonth > 0 && !goals.length) {
    insights.push({ title: "Доходы уже учитываются", description: "Добавьте цель, чтобы часть денег не растворялась в расходах.", severity: "warning" });
  }
  if (monthlyRecurringTotal > 0) {
    insights.push({
      title: "Регулярные платежи уже занимают часть бюджета",
      description: `Регулярные платежи занимают ${formatMoney(monthlyRecurringTotal)} в месяц. Проверьте, все ли подписки действительно нужны.`,
      severity: monthlyRecurringTotal > Math.max(totalIncomeThisMonth, monthlyBudget) * 0.15 ? "warning" : "neutral",
    });
  }
  if (analytics.topCategory?.category === CATEGORY_DELIVERY) {
    insights.push({ title: "Доставка забрала первое место", description: "Доставка — главная статья расходов. Возможно, именно она сильнее всего мешает накоплениям.", severity: "warning", category: CATEGORY_DELIVERY });
  }
  if (coffee > 3000) insights.push({ title: "Кофе оказался не мелочью", description: `За месяц на кофе получилось ${formatMoney(coffee)}.`, severity: "warning", category: CATEGORY_COFFEE });
  if (taxi > 4000) insights.push({ title: "Такси стало привычкой", description: "Такси стало заметной статьёй расходов. Попробуйте заменить часть поездок транспортом.", severity: "warning", category: CATEGORY_TAXI });
  if (marketplaces > 5000) insights.push({ title: "Маркетплейсы подъедают бюджет", description: "Маркетплейсы забирают много денег через мелкие покупки.", severity: "danger", category: CATEGORY_MARKETPLACES });
  if (subscriptions > 1500) insights.push({ title: "Подписки стоит проверить", description: "Часть подписок может быть уже не нужна.", severity: "neutral", category: CATEGORY_SUBSCRIPTIONS });

  categoryBudgets.forEach((budget) => {
    const spent = analytics.spendingByCategory.find((item) => item.category === budget.category)?.amount ?? 0;
    if (spent > budget.monthlyLimit) insights.push({ title: `Категория ${budget.category} вышла за лимит`, description: `Лимит превышен на ${formatMoney(spent - budget.monthlyLimit)}.`, severity: "danger", category: budget.category });
    else if (spent > budget.monthlyLimit * 0.8) insights.push({ title: `Лимит по категории ${budget.category} почти исчерпан`, description: `Использовано ${Math.round(spent / budget.monthlyLimit * 100)}% лимита.`, severity: "warning", category: budget.category });
  });

  challenges.filter((challenge) => challenge.status === "failed").slice(0, 2).forEach((challenge) => {
    insights.push({ title: "Челлендж не выполнен", description: `Челлендж не выполнен из-за расхода в категории ${challenge.category}. Можно попробовать снова с меньшей целью.`, severity: "warning", category: challenge.category });
  });
  if (challenges.some((challenge) => challenge.status === "completed")) {
    insights.push({ title: "Челлендж выполнен", description: "Это хороший сигнал для финансовой привычки.", severity: "good" });
  }

  if (budgetUsage > 1) insights.push({ title: "Бюджет месяца превышен", description: "Новые необязательные покупки лучше отложить до следующего месяца.", severity: "danger" });
  else if (budgetUsage < 0.7 && analytics.monthlyExpenses.length > 0) insights.push({ title: "Вы хорошо держитесь в рамках лимита", description: "Можно направить часть остатка на цель накопления.", severity: "good" });
  if (!analytics.detectedLeaks.length && analytics.monthlyExpenses.length > 0) insights.push({ title: "Явных утечек нет", description: "Главная задача — сохранить текущий темп.", severity: "good" });
  if (!insights.length) insights.push({ title: "Пока недостаточно данных", description: "Добавьте доходы и несколько расходов — MoneyLeak точнее увидит привычки.", severity: "neutral" });
  return insights.slice(0, 8);
}

export function generateRecommendations(params: { analytics: ExpenseAnalytics; monthlyBudget: number; goals: SavingGoal[] }): FinancialRecommendation[] {
  const { analytics, monthlyBudget, goals } = params;
  const recommendations: FinancialRecommendation[] = [];
  const remainingBudget = monthlyBudget - analytics.totalSpentThisMonth;
  if (analytics.detectedLeaks.some((leak) => leak.category === CATEGORY_DELIVERY)) recommendations.push({ title: "Запустить челлендж 7 дней без доставки", description: "Это быстрый способ проверить, сколько денег уходит на готовую еду.", expectedEffect: "Можно сохранить до 30% расходов на доставку.", href: "/challenges" });
  if (categoryAmount(analytics, CATEGORY_SUBSCRIPTIONS) > 1500) recommendations.push({ title: "Проверить активные подписки", description: "Отмените сервисы, которыми давно не пользуетесь.", expectedEffect: "Регулярные списания станут меньше.", href: "/leaks" });
  recommendations.push({ title: "Проверить регулярные платежи", description: "Посмотрите подписки и обязательные списания до того, как они ударят по бюджету.", expectedEffect: "Проще заранее увидеть скрытые утечки.", href: "/recurring" });
  if (remainingBudget > 0 && goals.length > 0) recommendations.push({ title: "Отложить остаток лимита в цель", description: "Даже часть свободной суммы ускорит накопление.", expectedEffect: `Можно приблизить цель на ${formatMoney(Math.round(remainingBudget * 0.2))}.`, href: "/goals" });
  if (!goals.length) recommendations.push({ title: "Добавить цель накопления", description: "С целью легче понять, какие расходы действительно мешают.", expectedEffect: "MoneyLeak покажет влияние трат на срок накопления.", href: "/goals" });
  if (!recommendations.length) recommendations.push({ title: "Продолжать вести операции", description: "У вас спокойная картина месяца. Главное — не терять видимость.", expectedEffect: "Через пару недель разбор станет точнее.", href: "/expenses" });
  return recommendations.slice(0, 5);
}

function calculateGoalImpact(goals: SavingGoal[], monthlyBudget: number, totalSpent: number, potentialSavings: number): GoalImpact {
  const activeGoal = goals.find((goal) => goal.currentAmount < goal.targetAmount) ?? goals[0];
  const possibleMonthlySavings = monthlyBudget - totalSpent;
  if (!activeGoal) return { hasGoals: false, possibleMonthlySavings, prediction: "Добавьте финансовую цель, чтобы MoneyLeak показывал влияние расходов на накопления." };
  const remainingAmount = goalRemaining(activeGoal);
  const prediction = possibleMonthlySavings > 0
    ? `При текущем темпе цель будет достигнута примерно через ${Math.max(1, Math.ceil(remainingAmount / possibleMonthlySavings))} мес.`
    : "Сейчас цель не двигается: расходы съедают весь бюджет.";
  const leakAcceleration = potentialSavings > 0 && possibleMonthlySavings > 0
    ? `Если сократить главные утечки на 30%, цель можно приблизить примерно на ${Math.max(1, Math.round((potentialSavings / possibleMonthlySavings) * 4))} нед.`
    : undefined;
  return { hasGoals: true, goalTitle: activeGoal.title, remainingAmount, possibleMonthlySavings, prediction, leakAcceleration };
}

function pickSharePhrase(analytics: ExpenseAnalytics, budgetUsagePercent: number) {
  const biggestLeak = analytics.detectedLeaks[0]?.category;
  if (biggestLeak === CATEGORY_DELIVERY) return "Деньги не исчезли. Они ушли в доставку.";
  if (biggestLeak === CATEGORY_COFFEE) return "Кофе оказался не мелочью.";
  if (biggestLeak === CATEGORY_MARKETPLACES) return "Маркетплейсы снова победили.";
  if (budgetUsagePercent < 80) return "Этот месяц почти под контролем.";
  return "Бюджет жив, но ему нужна помощь.";
}

export function generateShareText(review: Pick<MonthlyReview, "spentThisMonth" | "biggestLeakName" | "healthScore">) {
  return `Мой разбор MoneyLeak за месяц: потрачено ${formatMoney(review.spentThisMonth)}, главная утечка — ${review.biggestLeakName}, финансовое здоровье — ${review.healthScore.value}/100.`;
}

export function calculateMonthlyReview(params: {
  analytics: ExpenseAnalytics;
  profile: UserProfile | null;
  monthlyBudget: number;
  totalIncomeThisMonth?: number;
  goals: SavingGoal[];
  challenges: MoneyChallenge[];
  categoryBudgets?: CategoryBudget[];
  monthlyRecurringTotal?: number;
}): MonthlyReview {
  const { analytics, monthlyBudget, goals, challenges, totalIncomeThisMonth = 0, categoryBudgets = [], monthlyRecurringTotal = 0 } = params;
  const remainingBudget = monthlyBudget - analytics.totalSpentThisMonth;
  const remainingMoney = totalIncomeThisMonth - analytics.totalSpentThisMonth;
  const budgetUsagePercent = monthlyBudget > 0 ? Math.round((analytics.totalSpentThisMonth / monthlyBudget) * 100) : 0;
  const potentialSavings = analytics.detectedLeaks.reduce((sum, leak) => sum + leak.saving, 0);
  const overages = categoryBudgets.filter((budget) => (analytics.spendingByCategory.find((item) => item.category === budget.category)?.amount ?? 0) > budget.monthlyLimit).length;
  const healthScore = calculateFinancialHealthScore({
    totalSpent: analytics.totalSpentThisMonth,
    totalIncome: totalIncomeThisMonth,
    monthlyBudget,
    leakCount: analytics.detectedLeaks.length,
    categoryBudgetOverages: overages,
    monthlyRecurringTotal,
    hasActiveGoal: goals.some((goal) => goal.currentAmount < goal.targetAmount),
    completedChallenges: challenges.filter((challenge) => challenge.status === "completed").length,
    failedChallenges: challenges.filter((challenge) => challenge.status === "failed").length,
  });

  const baseReview = {
    spentThisMonth: analytics.totalSpentThisMonth,
    totalIncomeThisMonth,
    remainingMoney,
    remainingBudget,
    budgetUsagePercent,
    topCategoryName: analytics.topCategory?.category ?? "Пока нет",
    expenseCount: analytics.monthlyExpenses.length,
    potentialSavings,
    biggestLeakName: analytics.detectedLeaks[0]?.category ?? "нет явной утечки",
    healthScore,
    insights: generateInsights({ analytics, monthlyBudget, totalIncomeThisMonth, categoryBudgets, monthlyRecurringTotal, goals, challenges }),
    recommendations: generateRecommendations({ analytics, monthlyBudget, goals }),
    goalImpact: calculateGoalImpact(goals, monthlyBudget, analytics.totalSpentThisMonth, potentialSavings),
    sharePhrase: pickSharePhrase(analytics, budgetUsagePercent),
  };

  return { ...baseReview, shareText: generateShareText(baseReview) };
}
