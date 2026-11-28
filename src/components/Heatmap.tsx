import { Link } from "react-router-dom";
import { TRACKS } from "../content/tracks";
import type { TrackId } from "../content/tracks";
import { useProgress } from "../progress/ProgressContext";
import { isDayComplete } from "../engine/rules";

/**
 * The heatmap — the dashboard's one rich moment.
 * One square per day (5 rows = Mon–Fri, weeks as columns).
 * Shows one track's days; the dashboard passes the active track.
 */
export function Heatmap({ track }: { track: TrackId }) {
  const progress = useProgress();
  const days = progress.state.tracks[track].days;
  const nextDay = progress.nextDayByTrack[track];
  const metas = TRACKS[track].days;

  return (
    <div>
      <div
        className="grid grid-flow-col grid-rows-5 gap-[3px]"
        role="img"
        aria-label={`Progress across all ${TRACKS[track].days.length} days of ${TRACKS[track].name}`}
      >
        {metas.map((meta) => {
          const dp = days[String(meta.day)];
          const complete = meta.kind !== "buffer" && isDayComplete(dp, meta.kind);
          const isCurrent = meta.day === nextDay;
          const title = `Day ${meta.day}: ${meta.title}${
            complete ? " — complete" : isCurrent ? " — current day" : ""
          }`;
          let cell = "border border-line bg-card";
          if (meta.kind === "buffer") cell = "bg-line";
          if (meta.kind === "exam" || meta.kind === "capstone") cell = "bg-raised";
          if (complete) cell = "bg-accent";
          if (isCurrent) cell = "border border-accent bg-accent-soft";
          return (
            <Link
              key={meta.day}
              to={`/days/${meta.day}`}
              title={title}
              aria-label={title}
              className={`h-3 w-3 rounded-[3px] transition-colors hover:opacity-80 ${cell}`}
            />
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-ink3">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-accent" /> Complete
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] border border-accent bg-accent-soft" /> Current
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-raised" /> Exam / capstone
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-line" /> Buffer
        </span>
      </div>
    </div>
  );
}
