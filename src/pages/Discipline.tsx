
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShieldCheck,
  Plus,
  Flame,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  X,
  Pause,
  Play,
  Trophy,
  BookOpen,
  ChevronDown,
  Target,
  Heart,
} from "lucide-react";

import type {
  DisciplineChallenge,
  DisciplineDailyRecord,
  UrgeRecord,
  UrgeOutcome,
} from "@/types/discipline";

import {
  createId,
  getLocalDateKey,
  readStorage,
  writeStorage,
} from "@/lib/storage";

type ModalMode = "challenge" | "urge" | null;

const inputClass =
  "w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-[#1769FF] dark:border-white/10 dark:bg-[#090909] dark:text-white";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-500";

const outcomeLabels: Record<UrgeOutcome, string> = {
  resisted: "Resisted",
  "gave-in": "Gave in",
  passed: "Urge passed",
};

const outcomeStyles: Record<UrgeOutcome, string> = {
  resisted: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "gave-in": "bg-red-500/10 text-red-600 dark:text-red-400",
  passed: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
};

export default function Discipline() {
  const [challenges, setChallenges] = useState<DisciplineChallenge[]>(() =>
  readStorage<DisciplineChallenge[]>("discipline-challenges", [])
);

const [urges, setUrges] = useState<UrgeRecord[]>(() =>
  readStorage<UrgeRecord[]>("discipline-urges", [])
);

const [dailyRecords, setDailyRecords] = useState<DisciplineDailyRecord[]>(() =>
  readStorage<DisciplineDailyRecord[]>("discipline-daily-records", [])
);

  const [modal, setModal] = useState<ModalMode>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState("");
  const [showAllUrges, setShowAllUrges] = useState(false);

  const [challengeTitle, setChallengeTitle] = useState("");
  const [challengeDescription, setChallengeDescription] = useState("");
  const [challengeCategory, setChallengeCategory] = useState("Personal");
  const [challengeReason, setChallengeReason] = useState("");

  const [urgeTrigger, setUrgeTrigger] = useState("");
  const [urgeIntensity, setUrgeIntensity] = useState(3);
  const [urgeOutcome, setUrgeOutcome] = useState<UrgeOutcome>("resisted");
  const [urgeResponse, setUrgeResponse] = useState("");

  const today = getLocalDateKey();

  const [reflection, setReflection] = useState("");
  const [lesson, setLesson] = useState("");
  const [tomorrowCommitment, setTomorrowCommitment] = useState("");

  useEffect(() => {
    writeStorage("discipline-challenges", challenges);
  }, [challenges]);

  useEffect(() => {
    writeStorage("discipline-urges", urges);
  }, [urges]);

  useEffect(() => {
    writeStorage("discipline-daily-records", dailyRecords);
  }, [dailyRecords]);

  const todayRecord = dailyRecords.find((record) => record.date === today);

  useEffect(() => {
    setReflection(todayRecord?.reflection ?? "");
    setLesson(todayRecord?.lesson ?? "");
    setTomorrowCommitment(todayRecord?.tomorrowCommitment ?? "");
  }, [todayRecord?.date, todayRecord?.updatedAt]);

  const activeChallenges = challenges.filter(
    (challenge) => challenge.status === "active"
  );

  const deliberateUrges = urges.filter(
    (urge) => urge.outcome !== "passed"
  );

  const resistedCount = deliberateUrges.filter(
    (urge) => urge.outcome === "resisted"
  ).length;

  const gaveInCount = urges.filter(
    (urge) => urge.outcome === "gave-in"
  ).length;

  const resistanceRate =
    deliberateUrges.length > 0
      ? Math.round((resistedCount / deliberateUrges.length) * 100)
      : 0;

  const sortedUrges = useMemo(
    () =>
      [...urges].sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);
        return dateComparison || b.time.localeCompare(a.time);
      }),
    [urges]
  );

  function getChallengeStreak(challengeId: string) {
    const challenge = challenges.find((item) => item.id === challengeId);
    if (!challenge) return 0;

    const setbacks = urges
      .filter(
        (urge) =>
          urge.challengeId === challengeId && urge.outcome === "gave-in"
      )
      .map((urge) => urge.date)
      .sort();

    const lastSetback = setbacks[setbacks.length - 1];

    if (!lastSetback) {
      const start = new Date(`${challenge.startDate}T00:00:00`);
      const now = new Date(`${today}T00:00:00`);
      return Math.max(
        0,
        Math.floor((now.getTime() - start.getTime()) / 86400000) + 1
      );
    }

    const lastDate = new Date(`${lastSetback}T00:00:00`);
    const now = new Date(`${today}T00:00:00`);

    return Math.max(
      0,
      Math.floor((now.getTime() - lastDate.getTime()) / 86400000)
    );
  }

  function openChallengeForm() {
    setChallengeTitle("");
    setChallengeDescription("");
    setChallengeCategory("Personal");
    setChallengeReason("");
    setModal("challenge");
  }

  function openUrgeForm(challengeId = "") {
    setSelectedChallengeId(
      challengeId || activeChallenges[0]?.id || ""
    );
    setUrgeTrigger("");
    setUrgeIntensity(3);
    setUrgeOutcome("resisted");
    setUrgeResponse("");
    setModal("urge");
  }

  function handleChallengeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challengeTitle.trim()) return;

    const now = new Date().toISOString();

    const newChallenge: DisciplineChallenge = {
      id: createId(),
      title: challengeTitle.trim(),
      description: challengeDescription.trim(),
      category: challengeCategory,
      reason: challengeReason.trim(),
      status: "active",
      startDate: today,
      createdAt: now,
      updatedAt: now,
    };

    setChallenges((previous) => [...previous, newChallenge]);
    setModal(null);
  }

  function handleUrgeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedChallengeId || !urgeTrigger.trim()) return;

    const now = new Date();

    const newUrge: UrgeRecord = {
      id: createId(),
      challengeId: selectedChallengeId,
      date: today,
      time: `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`,
      trigger: urgeTrigger.trim(),
      intensity: urgeIntensity,
      outcome: urgeOutcome,
      response: urgeResponse.trim(),
      createdAt: now.toISOString(),
    };

    setUrges((previous) => [...previous, newUrge]);
    setModal(null);
  }

  function updateChallengeStatus(
    id: string,
    status: DisciplineChallenge["status"]
  ) {
    setChallenges((previous) =>
      previous.map((challenge) =>
        challenge.id === id
          ? { ...challenge, status, updatedAt: new Date().toISOString() }
          : challenge
      )
    );
  }

  function deleteChallenge(id: string) {
    const confirmed = window.confirm(
      "Delete this challenge and its associated urge history?"
    );
    if (!confirmed) return;

    setChallenges((previous) =>
      previous.filter((challenge) => challenge.id !== id)
    );
    setUrges((previous) =>
      previous.filter((urge) => urge.challengeId !== id)
    );
  }

  function deleteUrge(id: string) {
    setUrges((previous) => previous.filter((urge) => urge.id !== id));
  }

  function saveDailyReflection() {
    const now = new Date().toISOString();

    const updatedRecord: DisciplineDailyRecord = {
      date: today,
      challengesWorkedOn: activeChallenges.map((challenge) => challenge.id),
      reflection,
      lesson,
      tomorrowCommitment,
      updatedAt: now,
    };

    setDailyRecords((previous) => {
      const existing = previous.some((record) => record.date === today);

      return existing
        ? previous.map((record) =>
            record.date === today ? updatedRecord : record
          )
        : [...previous, updatedRecord];
    });
  }

  function getChallengeName(id: string) {
    return challenges.find((challenge) => challenge.id === id)?.title ??
      "Unknown challenge";
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-8 pb-12">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#1769FF]">
            <ShieldCheck size={15} />
            Self-mastery & recovery
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-white sm:text-4xl">
            Discipline & Recovery
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-500">
            Recognise your patterns, resist what weakens you, and keep returning
            to the person you intend to become.
          </p>
        </div>

        <button
          onClick={openChallengeForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1769FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={17} />
          Add a challenge
        </button>
      </div>

      {/* PRINCIPLE */}
      <div className="rounded-2xl border border-[#1769FF]/20 bg-[#1769FF]/5 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1769FF]/10 text-[#1769FF]">
            <Heart size={20} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-black dark:text-white">
              Progress requires honesty, not perfection.
            </h2>
            <p className="mt-1 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
              Record resistance with gratitude. Record setbacks without
              excuses. Learn from both, then choose your next action.
            </p>
          </div>
        </div>
      </div>

      {/* OVERVIEW */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Active challenges</span>
            <Target size={18} className="text-[#1769FF]" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-black dark:text-white">
            {activeChallenges.length}
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Behaviours you're working on
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Resisted urges</span>
            <CheckCircle2 size={18} className="text-emerald-500" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-black dark:text-white">
            {resistedCount}
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Recorded moments of resistance
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Resistance rate</span>
            <Activity size={18} className="text-[#1769FF]" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-black dark:text-white">
            {resistanceRate}%
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Among urges with a resisted or gave-in outcome
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Setbacks recorded</span>
            <AlertTriangle size={18} className="text-amber-500" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-black dark:text-white">
            {gaveInCount}
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Opportunities to understand your triggers
          </p>
        </div>
      </div>

      {/* CHALLENGES */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-black dark:text-white">
              Your challenges
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              The patterns you have chosen to confront.
            </p>
          </div>
          <span className="text-xs text-neutral-400">
            {challenges.length} total
          </span>
        </div>

        {challenges.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white px-6 py-12 text-center dark:border-white/10 dark:bg-[#080808]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1769FF]/10 text-[#1769FF]">
              <ShieldCheck size={23} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-black dark:text-white">
              Start with one honest decision.
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-neutral-500">
              Add a behaviour or pattern you want to overcome. Be specific
              about why it matters to you.
            </p>
            <button
              onClick={openChallengeForm}
              className="mt-4 text-sm font-semibold text-[#1769FF] hover:underline"
            >
              Create your first challenge
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {challenges.map((challenge) => {
              const challengeUrges = urges.filter(
                (urge) => urge.challengeId === challenge.id
              );

              const challengeResisted = challengeUrges.filter(
                (urge) => urge.outcome === "resisted"
              ).length;

              const streak = getChallengeStreak(challenge.id);

              return (
                <motion.div
                  layout
                  key={challenge.id}
                  className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#1769FF]/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#1769FF]">
                          {challenge.category}
                        </span>
                        <span
                          className={`rounded-md px-2 py-1 text-[10px] font-semibold capitalize ${
                            challenge.status === "active"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : challenge.status === "paused"
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          {challenge.status}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-semibold text-black dark:text-white">
                        {challenge.title}
                      </h3>

                      {challenge.description && (
                        <p className="mt-1 text-xs leading-5 text-neutral-500">
                          {challenge.description}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => deleteChallenge(challenge.id)}
                      aria-label="Delete challenge"
                      className="rounded-lg p-2 text-neutral-400 transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {challenge.reason && (
                    <div className="mt-4 border-l-2 border-[#1769FF]/40 pl-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                        Why this matters
                      </p>
                      <p className="mt-1 text-xs leading-5 text-neutral-600 dark:text-neutral-400">
                        {challenge.reason}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 grid grid-cols-3 gap-3 border-y border-black/5 py-4 dark:border-white/10">
                    <div>
                      <div className="flex items-center gap-1.5 text-neutral-400">
                        <Flame size={13} />
                        <span className="text-[10px]">Streak</span>
                      </div>
                      <p className="mt-1 text-xl font-semibold text-black dark:text-white">
                        {streak}
                        <span className="ml-1 text-[10px] font-normal text-neutral-400">
                          days
                        </span>
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5 text-neutral-400">
                        <CheckCircle2 size={13} />
                        <span className="text-[10px]">Resisted</span>
                      </div>
                      <p className="mt-1 text-xl font-semibold text-black dark:text-white">
                        {challengeResisted}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5 text-neutral-400">
                        <Activity size={13} />
                        <span className="text-[10px]">Urges</span>
                      </div>
                      <p className="mt-1 text-xl font-semibold text-black dark:text-white">
                        {challengeUrges.length}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => openUrgeForm(challenge.id)}
                      disabled={challenge.status !== "active"}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#1769FF] px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus size={14} />
                      Record an urge
                    </button>

                    <div className="flex gap-2">
                      {challenge.status === "active" && (
                        <button
                          onClick={() =>
                            updateChallengeStatus(challenge.id, "paused")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-xs font-medium text-neutral-500 transition hover:border-amber-500 hover:text-amber-600 dark:border-white/10"
                        >
                          <Pause size={13} />
                          Pause
                        </button>
                      )}

                      {challenge.status === "paused" && (
                        <button
                          onClick={() =>
                            updateChallengeStatus(challenge.id, "active")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-xs font-medium text-neutral-500 transition hover:border-[#1769FF] hover:text-[#1769FF] dark:border-white/10"
                        >
                          <Play size={13} />
                          Resume
                        </button>
                      )}

                      {challenge.status !== "overcome" && (
                        <button
                          onClick={() =>
                            updateChallengeStatus(challenge.id, "overcome")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-xs font-medium text-neutral-500 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-white/10"
                        >
                          <Trophy size={13} />
                          Overcome
                        </button>
                      )}

                      {challenge.status === "overcome" && (
                        <button
                          onClick={() =>
                            updateChallengeStatus(challenge.id, "active")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-xs font-medium text-neutral-500 transition hover:border-[#1769FF] hover:text-[#1769FF] dark:border-white/10"
                        >
                          <Play size={13} />
                          Reopen
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* DAILY REFLECTION */}
      <section className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1769FF]/10 text-[#1769FF]">
            <BookOpen size={19} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-black dark:text-white">
              Daily discipline reflection
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Examine the choices you made today and prepare for tomorrow.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              What did you learn about yourself today?
            </label>
            <textarea
              rows={4}
              value={reflection}
              onChange={(event) => setReflection(event.target.value)}
              placeholder="Recognise your patterns, decisions and moments of weakness or strength..."
              className={`${inputClass} resize-none`}
            />
          </div>

          <div>
            <label className={labelClass}>
              What lesson will you carry forward?
            </label>
            <textarea
              rows={4}
              value={lesson}
              onChange={(event) => setLesson(event.target.value)}
              placeholder="What did today's experiences teach you?"
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              What will you do differently tomorrow?
            </label>
            <textarea
              rows={3}
              value={tomorrowCommitment}
              onChange={(event) => setTomorrowCommitment(event.target.value)}
              placeholder="Write a specific commitment, not just an intention..."
              className={`${inputClass} resize-none`}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-3 border-t border-black/5 pt-5 dark:border-white/10 sm:flex-row sm:items-center">
          <p className="text-xs text-neutral-400">
            {todayRecord?.updatedAt
              ? "Your reflection has been saved before."
              : "Your reflection is saved on this device."}
          </p>
          <button
            onClick={saveDailyReflection}
            className="rounded-xl bg-[#1769FF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Save reflection
          </button>
        </div>
      </section>

      {/* URGE HISTORY */}
      <section className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#080808] sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-black dark:text-white">
              Urge history
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              A record of the moments that shaped your progress.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400">
              {urges.length} records
            </span>
            <button
              onClick={() => setShowAllUrges((previous) => !previous)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769FF]"
            >
              {showAllUrges ? "Show less" : "View all"}
              <ChevronDown
                size={14}
                className={`transition ${showAllUrges ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>

        {sortedUrges.length === 0 ? (
          <div className="py-10 text-center">
            <Activity size={24} className="mx-auto text-neutral-300" />
            <p className="mt-3 text-sm font-medium text-black dark:text-white">
              No urges recorded yet
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Your recorded experiences will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-black/5 dark:divide-white/10">
            {(showAllUrges ? sortedUrges : sortedUrges.slice(0, 5)).map(
              (urge) => (
                <div
                  key={urge.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-black dark:text-white">
                        {getChallengeName(urge.challengeId)}
                      </span>
                      <span
                        className={`rounded-md px-2 py-1 text-[10px] font-semibold ${outcomeStyles[urge.outcome]}`}
                      >
                        {outcomeLabels[urge.outcome]}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-neutral-500">
                      Trigger: {urge.trigger}
                    </p>

                    {urge.response && (
                      <p className="mt-1 text-xs text-neutral-400">
                        Response: {urge.response}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        {urge.date}
                      </p>
                      <p className="mt-1 text-[10px] text-neutral-400">
                        {urge.time} · Intensity {urge.intensity}/5
                      </p>
                    </div>
                    <button
                      onClick={() => deleteUrge(urge.id)}
                      aria-label="Delete urge record"
                      className="rounded-lg p-2 text-neutral-300 transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </section>

      {/* MODALS */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setModal(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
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
                    Discipline & recovery
                  </div>
                  <h2 className="mt-2 text-xl font-semibold text-black dark:text-white">
                    {modal === "challenge"
                      ? "Create a challenge"
                      : "Record an urge"}
                  </h2>
                </div>
                <button
                  onClick={() => setModal(null)}
                  aria-label="Close"
                  className="rounded-lg p-2 text-neutral-500 transition hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>

              {modal === "challenge" ? (
                <form
                  onSubmit={handleChallengeSubmit}
                  className="space-y-4"
                >
                  <div>
                    <label className={labelClass}>Challenge name</label>
                    <input
                      required
                      maxLength={100}
                      autoFocus
                      value={challengeTitle}
                      onChange={(event) =>
                        setChallengeTitle(event.target.value)
                      }
                      placeholder="e.g. Reduce unnecessary scrolling"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      value={challengeCategory}
                      onChange={(event) =>
                        setChallengeCategory(event.target.value)
                      }
                      className={inputClass}
                    >
                      {[
                        "Personal",
                        "Digital",
                        "Health",
                        "Spiritual",
                        "Productivity",
                        "Other",
                      ].map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Description (optional)</label>
                    <textarea
                      rows={2}
                      maxLength={400}
                      value={challengeDescription}
                      onChange={(event) =>
                        setChallengeDescription(event.target.value)
                      }
                      placeholder="Describe the behaviour or pattern..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Why do you want to overcome it?
                    </label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={challengeReason}
                      onChange={(event) =>
                        setChallengeReason(event.target.value)
                      }
                      placeholder="Connect this challenge to the person you want to become..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#1769FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Create challenge
                  </button>
                </form>
              ) : (
                <form onSubmit={handleUrgeSubmit} className="space-y-4">
                  <div>
                    <label className={labelClass}>Challenge</label>
                    <select
                      required
                      value={selectedChallengeId}
                      onChange={(event) =>
                        setSelectedChallengeId(event.target.value)
                      }
                      className={inputClass}
                    >
                      {activeChallenges.map((challenge) => (
                        <option key={challenge.id} value={challenge.id}>
                          {challenge.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>What triggered the urge?</label>
                    <input
                      required
                      autoFocus
                      maxLength={200}
                      value={urgeTrigger}
                      onChange={(event) => setUrgeTrigger(event.target.value)}
                      placeholder="e.g. Boredom, stress, being alone..."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className={labelClass}>Urge intensity</label>
                      <span className="text-sm font-semibold text-[#1769FF]">
                        {urgeIntensity}/5
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={urgeIntensity}
                      onChange={(event) =>
                        setUrgeIntensity(Number(event.target.value))
                      }
                      className="w-full accent-[#1769FF]"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-neutral-400">
                      <span>Mild</span>
                      <span>Very strong</span>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>What happened?</label>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {(
                        ["resisted", "passed", "gave-in"] as UrgeOutcome[]
                      ).map((outcome) => (
                        <button
                          key={outcome}
                          type="button"
                          onClick={() => setUrgeOutcome(outcome)}
                          className={`rounded-xl border px-3 py-3 text-xs font-semibold transition ${
                            urgeOutcome === outcome
                              ? "border-[#1769FF] bg-[#1769FF]/10 text-[#1769FF]"
                              : "border-black/10 text-neutral-500 hover:border-black/20 dark:border-white/10"
                          }`}
                        >
                          {outcomeLabels[outcome]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      How did you respond? (optional)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={urgeResponse}
                      onChange={(event) =>
                        setUrgeResponse(event.target.value)
                      }
                      placeholder="What did you do, and what helped or didn't help?"
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!selectedChallengeId}
                    className="w-full rounded-xl bg-[#1769FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Save urge record
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
   