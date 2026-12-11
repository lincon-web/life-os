
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

import {
  ArrowUpRight,
  Sun,
  Moon,
  Sparkles,
  ShieldCheck,
  Target,
} from "lucide-react";

import { SettingsProvider } from "./context/SettingsContext";
import { NotificationProvider } from "./context/NotificationContext";

import AppLayout from "./components/layout/AppLayout";
import ReminderScheduler from "@/components/layout/ReminderScheduler";

// Lazy-loaded application pages
const CommandCentre = lazy(() => import("@/pages/CommandCentre"));
const MorningBenediction = lazy(() => import("@/pages/MorningBenediction"));
const EveningExamination = lazy(() => import("@/pages/EveningExamination"));
const Goals = lazy(() => import("@/pages/Goals"));
const Habits = lazy(() => import("@/pages/Habits"));
const Planner = lazy(() => import("@/pages/Planner"));
const Discipline = lazy(() => import("@/pages/Discipline"));
const Analytics = lazy(() => import("@/pages/Analytics"));
const Settings = lazy(() => import("@/pages/Settings"));

function Welcome() {
  const navigate = useNavigate();

  const now = new Date();

  const date = new Intl.DateTimeFormat("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const hour = now.getHours();

  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <AnimatePresence mode="wait">
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex min-h-screen flex-col overflow-hidden bg-white text-black"
      >
        <header className="w-full px-7 py-7 md:px-14 lg:px-20">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-black text-white">
                <span className="text-lg font-bold">L.</span>
              </div>
              <span className="text-sm font-bold tracking-[0.16em]">
                LIFE<span className="text-[#1769FF]"> OS</span>
              </span>
            </div>

            <div className="hidden items-center gap-2 text-xs text-neutral-500 sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#1769FF]" />
              PERSONAL COMMAND CENTRE
            </div>

            <div className="text-xs font-medium tracking-wider text-neutral-500">
              EST. FOR GROWTH
            </div>
          </div>
        </header>

        <section className="flex flex-1 items-center px-7 py-16 md:px-14 lg:px-20">
          <div className="mx-auto grid w-full max-w-[1440px] items-center gap-16 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="max-w-3xl"
            >
              <div className="mb-10 flex items-center gap-3">
                <span className="h-[2px] w-9 bg-[#1769FF]" />
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-neutral-500">
                  {date}
                </span>
              </div>

              <p className="mb-5 text-sm font-semibold tracking-wide text-[#1769FF]">
                {greeting}. Welcome back.
              </p>

              <h1 className="text-[clamp(3.4rem,6.2vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.075em]">
                Your life.
                <br />
                Your <span className="text-[#1769FF]">direction.</span>
                <br />
                Your responsibility.
              </h1>

              <p className="mt-9 max-w-xl text-base leading-relaxed text-neutral-500 md:text-lg">
                Every day is an opportunity to become better. Stay close to
                God, remain disciplined, pursue your dreams and take
                responsibility for the life you're building.
              </p>

              <div className="mt-12">
                <motion.button
                  onClick={() => navigate("/dashboard")}
                  whileHover={{ scale: 1.025 }}
                  whileTap={{ scale: 0.97 }}
                  className="group flex items-center justify-between gap-12 rounded-xl bg-[#1769FF] px-7 py-5 text-sm font-semibold text-white shadow-lg shadow-blue-500/15 transition-colors hover:bg-blue-700"
                >
                  <span className="tracking-[0.08em]">ENTER LIFE OS</span>
                  <ArrowUpRight
                    size={19}
                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </motion.button>

                <p className="mt-5 text-[11px] tracking-wide text-neutral-400">
                  YOUR DAY BEGINS WITH A DECISION.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="relative"
            >
              <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-7 md:p-9">
                <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-50 opacity-70 blur-3xl" />

                <div className="relative">
                  <div className="mb-16 flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.18em] text-neutral-400">
                      THE PRINCIPLE
                    </span>
                    <Sparkles size={19} className="text-[#1769FF]" />
                  </div>

                  <h2 className="text-4xl font-semibold leading-tight tracking-[-0.055em] md:text-5xl">
                    Be intentional.
                    <br />
                    <span className="text-[#1769FF]">Every single day.</span>
                  </h2>

                  <p className="mt-5 text-sm leading-relaxed text-neutral-500">
                    Your future is shaped by the decisions you make when
                    nobody is watching.
                  </p>

                  <div className="my-9 h-px bg-neutral-200" />

                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                        <Sun size={19} className="text-[#1769FF]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Morning</p>
                        <p className="mt-1 text-xs text-neutral-400">
                          Begin with faith and intention.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                        <Target size={19} className="text-[#1769FF]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">
                          Throughout the day
                        </p>
                        <p className="mt-1 text-xs text-neutral-400">
                          Execute with discipline and purpose.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                        <Moon size={19} className="text-[#1769FF]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Evening</p>
                        <p className="mt-1 text-xs text-neutral-400">
                          Reflect, learn and prepare again.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-10 flex items-center justify-between border-t border-neutral-200 pt-6">
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-neutral-400">
                      FAITH. DISCIPLINE. GROWTH.
                    </span>
                    <ShieldCheck size={18} className="text-[#1769FF]" />
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-5 -right-5 -z-10 h-32 w-32 rounded-2xl border border-[#1769FF]/20" />
            </motion.div>
          </div>
        </section>

        <footer className="px-7 py-7 md:px-14 lg:px-20">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 border-t border-neutral-200 pt-6 sm:flex-row">
            <p className="text-[11px] tracking-wide text-neutral-400">
              © {now.getFullYear()} LIFE OS. BUILT WITH INTENTION.
            </p>
            <p className="text-[11px] tracking-wide text-neutral-400">
              ONE DAY AT A TIME. ONE DECISION AT A TIME.
            </p>
          </div>
        </footer>
      </motion.main>
    </AnimatePresence>
  );
}

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-white dark:bg-black">
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-[#1769FF]" />
        <p className="text-xs font-medium tracking-widest text-neutral-400">
          LOADING LIFE OS
        </p>
      </div>
    </div>
  );
}

function App() {
  return (
    <SettingsProvider>
      <NotificationProvider>
        <ReminderScheduler />
      
<BrowserRouter>
  <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route path="/" element={<Welcome />} />
        <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<CommandCentre />} />
        <Route path="morning" element={<MorningBenediction />} />
        <Route path="evening" element={<EveningExamination />} />
        <Route path="goals" element={<Goals />} />
        <Route path="habits" element={<Habits />} />
        <Route path="planner" element={<Planner />} />
        <Route path="discipline" element={<Discipline />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  </Suspense>
</BrowserRouter>
 </NotificationProvider>
    </SettingsProvider>
  );
}


export default App;
