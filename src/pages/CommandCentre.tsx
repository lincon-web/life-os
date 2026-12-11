
import {
  Target,
  CheckCircle2,
  Flame,
  CalendarDays,
} from "lucide-react";

import DailyPriorities from "@/components/dashboard/DailyPriorities";

const metrics = [
  {
    label: "Daily completion",
    value: "—",
    detail: "Today's execution",
    icon: CheckCircle2,
  },
  {
    label: "Active goals",
    value: "0",
    detail: "Dreams in progress",
    icon: Target,
  },
  {
    label: "Current streak",
    value: "0 days",
    detail: "Consistency over intensity",
    icon: Flame,
  },
  {
    label: "Today's priorities",
    value: "Dynamic",
    detail: "Your most important work",
    icon: CalendarDays,
  },
];

export default function CommandCentre() {
  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  return (
    <div className="mx-auto max-w-[1400px] space-y-9">
      <section>
        <p className="text-sm font-medium text-[#1769FF]">
          {greeting}.
        </p>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.055em] text-black dark:text-white">
              Command Centre
              <span className="text-[#1769FF]">.</span>
            </h1>

            <p className="mt-2 text-sm text-black/45 dark:text-white/45">
              Direct your day. Measure your actions. Build the life you envision.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-black/40 dark:text-white/40">
            <span className="h-2 w-2 rounded-full bg-[#1769FF]" />
            YOUR DAY IS YOURS TO DIRECT
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-black/45 dark:text-white/45">
                  {metric.label}
                </p>

                <Icon size={18} className="text-[#1769FF]" />
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight text-black dark:text-white">
                {metric.value}
              </p>

              <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                {metric.detail}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
        <DailyPriorities />

        <div className="rounded-2xl border border-black/10 bg-white p-7 dark:border-white/10 dark:bg-[#080808]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
            Daily practice
          </p>

          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            The rhythm of a disciplined life.
          </h2>

          <div className="mt-7 space-y-5">
            {[
              [
                "01",
                "Morning Benediction",
                "Begin with faith and intention.",
              ],
              [
                "02",
                "Intentional Action",
                "Let your actions reflect your priorities.",
              ],
              [
                "03",
                "Evening Examination",
                "Review your speech, action and judgement.",
              ],
            ].map(([number, title, description]) => (
              <div key={number} className="flex gap-4">
                <span className="text-xs font-bold text-[#1769FF]">
                  {number}
                </span>

                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
