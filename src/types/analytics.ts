
export type AnalyticsPeriod = "7d" | "30d" | "90d" | "all";

export interface DailyAnalyticsPoint {
  date: string;
  label: string;
  prioritiesCompleted: number;
  prioritiesTotal: number;
  tasksCompleted: number;
  tasksTotal: number;
  habitsCompleted: number;
  habitsScheduled: number;
}

export interface HabitAnalytics {
  id: string;
  title: string;
  category: string;
  completed: number;
  scheduled: number;
  completionRate: number;
}

export interface GoalAnalytics {
  id: string;
  title: string;
  category: string;
  progress: number;
  status: string;
}

export interface AnalyticsSummary {
  totalPriorities: number;
  completedPriorities: number;
  totalTasks: number;
  completedTasks: number;
  totalHabits: number;
  activeGoals: number;
  completedGoals: number;
  morningSessions: number;
  eveningSessions: number;
  resistedUrges: number;
  setbacks: number;
}
