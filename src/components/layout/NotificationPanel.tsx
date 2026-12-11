
import {
  Bell,
  CalendarDays,
  CheckCheck,
  Moon,
  Repeat2,
  ShieldCheck,
  Sun,
  Target,
  Trash2,
  X,
} from "lucide-react";

import { useNotifications } from "@/context/NotificationContext";
import type { AppNotification } from "@/types/notifications";
import { useNavigate } from "react-router-dom";

type NotificationPanelProps = {
  onClose: () => void;
};

const categoryIcons = {
  morning: Sun,
  evening: Moon,
  habit: Repeat2,
  planner: CalendarDays,
  goal: Target,
  system: ShieldCheck,
};

function formatNotificationTime(date: string) {
  const notificationDate = new Date(date);

  if (Number.isNaN(notificationDate.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(notificationDate);
}

export default function NotificationPanel({
  onClose,
}: NotificationPanelProps) {
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearNotifications,
  } = useNotifications();

  function handleNotificationClick(
    notification: AppNotification
  ) {
    markAsRead(notification.id);

    if (notification.path) {
      navigate(notification.path);
      onClose();
    }
  }

  return (
    <div className="fixed right-3 top-[76px] z-[60] mt-0 w-[calc(100vw-1.5rem)] max-w-[390px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl shadow-black/10 sm:absolute sm:right-0 sm:top-full sm:z-50 sm:mt-3 sm:w-[390px] dark:border-white/10 dark:bg-[#111111]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/10 px-5 py-4 dark:border-white/10">
        <div>
          <h3 className="text-sm font-semibold">
            Notifications
          </h3>

          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
              : "You're all caught up"}
          </p>
        </div>

        <button
          onClick={onClose}
          aria-label="Close notifications"
          className="rounded-lg p-2 text-black/50 transition hover:bg-black/5 dark:text-white/50 dark:hover:bg-white/10"
        >
          <X size={17} />
        </button>
      </div>

      {/* Actions */}
      {notifications.length > 0 && (
        <div className="flex items-center justify-between border-b border-black/5 px-5 py-3 dark:border-white/5">
          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-2 text-xs font-medium text-[#1769FF] transition hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={14} />
            Mark all as read
          </button>

          <button
            onClick={clearNotifications}
            className="flex items-center gap-2 text-xs text-black/40 transition hover:text-red-500 dark:text-white/40"
          >
            <Trash2 size={13} />
            Clear all
          </button>
        </div>
      )}

      {/* Notification list */}
      <div className="max-h-[420px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-black/5 dark:bg-white/5">
              <Bell
                size={21}
                className="text-black/35 dark:text-white/35"
              />
            </div>

            <p className="text-sm font-semibold">
              No notifications yet
            </p>

            <p className="mt-2 max-w-[230px] text-xs leading-relaxed text-black/40 dark:text-white/40">
              Your reminders and important updates will appear here.
            </p>
          </div>
        ) : (
          <div>
            {notifications.map((notification) => {
              const Icon =
                categoryIcons[notification.category];

              return (
                <div
                  key={notification.id}
                  className={`group flex gap-3 border-b border-black/5 px-5 py-4 transition last:border-b-0 dark:border-white/5 ${
                    notification.read
                      ? "bg-white dark:bg-[#111111]"
                      : "bg-blue-50/60 dark:bg-blue-500/[0.07]"
                  }`}
                >
                  <button
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                    className="flex min-w-0 flex-1 gap-3 text-left"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/5 text-black/60 dark:bg-white/10 dark:text-white/70">
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-xs font-semibold">
                          {notification.title}
                        </p>

                        {!notification.read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#1769FF]" />
                        )}
                      </div>

                      <p className="mt-1 text-xs leading-relaxed text-black/55 dark:text-white/55">
                        {notification.message}
                      </p>

                      <p className="mt-2 text-[10px] text-black/35 dark:text-white/35">
                        {formatNotificationTime(
                          notification.createdAt
                        )}
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      removeNotification(notification.id)
                    }
                    aria-label="Remove notification"
                    className="self-start rounded-lg p-1.5 text-black/25 opacity-100 transition hover:bg-black/5 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 dark:text-white/25 dark:hover:bg-white/10"
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-black/10 px-5 py-3 dark:border-white/10">
        <p className="text-center text-[10px] tracking-wide text-black/35 dark:text-white/35">
          LIFE OS · PERSONAL NOTIFICATION CENTRE
        </p>
      </div>
    </div>
  );
}
