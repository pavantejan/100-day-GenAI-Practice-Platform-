import { Link } from "react-router-dom";
import { useProgress } from "../progress/ProgressContext";
import { TRACKS } from "../content/tracks";
import { trackDays } from "../content";
import { dayXp, isDayComplete } from "../engine/rules";
import { Card } from "../components/ui";
import { TrackSwitcher } from "../components/TrackSwitcher";

/**
 * Review — a simple, honest list, not a spaced-repetition engine.
 * In-progress days to pick up, completed days worth a second look,
 * and everything finished. Solo v1 has no review algorithm yet.
 * Shows the active track; the other track's counts are one line below.
 */
export function Review() {
  const progress = useProgress();
  const track = progress.activeTrack;
  const otherTrack = track === "genai" ? "interview" : "genai";
  const active = TRACKS[track];
  const other = TRACKS[otherTrack];
  const contentDays = trackDays(track).filter((m) => m.kind === "content");
  const otherDays = progress.state.tracks[otherTrack].days;

  const started = (day: number) => {
    const dp = progress.days[String(day)];
    if (!dp) return false;
    return Boolean(
      dp.lessonDone ||
        dp.challenge ||
        dp.bugHunt ||
        dp.quiz ||
        dp.capstoneDone,
    );
  };

  const inProgress = contentDays.filter(
    (m) => started(m.day) && !isDayComplete(progress.days[String(m.day)], m.kind),
  );
  const completed = contentDays.filter((m) =>
    isDayComplete(progress.days[String(m.day)], m.kind),
  );
  const secondLook = completed.filter((m) => {
    const dp = progress.days[String(m.day)];
    return (
      (dp?.quiz?.best ?? 0) < 5 ||
      (dp?.challenge?.hintsUsed ?? 0) > 0 ||
      (dp?.bugHunt?.hintsUsed ?? 0) > 0 ||
      (dp?.challenge?.attempts ?? 0) > 1 ||
      (dp?.bugHunt?.attempts ?? 0) > 1
    );
  });

  const otherInProgress = Object.entries(otherDays).filter(([key, dp]) => {
    const kind = TRACKS[otherTrack].days[Number(key) - 1]?.kind ?? "content";
    return dp && !isDayComplete(dp, kind);
  }).length;
  const otherCompleted = progress.completedDaysByTrack[otherTrack];

  const row = (m: (typeof contentDays)[number], note?: string) => (
    <Link
      key={m.day}
      to={`/days/${m.day}`}
      className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-raised"
    >
      <span className="w-8 shrink-0 font-mono text-sm tabular-nums text-ink3">{m.day}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm text-ink">{m.title}</span>
        {note && <span className="block truncate text-xs text-ink3">{note}</span>}
      </span>
      <span className="shrink-0 text-xs tabular-nums text-ink2">
        {dayXp(progress.days[String(m.day)], m.kind)} XP
      </span>
    </Link>
  );

  const weakNote = (day: number): string => {
    const dp = progress.days[String(day)];
    const bits: string[] = [];
    if ((dp?.quiz?.best ?? 0) < 5) bits.push(`quiz ${dp?.quiz?.best ?? 0}/5`);
    if ((dp?.challenge?.attempts ?? 0) > 1) bits.push(`challenge took ${dp?.challenge?.attempts} attempts`);
    if ((dp?.bugHunt?.attempts ?? 0) > 1) bits.push(`bug hunt took ${dp?.bugHunt?.attempts} attempts`);
    if ((dp?.challenge?.hintsUsed ?? 0) > 0 || (dp?.bugHunt?.hintsUsed ?? 0) > 0)
      bits.push("used hints");
    return bits.join(" · ");
  };

  return (
    <div className="rise-in space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-medium text-ink">Review</h1>
          <p className="mt-1 text-sm text-ink2">
            Pick up where you left off, and revisit the days that took more than one try.
            A spaced-repetition schedule arrives in a later version.
          </p>
        </div>
        <TrackSwitcher />
      </div>

      <p className="text-sm text-ink2">
        Showing {active.name}. {other.name}: {otherCompleted} complete, {otherInProgress}{" "}
        in progress —{" "}
        <button
          type="button"
          onClick={() => progress.setActiveTrack(otherTrack)}
          className="text-accent hover:underline"
        >
          switch to {other.name}
        </button>
        .
      </p>

      <section>
        <h2 className="mb-3 text-sm font-medium text-ink">
          In progress ({inProgress.length})
        </h2>
        {inProgress.length === 0 ? (
          <Card className="p-4">
            <p className="text-sm text-ink2">Nothing in progress. Start the current day from the dashboard.</p>
          </Card>
        ) : (
          <Card>
            {inProgress.map((m) => row(m, "Started, not yet complete"))}
          </Card>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium text-ink">
          Worth a second look ({secondLook.length})
        </h2>
        {secondLook.length === 0 ? (
          <Card className="p-4">
            <p className="text-sm text-ink2">
              No completed day needs a second look yet.
            </p>
          </Card>
        ) : (
          <Card>{secondLook.map((m) => row(m, weakNote(m.day)))}</Card>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium text-ink">
          Completed ({completed.length})
        </h2>
        {completed.length === 0 ? (
          <Card className="p-4">
            <p className="text-sm text-ink2">No day complete yet.</p>
          </Card>
        ) : (
          <Card>{completed.map((m) => row(m))}</Card>
        )}
      </section>
    </div>
  );
}
