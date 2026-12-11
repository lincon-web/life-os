
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  Archive,
  Check,
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  Repeat2,
  Target,
  Trash2,
  X,
} from "lucide-react";

import type {
  Habit,
  HabitCategory,
  HabitFrequency,
} from "@/types/habits";

import {
  createId,
  getLocalDateKey,
  readStorage,
  writeStorage,
} from "@/lib/storage";

const categories: HabitCategory[] = [
  "Faith",
  "Health",
  "Learning",
  "Productivity",
  "Personal",
  "Other",
];

const weekdays = [
  { label: "M", value: 1 },
  { label: "T", value: 2 },
  { label: "W", value: 3 },
  { label: "T", value: 4 },
  { label: "F", value: 5 },
  { label: "S", value: 6 },
  { label: "S", value: 0 },
];

const frequencyLabels: Record<HabitFrequency, string> = {
  daily: "Every day",
  weekdays: "Weekdays",
  weekends: "Weekends",
  custom: "Selected days",
};

type HabitFormData = {
  title: string;
  description: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  customDays: number[];
  targetTime: string;
};

const emptyForm: HabitFormData = {
  title: "",
  description: "",
  category: "Personal",
  frequency: "daily",
  customDays: [],
  targetTime: "",
};

function isScheduledToday(habit: Habit, date = new Date()) {
  const day = date.getDay();

  switch (habit.frequency) {
    case "daily":
      return true;
    case "weekdays":
      return day >= 1 && day <= 5;
    case "weekends":
      return day === 0 || day === 6;
    case "custom":
      return habit.customDays.includes(day);
    default:
      return false;
  }
}

function getDateKey(date: Date) {
  return getLocalDateKey(date);
}

function getStreak(habit: Habit) {
  const completed = new Set(habit.completedDates);
  const cursor = new Date();
  const today = getDateKey(cursor);

  // A streak may continue if today's habit is not yet completed.
  if (!completed.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;

  for (let i = 0; i < 1000; i++) {
    if (!isScheduledToday(habit, cursor)) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }

    if (!completed.has(getDateKey(cursor))) {
      break;
    }

    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function getLastSevenDaysCompletion(habit: Habit) {
  const completed = new Set(habit.completedDates);
  let scheduled = 0;
  let achieved = 0;

  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    if (!isScheduledToday(habit, date)) continue;

    scheduled++;

    if (completed.has(getDateKey(date))) {
      achieved++;
    }
  }

  return scheduled === 0
    ? 0
    : Math.round((achieved / scheduled) * 100);
}

export default function Habits() {
  const [habits, setHabits] = useState<Habit[]>(() =>
    readStorage<Habit[]>("habits", [])
  );

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] =
    useState<HabitFormData>(emptyForm);
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const today = getLocalDateKey();

  useEffect(() => {
    writeStorage("habits", habits);
  }, [habits]);

  const activeHabits = useMemo(
    () => habits.filter((habit) => !habit.archived),
    [habits]
  );

  const archivedHabits = useMemo(
    () => habits.filter((habit) => habit.archived),
    [habits]
  );

  const scheduledToday = activeHabits.filter((habit) =>
    isScheduledToday(habit)
  );

  const completedToday = scheduledToday.filter((habit) =>
    habit.completedDates.includes(today)
  );

  const completionRate =
    scheduledToday.length > 0
      ? Math.round(
          (completedToday.length / scheduledToday.length) * 100
        )
      : 0;

  const totalStreak = activeHabits.reduce(
    (total, habit) => total + getStreak(habit),
    0
  );

  function updateForm<K extends keyof HabitFormData>(
    field: K,
    value: HabitFormData[K]
  ) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openCreateForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(habit: Habit) {
    setEditingId(habit.id);

    setFormData({
      title: habit.title,
      description: habit.description,
      category: habit.category,
      frequency: habit.frequency,
      customDays: habit.customDays,
      targetTime: habit.targetTime,
    });

    setFormError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = formData.title.trim();

    if (!title) {
      setFormError("A habit needs a title.");
      return;
    }

    if (
      formData.frequency === "custom" &&
      formData.customDays.length === 0
    ) {
      setFormError("Select at least one day for this habit.");
      return;
    }

    const now = new Date().toISOString();

    if (editingId) {
      setHabits((current) =>
        current.map((habit) =>
          habit.id === editingId
            ? {
                ...habit,
                ...formData,
                title,
                updatedAt: now,
              }
            : habit
        )
      );
    } else {
      const newHabit: Habit = {
        id: createId(),
        ...formData,
        title,
        completedDates: [],
        createdAt: now,
        updatedAt: now,
        archived: false,
      };

      setHabits((current) => [newHabit, ...current]);
    }

    closeForm();
  }

  function toggleDay(day: number) {
    setFormData((current) => {
      const exists = current.customDays.includes(day);

      return {
        ...current,
        customDays: exists
          ? current.customDays.filter((item) => item !== day)
          : [...current.customDays, day],
      };
    });
  }

  function toggleCompletion(habit: Habit) {
    setHabits((current) =>
      current.map((item) => {
        if (item.id !== habit.id) return item;

        const completed = item.completedDates.includes(today);

        return {
          ...item,
          completedDates: completed
            ? item.completedDates.filter((date) => date !== today)
            : [...item.completedDates, today],
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }

  function archiveHabit(id: string) {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              archived: true,
              updatedAt: new Date().toISOString(),
            }
          : habit
      )
    );
  }

  function restoreHabit(id: string) {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              archived: false,
              updatedAt: new Date().toISOString(),
            }
          : habit
      )
    );
  }

  function deleteHabit(id: string) {
    if (!window.confirm("Permanently delete this habit and its history?")) {
      return;
    }

    setHabits((current) =>
      current.filter((habit) => habit.id !== id)
    );
  }

  const todayLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-[1400px] space-y-9">
      {/* Heading */}
      <section>
        <p className="text-sm font-medium text-[#1769FF]">
          Consistency is a form of character.
        </p>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.055em] text-black dark:text-white">
              Routines & Habits
              <span className="text-[#1769FF]">.</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-black/45 dark:text-white/45">
              Build a structure that makes meaningful action part of
              your ordinary day.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1769FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0758E8]"
          >
            <Plus size={17} />
            Add a habit
          </button>
        </div>
      </section>

      {/* Daily overview */}
      <section className="rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-[#080808] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1769FF]">
              Today's practice
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              {todayLabel}
            </h2>
            <p className="mt-1 text-sm text-black/40 dark:text-white/40">
              Keep your commitments, one action at a time.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#1769FF]/20 bg-[#1769FF]/5">
            <span className="text-xl font-bold text-[#1769FF]">
              {completionRate}%
            </span>
          </div>
        </div>

        <div className="mt-7">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-black/45 dark:text-white/45">
              Daily completion
            </span>
            <span className="font-semibold tabular-nums">
              {completedToday.length} of {scheduledToday.length}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#1769FF] transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-black/45 dark:text-white/45">
              Active habits
            </p>
            <Repeat2 size={18} className="text-[#1769FF]" />
          </div>
          <p className="mt-5 text-3xl font-bold">{activeHabits.length}</p>
          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            Practices you are building
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-black/45 dark:text-white/45">
              Completed today
            </p>
            <CheckCircle2 size={18} className="text-[#1769FF]" />
          </div>
          <p className="mt-5 text-3xl font-bold">
            {completedToday.length}
          </p>
          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            Commitments honoured today
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-black/45 dark:text-white/45">
              Combined streaks
            </p>
            <Flame size={18} className="text-[#1769FF]" />
          </div>
          <p className="mt-5 text-3xl font-bold">{totalStreak}</p>
          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            Scheduled completions across habits
          </p>
        </div>
      </section>

      {/* Habit form */}
      {showForm && (
        <section className="rounded-2xl border border-[#1769FF]/30 bg-white p-6 dark:bg-[#080808] sm:p-8">
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
                {editingId ? "Refine your practice" : "Establish a practice"}
              </p>
              <h2 className="mt-2 text-xl font-semibold">
                {editingId ? "Edit habit" : "Create a new habit"}
              </h2>
              <p className="mt-1 text-sm text-black/45 dark:text-white/45">
                Define what you want to practise and when.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              aria-label="Close form"
              className="rounded-lg p-2 text-black/45 transition hover:bg-black/5 dark:text-white/45 dark:hover:bg-white/10"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold">
                Habit title
              </label>
              <input
                autoFocus
                value={formData.title}
                onChange={(event) =>
                  updateForm("title", event.target.value)
                }
                placeholder="e.g. Morning exercise"
                className="w-full rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none transition placeholder:text-black/30 focus:border-[#1769FF] dark:border-white/10 dark:bg-black dark:placeholder:text-white/25"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold">
                Description
              </label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
                placeholder="What does this practice involve?"
                className="w-full resize-y rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none transition placeholder:text-black/30 focus:border-[#1769FF] dark:border-white/10 dark:bg-black dark:placeholder:text-white/25"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(event) =>
                    updateForm(
                      "category",
                      event.target.value as HabitCategory
                    )
                  }
                  className="w-full rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none focus:border-[#1769FF] dark:border-white/10 dark:bg-black"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Preferred time
                </label>
                <input
                  type="time"
                  value={formData.targetTime}
                  onChange={(event) =>
                    updateForm("targetTime", event.target.value)
                  }
                  className="w-full rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none focus:border-[#1769FF] dark:border-white/10 dark:bg-black"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold">
                Frequency
              </label>
              <select
                value={formData.frequency}
                onChange={(event) => {
                  const frequency = event.target.value as HabitFrequency;
                  updateForm("frequency", frequency);
                }}
                className="w-full rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none focus:border-[#1769FF] dark:border-white/10 dark:bg-black"
              >
                {Object.entries(frequencyLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {formData.frequency === "custom" && (
              <div>
                <label className="mb-3 block text-xs font-semibold">
                  Select practice days
                </label>

                <div className="flex flex-wrap gap-2">
                  {weekdays.map((day, index) => {
                    const selected = formData.customDays.includes(
                      day.value
                    );

                    return (
                      <button
                        key={`${day.label}-${index}`}
                        type="button"
                        onClick={() => toggleDay(day.value)}
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border text-xs font-semibold transition ${
                          selected
                            ? "border-[#1769FF] bg-[#1769FF] text-white"
                            : "border-black/10 bg-white text-black/55 hover:border-[#1769FF] dark:border-white/10 dark:bg-black dark:text-white/55"
                        }`}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {formError && (
              <p className="text-sm text-red-500">{formError}</p>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-black/10 pt-5 dark:border-white/10">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-black/10 px-5 py-3 text-sm font-medium transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-xl bg-[#1769FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0758E8]"
              >
                {editingId ? "Save changes" : "Create habit"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Today's habits */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Today's habits
            </h2>
            <p className="mt-1 text-xs text-black/40 dark:text-white/40">
              Honour the commitments scheduled for today.
            </p>
          </div>
        </div>

        {scheduledToday.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#080808]">
            <Target size={26} className="mx-auto text-[#1769FF]" />
            <h3 className="mt-4 text-base font-semibold">
              Nothing scheduled for today.
            </h3>
            <p className="mt-2 text-sm text-black/40 dark:text-white/40">
              Establish a routine and give your day some structure.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1769FF] px-5 py-3 text-sm font-semibold text-white"
            >
              <Plus size={16} />
              Create a habit
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {scheduledToday.map((habit) => {
              const completed = habit.completedDates.includes(today);
              const streak = getStreak(habit);

              return (
                <article
                  key={habit.id}
                  className={`rounded-2xl border bg-white p-5 transition dark:bg-[#080808] ${
                    completed
                      ? "border-[#1769FF]/30"
                      : "border-black/10 dark:border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => toggleCompletion(habit)}
                      aria-label={
                        completed
                          ? "Mark habit incomplete"
                          : "Mark habit complete"
                      }
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                        completed
                          ? "border-[#1769FF] bg-[#1769FF] text-white"
                          : "border-black/15 text-black/30 hover:border-[#1769FF] hover:text-[#1769FF] dark:border-white/15 dark:text-white/30"
                      }`}
                    >
                      {completed ? (
                        <Check size={20} />
                      ) : (
                        <Circle size={20} />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-sm font-semibold ${
                            completed
                              ? "text-black/40 line-through dark:text-white/40"
                              : ""
                          }`}
                        >
                          {habit.title}
                        </h3>

                        <span className="rounded-md bg-[#1769FF]/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#1769FF]">
                          {habit.category}
                        </span>
                      </div>

                      {habit.description && (
                        <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                          {habit.description}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-black/35 dark:text-white/35">
                        <span>{frequencyLabels[habit.frequency]}</span>
                        {habit.targetTime && (
                          <span>{habit.targetTime}</span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Flame size={11} />
                          {streak} day streak
                        </span>
                      </div>
                    </div>

                    <div className="hidden items-center gap-2 sm:flex">
                      <button
                        type="button"
                        onClick={() => openEditForm(habit)}
                        title="Edit habit"
                        aria-label="Edit habit"
                        className="rounded-lg p-2 text-black/35 transition hover:bg-black/5 hover:text-[#1769FF] dark:text-white/35 dark:hover:bg-white/10"
                      >
                        <Activity size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => archiveHabit(habit.id)}
                        title="Archive habit"
                        aria-label="Archive habit"
                        className="rounded-lg p-2 text-black/35 transition hover:bg-black/5 hover:text-[#1769FF] dark:text-white/35 dark:hover:bg-white/10"
                      >
                        <Archive size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteHabit(habit.id)}
                        title="Delete habit"
                        aria-label="Delete habit"
                        className="rounded-lg p-2 text-black/35 transition hover:bg-red-50 hover:text-red-500 dark:text-white/35 dark:hover:bg-red-500/10"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3 dark:border-white/5 sm:hidden">
                    <button
                      type="button"
                      onClick={() => openEditForm(habit)}
                      className="text-xs font-medium text-black/45 dark:text-white/45"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => archiveHabit(habit.id)}
                      className="text-xs font-medium text-black/45 dark:text-white/45"
                    >
                      Archive
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteHabit(habit.id)}
                      className="text-xs font-medium text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* All habits */}
      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Your practice library
          </h2>
          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            Review consistency and manage your routines.
          </p>
        </div>

        {activeHabits.length === 0 ? (
          <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-black/40 dark:border-white/10 dark:bg-[#080808] dark:text-white/40">
            Your habit library is empty.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#080808]">
            <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-black/10 px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-black/35 dark:border-white/10 dark:text-white/35 sm:grid-cols-[1fr_150px_100px_100px]">
              <span>Practice</span>
              <span className="hidden sm:block">Frequency</span>
              <span>7-day rate</span>
              <span className="text-right">Streak</span>
            </div>

            {activeHabits.map((habit) => (
              <div
                key={habit.id}
                className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-black/5 px-5 py-4 last:border-0 dark:border-white/5 sm:grid-cols-[1fr_150px_100px_100px]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {habit.title}
                  </p>
                  <p className="mt-1 text-[10px] text-black/40 dark:text-white/40">
                    {habit.category}
                  </p>
                </div>

                <span className="hidden text-xs text-black/45 dark:text-white/45 sm:block">
                  {frequencyLabels[habit.frequency]}
                </span>

                <span className="text-xs font-semibold tabular-nums">
                  {getLastSevenDaysCompletion(habit)}%
                </span>

                <span className="flex items-center justify-end gap-1 text-xs font-semibold">
                  <Flame size={13} className="text-[#1769FF]" />
                  {getStreak(habit)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Archive */}
      <section className="space-y-4">
        <button
          type="button"
          onClick={() => setShowArchived((current) => !current)}
          className="flex w-full items-center justify-between rounded-xl border border-black/10 bg-white px-5 py-4 text-left transition hover:border-[#1769FF]/40 dark:border-white/10 dark:bg-[#080808]"
        >
          <span className="flex items-center gap-3">
            <Archive size={17} className="text-[#1769FF]" />
            <span>
              <span className="block text-sm font-semibold">
                Archived habits
              </span>
              <span className="mt-1 block text-xs text-black/40 dark:text-white/40">
                {archivedHabits.length} archived
              </span>
            </span>
          </span>

          <span className="text-xs font-semibold text-[#1769FF]">
            {showArchived ? "Hide" : "View"}
          </span>
        </button>

        {showArchived && (
          <div className="space-y-2">
            {archivedHabits.length === 0 ? (
              <p className="rounded-xl border border-dashed border-black/15 p-5 text-center text-xs text-black/40 dark:border-white/15 dark:text-white/40">
                No archived habits.
              </p>
            ) : (
              archivedHabits.map((habit) => (
                <div
                  key={habit.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/10 bg-white px-5 py-4 dark:border-white/10 dark:bg-[#080808]"
                >
                  <div>
                    <p className="text-sm font-semibold">{habit.title}</p>
                    <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                      {habit.category}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => restoreHabit(habit.id)}
                      className="rounded-lg border border-black/10 px-3 py-2 text-xs font-medium transition hover:border-[#1769FF] hover:text-[#1769FF] dark:border-white/10"
                    >
                      Restore
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteHabit(habit.id)}
                      className="rounded-lg px-3 py-2 text-xs font-medium text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}
