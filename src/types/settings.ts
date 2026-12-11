export type AppTheme = "light" | "dark";

export type DateFormat =
  | "DD/MM/YYYY"
  | "MM/DD/YYYY"
  | "YYYY-MM-DD";

export interface AppSettings {
  theme: AppTheme;
  sidebarCollapsed: boolean;
  dateFormat: DateFormat;
  morningTime: string;
  eveningTime: string;
  weekStartsOn: 0 | 1;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  sidebarCollapsed: false,
  dateFormat: "DD/MM/YYYY",
  morningTime: "06:00",
  eveningTime: "20:00",
  weekStartsOn: 1,
};