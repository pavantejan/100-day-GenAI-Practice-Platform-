import { useRef, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { useProgress } from "../progress/ProgressContext";
import { downloadProgress, parseImportedProgress } from "../progress/exportImport";
import { Card } from "../components/ui";

export function Settings() {
  const progress = useProgress();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const trackDays = (t: keyof typeof progress.state.tracks) =>
    Object.keys(progress.state.tracks[t].days).length;
  const storedDays =
    trackDays("genai") + trackDays("interview") + trackDays("sysdesign") + trackDays("genai-interview");
  const storedKb = Math.max(
    1,
    Math.round(JSON.stringify(progress.state).length / 1024),
  );
  const genaiDays = trackDays("genai");
  const interviewDays = trackDays("interview");
  const sysdesignDays = trackDays("sysdesign");
  const genaiInterviewDays = trackDays("genai-interview");

  const handleImportFile = async (file: File) => {
    const text = await file.text();
    const result = parseImportedProgress(text);
    if (result.ok) {
      progress.replaceAll(result.state);
      const days =
        Object.keys(result.state.tracks.genai.days).length +
        Object.keys(result.state.tracks.interview.days).length +
        Object.keys(result.state.tracks.sysdesign.days).length +
        Object.keys(result.state.tracks["genai-interview"].days).length;
      setMessage({
        kind: "ok",
        text: `Imported progress — ${days} ${days === 1 ? "day" : "days"} recorded across all four tracks, ${result.state.startedAt.slice(0, 10)} start date.`,
      });
    } else {
      setMessage({ kind: "error", text: result.error });
    }
  };

  return (
    <div className="rise-in space-y-6">
      <div>
        <h1 className="text-xl font-medium text-ink">Settings</h1>
        <p className="mt-1 text-sm text-ink2">
          Progress lives in this browser. Export it regularly — it is the only backup.
        </p>
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-medium text-ink">Progress backup</h2>
        <p className="mt-1 text-sm text-ink2">
          Stored locally in this browser ({storedKb} KB, {storedDays}{" "}
          {storedDays === 1 ? "day" : "days"} with progress — GenAI {genaiDays}, Interview{" "}
          {interviewDays}, System Design {sysdesignDays}, GenAI Interview {genaiInterviewDays}).
          Export downloads a dated JSON file covering all four tracks;
          import restores from one. Progress is per browser and per device —
          export to move it.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadProgress(progress.state)}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
          >
            <Download size={16} strokeWidth={1.5} aria-hidden />
            Export progress
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-raised px-3 py-1.5 text-sm text-ink transition-colors hover:bg-card"
          >
            <Upload size={16} strokeWidth={1.5} aria-hidden />
            Import progress
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImportFile(file);
              e.target.value = "";
            }}
          />
        </div>
        {message && (
          <p
            className={`mt-3 text-sm ${message.kind === "ok" ? "text-good" : "text-bad"}`}
            role="status"
          >
            {message.text}
          </p>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-medium text-ink">How progress works</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink2">
          <li>Lesson 10 XP · challenge 20 XP (+10 first try) · bug hunt 20 XP (+10 first try) · quiz 10 XP (+5 for 5/5).</li>
          <li>Hints cost 5, then 10, then 15 XP from that exercise. Viewing a solution is 0 XP for that exercise.</li>
          <li>A day is complete when the challenge passes, the bug hunt is fixed and the quiz is 4/5 or better.</li>
          <li>XP and level are shared across all four tracks. Streaks count program days, Monday to Friday — a day counts when it is complete in any track. Buffer days count automatically; weekends never break a streak.</li>
          <li>Level up every 500 XP.</li>
        </ul>
      </Card>

      <Card className="border-bad/40 p-5">
        <h2 className="text-sm font-medium text-ink">Reset all progress</h2>
        <p className="mt-1 text-sm text-ink2">
          This clears every day, every draft and the streak in this browser. Export first
          if you want a copy.
        </p>
        {confirmReset ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                progress.resetAll();
                setConfirmReset(false);
                setMessage({ kind: "ok", text: "All progress cleared." });
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-bad px-3 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <Trash2 size={16} strokeWidth={1.5} aria-hidden />
              Yes, clear everything
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink2 transition-colors hover:bg-raised"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-bad/50 px-3 py-1.5 text-sm text-bad transition-colors hover:bg-bad/10"
          >
            <Trash2 size={16} strokeWidth={1.5} aria-hidden />
            Reset all progress
          </button>
        )}
      </Card>
    </div>
  );
}
