import type { NewExpense } from "../types/expense";
import type { NewIncome } from "../types/income";

function todayInputValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function normalize(value: string) {
  return value.toLocaleLowerCase("ru-RU").replaceAll("ё", "е").trim();
}

function parseAmount(text: string) {
  const match = text.match(/(\d+(?:[\s.,]\d{1,2})?)/);
  if (!match) return null;
  const raw = match[1].replace(/\s/g, "").replace(",", ".");
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return { amount, rest: `${text.slice(0, match.index)} ${text.slice((match.index ?? 0) + match[1].length)}`.replace(/\s+/g, " ").trim() };
}

const expenseAliases: Array<[string, string]> = [
  ["доставка", "Доставка"],
  ["роллы", "Доставка"],
  ["еда", "Еда"],
  ["продукты", "Еда"],
  ["кофе", "Кофе"],
  ["такси", "Такси"],
  ["маркет", "Маркетплейсы"],
  ["озон", "Маркетплейсы"],
  ["вайлдберриз", "Маркетплейсы"],
  ["подписка", "Подписки"],
  ["учеба", "Учёба"],
  ["учеба", "Учёба"],
];

const incomeAliases: Array<[string, string]> = [
  ["зарплата", "Зарплата"],
  ["зп", "Зарплата"],
  ["подработка", "Подработка"],
  ["стипендия", "Стипендия"],
  ["перевод", "Перевод"],
  ["подарок", "Подарок"],
  ["долг", "Возврат долга"],
];

function detectName(rest: string, names: string[], aliases: Array<[string, string]>, fallback: string) {
  const normalizedRest = normalize(rest);
  const direct = names.find((name) => normalizedRest.includes(normalize(name)));
  if (direct) return direct;
  const alias = aliases.find(([key]) => normalizedRest.includes(normalize(key)));
  if (alias) return names.includes(alias[1]) ? alias[1] : fallback;
  return fallback;
}

function stripKnownWords(text: string, categoryOrSource: string, aliases: Array<[string, string]>) {
  let result = text;
  const words = [categoryOrSource, ...aliases.filter(([, target]) => target === categoryOrSource).map(([key]) => key)];
  words.forEach((word) => {
    result = result.replace(new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"), " ");
  });
  return result.replace(/\s+/g, " ").trim();
}

export function parseQuickExpense(text: string, categories: string[]): NewExpense | null {
  const parsed = parseAmount(text);
  if (!parsed) return null;
  const category = detectName(parsed.rest, categories, expenseAliases, categories.includes("Другое") ? "Другое" : categories[0] ?? "Другое");
  return {
    amount: parsed.amount,
    category,
    description: stripKnownWords(parsed.rest, category, expenseAliases),
    date: todayInputValue(),
  };
}

export function parseQuickIncome(text: string, sources: string[]): NewIncome | null {
  const parsed = parseAmount(text);
  if (!parsed) return null;
  const source = detectName(parsed.rest, sources, incomeAliases, sources.includes("Другое") ? "Другое" : sources[0] ?? "Другое");
  return {
    amount: parsed.amount,
    source,
    description: stripKnownWords(parsed.rest, source, incomeAliases),
    date: todayInputValue(),
  };
}
