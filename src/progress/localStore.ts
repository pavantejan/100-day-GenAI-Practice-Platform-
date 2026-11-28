import { emptyProgress, emptyTrackProgress } from "./types";
import type { DayProgress, ProgressState, TrackProgress } from "./types";
import type { ProgressStore } from "./store";
import { isTrackId } from "../content/tracks";
import type { TrackId } from "../content/tracks";

const KEY = "hundred-days.progress.v1";

/** Validate one day's record, or return null. */
function validateDay(raw: unknown): DayProgress | null {
  if (typeof raw !== "object" || raw === null) return null;
  const d = raw as Record<string, unknown>;
  if (typeof d.lessonDone !== "boolean") return null;
  const ex = (x: unknown): boolean =>
    x === undefined ||
    (typeof x === "object" &&
      x !== null &&
      typeof (x as Record<string, unknown>).attempts === "number" &&
      typeof (x as Record<string, unknown>).hintsUsed === "number" &&
      typeof (x as Record<string, unknown>).solutionViewed === "boolean" &&
      typeof (x as Record<string, unknown>).passed === "boolean");
  if (!ex(d.challenge) || !ex(d.bugHunt)) return null;
  if (d.capstoneDone !== undefined && typeof d.capstoneDone !== "boolean") return null;
  if (d.quiz !== undefined) {
    const q = d.quiz as Record<string, unknown>;
    if (
      typeof q.attempts !== "number" ||
      typeof q.best !== "number" ||
      q.best < 0 ||
      q.best > 5 ||
      typeof q.passed !== "boolean"
    ) {
      return null;
    }
  }
  return raw as DayProgress;
}

function validateDays(value: unknown): Record<string, DayProgress> | null {
  if (typeof value !== "object" || value === null) return null;
  const days: Record<string, DayProgress> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    const day = Number(key);
    if (!Number.isInteger(day) || day < 1 || day > 100) return null;
    const valid = validateDay(raw);
    if (!valid) return null;
    days[key] = valid;
  }
  return days;
}

function validateDrafts(value: unknown): Record<string, string> | null {
  if (typeof value !== "object" || value === null) return null;
  const drafts: Record<string, string> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw !== "string") return null;
    drafts[key] = raw;
  }
  return drafts;
}

function validateTrack(value: unknown): TrackProgress | null {
  if (typeof value !== "object" || value === null) return null;
  const t = value as Record<string, unknown>;
  const days = validateDays(t.days);
  const drafts = validateDrafts(t.drafts);
  if (!days || !drafts) return null;
  return { days, drafts };
}

/**
 * Validate an unknown value into a ProgressState, or return null.
 * Accepts version 2 as-is. Accepts version 1 and migrates it: the old
 * flat `{ days, drafts }` becomes the genai track, interview starts
 * empty — existing GenAI progress is never lost.
 * Tracks added after v2 shipped (sysdesign, genai-interview) start empty
 * when absent — a missing new key must NEVER reset existing progress.
 */
export function validateProgress(value: unknown): ProgressState | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.startedAt !== "string") return null;

  if (v.version === 2) {
    if (typeof v.tracks !== "object" || v.tracks === null) return null;
    const tracks = v.tracks as Record<string, unknown>;
    const genai = validateTrack(tracks.genai);
    const interview = validateTrack(tracks.interview);
    if (!genai || !interview) return null;
    const sysdesign =
      tracks.sysdesign === undefined
        ? emptyTrackProgress()
        : validateTrack(tracks.sysdesign);
    const genaiInterview =
      tracks["genai-interview"] === undefined
        ? emptyTrackProgress()
        : validateTrack(tracks["genai-interview"]);
    if (!sysdesign || !genaiInterview) return null;
    return {
      version: 2,
      startedAt: v.startedAt,
      tracks: { genai, interview, sysdesign, "genai-interview": genaiInterview },
    };
  }

  if (v.version === 1) {
    const days = validateDays(v.days);
    const drafts = validateDrafts(v.drafts);
    if (!days || !drafts) return null;
    return {
      version: 2,
      startedAt: v.startedAt,
      tracks: {
        genai: { days, drafts },
        interview: emptyTrackProgress(),
        sysdesign: emptyTrackProgress(),
        "genai-interview": emptyTrackProgress(),
      },
    };
  }

  return null;
}

/** Progress lives in this browser (localStorage). Export regularly. */
export const localProgressStore: ProgressStore = {
  load(): ProgressState {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return emptyProgress();
      const parsed: unknown = JSON.parse(raw);
      return validateProgress(parsed) ?? emptyProgress();
    } catch {
      return emptyProgress();
    }
  },
  save(state: ProgressState): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage full or unavailable — the app keeps working in memory.
    }
  },
  reset(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // ignore
    }
  },
};

/** The active track is a separate, small localStorage value. */
const TRACK_KEY = "hundred-days.track.v1";

export function loadActiveTrack(): TrackId {
  try {
    const raw = localStorage.getItem(TRACK_KEY);
    if (raw && isTrackId(JSON.parse(raw))) return raw as TrackId;
  } catch {
    // fall through to the default
  }
  return "genai";
}

export function saveActiveTrack(track: TrackId): void {
  try {
    localStorage.setItem(TRACK_KEY, JSON.stringify(track));
  } catch {
    // Storage unavailable — the choice lasts for this session only.
  }
}
