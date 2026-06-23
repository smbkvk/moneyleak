import type { ExpenseAnalytics, ExpenseCategory } from "../types/expense";
import type { MoneyChallenge, SavingGoal, UserProfile } from "../types/user-data";
import type { FinancialHealthScore, FinancialInsight, FinancialRecommendation, GoalImpact, MonthlyReview } from "../types/review";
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
  monthlyBudget: number;
  leakCount: number;
  subscriptionsAmount: number;
  hasActiveGoal: boolean;
  hasChallengeMomentum: boolean;
}): FinancialHealthScore {
  const { totalSpent, monthlyBudget, leakCount, subscriptionsAmount, hasActiveGoal, hasChallengeMomentum } = params;
  const budgetUsage = monthlyBudget > 0 ? totalSpent / monthlyBudget : 0;
  let score = 100;

  if (budgetUsage > 1) score -= 20;
  else if (budgetUsage > 0.8) score -= 15;
  score -= leakCount * 10;
  if (subscriptionsAmount > 1500) score -= 10;
  if (hasActiveGoal) score += 10;
  if (hasChallengeMomentum) score += 5;

  const value = clampScore(score);
  const status = value >= 80 ? "Отлично" : value >= 60 ? "Нормально" : value >= 40 ? "Есть риск" : "Нужно срочно разобраться";
  const explanation = value >= 80
    ? "Бюджет выглядит здорово: утечки под контролем, а привычки помогают двигаться к целям."
    : value >= 60
      ? "Ситуация рабочая, но пара привычек уже заметно забирает деньги."
      : value >= 40
        ? "Есть риск выйти из бюджета: стоит сократить самые дорогие категории."
        : "Расходы давят на бюджет. Лучше быстро разобрать крупные траты и утечки.";

  return { value, status, explanation };
}

export function generateInsights(analytics: ExpenseAnalytics, monthlyBudget: number): FinancialInsight[] {
  const insights: FinancialInsight[] = [];
  const taxi = categoryAmount(analytics, CATEGORY_TAXI);
  const coffee = categoryAmount(analytics, CATEGORY_COFFEE);
  const marketplaces = categoryAmount(analytics, CATEGORY_MARKETPLACES);
  const subscriptions = categoryAmount(analytics, CATEGORY_SUBSCRIPTIONS);
  const budgetUsage = monthlyBudget > 0 ? analytics.totalSpentThisMonth / monthlyBudget : 0;

  if (analytics.topCategory?.category === CATEGORY_DELIVERY) {
    insights.push({
      title: "Доставка забрала первое место",
      description: "Доставка — главная статья расходов. Возможно, именно она сильнее всего мешает накоплениям.",
      severity: "warning",
      category: CATEGORY_DELIVERY,
    });
  }

  if (coffee > 3000) {
    insights.push({
      title: "Кофе оказался не мелочью",
      description: `Кофе выглядит как маленькая покупка, но за месяц получилось ${formatMoney(coffee)}.`,
      severity: "warning",
      category: CATEGORY_COFFEE,
    });
  }

  if (taxi > 4000) {
    insights.push({
      title: "Такси стало привычкой",
      description: "Такси стало заметной статьей расходов. Попробуйте заменить часть поездок общественным транспортом.",
      severity: "warning",
      category: CATEGORY_TAXI,
    });
  }

  if (marketplaces > 5000) {
    insights.push({
      title: "Маркетплейсы подъедают бюджет",
      description: "Маркетплейсы забирают много денег через мелкие покупки, которые легко не заметить.",
      severity: "danger",
      category: CATEGORY_MARKETPLACES,
    });
  }

  if (subscriptions > 1500) {
    insights.push({
      title: "Подписки стоит проверить",
      description: "Проверьте подписки: часть из них может быть уже не нужна.",
      severity: "neutral",
      category: CATEGORY_SUBSCRIPTIONS,
    });
  }

  if (budgetUsage > 1) {
    insights.push({
      title: "Бюджет месяца превышен",
      description: "Новые необязательные покупки лучше отложить до следующего месяца.",
      severity: "danger",
    });
  } else if (budgetUsage < 0.7 && analytics.monthlyExpenses.length > 0) {
    insights.push({
      title: "Вы хорошо держитесь в рамках бюджета",
      description: "Можно направить часть остатка на цель накопления.",
      severity: "good",
    });
  }

  if (!analytics.detectedLeaks.length && analytics.monthlyExpenses.length > 0) {
    insights.push({
      title: "Явных утечек нет",
      description: "Главная задача — сохранить текущий темп и не дать мелким тратам разогнаться.",
      severity: "good",
    });
  }

  if (!insights.length) {
    insights.push({
      title: "Первые выводы уже рядом",
      description: "Добавьте ещё несколько расходов — MoneyLeak точнее увидит привычки и слабые места бюджета.",
      severity: "neutral",
    });
  }

  return insights.slice(0, 6);
}

export function generateRecommendations(params: {
  analytics: ExpenseAnalytics;
  monthlyBudget: number;
  goals: SavingGoal[];
}): FinancialRecommendation[] {
  const { analytics, monthlyBudget, goals } = params;
  const recommendations: FinancialRecommendation[] = [];
  const remainingBudget = monthlyBudget - analytics.totalSpentThisMonth;
  const hasDeliveryLeak = analytics.detectedLeaks.some((leak) => leak.category === CATEGORY_DELIVERY);
  const coffee = categoryAmount(analytics, CATEGORY_COFFEE);
  const marketplaces = categoryAmount(analytics, CATEGORY_MARKETPLACES);
  const subscriptions = categoryAmount(analytics, CATEGORY_SUBSCRIPTIONS);

  if (hasDeliveryLeak) {
    recommendations.push({
      title: "Запустить челлендж 7 дней без доставки",
      description: "Это самый быстрый способ проверить, сколько денег уходит на готовую еду.",
      expectedEffect: "Можно сохранить до 30% расходов на доставку.",
      href: "/challenges",
    });
    recommendations.push({
      title: "Установить лимит на доставку",
      description: "Выберите комфортную сумму на месяц и добавляйте доставку только в этот лимит.",
      expectedEffect: "Утечка станет видимой до того, как съест бюджет.",
      href: "/settings",
    });
  }

  if (subscriptions > 1500) {
    recommendations.push({
      title: "Проверить активные подписки",
      description: "Отмените сервисы, которыми давно не пользуетесь.",
      expectedEffect: `Потенциальная экономия — около ${formatMoney(Math.round(subscriptions * 0.3))} в месяц.`,
      href: "/leaks",
    });
  }

  if (coffee > 3000) {
    recommendations.push({
      title: "Снизить траты на кофе на 30%",
      description: "Оставьте кофе навынос для любимых дней, а не для автопилота.",
      expectedEffect: `Можно сохранить примерно ${formatMoney(Math.round(coffee * 0.3))}.`,
      href: "/expenses",
    });
  }

  if (marketplaces > 5000) {
    recommendations.push({
      title: "Не делать покупки на маркетплейсах 3 дня",
      description: "Пауза помогает отделить нужное от импульсивного.",
      expectedEffect: "Меньше мелких покупок, которые внезапно становятся большой суммой.",
      href: "/challenges",
    });
  }

  if (remainingBudget > 0 && goals.length > 0) {
    recommendations.push({
      title: "Отложить остаток бюджета в цель",
      description: "Даже часть свободной суммы ускорит накопление.",
      expectedEffect: `Можно приблизить цель на ${formatMoney(Math.round(remainingBudget * 0.2))} уже сейчас.`,
      href: "/goals",
    });
  }

  if (!goals.length) {
    recommendations.push({
      title: "Добавить цель накопления",
      description: "С целью легче понять, какие расходы действительно мешают.",
      expectedEffect: "MoneyLeak покажет, как траты влияют на срок накопления.",
      href: "/goals",
    });
  }

  if (!recommendations.length) {
    recommendations.push({
      title: "Продолжать вести расходы",
      description: "У вас спокойная картина месяца. Главное — не терять видимость.",
      expectedEffect: "Через пару недель разбор станет точнее.",
      href: "/expenses",
    });
  }

  return recommendations.slice(0, 5);
}

function calculateGoalImpact(goals: SavingGoal[], monthlyBudget: number, totalSpent: number, potentialSavings: number): GoalImpact {
  const activeGoal = goals.find((goal) => goal.currentAmount < goal.targetAmount) ?? goals[0];
  const possibleMonthlySavings = monthlyBudget - totalSpent;

  if (!activeGoal) {
    return {
      hasGoals: false,
      possibleMonthlySavings,
      prediction: "Добавьте финансовую цель, чтобы MoneyLeak показывал, как расходы влияют на накопления.",
    };
  }

  const remainingAmount = goalRemaining(activeGoal);
  const prediction = possibleMonthlySavings > 0
    ? `При текущем темпе цель будет достигнута примерно через ${Math.max(1, Math.ceil(remainingAmount / possibleMonthlySavings))} мес.`
    : "Сейчас цель не двигается: расходы съедают весь бюджет.";
  const leakAcceleration = potentialSavings > 0 && possibleMonthlySavings > 0
    ? `Если сократить главные утечки на 30%, цель можно приблизить примерно на ${Math.max(1, Math.round((potentialSavings / possibleMonthlySavings) * 4))} нед.`
    : undefined;

  return {
    hasGoals: true,
    goalTitle: activeGoal.title,
    remainingAmount,
    possibleMonthlySavings,
    prediction,
    leakAcceleration,
  };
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
  goals: SavingGoal[];
  challenges: MoneyChallenge[];
}): MonthlyReview {
  const { analytics, monthlyBudget, goals, challenges } = params;
  const remainingBudget = monthlyBudget - analytics.totalSpentThisMonth;
  const budgetUsagePercent = monthlyBudget > 0 ? Math.round((analytics.totalSpentThisMonth / monthlyBudget) * 100) : 0;
  const potentialSavings = analytics.detectedLeaks.reduce((sum, leak) => sum + leak.saving, 0);
  const subscriptionsAmount = categoryAmount(analytics, CATEGORY_SUBSCRIPTIONS);
  const hasActiveGoal = goals.some((goal) => goal.currentAmount < goal.targetAmount);
  const hasChallengeMomentum = challenges.some((challenge) => challenge.status === "active" || challenge.status === "completed");
  const healthScore = calculateFinancialHealthScore({
    totalSpent: analytics.totalSpentThisMonth,
    monthlyBudget,
    leakCount: analytics.detectedLeaks.length,
    subscriptionsAmount,
    hasActiveGoal,
    hasChallengeMomentum,
  });

  const baseReview = {
    spentThisMonth: analytics.totalSpentThisMonth,
    remainingBudget,
    budgetUsagePercent,
    topCategoryName: analytics.topCategory?.category ?? "Пока нет",
    expenseCount: analytics.monthlyExpenses.length,
    potentialSavings,
    biggestLeakName: analytics.detectedLeaks[0]?.category ?? "нет явной утечки",
    healthScore,
    insights: generateInsights(analytics, monthlyBudget),
    recommendations: generateRecommendations({ analytics, monthlyBudget, goals }),
    goalImpact: calculateGoalImpact(goals, monthlyBudget, analytics.totalSpentThisMonth, potentialSavings),
    sharePhrase: pickSharePhrase(analytics, budgetUsagePercent),
  };

  return {
    ...baseReview,
    shareText: generateShareText(baseReview),
  };
}
