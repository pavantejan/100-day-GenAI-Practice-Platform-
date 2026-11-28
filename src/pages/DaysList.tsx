import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { useProgress } from "../progress/ProgressContext";
import { TRACKS } from "../content/tracks";
import { hasFullContent, trackDays, trackPhases } from "../content";
import { isDayComplete } from "../engine/rules";
import { Pill } from "../components/ui";
import { TrackSwitcher } from "../components/TrackSwitcher";

function kindLabel(kind: string): string {
  if (kind === "exam") return "Exam";
  if (kind === "capstone") return "Capstone";
  if (kind === "buffer") return "Buffer";
  return "Content";
}

export function DaysList() {
  const progress = useProgress();
  const track = progress.activeTrack;
  const active = TRACKS[track];
  const days = trackDays(track);
  const phases = trackPhases(track);

  return (
    <div className="rise-in space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-medium text-ink">Days</h1>
          <p className="mt-1 text-sm text-ink2">
            All 100 days from the {active.name} outline. Days 1–10 have full lessons, code and
            quizzes; the rest are outline titles until their content is written. You can read
            ahead — completion unlocks in order.
          </p>
        </div>
        <TrackSwitcher />
      </div>

      {phases.map((phase) => {
        const phaseDays = days.filter((m) => m.phase === phase.phase);
        return (
          <section key={phase.phase}>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-medium text-ink">
                Phase {phase.phase} — {phase.name}
              </h2>
              <span className="text-xs text-ink3">
                Days {phase.days[0]}–{phase.days[1]}
              </span>
            </div>
            <div className="overflow-hidden rounded-xl border border-line bg-card">
              {phaseDays.map((meta, i) => {
                const dp = progress.days[String(meta.day)];
                const complete = isDayComplete(dp, meta.kind);
                const isCurrent = meta.day === progress.nextDay;
                const full = hasFullContent(track, meta.day);
                return (
                  <Link
                    key={meta.day}
                    to={`/days/${meta.day}`}
                    className={`flex items-center gap-4 px-4 py-3 transition-colors hover:bg-raised ${
                      i > 0 ? "border-t border-line" : ""
                    }`}
                  >
                    <span className="w-8 shrink-0 font-mono text-sm tabular-nums text-ink3">
                      {meta.day}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-ink">{meta.title}</span>
                      <span className="block truncate text-xs text-ink3">{meta.concept}</span>
                    </span>
                    {meta.kind !== "content" && <Pill>{kindLabel(meta.kind)}</Pill>}
                    {!full && meta.kind === "content" && (
                      <span className="hidden shrink-0 text-xs text-ink3 sm:inline">
                        Outline only
                      </span>
                    )}
                    {complete ? (
                      <span className="flex shrink-0 items-center gap-1 text-xs text-good">
                        <Check size={16} strokeWidth={1.5} aria-hidden />
                        Complete
                      </span>
                    ) : isCurrent ? (
                      <span className="shrink-0 text-xs text-accent">Current</span>
                    ) : (
                      <span className="shrink-0 text-xs text-ink3">
                        {full ? "Ready" : "Upcoming"}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
