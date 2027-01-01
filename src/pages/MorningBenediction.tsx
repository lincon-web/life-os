
import { useEffect, useState, type FormEvent } from "react";
import {
  Sun,
  BookOpen,
  Heart,
  Compass,
  ShieldCheck,
  Target,
  Feather,
  Check,
  Save,
  Clock,
} from "lucide-react";

import type { MorningEntry } from "@/types/morning";
import { useSettings } from "@/context/SettingsContext";
import {
  getLocalDateKey,
  readStorage,
  writeStorage,
} from "@/lib/storage";

const STORAGE_KEY = "morning-entries";

const emptyEntry = (date: string): MorningEntry => ({
  date,
  scripture: "",
  prayer: "",
  gratitude: "",
  purpose: "",
  thingsToGuardAgainst: "",
  missions: ["", "", ""],
  commitment: "",
  completed: false,
  updatedAt: "",
});

function Field({
  label,
  description,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold">{label}</label>

      {description && (
        <p className="text-xs text-black/45 dark:text-white/45">
          {description}
        </p>
      )}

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

export default function MorningBenediction() {
      const { settings } = useSettings();

  const preferredTime = new Date(
    `2000-01-01T${settings.morningTime}:00`
  ).toLocaleTimeString("en-KE", {
    hour: "numeric",
    minute: "2-digit",
  });
 
const [today, setToday] = useState(getLocalDateKey);

const [entry, setEntry] = useState<MorningEntry>(() => {
  const stored = readStorage<Record<string, MorningEntry>>(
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

// Automatically save today's entry and discard previous days.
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

  function updateEntry<K extends keyof MorningEntry>(
    field: K,
    value: MorningEntry[K]
  ) {
    setEntry((current) => ({
      ...current,
      [field]: value,
      completed: false,
    }));

    setSaved(false);
  }

  function updateMission(index: number, value: string) {
    const missions: MorningEntry["missions"] = [...entry.missions];
    missions[index] = value;

    updateEntry("missions", missions);
  }

  function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const updatedEntry: MorningEntry = {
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
          <Sun size={17} />
          Morning Benediction
        </div>

        <h1 className="mt-3 text-4xl font-bold tracking-[-0.055em] text-black dark:text-white">
          Begin with intention<span className="text-[#1769FF]">.</span>
        </h1>

        <p className="mt-3 text-sm text-black/45 dark:text-white/45">
          Before the demands of the day take your attention, decide what deserves it.
        </p>

        <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-black/35 dark:text-white/35">
          {dateLabel}
        </p>
                <div className="mt-3 flex items-center gap-2 text-xs font-medium text-black/45 dark:text-white/45">
          <Clock size={14} className="text-[#1769FF]" />
          <span>
            Your preferred morning time · {preferredTime}
          </span>
        </div>
      </section>

      <div className="rounded-2xl border border-[#1769FF]/20 bg-[#1769FF]/[0.04] p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
          A moment before the day begins
        </p>

        <p className="mt-3 max-w-3xl text-lg leading-8 text-black/80 dark:text-white/80">
          Let your first decisions be deliberate. Give attention to your faith,
          recognise your responsibilities and prepare yourself to act with wisdom
          even when the day becomes difficult.
        </p>
      </div>

      <form onSubmit={saveEntry} className="space-y-6">
        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#080808]">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
              <BookOpen size={20} />
            </div>

            <div>
              <h2 className="font-semibold">01. Spiritual grounding</h2>
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                Centre your thoughts on faith and what matters beyond yourself.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <Field
              label="Scripture or spiritual reading"
              description="Record a passage, verse or principle you want to carry into today."
              value={entry.scripture}
              onChange={(value) => updateEntry("scripture", value)}
              placeholder="What passage or spiritual teaching will guide you today?"
            />

            <Field
              label="Prayer and devotion"
              description="Speak honestly about your needs, intentions and responsibilities."
              value={entry.prayer}
              onChange={(value) => updateEntry("prayer", value)}
              placeholder="What would you like to bring before God this morning?"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#080808]">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
              <Heart size={20} />
            </div>

            <div>
              <h2 className="font-semibold">02. Gratitude</h2>
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                Recognise what is already present in your life.
              </p>
            </div>
          </div>

          <Field
            label="What are you grateful for today?"
            description="Consider the people, opportunities, lessons and ordinary things you might overlook."
            value={entry.gratitude}
            onChange={(value) => updateEntry("gratitude", value)}
            placeholder="Today, I am grateful for..."
            rows={4}
          />
        </section>

        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#080808]">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
              <Compass size={20} />
            </div>

            <div>
              <h2 className="font-semibold">03. Purpose and direction</h2>
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                Reconnect today's effort with the life you intend to build.
              </p>
            </div>
          </div>

          <Field
            label="What kind of person are you working to become?"
            value={entry.purpose}
            onChange={(value) => updateEntry("purpose", value)}
            placeholder="Describe the character, values and responsibilities you want your life to reflect."
            rows={4}
          />
        </section>

        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#080808]">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h2 className="font-semibold">04. Awareness and restraint</h2>
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                Identify what could pull you away from your principles.
              </p>
            </div>
          </div>

          <Field
            label="What must you guard against today?"
            description="Consider habits, temptations, distractions, reactions or weaknesses that require vigilance."
            value={entry.thingsToGuardAgainst}
            onChange={(value) =>
              updateEntry("thingsToGuardAgainst", value)
            }
            placeholder="Today, I need to be especially mindful of..."
            rows={4}
          />
        </section>

        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#080808]">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
              <Target size={20} />
            </div>

            <div>
              <h2 className="font-semibold">05. Three daily missions</h2>
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                Identify three meaningful actions that deserve your effort today.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {entry.missions.map((mission, index) => (
              <div key={index} className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1769FF]/10 text-xs font-bold text-[#1769FF]">
                  0{index + 1}
                </span>

                <input
                  value={mission}
                  onChange={(event) =>
                    updateMission(index, event.target.value)
                  }
                  placeholder={`Mission ${index + 1}`}
                  className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-black/30 focus:border-[#1769FF] dark:border-white/10 dark:bg-[#080808] dark:text-white dark:placeholder:text-white/25"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#080808]">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#1769FF]/10 p-3 text-[#1769FF]">
              <Feather size={20} />
            </div>

            <div>
              <h2 className="font-semibold">06. Personal commitment</h2>
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                Put your intention into your own words.
              </p>
            </div>
          </div>

          <Field
            label="What commitment will you make to yourself today?"
            value={entry.commitment}
            onChange={(value) => updateEntry("commitment", value)}
            placeholder="Today, regardless of how I feel or what happens, I will..."
            rows={4}
          />
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-black/45 dark:text-white/45">
            {saved || entry.completed
              ? "Your morning session has been saved."
              : "Your session is not yet saved."}
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-[#1769FF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0758eb]"
          >
            {saved ? <Check size={17} /> : <Save size={17} />}
            {saved ? "Saved" : "Complete morning session"}
          </button>
        </div>
      </form>
    </div>
  );
}
