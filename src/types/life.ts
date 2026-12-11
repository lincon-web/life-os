
export interface DailyPriority {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface DailyRecord {
  date: string;
  priorities: DailyPriority[];
}

export interface LifeGoal {
  id: string;
  title: string;
  description: string;
  category: string;
  targetDate: string;
  completed: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  frequency: "daily" | "weekdays" | "weekends" | "custom";
  createdAt: string;
  completedDates: string[];
}

export interface DisciplineRecord {
  date: string;
  resistedUrges: number;
  setbacks: number;
  notes: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface AppSettings {
  theme: "light" | "dark";
  sidebarCollapsed: boolean;
}
