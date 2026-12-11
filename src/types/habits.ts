export type HabitFrequency =
  | "daily"
  | "weekdays"
  | "weekends"
  | "custom";

export type HabitCategory =
  | "Faith"
  | "Health"
  | "Learning"
  | "Productivity"
  | "Personal"
  | "Other";

export interface Habit {
  id: string;
  title: string;
  description: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  customDays: number[];
  targetTime: string;
  completedDates: string[];
  createdAt: string;
  updatedAt: string;
  archived: boolean;
}