
export type NotificationCategory =
  | "morning"
  | "evening"
  | "habit"
  | "planner"
  | "goal"
  | "system";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  createdAt: string;
  read: boolean;
  path?: string;
}

export type NewNotification = Omit<
  AppNotification,
  "id" | "createdAt" | "read"
> & {
  id?: string;
  notifyDevice?: boolean;
};
