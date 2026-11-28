import type { TrackId } from "../content/tracks";

export interface ExerciseProgress {
  /** test submissions (Run does not count) */
  attempts: number;
  hintsUsed: number;
  solutionViewed: boolean;
  passed: boolean;
}

export interface QuizProgress {
  attempts: number;
  /** best score so far, 0–5 */
  best: number;
  passed: boolean;
}

export interface DayProgress {
  lessonDone: boolean;
  challenge?: ExerciseProgress;
  bugHunt?: ExerciseProgress;
  quiz?: QuizProgress;
  /** Solo capstone completion: learner marks the build done once it runs and its tests pass. */
  capstoneDone?: boolean;
}

/** One track's progress: per-day records and code drafts. */
export interface TrackProgress {
  days: Record<string, DayProgress>;
  /** code drafts, keyed `${day}:challenge` or `${day}:bughunt` */
  drafts: Record<string, string>;
}

/**
 * Progress state, version 2 — namespaced per track.
 *
 * Version 1 was `{ version: 1, startedAt, days, drafts }` with no track.
 * On load, a v1 state is migrated as the genai track and the interview
 * track starts empty, so existing GenAI progress is never lost.
 * See validateProgress in localStore.ts.
 */
export interface ProgressState {
  version: 2;
  startedAt: string;
  tracks: Record<TrackId, TrackProgress>;
}

export function emptyExercise(): ExerciseProgress {
  return { attempts: 0, hintsUsed: 0, solutionViewed: false, passed: false };
}

export function emptyTrackProgress(): TrackProgress {
  return { days: {}, drafts: {} };
}

export function emptyProgress(): ProgressState {
  return {
    version: 2,
    startedAt: new Date().toISOString(),
    tracks: {
      genai: emptyTrackProgress(),
      interview: emptyTrackProgress(),
      sysdesign: emptyTrackProgress(),
      "genai-interview": emptyTrackProgress(),
    },
  };
}
