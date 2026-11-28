import { Link } from "react-router-dom";
import { ArrowRight, Award, CalendarCheck, Flame, Zap } from "lucide-react";
import { useProgress } from "../progress/ProgressContext";
import { ALL_DAYS, PHASES } from "../content/days";
import { getDay } from "../content";
import { isDayComplete, XP } from "../engine/rules";
import { StatCard } from "../components/StatCard";
import { Heatmap } from "../components/Heatmap";
import { Card, ProgressRule } from "../components/ui";

export function Dashboard() {
  const progress = useProgress();
  const { xp, level, intoLevel, streak, completedDays, nextDay } = progress;
  const nextMeta = nextDay <= 100 ? progress.dayMeta(nextDay) : null;
  const nextContent = nextDay <= 100 ? getDay(nextDay) : null;

  const phaseProgress = PHASES.map((p) => {
    const contentDays = ALL_DAYS.filter((m) => m.phase === p.phase && m.kind === "content");
    const done = contentDays.filter((m) => isDayComplete(progress.state.days[String(m.day)])).length;
    return { ...p, done, total: contentDays.length };
  });

  return (
    <div className="rise-in space-y-6">
      <div>
        <h1 className="text-xl font-medium text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-ink2">
          {nextDay <= 100
            ? `Day ${nextDay} of 100 is next.`
            : "All 100 days complete."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Streak" value={`${streak} ${streak === 1 ? "day" : "days"}`} sub="Program days, Mon–Fri" icon={Flame} />
        <StatCard label="Total XP" value={String(xp)} sub={`${intoLevel} of ${XP.levelSize} XP to level ${level + 1}`} icon={Zap} />
        <StatCard label="Level" value={String(level)} sub={`Level ${level + 1} at ${XP.levelSize * level} XP`} icon={Award} />
        <StatCard label="Days complete" value={`${completedDays} / 100`} sub={`${100 - completedDays} to go`} icon={CalendarCheck} />
      </div>

      {nextMeta && (
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-ink3">
                Day {nextMeta.day} · Phase {nextMeta.phase} · about {nextContent?.minutes ?? 80} minutes
              </p>
              <h2 className="mt-1 text-lg font-medium text-ink">{nextMeta.title}</h2>
              <p className="mt-1 text-sm text-ink2">{nextMeta.concept}</p>
              <div className="mt-4 w-64 max-w-full">
                <ProgressRule
                  done={[
                    Boolean(progress.state.days[String(nextMeta.day)]?.challenge?.passed),
                    Boolean(progress.state.days[String(nextMeta.day)]?.bugHunt?.passed),
                    Boolean(progress.state.days[String(nextMeta.day)]?.quiz?.passed),
                  ]}
                />
                <p className="mt-2 text-xs text-ink3">Challenge · bug hunt · quiz</p>
              </div>
            </div>
            <Link
              to={`/days/${nextMeta.day}`}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Continue
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
            </Link>
          </div>
        </Card>
      )}

      <Card className="p-5">
        <h2 className="text-sm font-medium text-ink">100 days</h2>
        <p className="mt-1 text-xs text-ink3">
          One square per day. Click a square to open that day.
        </p>
        <div className="mt-4 overflow-x-auto pb-1">
          <Heatmap />
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-medium text-ink">Phase progress</h2>
        <div className="mt-4 space-y-4">
          {phaseProgress.map((p) => (
            <div key={p.phase}>
              <div className="flex items-baseline justify-between">
                <p className="text-sm text-ink">
                  Phase {p.phase} — {p.name}
                </p>
                <p className="text-xs tabular-nums text-ink3">
                  {p.done} / {p.total} days
                </p>
              </div>
              <div className="mt-2 h-[2px] overflow-hidden rounded-full bg-line">
                <div
                  className="h-full bg-accent transition-all"
                  style={{ width: `${p.total ? (p.done / p.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
