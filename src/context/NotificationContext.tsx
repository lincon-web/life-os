
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type {
  AppNotification,
  NewNotification,
} from "@/types/notifications";

import { createId, readStorage, writeStorage } from "@/lib/storage";

type NotificationContextType = {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (notification: NewNotification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  requestPermission: () => Promise<NotificationPermission | "unsupported">;
  permission: NotificationPermission | "unsupported";
  deviceNotificationsEnabled: boolean;
setDeviceNotificationsEnabled: (enabled: boolean) => Promise<void>;
};

const NotificationContext = createContext<
  NotificationContextType | undefined
>(undefined);

export function NotificationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [notifications, setNotifications] = useState<AppNotification[]>(
    () => readStorage<AppNotification[]>("notifications", [])
  );

  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported"
  >(() => {
    if (
      typeof window === "undefined" ||
      !("Notification" in window)
    ) {
      return "unsupported";
    }

    return Notification.permission;
  });

useEffect(() => {
    writeStorage("notifications", notifications);
  }, [notifications]);

  
  const [deviceNotificationsEnabled, setDeviceNotificationsEnabledState] =
  useState<boolean>(() =>
    readStorage<boolean>(
      "device-notifications-enabled",
      typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
    )
  );

useEffect(() => {
  writeStorage(
    "device-notifications-enabled",
    deviceNotificationsEnabled
  );
}, [deviceNotificationsEnabled]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  function addNotification(notification: NewNotification) {
    const newNotification: AppNotification = {
      id: notification.id ?? createId(),
      title: notification.title,
      message: notification.message,
      category: notification.category,
      createdAt: new Date().toISOString(),
      read: false,
      path: notification.path,
    };

    setNotifications((previous) => [
      newNotification,
      ...previous,
    ]);

    if (
  notification.notifyDevice &&
  deviceNotificationsEnabled &&
  typeof window !== "undefined" &&
  "Notification" in window &&
  Notification.permission === "granted"
) {
  new Notification(notification.title, {
    body: notification.message,
    icon: "/favicon.ico",
  });
}
  }

  function markAsRead(id: string) {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  }

  function markAllAsRead() {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  }

  function removeNotification(id: string) {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id)
    );
  }

  function clearNotifications() {
    setNotifications([]);
  }

  async function requestPermission(): Promise<
    NotificationPermission | "unsupported"
  > {
    if (
      typeof window === "undefined" ||
      !("Notification" in window)
    ) {
      setPermission("unsupported");
      return "unsupported";
    }

    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }

  async function setDeviceNotificationsEnabled(enabled: boolean) {
  if (!enabled) {
    setDeviceNotificationsEnabledState(false);
    return;
  }

  if (
    typeof window === "undefined" ||
    !("Notification" in window)
  ) {
    setPermission("unsupported");
    return;
  }

  let currentPermission = Notification.permission;

  if (currentPermission === "default") {
    currentPermission = await Notification.requestPermission();
  }

  setPermission(currentPermission);

  if (currentPermission === "granted") {
    setDeviceNotificationsEnabledState(true);
  }
}

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearNotifications,
        requestPermission,
        permission,
        deviceNotificationsEnabled,
        setDeviceNotificationsEnabled,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }

  return context;
}
