
export type PlannerCategory =
  | "Personal"
  | "Academic"
  | "Work"
  | "Health"
  | "Faith"
  | "Other";

export type PlannerPriority = "low" | "medium" | "high";

export interface PlannerTask {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  category: PlannerCategory;
  priority: PlannerPriority;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlannerEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  category: PlannerCategory;
  allDay: boolean;
  createdAt: string;
  updatedAt: string;
}
