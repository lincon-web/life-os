
import { useEffect, useState, type FormEvent } from "react";
import {
  Moon,
  MessageCircle,
  Footprints,
  Brain,
  TrendingUp,
  CircleAlert,
  ShieldCheck,
  Heart,
  Lightbulb,
  Sunrise,
  Save,
  Check,
  Clock
} from "lucide-react";

import type { EveningEntry } from "@/types/evening";
import { useSettings } from "@/context/SettingsContext";
import {
  getLocalDateKey,
  readStorage,
  writeStorage,
} from "@/lib/storage";

const STORAGE_KEY = "evening-entries";

const emptyEntry = (date: string): EveningEntry => ({
  date,
  speech: "",
  action: "",
  judgement: "",
  progress: "",
  unfinished: "",
  habitsResisted: "",
  faultsResisted: "",
  gratitude: "",
  lessons: "",
  tomorrowChanges: "",
  tomorrowCommitments: "",
  completed: false,
  updatedAt: "",
});

function ReflectionField({
  label,
  description,
  placeholder,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  description: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold">{label}</label>

      <p className="text-xs leading-5 text-black/45 dark:text-white/45">
        {description}
      </p>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-y rounded-xl border border-black/10 bg-white px-4 py-3 text-sm leading-6 text-black outline-none transition placeholder:text-black/30 focus:border-[#1769FF] focus:ring-2 focus:ring-[#1769FF]/10 dark:border-white/10 dark:bg-[#080808] dark:text-white dark:placeholder:text-white/25"
      />
    </div>
  );
}

function ExaminationSection({
  number,
  title,
  description,
  icon: Icon,
  children,
}: {
  number: string;
  title: string;
  description: string;
  icon: typeof MessageCircle;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#080808]">
      <div className="mb-6 flex items-start gap-4">
        <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
          <Icon size={21} />
        </div>

        <div>
          <p className="text-xs font-semibold tracking-widest text-[#1769FF]">
            {number}
          </p>

          <h2 className="mt-1 text-lg font-semibold">{title}</h2>

          <p className="mt-1 text-xs leading-5 text-black/45 dark:text-white/45">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

export default function EveningExamination() {
  const { settings } = useSettings();

  const preferredTime = new Date(
    `2000-01-01T${settings.eveningTime}:00`
  ).toLocaleTimeString("en-KE", {
    hour: "numeric",
    minute: "2-digit",
  });
   

const [today, setToday] = useState(getLocalDateKey);

const [entry, setEntry] = useState<EveningEntry>(() => {
  const stored = readStorage<Record<string, EveningEntry>>(
    STORAGE_KEY,
    {}
  );

  return stored[getLocalDateKey()] ?? emptyEntry(getLocalDateKey());
});

const [saved, setSaved] = useState(false);

// Detect a new day, even when LIFE OS remains open.
useEffect(() => {
  const interval = window.setInterval(() => {
    setToday(getLocalDateKey());
  }, 30000);

  return () => window.clearInterval(interval);
}, []);

// Automatically save today's examination only.
useEffect(() => {
  if (entry.date !== today) {
    setEntry(emptyEntry(today));
    setSaved(false);
    return;
  }

  writeStorage(STORAGE_KEY, {
    [today]: entry,
  });
}, [today, entry]);

  function updateEntry<K extends keyof EveningEntry>(
    field: K,
    value: EveningEntry[K]
  ) {
    setEntry((current) => ({
      ...current,
      [field]: value,
      completed: false,
    }));

    setSaved(false);
  }

  function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const updatedEntry: EveningEntry = {
      ...entry,
      completed: true,
      updatedAt: new Date().toISOString(),
    };

  writeStorage(STORAGE_KEY, {
  [today]: updatedEntry,
});
    setEntry(updatedEntry);
    setSaved(true);
  }

  const dateLabel = new Date().toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-[1100px] space-y-9 pb-12">
      <section>
        <div className="flex items-center gap-2 text-sm font-medium text-[#1769FF]">
          <Moon size={17} />
          Evening Examination
        </div>

        <h1 className="mt-3 text-4xl font-bold tracking-[-0.055em] text-black dark:text-white">
          Examine the day<span className="text-[#1769FF]">.</span>
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-black/45 dark:text-white/45">
          Look back without excuses and without cruelty. Recognise what was
          good, acknowledge what fell short, and decide what must change.
        </p>

        <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-black/35 dark:text-white/35">
          {dateLabel}
        </p>
                <div className="mt-3 flex items-center gap-2 text-xs font-medium text-black/45 dark:text-white/45">
          <Clock size={14} className="text-[#1769FF]" />
          <span>
            Your preferred evening time · {preferredTime}
          </span>
        </div>
      </section>

      <div className="rounded-2xl border border-[#1769FF]/20 bg-[#1769FF]/[0.04] p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
          The purpose of examination
        </p>

        <p className="mt-3 max-w-3xl text-lg leading-8 text-black/80 dark:text-white/80">
          The value of reflection lies not in condemning yourself for every
          failure, but in seeing clearly enough to correct your course.
          Acknowledge your conduct honestly. Let what you learn shape what
          you do tomorrow.
        </p>
      </div>

      <form onSubmit={saveEntry} className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
            Part I — Examination of character
          </p>

          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Speech. Action. Judgement.
          </h2>

          <p className="mt-2 text-sm text-black/45 dark:text-white/45">
            Examine the three dimensions through which your character is expressed.
          </p>
        </div>

        <ExaminationSection
          number="01"
          title="Speech"
          description="Examine the words you spoke, the things you withheld and the manner in which you communicated."
          icon={MessageCircle}
        >
          <ReflectionField
            label="How did I conduct myself through speech today?"
            description="Consider truthfulness, patience, honesty, unnecessary arguments, gossip, harshness and encouragement."
            placeholder="Today, my words reflected..."
            value={entry.speech}
            onChange={(value) => updateEntry("speech", value)}
          />
        </ExaminationSection>

        <ExaminationSection
          number="02"
          title="Action"
          description="Examine what you actually did, not merely what you intended to do."
          icon={Footprints}
        >
          <ReflectionField
            label="Were my actions consistent with my responsibilities and principles?"
            description="Consider discipline, work, study, commitments, service, time management and the habits you practised."
            placeholder="My actions today demonstrated..."
            value={entry.action}
            onChange={(value) => updateEntry("action", value)}
          />
        </ExaminationSection>

        <ExaminationSection
          number="03"
          title="Judgement"
          description="Examine the thoughts and interpretations that influenced your decisions."
          icon={Brain}
        >
          <ReflectionField
            label="How well did I exercise judgement today?"
            description="Consider whether your decisions were governed by reason, wisdom and fairness, or by anger, pride, fear and impulse."
            placeholder="Looking back, my judgement was..."
            value={entry.judgement}
            onChange={(value) => updateEntry("judgement", value)}
          />
        </ExaminationSection>

        <div className="pt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
            Part II — Accountability
          </p>

          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            The honest account.
          </h2>
        </div>

        <ExaminationSection
          number="04"
          title="Progress and achievement"
          description="Recognise the meaningful things you moved forward, however small."
          icon={TrendingUp}
        >
          <ReflectionField
            label="What moved forward today?"
            description="What responsibilities did you fulfil? What meaningful progress did you make?"
            placeholder="Today, I made progress by..."
            value={entry.progress}
            onChange={(value) => updateEntry("progress", value)}
          />
        </ExaminationSection>

        <ExaminationSection
          number="05"
          title="Unfinished responsibilities"
          description="Acknowledge what did not happen without making excuses."
          icon={CircleAlert}
        >
          <ReflectionField
            label="What did not get done, and why?"
            description="Distinguish genuine obstacles from procrastination, avoidance and poor planning."
            placeholder="I did not complete... The reason was..."
            value={entry.unfinished}
            onChange={(value) => updateEntry("unfinished", value)}
          />
        </ExaminationSection>

        <ExaminationSection
          number="06"
          title="Discipline and resistance"
          description="Recognise the moments when you exercised restraint and the moments when you did not."
          icon={ShieldCheck}
        >
          <div className="space-y-6">
            <ReflectionField
              label="What harmful habit or temptation did I resist today?"
              description="Record the urges you overcame, the distractions you avoided and the decisions that strengthened your self-control."
              placeholder="Today, I resisted..."
              value={entry.habitsResisted}
              onChange={(value) => updateEntry("habitsResisted", value)}
            />

            <ReflectionField
              label="What personal fault or weakness did I restrain?"
              description="Consider impatience, pride, laziness, anger, dishonesty or other weaknesses you are working to overcome."
              placeholder="I noticed and restrained..."
              value={entry.faultsResisted}
              onChange={(value) => updateEntry("faultsResisted", value)}
            />
          </div>
        </ExaminationSection>

        <ExaminationSection
          number="07"
          title="Gratitude"
          description="Do not allow your shortcomings to make you blind to what was good."
          icon={Heart}
        >
          <ReflectionField
            label="What am I thankful for today?"
            description="Recognise people, opportunities, lessons, provisions and experiences worth appreciating."
            placeholder="I am grateful for..."
            value={entry.gratitude}
            onChange={(value) => updateEntry("gratitude", value)}
          />
        </ExaminationSection>

        <div className="pt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
            Part III — Growth and correction
          </p>

          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Become better through understanding.
          </h2>
        </div>

        <ExaminationSection
          number="08"
          title="Lessons from today"
          description="Turn experience into understanding."
          icon={Lightbulb}
        >
          <ReflectionField
            label="What did today teach me?"
            description="What did you discover about your character, choices, limitations or responsibilities?"
            placeholder="One thing I understand more clearly now is..."
            value={entry.lessons}
            onChange={(value) => updateEntry("lessons", value)}
          />
        </ExaminationSection>

        <ExaminationSection
          number="09"
          title="Tomorrow's correction"
          description="Identify the specific changes that will make tomorrow more deliberate."
          icon={Sunrise}
        >
          <div className="space-y-6">
            <ReflectionField
              label="What must I change tomorrow?"
              description="Identify what needs to be approached differently, corrected or avoided."
              placeholder="Tomorrow, I will approach things differently by..."
              value={entry.tomorrowChanges}
              onChange={(value) => updateEntry("tomorrowChanges", value)}
            />

            <ReflectionField
              label="What am I committing to tomorrow?"
              description="Write down the actions you intend to carry forward."
              placeholder="Tomorrow, I commit to..."
              value={entry.tomorrowCommitments}
              onChange={(value) =>
                updateEntry("tomorrowCommitments", value)
              }
            />
          </div>
        </ExaminationSection>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6 dark:border-white/10">
          <p className="text-xs text-black/45 dark:text-white/45">
            {saved || entry.completed
              ? "Your examination has been recorded."
              : "Your reflection has not yet been recorded."}
          </p>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-[#1769FF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0758eb]"
          >
            {saved ? <Check size={17} /> : <Save size={17} />}
            {saved ? "Saved" : "Complete examination"}
          </button>
        </div>
      </form>
    </div>
  );
}
