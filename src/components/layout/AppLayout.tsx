
import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useSettings } from "@/context/SettingsContext";

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { settings, updateSettings } = useSettings();

  const navigate = useNavigate();
  const location = useLocation();

  function toggleTheme() {
    updateSettings({
      theme: settings.theme === "light" ? "dark" : "light",
    });
  }

  function handleNavigate(path: string) {
    navigate(path);
    setMobileMenuOpen(false);
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-white text-black dark:bg-black dark:text-white">
      <Sidebar
        activePath={location.pathname}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        collapsed={settings.sidebarCollapsed}
        onToggleCollapsed={() =>
  updateSettings({
    sidebarCollapsed: !settings.sidebarCollapsed,
  })
}
      />

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar
          darkMode={settings.theme === "dark"}
          onToggleTheme={toggleTheme}
          onMenuClick={() => setMobileMenuOpen(true)}
          sidebarCollapsed={settings.sidebarCollapsed}
          onToggleSidebar={() =>
            updateSettings({
              sidebarCollapsed: !settings.sidebarCollapsed,
            })
          }
        />

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#FAFAFA] p-4 sm:p-6 lg:p-8 dark:bg-black">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

