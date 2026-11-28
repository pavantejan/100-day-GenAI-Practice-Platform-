import { HashRouter, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { CalendarDays, LayoutDashboard, RotateCcw, Settings as SettingsIcon } from "lucide-react";
import { ProgressProvider, useProgress } from "./progress/ProgressContext";
import { Sidebar } from "./components/Sidebar";
import { TrackSwitcher } from "./components/TrackSwitcher";
import { Dashboard } from "./pages/Dashboard";
import { DaysList } from "./pages/DaysList";
import { DayView } from "./pages/DayView";
import { Review } from "./pages/Review";
import { Settings } from "./pages/Settings";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/days", label: "Days", icon: CalendarDays },
  { to: "/review", label: "Review", icon: RotateCcw },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

/**
 * Mobile shell: a slim top bar (title + XP) and a bottom nav bar.
 * The desktop sidebar is hidden below the md breakpoint.
 */
function MobileChrome() {
  const { xp, level } = useProgress();
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-page/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-ink">100 days</p>
            <p className="text-[11px] text-ink3">Coding + GenAI, one day at a time</p>
          </div>
          <p className="text-xs text-ink2 tabular-nums">
            Level {level} · {xp} XP
          </p>
        </div>
        <div className="mt-2">
          <TrackSwitcher compact />
        </div>
      </header>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-sidebar/95 backdrop-blur md:hidden"
      >
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] transition-colors ${
                isActive ? "text-accent" : "text-ink2"
              }`
            }
          >
            <Icon size={18} strokeWidth={1.5} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

function Shell() {
  return (
    <div className="flex min-h-screen bg-page text-ink">
      <Sidebar />
      <main className="min-w-0 flex-1 pb-20 md:pb-0">
        <MobileChrome />
        <div className="mx-auto w-full max-w-[1100px] px-4 py-6 md:px-6 md:py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/days" element={<DaysList />} />
            <Route path="/days/:day" element={<DayView />} />
            <Route path="/review" element={<Review />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <footer className="mt-12 border-t border-line pt-4 text-xs text-ink3">
            100 days — coding + GenAI, and 100 days of interview coding. Progress is
            stored in this browser; export it from Settings.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </ProgressProvider>
  );
}
