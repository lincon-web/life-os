
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  addMonths,
  subMonths,
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
} from "date-fns";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Check,
  Circle,
  Clock3,
  MapPin,
  Trash2,
  X,
  ListTodo,
  CalendarCheck,
  Flag,
  ArrowUpRight,
} from "lucide-react";

import type {
  PlannerTask,
  PlannerEvent,
  PlannerCategory,
  PlannerPriority,
} from "@/types/planner";
import type { FormEvent } from "react";
import {
  createId,
  getLocalDateKey,
  readStorage,
  writeStorage,
} from "@/lib/storage";
import { useSettings } from "@/context/SettingsContext";

type EntryMode = "task" | "event";

const categories: PlannerCategory[] = [
  "Personal",
  "Academic",
  "Work",
  "Health",
  "Faith",
  "Other",
];

const priorities: PlannerPriority[] = ["low", "medium", "high"];

const categoryStyles: Record<PlannerCategory, string> = {
  Personal: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  Academic: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Work: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  Health: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  Faith: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Other: "bg-white/10 text-neutral-500 dark:text-neutral-400",
};

const priorityStyles: Record<PlannerPriority, string> = {
  low: "text-neutral-400",
  medium: "text-amber-500",
  high: "text-red-500",
};

const inputClass =
  "w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-[#1769FF] dark:border-white/10 dark:bg-[#090909] dark:text-white";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-500";

export default function Planner() {
   
  const { settings } = useSettings();
  const [tasks, setTasks] = useState<PlannerTask[]>(() =>
    readStorage<PlannerTask[]>("planner-tasks", [])
  );

  const [events, setEvents] = useState<PlannerEvent[]>(() =>
    readStorage<PlannerEvent[]>("planner-events", [])
  );

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(getLocalDateKey());
  const [showForm, setShowForm] = useState(false);
  const [entryMode, setEntryMode] = useState<EntryMode>("task");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<PlannerCategory>("Personal");
  const [priority, setPriority] = useState<PlannerPriority>("medium");
  const [time, setTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [location, setLocation] = useState("");
  const [allDay, setAllDay] = useState(false);

  useEffect(() => {
    writeStorage("planner-tasks", tasks);
  }, [tasks]);

  useEffect(() => {
    writeStorage("planner-events", events);
  }, [events]);

  const calendarDays = useMemo(() => {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  return eachDayOfInterval({
    start: startOfWeek(monthStart, {
      weekStartsOn: settings.weekStartsOn,
    }),
    end: endOfWeek(monthEnd, {
      weekStartsOn: settings.weekStartsOn,
    }),
  });
}, [currentMonth, settings.weekStartsOn]);

  const selectedTasks = useMemo(
    () => tasks.filter((task) => task.date === selectedDate),
    [tasks, selectedDate]
  );

  const selectedEvents = useMemo(
    () => events.filter((event) => event.date === selectedDate),
    [events, selectedDate]
  );

  const completedTasks = selectedTasks.filter((task) => task.completed).length;
  const pendingTasks = selectedTasks.length - completedTasks;

  const totalEntries = selectedTasks.length + selectedEvents.length;

  function hasEntries(date: Date) {
    const dateKey = format(date, "yyyy-MM-dd");

    return (
      tasks.some((task) => task.date === dateKey) ||
      events.some((event) => event.date === dateKey)
    );
  }

  function openForm(mode: EntryMode) {
    setEntryMode(mode);
    setTitle("");
    setDescription("");
    setCategory("Personal");
    setPriority("medium");
    setTime("09:00");
    setEndTime("10:00");
    setLocation("");
    setAllDay(false);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
  }

 function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) return;

    const now = new Date().toISOString();

    if (entryMode === "task") {
      const newTask: PlannerTask = {
        id: createId(),
        title: title.trim(),
        description: description.trim(),
        date: selectedDate,
        time,
        category,
        priority,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };

      setTasks((previous) => [...previous, newTask]);
    } else {
      const newEvent: PlannerEvent = {
        id: createId(),
        title: title.trim(),
        description: description.trim(),
        date: selectedDate,
        startTime: allDay ? "" : time,
        endTime: allDay ? "" : endTime,
        location: location.trim(),
        category,
        allDay,
        createdAt: now,
        updatedAt: now,
      };

      setEvents((previous) => [...previous, newEvent]);
    }

    setShowForm(false);
  }

  function toggleTask(taskId: string) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
              updatedAt: new Date().toISOString(),
            }
          : task
      )
    );
  }

  function deleteTask(taskId: string) {
    setTasks((previous) => previous.filter((task) => task.id !== taskId));
  }

  function deleteEvent(eventId: string) {
    setEvents((previous) => previous.filter((event) => event.id !== eventId));
  }

  function selectDay(day: Date) {
    setSelectedDate(format(day, "yyyy-MM-dd"));

    if (!isSameMonth(day, currentMonth)) {
      setCurrentMonth(day);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-8 pb-12">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#1769FF]">
            <CalendarDays size={15} />
            Planning & organisation
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-white sm:text-4xl">
            Planner & Calendar
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-500">
            Give your time direction. Organise your responsibilities and make
            room for what matters.
          </p>
        </div>

        <button
          onClick={() => openForm("task")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1769FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={17} />
          Add to planner
        </button>
      </div>

      {/* OVERVIEW */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Scheduled today</span>
            <CalendarCheck size={18} className="text-[#1769FF]" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-black dark:text-white">
            {selectedTasks.length + selectedEvents.length}
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Tasks and appointments
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Tasks completed</span>
            <Check size={18} className="text-emerald-500" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-black dark:text-white">
            {completedTasks}
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            {pendingTasks} remaining for this day
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Upcoming events</span>
            <Clock3 size={18} className="text-[#1769FF]" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-black dark:text-white">
            {events.filter((event) => event.date >= getLocalDateKey()).length}
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            All future appointments
          </p>
        </div>
      </div>

      {/* CALENDAR AND DAILY AGENDA */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        {/* CALENDAR */}
        <section className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-black dark:text-white">
                Calendar
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Select a date to view its agenda.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentMonth(new Date())}
                className="rounded-lg border border-black/10 px-3 py-2 text-xs font-medium text-neutral-600 transition hover:border-[#1769FF] hover:text-[#1769FF] dark:border-white/10 dark:text-neutral-300"
              >
                Today
              </button>

              <button
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                aria-label="Previous month"
                className="rounded-lg border border-black/10 p-2 text-neutral-600 transition hover:border-[#1769FF] hover:text-[#1769FF] dark:border-white/10 dark:text-neutral-300"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                aria-label="Next month"
                className="rounded-lg border border-black/10 p-2 text-neutral-600 transition hover:border-[#1769FF] hover:text-[#1769FF] dark:border-white/10 dark:text-neutral-300"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <div className="mb-5 text-xl font-semibold text-black dark:text-white">
            {format(currentMonth, "MMMM yyyy")}
          </div>

          <div className="grid grid-cols-7">
            {(
  settings.weekStartsOn === 1
    ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
).map((day) => (
  <div
    key={day}
    className="pb-3 text-center text-[11px] font-semibold uppercase tracking-wider text-neutral-400"
  >
    {day}
  </div>
))}

            {calendarDays.map((day) => {
              const selected = selectedDate === format(day, "yyyy-MM-dd");
              const current = isToday(day);
              const hasItems = hasEntries(day);
              const inMonth = isSameMonth(day, currentMonth);
              const isPast = day < new Date(
              new Date().getFullYear(),
              new Date().getMonth(),
              new Date().getDate()
               );

              return (
                <button
                  key={format(day, "yyyy-MM-dd")}
                  onClick={() => selectDay(day)}
                className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl text-sm transition sm:min-h-[72px] ${
           selected
           ? "bg-[#1769FF] font-semibold text-white"
           : !inMonth
           ? "text-neutral-300 dark:text-neutral-700"
           : isPast
           ? "text-neutral-300 dark:text-neutral-700 opacity-50"
           : "text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5"
}`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      current && !selected
                        ? "border border-[#1769FF] font-semibold text-[#1769FF]"
                        : ""
                    }`}
                  >
                    {format(day, "d")}
                  </span>

                  {hasItems && (
                    <span
                      className={`h-1 w-1 rounded-full ${
                        selected ? "bg-white" : "bg-[#1769FF]"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-black/5 pt-5 text-xs text-neutral-500 dark:border-white/10">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1769FF]" />
              Has scheduled items
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-[#1769FF]" />
              Today
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#1769FF]" />
              Selected date
            </div>
          </div>
        </section>

        {/* DAILY AGENDA */}
        <section className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1769FF]">
                Daily agenda
              </div>
              <h2 className="mt-2 text-xl font-semibold text-black dark:text-white">
                {isSameDay(parseISO(selectedDate), new Date())
                  ? "Today"
                  : format(parseISO(selectedDate), "EEEE, MMMM d")}
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                {totalEntries} scheduled {totalEntries === 1 ? "item" : "items"}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => openForm("task")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1769FF]/30 px-3 py-2 text-xs font-semibold text-[#1769FF] transition hover:bg-[#1769FF]/5"
              >
                <Plus size={14} />
                Task
              </button>
              <button
                onClick={() => openForm("event")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1769FF] px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus size={14} />
                Event
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {/* TASKS */}
            {selectedTasks.length > 0 && (
              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  <ListTodo size={14} />
                  Tasks
                </div>

                <AnimatePresence>
                  {selectedTasks
                    .slice()
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((task) => (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        className="group mb-2 flex items-start gap-3 rounded-xl border border-black/5 p-3 transition hover:border-black/10 dark:border-white/10 dark:hover:border-white/20"
                      >
                        <button
                          onClick={() => toggleTask(task.id)}
                          aria-label={
                            task.completed
                              ? "Mark task incomplete"
                              : "Complete task"
                          }
                          className="mt-0.5 shrink-0"
                        >
                          {task.completed ? (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1769FF] text-white">
                              <Check size={12} />
                            </span>
                          ) : (
                            <Circle
                              size={20}
                              className="text-neutral-300 transition group-hover:text-[#1769FF] dark:text-neutral-600"
                            />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm font-medium ${
                              task.completed
                                ? "text-neutral-400 line-through"
                                : "text-black dark:text-white"
                            }`}
                          >
                            {task.title}
                          </div>

                          {task.description && (
                            <p className="mt-1 text-xs leading-5 text-neutral-500">
                              {task.description}
                            </p>
                          )}

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                              <Clock3 size={11} />
                              {task.time}
                            </span>
                            <span
                              className={`rounded-md px-2 py-1 text-[10px] font-medium ${categoryStyles[task.category]}`}
                            >
                              {task.category}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-medium capitalize ${priorityStyles[task.priority]}`}
                            >
                              <Flag size={10} />
                              {task.priority}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => deleteTask(task.id)}
                          aria-label="Delete task"
                          className="rounded-lg p-2 text-neutral-300 opacity-100 transition hover:bg-red-500/10 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Trash2 size={15} />
                        </button>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>
            )}

            {/* EVENTS */}
            {selectedEvents.length > 0 && (
              <div className="pt-3">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  <CalendarCheck size={14} />
                  Events & appointments
                </div>

                {selectedEvents
                  .slice()
                  .sort((a, b) => {
                    if (a.allDay) return -1;
                    if (b.allDay) return 1;
                    return a.startTime.localeCompare(b.startTime);
                  })
                  .map((event) => (
                    <div
                      key={event.id}
                      className="group mb-2 flex items-start gap-3 rounded-xl border border-black/5 p-3 dark:border-white/10"
                    >
                      <div className="mt-1 h-9 w-1 shrink-0 rounded-full bg-[#1769FF]" />

                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-black dark:text-white">
                          {event.title}
                        </div>

                        {event.description && (
                          <p className="mt-1 text-xs leading-5 text-neutral-500">
                            {event.description}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                            <Clock3 size={11} />
                            {event.allDay
                              ? "All day"
                              : `${event.startTime} – ${event.endTime}`}
                          </span>

                          {event.location && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                              <MapPin size={11} />
                              {event.location}
                            </span>
                          )}

                          <span
                            className={`rounded-md px-2 py-1 text-[10px] font-medium ${categoryStyles[event.category]}`}
                          >
                            {event.category}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => deleteEvent(event.id)}
                        aria-label="Delete event"
                        className="rounded-lg p-2 text-neutral-300 opacity-100 transition hover:bg-red-500/10 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
              </div>
            )}

            {/* EMPTY STATE */}
            {totalEntries === 0 && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-black/10 px-5 py-12 text-center dark:border-white/10">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1769FF]/10 text-[#1769FF]">
                  <CalendarDays size={22} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-black dark:text-white">
                  Nothing scheduled
                </h3>
                <p className="mt-2 max-w-[230px] text-xs leading-5 text-neutral-500">
                  This day is open. Add a task or appointment to give it
                  direction.
                </p>
                <button
                  onClick={() => openForm("task")}
                  className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#1769FF] hover:underline"
                >
                  Plan this day
                  <ArrowUpRight size={14} />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ADD TASK / EVENT FORM */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeForm();
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              className="my-auto w-full max-w-lg rounded-2xl border border-black/10 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#080808]"
            >
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1769FF]">
                    {format(parseISO(selectedDate), "MMMM d, yyyy")}
                  </div>
                  <h2 className="mt-2 text-xl font-semibold text-black dark:text-white">
                    Add {entryMode === "task" ? "a task" : "an event"}
                  </h2>
                </div>

                <button
                  onClick={closeForm}
                  aria-label="Close form"
                  className="rounded-lg p-2 text-neutral-500 transition hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mb-5 grid grid-cols-2 rounded-xl bg-neutral-100 p-1 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setEntryMode("task")}
                  className={`rounded-lg py-2.5 text-sm font-medium transition ${
                    entryMode === "task"
                      ? "bg-white text-[#1769FF] shadow-sm dark:bg-white/10"
                      : "text-neutral-500"
                  }`}
                >
                  Task
                </button>
                <button
                  type="button"
                  onClick={() => setEntryMode("event")}
                  className={`rounded-lg py-2.5 text-sm font-medium transition ${
                    entryMode === "event"
                      ? "bg-white text-[#1769FF] shadow-sm dark:bg-white/10"
                      : "text-neutral-500"
                  }`}
                >
                  Event
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className={labelClass}>Title</label>
                  <input
                    autoFocus
                    required
                    maxLength={100}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder={
                      entryMode === "task"
                        ? "What needs to get done?"
                        : "What is happening?"
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Description (optional)</label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Add a few details..."
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {entryMode === "task" ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Time</label>
                      <input
                        type="time"
                        value={time}
                        onChange={(event) => setTime(event.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Priority</label>
                      <select
                        value={priority}
                        onChange={(event) =>
                          setPriority(event.target.value as PlannerPriority)
                        }
                        className={inputClass}
                      >
                        {priorities.map((item) => (
                          <option key={item} value={item}>
                            {item.charAt(0).toUpperCase() + item.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <>
                    <label className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                      <input
                        type="checkbox"
                        checked={allDay}
                        onChange={(event) => setAllDay(event.target.checked)}
                        className="h-4 w-4 accent-[#1769FF]"
                      />
                      All-day event
                    </label>

                    {!allDay && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Starts</label>
                          <input
                            type="time"
                            value={time}
                            onChange={(event) => setTime(event.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Ends</label>
                          <input
                            type="time"
                            value={endTime}
                            onChange={(event) =>
                              setEndTime(event.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className={labelClass}>Location (optional)</label>
                      <input
                        value={location}
                        onChange={(event) => setLocation(event.target.value)}
                        placeholder="Where will it take place?"
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    value={category}
                    onChange={(event) =>
                      setCategory(event.target.value as PlannerCategory)
                    }
                    className={inputClass}
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="flex-1 rounded-xl border border-black/10 px-4 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-black/5 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/5"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[#1769FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Save {entryMode === "task" ? "task" : "event"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
