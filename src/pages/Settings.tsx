import {
  Sun,
  Moon,
  PanelLeft,
  CalendarDays,
  Clock3,
  Settings as SettingsIcon,
  Info,
  Database,
  Download,
  Upload,
  Trash2,
  ShieldCheck,
  Bell,
} from "lucide-react";

import { useRef, useState } from "react";

import { useSettings } from "@/context/SettingsContext";
import type { DateFormat } from "@/types/settings";
import { useNotifications } from "@/context/NotificationContext";

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Sun;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1769FF]/10 text-[#1769FF]">
        <Icon size={19} />
      </div>

      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-black/45 dark:text-white/45">
          {description}
        </p>
      </div>
    </div>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-t border-black/5 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-xs text-black/45 dark:text-white/45">
          {description}
        </p>
      </div>

      <div className="shrink-0">{children}</div>
    </div>
  );
}

const controlClass =
  "rounded-lg border border-black/10 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#1769FF] dark:border-white/15 dark:bg-black";

export default function Settings() {
  const { settings, updateSettings } = useSettings();
const {
  permission,
  deviceNotificationsEnabled,
  setDeviceNotificationsEnabled,
} = useNotifications();  

    const fileInputRef = useRef<HTMLInputElement>(null);
  const [dataMessage, setDataMessage] = useState("");

  const STORAGE_PREFIX = "life-os-";

  function getLifeOSKeys() {
    return Array.from(
      { length: localStorage.length },
      (_, index) => localStorage.key(index)
    ).filter(
      (key): key is string =>
        key !== null && key.startsWith(STORAGE_PREFIX)
    );
  }

  function exportData() {
    const data: Record<string, string> = {};

    getLifeOSKeys().forEach((key) => {
      const value = localStorage.getItem(key);

      if (value !== null) {
        data[key] = value;
      }
    });

    const backup = {
      app: "LIFE.OS",
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
    };

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `life-os-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    setDataMessage("Your LIFE OS backup has been exported.");
  }

  async function importData(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());

      if (
        typeof parsed !== "object" ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        throw new Error("Invalid backup file.");
      }

      const backup = parsed as {
        app?: unknown;
        version?: unknown;
        data?: unknown;
      };

      if (
        backup.app !== "LIFE.OS" ||
        backup.version !== 1 ||
        typeof backup.data !== "object" ||
        backup.data === null ||
        Array.isArray(backup.data)
      ) {
        throw new Error("This is not a valid LIFE OS backup.");
      }

      const entries = Object.entries(
        backup.data as Record<string, unknown>
      );

      const validEntries = entries.every(
        ([key, value]) =>
          key.startsWith(STORAGE_PREFIX) &&
          typeof value === "string"
      );

      if (!validEntries) {
        throw new Error("The backup contains invalid data.");
      }

      const confirmed = window.confirm(
        "Importing this backup will replace all current LIFE OS data. Continue?"
      );

      if (!confirmed) return;

      getLifeOSKeys().forEach((key) => {
        localStorage.removeItem(key);
      });

      entries.forEach(([key, value]) => {
        localStorage.setItem(key, value as string);
      });

      window.location.reload();
    } catch (error) {
      setDataMessage(
        error instanceof Error
          ? error.message
          : "Unable to import this backup."
      );
    } finally {
      event.target.value = "";
    }
  }

  function resetData() {
    const confirmed = window.confirm(
      "This will permanently delete all LIFE OS data, including your goals, habits, reflections, planner records and settings. This action cannot be undone. Continue?"
    );

    if (!confirmed) return;

    getLifeOSKeys().forEach((key) => {
      localStorage.removeItem(key);
    });

    window.location.reload();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1769FF]">
          LIFE OS WORKSPACE
        </p>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Settings.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-black/45 dark:text-white/45">
          Configure your workspace and establish the daily preferences
          that support the way you live and work.
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#090909]">
        <SectionHeading
          icon={SettingsIcon}
          title="Appearance"
          description="Control how LIFE OS looks and behaves."
        />

        <SettingRow
          title="Interface theme"
          description="Choose your preferred appearance."
        >
          <div className="flex rounded-xl border border-black/10 p-1 dark:border-white/10">
            <button
              onClick={() => updateSettings({ theme: "light" })}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition ${
                settings.theme === "light"
                  ? "bg-[#1769FF] text-white"
                  : "text-black/55 hover:bg-black/5 dark:text-white/55 dark:hover:bg-white/10"
              }`}
            >
              <Sun size={15} />
              Light
            </button>

            <button
              onClick={() => updateSettings({ theme: "dark" })}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition ${
                settings.theme === "dark"
                  ? "bg-[#1769FF] text-white"
                  : "text-black/55 hover:bg-black/5 dark:text-white/55 dark:hover:bg-white/10"
              }`}
            >
              <Moon size={15} />
              Dark
            </button>
          </div>
        </SettingRow>

        <SettingRow
          title="Sidebar"
          description="Choose whether the desktop sidebar starts expanded or collapsed."
        >
          <button
            onClick={() =>
              updateSettings({
                sidebarCollapsed: !settings.sidebarCollapsed,
              })
            }
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition ${
              settings.sidebarCollapsed
                ? "border-[#1769FF]/30 bg-[#1769FF]/10 text-[#1769FF]"
                : "border-black/10 text-black/65 hover:bg-black/5 dark:border-white/15 dark:text-white/65 dark:hover:bg-white/10"
            }`}
          >
            <PanelLeft size={15} />
            {settings.sidebarCollapsed ? "Collapsed" : "Expanded"}
          </button>
        </SettingRow>

        <SettingRow
          title="Date format"
          description="Choose how dates should be displayed throughout the application."
        >
          <select
            value={settings.dateFormat}
            onChange={(event) =>
              updateSettings({
                dateFormat: event.target.value as DateFormat,
              })
            }
            className={controlClass}
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </SettingRow>
      </section>

      {/* Daily preferences */}
      <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#090909]">
        <SectionHeading
          icon={CalendarDays}
          title="Daily Preferences"
          description="Set the times and calendar conventions that structure your day."
        />

        <SettingRow
          title="Morning session"
          description="Your preferred time for Morning Benediction."
        >
          <input
            type="time"
            value={settings.morningTime}
            onChange={(event) =>
              updateSettings({ morningTime: event.target.value })
            }
            className={controlClass}
          />
        </SettingRow>

        <SettingRow
          title="Evening session"
          description="Your preferred time for Evening Examination."
        >
          <input
            type="time"
            value={settings.eveningTime}
            onChange={(event) =>
              updateSettings({ eveningTime: event.target.value })
            }
            className={controlClass}
          />
        </SettingRow>

        <SettingRow
          title="Start of the week"
          description="Choose the first day displayed in your calendar."
        >
          <select
            value={settings.weekStartsOn}
            onChange={(event) =>
              updateSettings({
                weekStartsOn: Number(event.target.value) as 0 | 1,
              })
            }
            className={controlClass}
          >
            <option value={1}>Monday</option>
            <option value={0}>Sunday</option>
          </select>
        </SettingRow>
      </section>


      {/* Notifications & Reminders */}
      <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#090909]">
        <SectionHeading
          icon={Bell}
          title="Notifications & Reminders"
          description="Manage reminders and browser notifications."
        />

       <SettingRow
  title="Device notifications"
  description="Allow LIFE OS to send notifications through your browser."
>
  <button
    type="button"
    role="switch"
    aria-checked={deviceNotificationsEnabled}
    aria-label="Enable device notifications"
    disabled={
      permission === "denied" ||
      permission === "unsupported"
    }
    onClick={() =>
      setDeviceNotificationsEnabled(!deviceNotificationsEnabled)
    }
    className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${
      deviceNotificationsEnabled
        ? "bg-[#1769FF]"
        : "bg-black/15 dark:bg-white/20"
    } ${
      permission === "denied" || permission === "unsupported"
        ? "cursor-not-allowed opacity-40"
        : "cursor-pointer"
    }`}
  >
   <span
  className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
    deviceNotificationsEnabled
      ? "translate-x-5"
      : "translate-x-0"
  }`}
/> 
  </button>
</SettingRow>

        <div className="mt-2 rounded-xl bg-black/[0.03] p-4 dark:bg-white/[0.04]">
          <p className="text-xs leading-5 text-black/55 dark:text-white/55">
           {deviceNotificationsEnabled
  ? "Device notifications are enabled. LIFE OS can send browser alerts when reminders are triggered."
  : permission === "denied"
    ? "Notifications are blocked by your browser. Change the site notification permission in your browser settings before enabling them."
    : permission === "unsupported"
      ? "This browser does not support native notifications."
      : "Device notifications are currently disabled. Turn on the switch to allow browser alerts."}
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-[#1769FF]/15 bg-[#1769FF]/[0.04] p-4">
          <p className="text-xs font-semibold text-[#1769FF]">
            A note about background reminders
          </p>
          <p className="mt-2 text-xs leading-5 text-black/55 dark:text-white/55">
            LIFE OS currently runs without a notification server.
            Reminders can be processed while the application is open.
            Notifications when the application is completely closed
            will require additional background push infrastructure.
          </p>
        </div>
      </section>


           {/* Data & Privacy */}
      <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#090909]">
        <SectionHeading
          icon={Database}
          title="Data & Privacy"
          description="Manage your personal data and keep your own backups."
        />

        <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#1769FF]/15 bg-[#1769FF]/[0.04] p-4">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-[#1769FF]"
          />

          <p className="text-xs leading-5 text-black/60 dark:text-white/60">
            Your LIFE OS data is stored locally in this browser.
            It is not automatically uploaded to a cloud account.
            Export backups regularly to protect your records.
          </p>
        </div>

        <SettingRow
          title="Export your data"
          description="Download all your LIFE OS records and settings as a JSON backup."
        >
          <button
            onClick={exportData}
            className="flex items-center gap-2 rounded-lg bg-[#1769FF] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0758eb]"
          >
            <Download size={15} />
            Export backup
          </button>
        </SettingRow>

        <SettingRow
          title="Import a backup"
          description="Restore LIFE OS using a previously exported backup file."
        >
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={importData}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 rounded-lg border border-black/10 px-4 py-2.5 text-xs font-medium transition hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              <Upload size={15} />
              Import backup
            </button>
          </div>
        </SettingRow>

        <SettingRow
          title="Reset LIFE OS"
          description="Permanently clear all locally stored LIFE OS data."
        >
          <button
            onClick={resetData}
            className="flex items-center gap-2 rounded-lg border border-red-500/25 px-4 py-2.5 text-xs font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
          >
            <Trash2 size={15} />
            Reset all data
          </button>
        </SettingRow>

        {dataMessage && (
          <p className="mt-4 rounded-lg bg-[#1769FF]/5 px-4 py-3 text-xs text-[#1769FF]">
            {dataMessage}
          </p>
        )}
      </section> 

      {/* About */}
      <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 dark:border-white/10 dark:bg-[#090909]">
        <SectionHeading
          icon={Info}
          title="About LIFE OS"
          description="The principle behind your personal command centre."
        />

        <div className="border-t border-black/5 pt-5 dark:border-white/10">
          <p className="text-lg font-bold tracking-tight">
            LIFE<span className="text-[#1769FF]">.</span>OS
          </p>

          <p className="mt-2 text-xs text-black/45 dark:text-white/45">
            Personal Command Centre · Version 1.0
          </p>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-black/65 dark:text-white/65">
            A disciplined life is built twice every day: in the morning,
            through intention; in the evening, through honest reflection.
          </p>

          <div className="mt-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1769FF]">
            <Clock3 size={13} />
            Faith. Discipline. Growth.
          </div>
        </div>
      </section>
    </div>
  );
}
