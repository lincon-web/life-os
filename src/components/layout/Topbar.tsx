
import { useState } from "react";
import {
  Bell,
  Sun,
  Moon,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { useSettings } from "@/context/SettingsContext";
import { useNotifications } from "@/context/NotificationContext";
import { formatDate } from "@/lib/date";
import NotificationPanel from "./NotificationPanel";

type TopbarProps = {
  darkMode: boolean;
  onToggleTheme: () => void;
  onMenuClick: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
};

export default function Topbar({
  darkMode,
  onToggleTheme,
  onMenuClick,
  sidebarCollapsed,
  onToggleSidebar,
}: TopbarProps) {
  const { settings } = useSettings();
  const { unreadCount } = useNotifications();

  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const today = formatDate(new Date(), settings.dateFormat);

  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between border-b border-black/10 bg-white/95 px-4 backdrop-blur-md sm:h-[76px] sm:px-8 dark:border-white/10 dark:bg-black/95">
      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label={
            sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          title={
            sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          onClick={onToggleSidebar}
          className="hidden rounded-xl border border-black/10 p-2.5 text-black/60 transition hover:bg-black/5 md:flex dark:border-white/10 dark:text-white/60 dark:hover:bg-white/10"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>

        <div className="min-w-0">
          <p className="text-[11px] font-medium text-black/40 sm:text-xs dark:text-white/40">
            Personal workspace
          </p>

          <p className="mt-1 truncate text-xs font-semibold text-black sm:text-sm dark:text-white">
            {today}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          aria-label="Toggle theme"
          onClick={onToggleTheme}
          className="rounded-xl border border-black/10 p-2.5 text-black/60 transition hover:bg-black/5 dark:border-white/10 dark:text-white/60 dark:hover:bg-white/10"
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notification centre */}
        <div className="relative">
          <button
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() =>
              setNotificationsOpen((previous) => !previous)
            }
            className="relative rounded-xl border border-black/10 p-2.5 text-black/60 transition hover:bg-black/5 dark:border-white/10 dark:text-white/60 dark:hover:bg-white/10"
          >
            <Bell size={17} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#1769FF] px-1 text-[9px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <NotificationPanel
              onClose={() => setNotificationsOpen(false)}
            />
          )}
        </div>

        <div className="ml-1 hidden h-9 w-9 items-center justify-center rounded-full bg-[#1769FF] text-xs font-bold text-white sm:flex">
          L
        </div>

        <button
          aria-label="Open navigation menu"
          onClick={onMenuClick}
          className="rounded-xl border border-black/10 p-2.5 text-black/70 transition hover:bg-black/5 md:hidden dark:border-white/10 dark:text-white/70 dark:hover:bg-white/10"
        >
          <Menu size={19} />
        </button>
      </div>
    </header>
  );
}
