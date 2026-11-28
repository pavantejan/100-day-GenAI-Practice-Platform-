import { NavLink } from "react-router-dom";
import { CalendarDays, LayoutDashboard, RotateCcw, Settings } from "lucide-react";
import { useProgress } from "../progress/ProgressContext";
import { TrackSwitcher } from "./TrackSwitcher";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/days", label: "Days", icon: CalendarDays },
  { to: "/review", label: "Review", icon: RotateCcw },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const { xp, level, streak, completedDays, completedDaysByTrack } = useProgress();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-sidebar md:flex">
      <div className="px-5 pb-4 pt-6">
        <p className="text-base font-medium text-ink">100 days</p>
        <p className="mt-0.5 text-xs text-ink3">Coding + GenAI, one day at a time</p>
        <div className="mt-3">
          <TrackSwitcher compact />
        </div>
      </div>

      <nav className="flex flex-col gap-1 px-3" aria-label="Main">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive ? "bg-raised text-ink" : "text-ink2 hover:bg-card hover:text-ink"
              }`
            }
          >
            <Icon size={16} strokeWidth={1.5} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-5 py-5">
        <div className="rounded-xl border border-line bg-card p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-ink3">Level {level}</span>
            <span className="text-xs text-ink2 tabular-nums">{xp} XP</span>
          </div>
          <div className="mt-3 h-[2px] overflow-hidden rounded-full bg-line">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${Math.min(100, (completedDays / 361) * 100)}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-ink2">
            {completedDays} of 361 days complete
            {streak > 0 ? ` · ${streak}-day streak` : ""}
          </p>
          <p className="mt-1 text-xs text-ink3">
            GenAI {completedDaysByTrack.genai}/100 · Interview {completedDaysByTrack.interview}/100
          </p>
          <p className="mt-1 text-xs text-ink3">
            System Design {completedDaysByTrack.sysdesign}/100 · GenAI Interview{" "}
            {completedDaysByTrack["genai-interview"]}/80
          </p>
        </div>
      </div>
    </aside>
  );
}
