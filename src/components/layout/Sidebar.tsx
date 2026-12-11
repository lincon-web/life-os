
import {
  LayoutDashboard,
  Sun,
  Moon,
  Target,
  Repeat2,
  CalendarDays,
  ShieldCheck,
  ChartNoAxesCombined,
  Settings,
  X,
} from "lucide-react";

const navigation = [
  { label: "Command Centre", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Morning Benediction", icon: Sun, path: "/morning" },
  { label: "Evening Examination", icon: Moon, path: "/evening" },
  { label: "Goals & Dreams", icon: Target, path: "/goals" },
  { label: "Routines & Habits", icon: Repeat2, path: "/habits" },
  { label: "Planner & Calendar", icon: CalendarDays, path: "/planner" },
  { label: "Discipline & Recovery", icon: ShieldCheck, path: "/discipline" },
  { label: "Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
];

type SidebarProps = {
  activePath: string;
  onNavigate: (path: string) => void;
  mobileOpen: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
};

export default function Sidebar({
  activePath,
  onNavigate,
  mobileOpen,
  onClose,
  collapsed,
  onToggleCollapsed,
}: SidebarProps) {

  function navigateTo(path: string) {
    onNavigate(path);
    onClose();
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      <aside
  className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[280px] flex-col overflow-hidden border-r border-black/10 bg-white py-6 transition-all duration-300 ease-in-out md:relative md:inset-auto md:z-auto md:h-full dark:border-white/10 dark:bg-black ${
    mobileOpen ? "translate-x-0" : "-translate-x-full"
  } md:translate-x-0 ${
    collapsed
      ? "md:w-0 md:px-0 md:border-r-0"
      : "md:w-[270px] md:px-5"
  } px-5`}
>
        {/* Brand header */}
        <div className="flex shrink-0 items-center justify-between">
          <div>
            <p className="whitespace-nowrap text-xl font-black tracking-[-0.07em] text-black dark:text-white">
              LIFE<span className="text-[#1769FF]">.</span>OS
            </p>

            <p className="mt-1 whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.2em] text-black/40 dark:text-white/40">
              Personal command centre
            </p>
          </div>

          {/* Desktop collapse control */}
<button
  type="button"
  onClick={onToggleCollapsed}
  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
  className="hidden h-9 w-9 items-center justify-center rounded-lg text-black/50 transition hover:bg-black/5 md:flex dark:text-white/50 dark:hover:bg-white/10"
>
  <span className="text-lg">{collapsed ? "»" : "«"}</span>
</button>

{/* Mobile close control */}
          <button
            onClick={onClose}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-black/50 transition hover:bg-black/5 md:hidden dark:text-white/50 dark:hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace label */}
        <div
          className={`mt-12 mb-4 shrink-0 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35 dark:text-white/35 ${
            collapsed ? "md:text-center" : ""
          }`}
        >
          <span className="md:hidden">Workspace</span>
          <span className="hidden md:inline">
            {collapsed ? "•••" : "Workspace"}
          </span>
        </div>

        {/* Scrollable navigation */}
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain pb-4 [scrollbar-width:thin] [scrollbar-color:rgba(128,128,128,0.3)_transparent]">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activePath === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigateTo(item.path)}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-medium transition-all duration-200 ${
                  collapsed ? "md:justify-center md:px-0" : ""
                } ${
                  active
                    ? "bg-[#1769FF] text-white shadow-sm"
                    : "text-black/60 hover:bg-black/5 hover:text-black dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                <Icon size={18} strokeWidth={1.8} className="shrink-0" />

                <span className={collapsed ? "md:hidden" : ""}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Fixed bottom section */}
        <div className="mt-3 shrink-0 border-t border-black/10 pt-4 dark:border-white/10">
          <button
            onClick={() => navigateTo("/settings")}
            title={collapsed ? "Settings" : undefined}
            aria-label="Settings"
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-black/55 transition hover:bg-black/5 dark:text-white/55 dark:hover:bg-white/10 ${
              collapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <Settings size={18} className="shrink-0" />
            <span className={collapsed ? "md:hidden" : ""}>Settings</span>
          </button>

          <p className="mt-5 whitespace-nowrap px-3 text-[10px] text-black/30 dark:text-white/30">
            <span className="md:hidden">YOUR LIFE. YOUR RESPONSIBILITY.</span>
            <span className="hidden md:inline">
              {collapsed ? "" : "YOUR LIFE. YOUR RESPONSIBILITY."}
            </span>
          </p>
        </div>
      </aside>
    </>
  );
}
