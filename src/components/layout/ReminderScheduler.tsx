
import { useEffect } from "react";

import { useSettings } from "@/context/SettingsContext";
import { useNotifications } from "@/context/NotificationContext";

import {
  getLocalDateKey,
  readStorage,
  writeStorage,
} from "@/lib/storage";

import type { MorningEntry } from "@/types/morning";
import type { EveningEntry } from "@/types/evening";
import type { Habit } from "@/types/habits";
import type { PlannerTask, PlannerEvent } from "@/types/planner";

const REMINDER_HISTORY_KEY = "reminder-history";
const REMINDER_WINDOW = 10 * 60 * 1000;

function isWithinReminderWindow(time: string, now: Date) {
  if (!time || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return false;
  }

  const [hours, minutes] = time.split(":").map(Number);

  const scheduledTime = new Date(now);
  scheduledTime.setHours(hours, minutes, 0, 0);

  const difference = now.getTime() - scheduledTime.getTime();

  return difference >= 0 && difference < REMINDER_WINDOW;
}

function isHabitScheduledToday(
  habit: Habit,
  weekday: number
) {
  switch (habit.frequency) {
    case "daily":
      return true;

    case "weekdays":
      return weekday >= 1 && weekday <= 5;

    case "weekends":
      return weekday === 0 || weekday === 6;

    case "custom":
      return habit.customDays.includes(weekday);

    default:
      return false;
  }
}

export default function ReminderScheduler() {
  const { settings } = useSettings();
  const { addNotification } = useNotifications();

  useEffect(() => {
    function checkReminders() {
      const now = new Date();
      const today = getLocalDateKey(now);
      const weekday = now.getDay();

      const firedReminders = readStorage<string[]>(
        REMINDER_HISTORY_KEY,
        []
      );

      function sendReminder(
        id: string,
        title: string,
        message: string,
        category: "morning" | "evening" | "habit" | "planner",
        path: string
      ) {
        if (firedReminders.includes(id)) return;

        firedReminders.push(id);

        writeStorage(
          REMINDER_HISTORY_KEY,
          firedReminders.slice(-500)
        );

        addNotification({
          id,
          title,
          message,
          category,
          path,
          notifyDevice: true,
        });
      }

      // Morning Benediction
      const morningEntries = readStorage<
        Record<string, MorningEntry>
      >("morning-entries", {});

      if (
        !morningEntries[today]?.completed &&
        isWithinReminderWindow(settings.morningTime, now)
      ) {
        sendReminder(
          `${today}-morning-reminder`,
          "Morning Benediction",
          "Take a moment to begin your day with prayer, reflection and purpose.",
          "morning",
          "/morning"
        );
      }

      // Evening Examination
      const eveningEntries = readStorage<
        Record<string, EveningEntry>
      >("evening-entries", {});

      if (
        !eveningEntries[today]?.completed &&
        isWithinReminderWindow(settings.eveningTime, now)
      ) {
        sendReminder(
          `${today}-evening-reminder`,
          "Evening Examination",
          "Reflect on your speech, actions and judgement today.",
          "evening",
          "/evening"
        );
      }

      // Habit reminders
      const habits = readStorage<Habit[]>("habits", []);

      habits.forEach((habit) => {
        if (
          habit.archived ||
          habit.completedDates.includes(today) ||
          !isHabitScheduledToday(habit, weekday) ||
          !isWithinReminderWindow(habit.targetTime, now)
        ) {
          return;
        }

        sendReminder(
          `${today}-habit-${habit.id}`,
          `Habit Reminder: ${habit.title}`,
          habit.description || "It's time to work on this habit.",
          "habit",
          "/habits"
        );
      });

      // Planner task reminders
      const tasks = readStorage<PlannerTask[]>(
        "planner-tasks",
        []
      );

      tasks.forEach((task) => {
        if (
          task.completed ||
          task.date !== today ||
          !isWithinReminderWindow(task.time, now)
        ) {
          return;
        }

        sendReminder(
          `${today}-planner-${task.id}`,
          `Upcoming Task: ${task.title}`,
          task.description || "You have a scheduled task to complete.",
          "planner",
          "/planner"
        );
      });


      // Planner event reminders
      const events = readStorage<PlannerEvent[]>(
        "planner-events",
        []
      );

      events.forEach((event) => {
        if (
          event.allDay ||
          event.date !== today ||
          !event.startTime
        ) {
          return;
        }

        const [hours, minutes] = event.startTime
          .split(":")
          .map(Number);

        const eventStart = new Date(now);
        eventStart.setHours(hours, minutes, 0, 0);

        const difference = eventStart.getTime() - now.getTime();

        // Remind 10 minutes before the event,
        // or immediately if less than 10 minutes remain.
        if (difference < 0 || difference > 10 * 60 * 1000) {
          return;
        }

        sendReminder(
          `${today}-event-${event.id}`,
          `Upcoming Event: ${event.title}`,
          event.description ||
            `Your event starts at ${event.startTime}.`,
          "planner",
          "/planner"
        );
      });


    }

    checkReminders();

    const interval = window.setInterval(
      checkReminders,
      30 * 1000
    );

    return () => window.clearInterval(interval);
  }, [
    settings.morningTime,
    settings.eveningTime,
    addNotification,
  ]);

  return null;
}
