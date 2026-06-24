import type { SupabaseClient } from "@supabase/supabase-js";
import { readStorageItem, removeStorageItem, writeStorageItem } from "../../lib/local-storage";
import { STORAGE_KEYS } from "../../lib/storage-keys";
import type { NewRecurringPayment, RecurringFrequency, RecurringPayment } from "../../types/recurring";
import type { RecurringPaymentRow } from "../../types/supabase";

export type RepositoryContext = {
  supabase: SupabaseClient | null;
  userId: string | null;
};

const frequencies: RecurringFrequency[] = ["weekly", "monthly", "yearly"];

export function createRecurringId(prefix = "recurring") {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${prefix}-${Date.now()}-${Math.random()}`;
}

export function isRecurringPayment(value: unknown): value is RecurringPayment {
  if (!value || typeof value !== "object") return false;
  const payment = value as Partial<RecurringPayment>;
  return typeof payment.id === "string" && typeof payment.title === "string" &&
    typeof payment.amount === "number" && payment.amount > 0 &&
    typeof payment.category === "string" && typeof payment.description === "string" &&
    typeof payment.nextPaymentDate === "string" && typeof payment.isActive === "boolean" &&
    typeof payment.createdAt === "string" && frequencies.includes(payment.frequency as RecurringFrequency);
}

export function readLocalRecurringPayments() {
  try {
    const saved = readStorageItem(STORAGE_KEYS.recurringPayments);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isRecurringPayment) : [];
  } catch {
    removeStorageItem(STORAGE_KEYS.recurringPayments);
    return [];
  }
}

export function writeLocalRecurringPayments(payments: RecurringPayment[]) {
  writeStorageItem(STORAGE_KEYS.recurringPayments, JSON.stringify(payments));
}

function fromRow(row: RecurringPaymentRow): RecurringPayment {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    category: row.category || "Другое",
    description: row.description ?? "",
    frequency: frequencies.includes(row.frequency as RecurringFrequency) ? row.frequency as RecurringFrequency : "monthly",
    nextPaymentDate: row.next_payment_date,
    isActive: row.is_active ?? true,
    createdAt: row.created_at,
  };
}

function toInsert(payment: NewRecurringPayment | RecurringPayment, userId: string) {
  return {
    user_id: userId,
    title: payment.title,
    amount: payment.amount,
    category: payment.category,
    description: payment.description,
    frequency: payment.frequency,
    next_payment_date: payment.nextPaymentDate,
    is_active: payment.isActive,
  };
}

function toUpdate(updates: Partial<NewRecurringPayment>) {
  return {
    title: updates.title,
    amount: updates.amount,
    category: updates.category,
    description: updates.description,
    frequency: updates.frequency,
    next_payment_date: updates.nextPaymentDate,
    is_active: updates.isActive,
  };
}

export const recurringRepository = {
  async list(context: RepositoryContext): Promise<RecurringPayment[]> {
    if (!context.supabase || !context.userId) return readLocalRecurringPayments();
    const { data, error } = await context.supabase
      .from("recurring_payments")
      .select("*")
      .eq("user_id", context.userId)
      .order("next_payment_date", { ascending: true });
    if (error) throw error;
    return (data as RecurringPaymentRow[] | null ?? []).map(fromRow);
  },

  async add(context: RepositoryContext, payment: NewRecurringPayment): Promise<RecurringPayment> {
    if (!context.supabase || !context.userId) {
      const created: RecurringPayment = { ...payment, id: createRecurringId(), createdAt: new Date().toISOString() };
      writeLocalRecurringPayments([created, ...readLocalRecurringPayments()]);
      return created;
    }
    const { data, error } = await context.supabase.from("recurring_payments").insert(toInsert(payment, context.userId)).select("*").single();
    if (error) throw error;
    return fromRow(data as RecurringPaymentRow);
  },

  async update(context: RepositoryContext, id: string, updates: Partial<NewRecurringPayment>) {
    if (!context.supabase || !context.userId) {
      writeLocalRecurringPayments(readLocalRecurringPayments().map((payment) => payment.id === id ? { ...payment, ...updates } : payment));
      return;
    }
    const { error } = await context.supabase.from("recurring_payments").update(toUpdate(updates)).eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async remove(context: RepositoryContext, id: string) {
    if (!context.supabase || !context.userId) {
      writeLocalRecurringPayments(readLocalRecurringPayments().filter((payment) => payment.id !== id));
      return;
    }
    const { error } = await context.supabase.from("recurring_payments").delete().eq("id", id).eq("user_id", context.userId);
    if (error) throw error;
  },

  async clearLocal() {
    writeLocalRecurringPayments([]);
  },
};
