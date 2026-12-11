
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus,
  Check,
  Trash2,
  Target,
  ArrowUpRight,
} from "lucide-react";

import type { DailyPriority, DailyRecord } from "@/types/life";
import {
  createId,
  getLocalDateKey,
  readStorage,
  writeStorage,
} from "@/lib/storage";

const STORAGE_KEY = "daily-records";

export default function DailyPriorities() {
  const today = getLocalDateKey();

  const [records, setRecords] = useState<Record<string, DailyRecord>>(
    () => readStorage(STORAGE_KEY, {})
  );

  const [newPriority, setNewPriority] = useState("");

  const todayRecord = records[today] ?? {
    date: today,
    priorities: [],
  };

  const priorities = todayRecord.priorities;

  useEffect(() => {
    writeStorage(STORAGE_KEY, records);
  }, [records]);

  const completedCount = useMemo(
    () => priorities.filter((priority) => priority.completed).length,
    [priorities]
  );

  const progress =
    priorities.length === 0
      ? 0
      : Math.round((completedCount / priorities.length) * 100);

  function updatePriorities(nextPriorities: DailyPriority[]) {
    setRecords((current) => ({
      ...current,
      [today]: {
        date: today,
        priorities: nextPriorities,
      },
    }));
  }

  function addPriority(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = newPriority.trim();

    if (!title) return;

    const priority: DailyPriority = {
      id: createId(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    updatePriorities([...priorities, priority]);
    setNewPriority("");
  }

  function togglePriority(id: string) {
    updatePriorities(
      priorities.map((priority) =>
        priority.id === id
          ? { ...priority, completed: !priority.completed }
          : priority
      )
    );
  }

  function deletePriority(id: string) {
    updatePriorities(
      priorities.filter((priority) => priority.id !== id)
    );
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Target size={16} />
            <span>Daily execution</span>
          </div>

          <h2 className="text-xl font-semibold tracking-tight">
            Today's priorities
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Decide what deserves your attention today.
          </p>
        </div>

        <div className="rounded-xl bg-primary/10 px-3 py-2 text-right">
          <p className="text-2xl font-semibold text-primary">
            {progress}%
          </p>
          <p className="text-xs text-muted-foreground">Completed</p>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{completedCount} of {priorities.length} completed</span>
          <span>{priorities.length === 0 ? "No priorities yet" : "Daily progress"}</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <form onSubmit={addPriority} className="mt-6 flex gap-2">
        <input
          value={newPriority}
          onChange={(event) => setNewPriority(event.target.value)}
          placeholder="Add a priority for today..."
          className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        />

        <button
          type="submit"
          disabled={!newPriority.trim()}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={17} />
          <span className="hidden sm:inline">Add</span>
        </button>
      </form>

      <div className="mt-5 space-y-2">
        <AnimatePresence initial={false}>
          {priorities.map((priority) => (
            <motion.div
              key={priority.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="group flex items-center gap-3 rounded-xl border border-border p-3"
            >
              <button
                type="button"
                onClick={() => togglePriority(priority.id)}
                aria-label={
                  priority.completed
                    ? "Mark as incomplete"
                    : "Mark as complete"
                }
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                  priority.completed
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted-foreground/40 hover:border-primary"
                }`}
              >
                {priority.completed && <Check size={13} />}
              </button>

              <span
                className={`min-w-0 flex-1 text-sm ${
                  priority.completed
                    ? "text-muted-foreground line-through"
                    : "text-foreground"
                }`}
              >
                {priority.title}
              </span>

              <button
                type="button"
                onClick={() => deletePriority(priority.id)}
                aria-label="Delete priority"
                className="rounded-lg p-2 text-muted-foreground opacity-100 transition hover:bg-destructive/10 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100"
              >
                <Trash2 size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {priorities.length === 0 && (
          <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
            <ArrowUpRight
              size={22}
              className="mx-auto mb-3 text-muted-foreground"
            />
            <p className="text-sm font-medium">
              Nothing planned yet.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Add the tasks that will make today meaningful.
            </p>
          </div>
        )}
      </div>

      {priorities.length > 0 && completedCount === priorities.length && (
        <p className="mt-4 text-sm font-medium text-primary">
          All priorities completed. Carry that discipline forward.
        </p>
      )}
    </section>
  );
}
