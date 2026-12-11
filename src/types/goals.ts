
export type GoalStatus = "active" | "completed" | "paused";

export type GoalPriority = "low" | "medium" | "high";

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface LifeGoal {
  id: string;
  title: string;
  description: string;
  category: string;
  targetDate: string;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number;
  milestones: GoalMilestone[];
  createdAt: string;
  updatedAt: string;
}
