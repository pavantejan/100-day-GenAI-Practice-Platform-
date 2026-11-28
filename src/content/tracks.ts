import type { DayMeta } from "./types";
import { ALL_DAYS, PHASES } from "./days";
import { INTERVIEW_DAYS, INTERVIEW_PHASES } from "./interview-days";
import { SYSDESIGN_DAYS, SYSDESIGN_PHASES } from "./sysdesign-days";
import { GENAI_INTERVIEW_DAYS, GENAI_INTERVIEW_PHASES } from "./genai-interview-days";

/**
 * Tracks — four programs in one app.
 *
 * `genai` is the original track (coding + GenAI, plan-v3 curriculum).
 * `interview` is the second track (classic DSA / general coding-interview
 * questions, same daily format and rules).
 * `sysdesign` is the third track (system design: foundations, core
 * principles, distributed systems, production patterns, interview cases).
 * `genai-interview` is the fourth track (GenAI interview-readiness:
 * concepts Q&A, scenarios and coding drills, mocks and behavioural,
 * advanced topics Q&A). 80 days — four phases, no fifth phase.
 *
 * Routes stay day-numbered and resolve against the active track, so
 * /days/1 still lands on the GenAI track's Day 1. The active track is
 * the learner's choice, kept in localStorage, default genai.
 */

export type TrackId = "genai" | "interview" | "sysdesign" | "genai-interview";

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
  sysdesign: {
    id: "sysdesign",
    name: "System Design",
    tagline: "HLD + GenAI cases, one day at a time",
    days: SYSDESIGN_DAYS,
    phases: SYSDESIGN_PHASES,
  },
  "genai-interview": {
    id: "genai-interview",
    name: "GenAI Interview",
    tagline: "Interview-ready: Q&A, scenarios, mocks",
    days: GENAI_INTERVIEW_DAYS,
    phases: GENAI_INTERVIEW_PHASES,
  },
};

export const TRACK_IDS: TrackId[] = ["genai", "interview", "sysdesign", "genai-interview"];

export function isTrackId(value: unknown): value is TrackId {
  return (
    value === "genai" ||
    value === "interview" ||
    value === "sysdesign" ||
    value === "genai-interview"
  );
}

/** The next track in the switcher order, wrapping around. */
export function nextTrack(track: TrackId): TrackId {
  const i = TRACK_IDS.indexOf(track);
  return TRACK_IDS[(i + 1) % TRACK_IDS.length];
}

/** Completable (non-buffer) days in a track: 95 for the 100-day tracks, 76 for the 80-day GenAI Interview track. */
export function completableDays(track: TrackId): number {
  return TRACKS[track].days.filter((d) => d.kind !== "buffer").length;
}

/** Completable days across all four tracks (95 + 95 + 95 + 76). */
export const TOTAL_COMPLETABLE_DAYS: number = TRACK_IDS.reduce(
  (n, id) => n + completableDays(id),
  0,
);
