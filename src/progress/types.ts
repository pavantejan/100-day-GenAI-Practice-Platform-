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
}

export interface ProgressState {
  version: 1;
  startedAt: string;
  days: Record<string, DayProgress>;
  /** code drafts, keyed `${day}:challenge` or `${day}:bughunt` */
  drafts: Record<string, string>;
}

export function emptyExercise(): ExerciseProgress {
  return { attempts: 0, hintsUsed: 0, solutionViewed: false, passed: false };
}

export function emptyProgress(): ProgressState {
  return { version: 1, startedAt: new Date().toISOString(), days: {}, drafts: {} };
}
