export type GoalContributionType = "deposit" | "withdraw";

export type GoalContribution = {
  id: string;
  goalId: string;
  amount: number;
  type: GoalContributionType;
  description: string;
  date: string;
  createdAt: string;
};

export type NewGoalContribution = Omit<GoalContribution, "id" | "createdAt">;
