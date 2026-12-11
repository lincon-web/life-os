import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Flag,
  ListChecks,
  Pause,
  Pencil,
  Plus,
  Target,
  Trash2,
  X,
} from "lucide-react";

import type {
  GoalMilestone,
  GoalPriority,
  GoalStatus,
  LifeGoal,
} from "@/types/goals";

import {
  createId,
  getLocalDateKey,
  readStorage,
  writeStorage,
} from "@/lib/storage";

const categories = [
  "Education",
  "Career",
  "Faith",
  "Health",
  "Personal",
  "Finance",
  "Other",
];

type GoalFormData = {
  title: string;
  description: string;
  category: string;
  targetDate: string;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number;
};

const emptyForm: GoalFormData = {
  title: "",
  description: "",
  category: "Personal",
  targetDate: "",
  priority: "medium",
  status: "active",
  progress: 0,
};

function getGoalProgress(goal: LifeGoal): number {
  if (goal.milestones.length > 0) {
    const completed = goal.milestones.filter(
      (milestone) => milestone.completed
    ).length;

    return Math.round((completed / goal.milestones.length) * 100);
  }

  return goal.progress;
}

function formatDate(date: string): string {
  if (!date) return "No target date";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getPriorityLabel(priority: GoalPriority): string {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

function getStatusLabel(status: GoalStatus): string {
  if (status === "completed") return "Completed";
  if (status === "paused") return "Paused";
  return "Active";
}

export default function Goals() {
  const [goals, setGoals] = useState<LifeGoal[]>(() =>
    readStorage<LifeGoal[]>("goals", [])
  );

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<GoalFormData>(emptyForm);
  const [formError, setFormError] = useState("");

  const [milestoneInputs, setMilestoneInputs] = useState<
    Record<string, string>
  >({});

  const [activeFilter, setActiveFilter] = useState<
    "all" | GoalStatus
  >("all");

  useEffect(() => {
    writeStorage("goals", goals);
  }, [goals]);

  const today = getLocalDateKey();

  const filteredGoals = useMemo(() => {
    if (activeFilter === "all") return goals;

    return goals.filter((goal) => goal.status === activeFilter);
  }, [goals, activeFilter]);

  const activeGoals = goals.filter(
    (goal) => goal.status === "active"
  ).length;

  const completedGoals = goals.filter(
    (goal) => goal.status === "completed"
  ).length;

  const overallProgress =
    goals.length > 0
      ? Math.round(
          goals.reduce(
            (total, goal) => total + getGoalProgress(goal),
            0
          ) / goals.length
        )
      : 0;

  function updateForm<K extends keyof GoalFormData>(
    field: K,
    value: GoalFormData[K]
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

  function openEditForm(goal: LifeGoal) {
    setEditingId(goal.id);

    setFormData({
      title: goal.title,
      description: goal.description,
      category: goal.category,
      targetDate: goal.targetDate,
      priority: goal.priority,
      status: goal.status,
      progress: goal.progress,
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
      setFormError("Give this goal a title before saving.");
      return;
    }

    const now = new Date().toISOString();

    if (editingId) {
      setGoals((current) =>
        current.map((goal) => {
          if (goal.id !== editingId) return goal;

          const updatedGoal: LifeGoal = {
            ...goal,
            title,
            description: formData.description.trim(),
            category: formData.category,
            targetDate: formData.targetDate,
            priority: formData.priority,
            status: formData.status,
            progress:
              formData.status === "completed"
                ? 100
                : formData.progress,
            updatedAt: now,
          };

          if (formData.status === "completed") {
            updatedGoal.milestones = goal.milestones.map(
              (milestone) => ({
                ...milestone,
                completed: true,
              })
            );
          }

          return updatedGoal;
        })
      );
    } else {
  const newId = createId();

  const newGoal: LifeGoal = {
    id: newId,
        title,
        description: formData.description.trim(),
        category: formData.category,
        targetDate: formData.targetDate,
        priority: formData.priority,
        status: formData.status,
        progress:
          formData.status === "completed"
            ? 100
            : formData.progress,
        milestones: [],
        createdAt: now,
        updatedAt: now,
      };

      setGoals((current) => [newGoal, ...current]);
    
    }

    closeForm();
  }

  function deleteGoal(id: string) {
    const confirmed = window.confirm(
      "Delete this goal and all its milestones?"
    );

    if (!confirmed) return;

    setGoals((current) => current.filter((goal) => goal.id !== id));
  }

  function updateGoalStatus(id: string, status: GoalStatus) {
    setGoals((current) =>
      current.map((goal) => {
        if (goal.id !== id) return goal;

        const updatedGoal: LifeGoal = {
          ...goal,
          status,
          updatedAt: new Date().toISOString(),
        };

        if (status === "completed") {
          updatedGoal.progress = 100;
          updatedGoal.milestones = goal.milestones.map(
            (milestone) => ({
              ...milestone,
              completed: true,
            })
          );
        }

        return updatedGoal;
      })
    );
  }

  function addMilestone(goalId: string) {
    const title = (milestoneInputs[goalId] || "").trim();

    if (!title) return;

    const newMilestone: GoalMilestone = {
      id: createId(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setGoals((current) =>
      current.map((goal) => {
        if (goal.id !== goalId) return goal;

        return {
          ...goal,
          milestones: [...goal.milestones, newMilestone],
          updatedAt: new Date().toISOString(),
        };
      })
    );

    setMilestoneInputs((current) => ({
      ...current,
      [goalId]: "",
    }));
  }

  function toggleMilestone(goalId: string, milestoneId: string) {
    setGoals((current) =>
      current.map((goal) => {
        if (goal.id !== goalId) return goal;

        const updatedMilestones = goal.milestones.map((milestone) =>
          milestone.id === milestoneId
            ? { ...milestone, completed: !milestone.completed }
            : milestone
        );

        return {
          ...goal,
          milestones: updatedMilestones,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }

  function deleteMilestone(goalId: string, milestoneId: string) {
    setGoals((current) =>
      current.map((goal) => {
        if (goal.id !== goalId) return goal;

        return {
          ...goal,
          milestones: goal.milestones.filter(
            (milestone) => milestone.id !== milestoneId
          ),
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-9">
      {/* Page heading */}
      <section>
        <p className="text-sm font-medium text-[#1769FF]">
          Direction requires intention.
        </p>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.055em] text-black dark:text-white">
              Goals & Dreams
              <span className="text-[#1769FF]">.</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-black/45 dark:text-white/45">
              Give your ambitions structure. Break meaningful outcomes
              into deliberate, measurable steps.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1769FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0758E8]"
          >
            <Plus size={17} />
            Create a goal
          </button>
        </div>
      </section>

      {/* Overview */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-black/45 dark:text-white/45">
              Active goals
            </p>
            <Target size={18} className="text-[#1769FF]" />
          </div>

          <p className="mt-5 text-3xl font-bold tracking-tight">
            {activeGoals}
          </p>
          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            Outcomes currently in motion
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-black/45 dark:text-white/45">
              Completed goals
            </p>
            <CheckCircle2 size={18} className="text-[#1769FF]" />
          </div>

          <p className="mt-5 text-3xl font-bold tracking-tight">
            {completedGoals}
          </p>
          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            Outcomes brought to completion
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-black/45 dark:text-white/45">
              Overall progress
            </p>
            <ArrowUpRight size={18} className="text-[#1769FF]" />
          </div>

          <p className="mt-5 text-3xl font-bold tracking-tight">
            {overallProgress}%
          </p>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#1769FF] transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </section>

      {/* Goal form */}
      {showForm && (
        <section className="rounded-2xl border border-[#1769FF]/30 bg-white p-6 dark:bg-[#080808] sm:p-8">
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
                {editingId ? "Refine your direction" : "Define an outcome"}
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-tight">
                {editingId ? "Edit goal" : "Create a new goal"}
              </h2>

              <p className="mt-1 text-sm text-black/45 dark:text-white/45">
                Be clear about what you want to accomplish and when.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              aria-label="Close form"
              className="rounded-lg p-2 text-black/45 transition hover:bg-black/5 hover:text-black dark:text-white/45 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold">
                Goal title
              </label>

              <input
                autoFocus
                value={formData.title}
                onChange={(event) =>
                  updateForm("title", event.target.value)
                }
                placeholder="What do you intend to accomplish?"
                className="w-full rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none transition placeholder:text-black/30 focus:border-[#1769FF] dark:border-white/10 dark:bg-black dark:placeholder:text-white/25"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold">
                Description
              </label>

              <textarea
                rows={3}
                value={formData.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
                placeholder="Why does this matter? What will success look like?"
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
                    updateForm("category", event.target.value)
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
                  Target date
                </label>

                <input
                  type="date"
                  min={today}
                  value={formData.targetDate}
                  onChange={(event) =>
                    updateForm("targetDate", event.target.value)
                  }
                  className="w-full rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none focus:border-[#1769FF] dark:border-white/10 dark:bg-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Priority
                </label>

                <select
                  value={formData.priority}
                  onChange={(event) =>
                    updateForm(
                      "priority",
                      event.target.value as GoalPriority
                    )
                  }
                  className="w-full rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none focus:border-[#1769FF] dark:border-white/10 dark:bg-black"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Status
                </label>

                <select
                  value={formData.status}
                  onChange={(event) =>
                    updateForm(
                      "status",
                      event.target.value as GoalStatus
                    )
                  }
                  className="w-full rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm outline-none focus:border-[#1769FF] dark:border-white/10 dark:bg-black"
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {editingId && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold">
                    Manual progress
                  </label>
                  <span className="text-xs font-semibold text-[#1769FF]">
                    {formData.progress}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={(event) =>
                    updateForm("progress", Number(event.target.value))
                  }
                  className="w-full accent-[#1769FF]"
                />

                <p className="mt-1 text-xs text-black/40 dark:text-white/40">
                  This value is used only when the goal has no milestones.
                </p>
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
                {editingId ? "Save changes" : "Create goal"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filters */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Your goals
            </h2>
            <p className="mt-1 text-xs text-black/40 dark:text-white/40">
              Progress is built through completed steps.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl border border-black/10 bg-white p-1 dark:border-white/10 dark:bg-[#080808]">
            {(["all", "active", "paused", "completed"] as const).map(
              (filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium capitalize transition ${
                    activeFilter === filter
                      ? "bg-[#1769FF] text-white"
                      : "text-black/45 hover:text-black dark:text-white/45 dark:hover:text-white"
                  }`}
                >
                  {filter}
                </button>
              )
            )}
          </div>
        </div>

        {/* Goal list */}
        {filteredGoals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white px-6 py-16 text-center dark:border-white/15 dark:bg-[#080808]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1769FF]/10">
              <Target size={25} className="text-[#1769FF]" />
            </div>

            <h3 className="mt-5 text-base font-semibold">
              {goals.length === 0
                ? "Give your ambitions a direction."
                : "Nothing in this category yet."}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-black/40 dark:text-white/40">
              {goals.length === 0
                ? "Start with one meaningful outcome. Define it, give it a deadline, and turn it into deliberate steps."
                : "Goals with this status will appear here."}
            </p>

            {goals.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1769FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0758E8]"
              >
                <Plus size={16} />
                Create your first goal
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGoals.map((goal) => {
              const progress = getGoalProgress(goal);
              const completedMilestones = goal.milestones.filter(
                (milestone) => milestone.completed
              ).length;

              const isOverdue =
                goal.targetDate &&
                goal.targetDate < today &&
                goal.status !== "completed";

              return (
                <article
                  key={goal.id}
                  className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6"
                >
                  <div className="flex flex-col gap-5">
                    {/* Goal header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#1769FF]/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#1769FF]">
                            {goal.category}
                          </span>

                          <span className="text-[10px] font-medium uppercase tracking-wider text-black/40 dark:text-white/40">
                            {getPriorityLabel(goal.priority)} priority
                          </span>
                        </div>

                        <h3 className="mt-3 text-lg font-semibold tracking-tight">
                          {goal.title}
                        </h3>

                        {goal.description && (
                          <p className="mt-2 max-w-3xl text-sm leading-6 text-black/45 dark:text-white/45">
                            {goal.description}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditForm(goal)}
                          aria-label="Edit goal"
                          title="Edit goal"
                          className="rounded-lg p-2 text-black/40 transition hover:bg-black/5 hover:text-[#1769FF] dark:text-white/40 dark:hover:bg-white/10"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteGoal(goal.id)}
                          aria-label="Delete goal"
                          title="Delete goal"
                          className="rounded-lg p-2 text-black/40 transition hover:bg-red-50 hover:text-red-500 dark:text-white/40 dark:hover:bg-red-500/10"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Progress and metadata */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-medium text-black/45 dark:text-white/45">
                            Progress
                          </span>

                          <span className="text-sm font-bold tabular-nums text-[#1769FF]">
                            {progress}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#1769FF] transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        {goal.milestones.length === 0 &&
                          goal.status !== "completed" && (
                            <p className="mt-2 text-[11px] text-black/35 dark:text-white/35">
                              Add milestones to track progress automatically.
                            </p>
                          )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-black/45 dark:text-white/45">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(goal.targetDate)}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            isOverdue ? "text-red-500" : ""
                          }`}
                        >
                          <Clock3 size={14} />
                          {isOverdue ? "Overdue" : getStatusLabel(goal.status)}
                        </span>
                      </div>
                    </div>

                    {/* Milestones */}
                    <div className="border-t border-black/10 pt-5 dark:border-white/10">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <ListChecks
                            size={16}
                            className="text-[#1769FF]"
                          />

                          <h4 className="text-sm font-semibold">
                            Milestones
                          </h4>

                          <span className="text-xs text-black/35 dark:text-white/35">
                            {completedMilestones}/{goal.milestones.length}
                          </span>
                        </div>

                        {goal.milestones.length > 0 && (
                          <span className="text-[10px] font-medium uppercase tracking-wider text-black/35 dark:text-white/35">
                            {goal.milestones.length} steps
                          </span>
                        )}
                      </div>

                      {goal.milestones.length > 0 && (
                        <div className="mb-4 space-y-2">
                          {goal.milestones.map((milestone) => (
                            <div
                              key={milestone.id}
                              className="group flex items-center gap-3 rounded-xl bg-[#FAFAFA] px-3 py-3 dark:bg-white/[0.035]"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  toggleMilestone(goal.id, milestone.id)
                                }
                                disabled={goal.status === "completed"}
                                aria-label={
                                  milestone.completed
                                    ? "Mark milestone incomplete"
                                    : "Complete milestone"
                                }
                                className="shrink-0 text-[#1769FF] disabled:cursor-default"
                              >
                                {milestone.completed ? (
                                  <CheckCircle2 size={18} />
                                ) : (
                                  <Circle
                                    size={18}
                                    className="text-black/25 dark:text-white/25"
                                  />
                                )}
                              </button>

                              <span
                                className={`min-w-0 flex-1 text-sm ${
                                  milestone.completed
                                    ? "text-black/35 line-through dark:text-white/35"
                                    : "text-black/75 dark:text-white/75"
                                }`}
                              >
                                {milestone.title}
                              </span>

                              {milestone.completed && (
                                <Check
                                  size={15}
                                  className="text-[#1769FF]"
                                />
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  deleteMilestone(goal.id, milestone.id)
                                }
                                disabled={goal.status === "completed"}
                                aria-label="Remove milestone"
                                className="rounded-md p-1 text-black/25 opacity-0 transition hover:text-red-500 group-hover:opacity-100 disabled:hidden dark:text-white/25"
                              >
                                <X size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {goal.status !== "completed" && (
                        <form
                          onSubmit={(event) => {
                            event.preventDefault();
                            addMilestone(goal.id);
                          }}
                          className="flex flex-col gap-2 sm:flex-row"
                        >
                          <input
                            value={milestoneInputs[goal.id] || ""}
                            onChange={(event) =>
                              setMilestoneInputs((current) => ({
                                ...current,
                                [goal.id]: event.target.value,
                              }))
                            }
                            placeholder="Add a measurable step..."
                            className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm outline-none transition placeholder:text-black/30 focus:border-[#1769FF] dark:border-white/10 dark:bg-black dark:placeholder:text-white/25"
                          />

                          <button
                            type="submit"
                            disabled={
                              !(milestoneInputs[goal.id] || "").trim()
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 px-4 py-2.5 text-xs font-semibold transition hover:border-[#1769FF] hover:text-[#1769FF] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10"
                          >
                            <Plus size={15} />
                            Add milestone
                          </button>
                        </form>
                      )}

                      {goal.milestones.length === 0 &&
                        goal.status !== "completed" && (
                          <p className="mb-3 text-xs leading-5 text-black/40 dark:text-white/40">
                            Milestones turn a large ambition into smaller
                            actions you can complete and measure.
                          </p>
                        )}
                    </div>

                    {/* Goal actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4 dark:border-white/10">
                      <div className="flex items-center gap-2 text-xs text-black/40 dark:text-white/40">
                        <Flag size={14} />
                        {goal.status === "completed"
                          ? "You brought this goal to completion."
                          : goal.status === "paused"
                            ? "This goal is currently on hold."
                            : "Keep moving this outcome forward."}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {goal.status === "active" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateGoalStatus(goal.id, "paused")
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-xs font-medium transition hover:border-black/30 dark:border-white/10 dark:hover:border-white/30"
                          >
                            <Pause size={13} />
                            Pause
                          </button>
                        )}

                        {goal.status === "paused" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateGoalStatus(goal.id, "active")
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-xs font-medium transition hover:border-[#1769FF] hover:text-[#1769FF] dark:border-white/10"
                          >
                            <ArrowUpRight size={13} />
                            Resume
                          </button>
                        )}

                        {goal.status !== "completed" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateGoalStatus(goal.id, "completed")
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1769FF] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0758E8]"
                          >
                            <CheckCircle2 size={14} />
                            Complete goal
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}