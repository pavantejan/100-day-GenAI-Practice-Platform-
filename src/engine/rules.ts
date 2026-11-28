import type { DayProgress, ExerciseProgress, QuizProgress } from "../progress/types";
import type { DayKind } from "../content/types";
import type { TrackId } from "../content/tracks";
import { TRACKS } from "../content/tracks";

/**
 * Progression rules — plan-v3 §5, the canonical table.
 * XP is derived from state, never incremented, so a double-submit
 * or a re-render can never double-count it.
 */

export const XP = {
  lesson: 10,
  exercise: 20,
  firstTry: 10,
  quiz: 10,
  quizPerfect: 5,
  capstone: 200,
  levelSize: 500,
} as const;

/** Hint 1, 2, 3 cost 5, 10, 15 XP, deducted from that exercise's XP. */
export const HINT_COSTS = [5, 10, 15] as const;

/** Max XP for one content day: 10 + 30 + 30 + 15 = 85. */
export const MAX_DAY_XP = 85;

/** XP earned for one exercise (challenge or bug hunt). */
export function exerciseXp(ex: ExerciseProgress | undefined): number {
  if (!ex || !ex.passed) return 0;
  // Viewing the solution is 0 XP for that exercise; the day can still complete.
  if (ex.solutionViewed) return 0;
  let xp = XP.exercise;
  // First-try bonus: the first test submission passed.
  if (ex.attempts <= 1) xp += XP.firstTry;
  const hintCost = HINT_COSTS.slice(0, ex.hintsUsed).reduce((a, b) => a + b, 0);
  return Math.max(0, xp - hintCost);
}

/** XP earned for the quiz: 10 on pass, +5 for a perfect 5/5. */
export function quizXp(q: QuizProgress | undefined): number {
  if (!q || !q.passed) return 0;
  return q.best === 5 ? XP.quiz + XP.quizPerfect : XP.quiz;
}

/** Total XP earned for one day. Capstone days: 100 XP per day marked complete (100 x 2 days = 200 XP per capstone, plan-v3 §5), plus 10 XP for reading the build guide. */
export function dayXp(dp: DayProgress | undefined, kind: DayKind = "content"): number {
  if (!dp) return 0;
  if (kind === "capstone") {
    return (dp.lessonDone ? XP.lesson : 0) + (dp.capstoneDone ? 100 : 0);
  }
  return (
    (dp.lessonDone ? XP.lesson : 0) +
    exerciseXp(dp.challenge) +
    exerciseXp(dp.bugHunt) +
    quizXp(dp.quiz)
  );
}

export function totalXp(days: Record<string, DayProgress>, track: TrackId): number {
  return Object.entries(days).reduce((sum, [key, dp]) => {
    const kind = TRACKS[track].days[Number(key) - 1]?.kind ?? "content";
    return sum + dayXp(dp, kind);
  }, 0);
}

export function levelFor(xp: number): { level: number; intoLevel: number } {
  return { level: Math.floor(xp / XP.levelSize) + 1, intoLevel: xp % XP.levelSize };
}

/**
 * Day complete, by kind (plan-v3 §5 / outline §3b).
 * Content day: challenge tests pass AND bug hunt fixed AND quiz ≥ 4/5.
 * Exam day: quiz passed — 4/5 is 80%, the phase gate.
 * Capstone day: learner marked the build complete (solo: no peer review).
 * Buffer days never complete and never block.
 */
export function isDayComplete(dp: DayProgress | undefined, kind: DayKind = "content"): boolean {
  if (!dp) return false;
  switch (kind) {
    case "content":
      return Boolean(dp.challenge?.passed && dp.bugHunt?.passed && dp.quiz?.passed);
    case "exam":
      return Boolean(dp.quiz?.passed);
    case "capstone":
      return Boolean(dp.capstoneDone);
    case "buffer":
      return false;
  }
}
