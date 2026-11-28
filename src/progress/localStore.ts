import { emptyProgress } from "./types";
import type { ProgressState } from "./types";
import type { ProgressStore } from "./store";

const KEY = "hundred-days.progress.v1";

/** Validate an unknown value into a ProgressState, or return null. */
export function validateProgress(value: unknown): ProgressState | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (v.version !== 1) return null;
  if (typeof v.startedAt !== "string") return null;
  if (typeof v.days !== "object" || v.days === null) return null;
  if (typeof v.drafts !== "object" || v.drafts === null) return null;

  const days: ProgressState["days"] = {};
  for (const [key, raw] of Object.entries(v.days as Record<string, unknown>)) {
    const day = Number(key);
    if (!Number.isInteger(day) || day < 1 || day > 100) return null;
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
    days[key] = raw as ProgressState["days"][string];
  }

  const drafts: ProgressState["drafts"] = {};
  for (const [key, raw] of Object.entries(v.drafts as Record<string, unknown>)) {
    if (typeof raw !== "string") return null;
    drafts[key] = raw;
  }

  return { version: 1, startedAt: v.startedAt, days, drafts };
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
