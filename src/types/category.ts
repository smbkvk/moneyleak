export type CategoryType = "expense" | "income";

export type FinanceCategory = {
  id: string;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  isDefault: boolean;
  createdAt: string;
};

export type NewFinanceCategory = Omit<FinanceCategory, "id" | "createdAt" | "isDefault"> & {
  isDefault?: boolean;
};

export type CategoryBudget = {
  id: string;
  category: string;
  monthlyLimit: number;
  createdAt: string;
};

export type NewCategoryBudget = Omit<CategoryBudget, "id" | "createdAt">;
