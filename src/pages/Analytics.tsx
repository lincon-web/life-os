
import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleDashed,
  Flame,
  Goal,
  Moon,
  ShieldCheck,
  Sun,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { readStorage } from "@/lib/storage";
import type { DailyRecord } from "@/types/life";
import type { LifeGoal } from "@/types/goals";
import type { Habit } from "@/types/habits";
import type { PlannerTask } from "@/types/planner";
import type { MorningEntry } from "@/types/morning";
import type { EveningEntry } from "@/types/evening";
import type { UrgeRecord } from "@/types/discipline";

import type {
  AnalyticsPeriod,
  DailyAnalyticsPoint,
} from "@/types/analytics";


function readArrayStorage<T>(key: string): T[] {
  const value = readStorage<unknown>(key, []);

  if (Array.isArray(value)) {
    return value as T[];
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;

    // Handle storage wrapped inside a records or data property.
    if (Array.isArray(record.records)) {
      return record.records as T[];
    }

    if (Array.isArray(record.data)) {
      return record.data as T[];
    }

    // Handle records stored as an object keyed by date or ID.
    return Object.entries(record)
      .filter(
        ([, item]) =>
          item !== null && typeof item === "object" && !Array.isArray(item)
      )
      .map(([key, item]) => {
        const entry = item as Record<string, unknown>;

        if (!entry.date && /^\d{4}-\d{2}-\d{2}$/.test(key)) {
          return { ...entry, date: key } as T;
        }

        return entry as T;
      });
  }

  return [];
}


const DAY = 24 * 60 * 60 * 1000;

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDateKey(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function dateFromTimestamp(value: string): Date {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return new Date();
  }

  return date;
}

function isHabitScheduled(habit: Habit, date: Date): boolean {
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

function percentage(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value);
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-black/50 dark:text-white/50">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
          <p className="mt-2 text-xs text-black/45 dark:text-white/45">
            {detail}
          </p>
        </div>

        <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1769FF]">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-black/45 dark:text-white/45">
        {description}
      </p>
    </div>
  );
}

function ProgressRow({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm tabular-nums text-black/55 dark:text-white/55">
          {detail}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
        <div
          className="h-full rounded-full bg-[#1769FF] transition-all duration-500"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

export default function Analytics() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("30d");
const dailyRecords = readArrayStorage<DailyRecord>("daily-records");
const goals = readArrayStorage<LifeGoal>("goals");
const habits = readArrayStorage<Habit>("habits");
const tasks = readArrayStorage<PlannerTask>("planner-tasks");
const morningEntries = readArrayStorage<MorningEntry>("morning-entries");
const eveningEntries = readArrayStorage<EveningEntry>("evening-entries");
const urges = readArrayStorage<UrgeRecord>("discipline-urges");

  const today = new Date();
  const todayKey = toDateKey(today);

  const analytics = useMemo(() => {
    const periodDays =
      period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : 0;

    const allDates = [
      ...dailyRecords.map((record) => record.date),
      ...tasks.map((task) => task.date),
      ...habits.flatMap((habit) => habit.completedDates),
      ...morningEntries.map((entry) => entry.date),
      ...eveningEntries.map((entry) => entry.date),
      ...urges.map((urge) => urge.date),
    ].filter(Boolean);

    const earliestDate =
      allDates.length > 0
        ? allDates.reduce((earliest, current) =>
            current < earliest ? current : earliest
          )
        : todayKey;

    const startDate = periodDays
      ? toDateKey(new Date(today.getTime() - (periodDays - 1) * DAY))
      : earliestDate;

    const activeHabits = habits.filter((habit) => !habit.archived);
    const activeGoals = goals.filter((goal) => goal.status === "active");

    const dailyPoints: DailyAnalyticsPoint[] = [];

    const cursor = parseDateKey(startDate);
    const finalDate = parseDateKey(todayKey);

    while (cursor <= finalDate) {
      const dateKey = toDateKey(cursor);

      const dayRecord = dailyRecords.find(
        (record) => record.date === dateKey
      );

      const dayTasks = tasks.filter((task) => task.date === dateKey);

      const scheduledHabits = activeHabits.filter((habit) => {
        const createdDate = toDateKey(dateFromTimestamp(habit.createdAt));

        return (
          createdDate <= dateKey &&
          isHabitScheduled(habit, cursor)
        );
      });

      const completedHabits = scheduledHabits.filter((habit) =>
        habit.completedDates.includes(dateKey)
      );

      const priorities = dayRecord?.priorities ?? [];

      dailyPoints.push({
        date: dateKey,
        label: cursor.toLocaleDateString("en", {
          day: "numeric",
          month: "short",
        }),
        prioritiesCompleted: priorities.filter((item) => item.completed).length,
        prioritiesTotal: priorities.length,
        tasksCompleted: dayTasks.filter((task) => task.completed).length,
        tasksTotal: dayTasks.length,
        habitsCompleted: completedHabits.length,
        habitsScheduled: scheduledHabits.length,
      });

      cursor.setDate(cursor.getDate() + 1);
    }

    const totalPriorities = dailyPoints.reduce(
      (sum, point) => sum + point.prioritiesTotal,
      0
    );

    const completedPriorities = dailyPoints.reduce(
      (sum, point) => sum + point.prioritiesCompleted,
      0
    );

    const totalTasks = dailyPoints.reduce(
      (sum, point) => sum + point.tasksTotal,
      0
    );

    const completedTasks = dailyPoints.reduce(
      (sum, point) => sum + point.tasksCompleted,
      0
    );

    const totalScheduledHabits = dailyPoints.reduce(
      (sum, point) => sum + point.habitsScheduled,
      0
    );

    const completedHabits = dailyPoints.reduce(
      (sum, point) => sum + point.habitsCompleted,
      0
    );

    const periodMorning = morningEntries.filter(
      (entry) => entry.date >= startDate && entry.date <= todayKey
    );

    const periodEvening = eveningEntries.filter(
      (entry) => entry.date >= startDate && entry.date <= todayKey
    );

    const periodUrges = urges.filter(
      (urge) => urge.date >= startDate && urge.date <= todayKey
    );

    const resisted = periodUrges.filter(
      (urge) => urge.outcome === "resisted"
    ).length;

    const gaveIn = periodUrges.filter(
      (urge) => urge.outcome === "gave-in"
    ).length;

    const consideredUrges = resisted + gaveIn;

    const habitBreakdown = activeHabits.map((habit) => {
      const createdDate = toDateKey(dateFromTimestamp(habit.createdAt));

      const scheduledDays = dailyPoints.filter((point) => {
        const date = parseDateKey(point.date);

        return (
          point.date >= createdDate &&
          isHabitScheduled(habit, date)
        );
      });

      const completedDays = scheduledDays.filter((point) =>
        habit.completedDates.includes(point.date)
      ).length;

      return {
        id: habit.id,
        title: habit.title,
        category: habit.category,
        scheduled: scheduledDays.length,
        completed: completedDays,
        rate: percentage(completedDays, scheduledDays.length),
      };
    });

    const goalBreakdown = activeGoals
      .slice()
      .sort((a, b) => b.progress - a.progress);

    const completedGoals = goals.filter(
      (goal) => goal.status === "completed"
    ).length;

    const averageGoalProgress =
      activeGoals.length > 0
        ? Math.round(
            activeGoals.reduce((sum, goal) => sum + goal.progress, 0) /
              activeGoals.length
          )
        : 0;

    const completedMorning = periodMorning.filter(
      (entry) => entry.completed
    ).length;

    const completedEvening = periodEvening.filter(
      (entry) => entry.completed
    ).length;

    return {
      dailyPoints,
      totalPriorities,
      completedPriorities,
      totalTasks,
      completedTasks,
      totalScheduledHabits,
      completedHabits,
      activeHabits,
      activeGoals,
      completedGoals,
      averageGoalProgress,
      habitBreakdown,
      goalBreakdown,
      resisted,
      gaveIn,
      consideredUrges,
      completedMorning,
      completedEvening,
      morningCount: periodMorning.length,
      eveningCount: periodEvening.length,
      priorityRate: percentage(completedPriorities, totalPriorities),
      taskRate: percentage(completedTasks, totalTasks),
      habitRate: percentage(completedHabits, totalScheduledHabits),
      resistanceRate: percentage(resisted, consideredUrges),
      startDate,
    };
  }, [
    period,
    dailyRecords,
    goals,
    habits,
    tasks,
    morningEntries,
    eveningEntries,
    urges,
    todayKey,
  ]);

  const periodOptions: { value: AnalyticsPeriod; label: string }[] = [
    { value: "7d", label: "7 days" },
    { value: "30d", label: "30 days" },
    { value: "90d", label: "90 days" },
    { value: "all", label: "All time" },
  ];

  const hasActivity =
    analytics.totalPriorities > 0 ||
    analytics.totalTasks > 0 ||
    analytics.totalScheduledHabits > 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-9 pb-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-black/45 dark:text-white/45">
            <Activity size={15} />
            <span>Measure what matters</span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Analytics
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-black/50 dark:text-white/50">
            A clearer picture of your consistency, discipline and progress.
            Your activity tells the story.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-black/10 bg-white p-1 dark:border-white/10 dark:bg-[#080808]">
          {periodOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setPeriod(option.value)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                period === option.value
                  ? "bg-[#1769FF] text-white"
                  : "text-black/50 hover:bg-black/5 dark:text-white/50 dark:hover:bg-white/5"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <section>
        <SectionHeading
          eyebrow="01 / Overview"
          title="Your activity at a glance"
          description="A summary of the work recorded during the selected period."
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Priority completion"
            value={`${analytics.priorityRate}%`}
            detail={`${formatNumber(analytics.completedPriorities)} of ${formatNumber(analytics.totalPriorities)} completed`}
            icon={Target}
          />

          <StatCard
            label="Task completion"
            value={`${analytics.taskRate}%`}
            detail={`${formatNumber(analytics.completedTasks)} of ${formatNumber(analytics.totalTasks)} completed`}
            icon={CheckCircle2}
          />

          <StatCard
            label="Habit consistency"
            value={`${analytics.habitRate}%`}
            detail={`${formatNumber(analytics.completedHabits)} of ${formatNumber(analytics.totalScheduledHabits)} completed`}
            icon={Flame}
          />

          <StatCard
            label="Active goals"
            value={formatNumber(analytics.activeGoals.length)}
            detail={`${analytics.completedGoals} goals completed overall`}
            icon={Goal}
          />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
          <SectionHeading
            eyebrow="02 / Daily activity"
            title="Your daily output"
            description="Completed priorities and planner tasks over time."
          />

          {hasActivity ? (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={analytics.dailyPoints}
                  margin={{ top: 10, right: 8, left: -22, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="priorityFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#1769FF" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#1769FF" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient
                      id="taskFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#111111" stopOpacity={0.12} />
                      <stop offset="100%" stopColor="#111111" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    stroke="currentColor"
                    opacity={0.08}
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid rgba(128,128,128,0.2)",
                      background: "var(--analytics-tooltip, #ffffff)",
                      color: "inherit",
                      fontSize: 12,
                    }}
                    labelStyle={{ fontWeight: 600, marginBottom: 5 }}
                  />

                  <Area
                    type="monotone"
                    dataKey="prioritiesCompleted"
                    name="Priorities"
                    stroke="#1769FF"
                    strokeWidth={2}
                    fill="url(#priorityFill)"
                    activeDot={{ r: 4 }}
                  />

                  <Area
                    type="monotone"
                    dataKey="tasksCompleted"
                    name="Tasks"
                    stroke="#111111"
                    strokeWidth={2}
                    fill="url(#taskFill)"
                    activeDot={{ r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[280px] flex-col items-center justify-center text-center">
              <CircleDashed
                size={32}
                className="mb-3 text-black/25 dark:text-white/25"
              />
              <p className="text-sm font-medium">No activity recorded yet</p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-black/45 dark:text-white/45">
                Add priorities or planner tasks and complete them to build your
                activity history.
              </p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-5 border-t border-black/5 pt-4 text-xs dark:border-white/10">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1769FF]" />
              <span className="text-black/55 dark:text-white/55">
                Completed priorities
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-black dark:bg-white" />
              <span className="text-black/55 dark:text-white/55">
                Completed tasks
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
          <SectionHeading
            eyebrow="03 / Consistency"
            title="Your daily practice"
            description="How consistently you show up for the commitments you create."
          />

          <div className="space-y-6">
            <ProgressRow
              label="Priorities"
              value={analytics.priorityRate}
              detail={`${analytics.priorityRate}%`}
            />

            <ProgressRow
              label="Planner tasks"
              value={analytics.taskRate}
              detail={`${analytics.taskRate}%`}
            />

            <ProgressRow
              label="Scheduled habits"
              value={analytics.habitRate}
              detail={`${analytics.habitRate}%`}
            />
          </div>

          <div className="mt-7 rounded-xl bg-black/[0.03] p-4 dark:bg-white/[0.04]">
            <p className="text-sm font-medium">A note on consistency</p>
            <p className="mt-2 text-xs leading-5 text-black/50 dark:text-white/50">
              These rates are calculated from recorded commitments. A day with
              no scheduled habit is not counted as a missed habit.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
          <SectionHeading
            eyebrow="04 / Habit development"
            title="Habit consistency"
            description="Your active habits and how often you complete their scheduled occurrences."
          />

          {analytics.habitBreakdown.length > 0 ? (
            <div className="space-y-5">
              {analytics.habitBreakdown.map((habit) => (
                <div key={habit.id}>
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {habit.title}
                      </p>
                      <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                        {habit.category} · {habit.completed}/{habit.scheduled}{" "}
                        completed
                      </p>
                    </div>

                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {habit.rate}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#1769FF] transition-all"
                      style={{ width: `${habit.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex min-h-44 flex-col items-center justify-center text-center">
              <Flame
                size={30}
                className="mb-3 text-black/25 dark:text-white/25"
              />
              <p className="text-sm font-medium">No active habits</p>
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                Create habits to start measuring consistency.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
          <SectionHeading
            eyebrow="05 / Long-term direction"
            title="Goal progression"
            description="Progress across your currently active goals."
          />

          <div className="mb-6 flex items-center justify-between rounded-xl bg-black/[0.03] p-4 dark:bg-white/[0.04]">
            <div>
              <p className="text-xs text-black/45 dark:text-white/45">
                Average progress
              </p>
              <p className="mt-1 text-3xl font-semibold">
                {analytics.averageGoalProgress}%
              </p>
            </div>

            <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
              <TrendingUp size={21} />
            </div>
          </div>

          {analytics.goalBreakdown.length > 0 ? (
            <div className="space-y-5">
              {analytics.goalBreakdown.map((goal) => (
                <div key={goal.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {goal.title}
                      </p>
                      <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                        {goal.category}
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      {goal.progress}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#1769FF] transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(0, goal.progress))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex min-h-32 flex-col items-center justify-center text-center">
              <Target
                size={30}
                className="mb-3 text-black/25 dark:text-white/25"
              />
              <p className="text-sm font-medium">No active goals</p>
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                Your active goals will appear here.
              </p>
            </div>
          )}

          <div className="mt-6 border-t border-black/5 pt-4 dark:border-white/10">
            <div className="flex items-center justify-between text-sm">
              <span className="text-black/50 dark:text-white/50">
                Completed goals
              </span>
              <span className="font-semibold">{analytics.completedGoals}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
          <SectionHeading
            eyebrow="06 / Self-mastery"
            title="Discipline & recovery"
            description="An honest account of how you respond to urges and setbacks."
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-black/[0.03] p-4 dark:bg-white/[0.04]">
              <div className="mb-3 flex items-center gap-2 text-[#1769FF]">
                <ShieldCheck size={17} />
                <span className="text-xs font-medium text-black/55 dark:text-white/55">
                  Resisted
                </span>
              </div>
              <p className="text-3xl font-semibold">{analytics.resisted}</p>
              <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                Urges resisted
              </p>
            </div>

            <div className="rounded-xl bg-black/[0.03] p-4 dark:bg-white/[0.04]">
              <div className="mb-3 flex items-center gap-2 text-black/50 dark:text-white/50">
                <ArrowDownRight size={17} />
                <span className="text-xs font-medium">Setbacks</span>
              </div>
              <p className="text-3xl font-semibold">{analytics.gaveIn}</p>
              <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                Times you gave in
              </p>
            </div>
          </div>

          <div className="mt-6">
            <ProgressRow
              label="Resistance rate"
              value={analytics.resistanceRate}
              detail={`${analytics.resistanceRate}%`}
            />
            <p className="mt-3 text-xs leading-5 text-black/45 dark:text-white/45">
              Calculated from urges marked resisted or gave in. Passing an urge
              without recording either outcome is excluded.
            </p>
          </div>

          <div className="mt-5 rounded-xl border border-black/5 p-4 dark:border-white/10">
            <p className="text-sm font-medium">Keep the record honest</p>
            <p className="mt-1 text-xs leading-5 text-black/45 dark:text-white/45">
              A setback is information, not an identity. Use the record to
              understand triggers, learn and return to your commitments.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
          <SectionHeading
            eyebrow="07 / Daily examination"
            title="Morning & evening practice"
            description="Your consistency in beginning and examining each day intentionally."
          />

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-black/5 p-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
                  <Sun size={19} />
                </div>
                <div>
                  <p className="text-sm font-medium">Morning Benediction</p>
                  <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                    Completed sessions
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-2xl font-semibold">
                  {analytics.completedMorning}
                </p>
                <p className="text-xs text-black/40 dark:text-white/40">
                  of {analytics.morningCount} started
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-black/5 p-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
                  <Moon size={19} />
                </div>
                <div>
                  <p className="text-sm font-medium">Evening Examination</p>
                  <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                    Completed sessions
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-2xl font-semibold">
                  {analytics.completedEvening}
                </p>
                <p className="text-xs text-black/40 dark:text-white/40">
                  of {analytics.eveningCount} started
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-black/[0.03] p-4 dark:bg-white/[0.04]">
            <div className="flex items-center gap-2">
              <BookOpen size={16} className="text-[#1769FF]" />
              <p className="text-sm font-medium">The purpose of reflection</p>
            </div>
            <p className="mt-2 text-xs leading-5 text-black/50 dark:text-white/50">
              The morning establishes intention. The evening examines whether
              your actions, speech and judgement remained faithful to it.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-2 border-t border-black/10 pt-5 text-xs text-black/40 dark:border-white/10 dark:text-white/40 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <CalendarDays size={14} />
          Showing activity from {analytics.startDate} to {todayKey}
        </p>
        <p>Analytics are calculated from data stored on this device.</p>
      </div>
    </div>
  );
}
