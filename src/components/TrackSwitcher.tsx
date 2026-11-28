import { useProgress } from "../progress/ProgressContext";
import { TRACKS, TRACK_IDS } from "../content/tracks";

/**
 * Track switcher — a two-button segmented control.
 * GenAI is the original 100 days; Interview coding is the second track.
 * Switching changes which track the dashboard, days list and day view
 * show. Progress is per track; XP, level and streak are shared.
 */
export function TrackSwitcher({ compact = false }: { compact?: boolean }) {
  const { activeTrack, setActiveTrack } = useProgress();

  return (
    <div
      role="group"
      aria-label="Track"
      className="flex flex-wrap rounded-lg border border-line bg-raised p-0.5"
    >
      {TRACK_IDS.map((id) => {
        const track = TRACKS[id];
        const active = id === activeTrack;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => setActiveTrack(id)}
            className={`rounded-md transition-colors ${
              compact ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm"
            } ${
              active
                ? "bg-accent font-medium text-accent-ink"
                : "text-ink2 hover:text-ink"
            }`}
          >
            {track.name}
          </button>
        );
      })}
    </div>
  );
}
