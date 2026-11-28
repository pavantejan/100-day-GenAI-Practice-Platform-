import type { DayMeta } from "./types";
import { ALL_DAYS, PHASES } from "./days";
import { INTERVIEW_DAYS, INTERVIEW_PHASES } from "./interview-days";

/**
 * Tracks — two 100-day programs in one app.
 *
 * `genai` is the original track (coding + GenAI, plan-v3 curriculum).
 * `interview` is the second track (classic DSA / general coding-interview
 * questions, same daily format and rules).
 *
 * Routes stay day-numbered and resolve against the active track, so
 * /days/1 still lands on the GenAI track's Day 1. The active track is
 * the learner's choice, kept in localStorage, default genai.
 */

export type TrackId = "genai" | "interview";

export interface TrackPhase {
  phase: number;
  name: string;
  days: readonly [number, number];
}

export interface TrackMeta {
  id: TrackId;
  /** short name for the switcher */
  name: string;
  /** one-line description for cards */
  tagline: string;
  days: DayMeta[];
  phases: readonly TrackPhase[];
}

export const TRACKS: Record<TrackId, TrackMeta> = {
  genai: {
    id: "genai",
    name: "GenAI",
    tagline: "Coding + GenAI, one day at a time",
    days: ALL_DAYS,
    phases: PHASES,
  },
  interview: {
    id: "interview",
    name: "Interview coding",
    tagline: "Classic interview questions, one day at a time",
    days: INTERVIEW_DAYS,
    phases: INTERVIEW_PHASES,
  },
};

export const TRACK_IDS: TrackId[] = ["genai", "interview"];

export function isTrackId(value: unknown): value is TrackId {
  return value === "genai" || value === "interview";
}
