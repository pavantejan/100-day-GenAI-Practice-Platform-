import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { emptyExercise, emptyProgress } from "./types";
import type { DayProgress, ExerciseProgress, ProgressState } from "./types";
import { localProgressStore } from "./localStore";
import { computeStreak } from "../engine/streak";
import { isDayComplete, levelFor, totalXp } from "../engine/rules";
import { ALL_DAYS } from "../content/days";
import type { DayMeta } from "../content/types";

export type ExerciseKind = "challenge" | "bugHunt";

interface ProgressApi {
  state: ProgressState;
  /** total XP, derived from state */
  xp: number;
  level: number;
  intoLevel: number;
  streak: number;
  freezesBanked: number;
  completedDays: number;
  /** first incomplete content day (1–100), or 101 when the program is done */
  nextDay: number;
  dayMeta: (day: number) => DayMeta;
  markLessonDone: (day: number) => void;
  recordAttempt: (day: number, kind: ExerciseKind, passed: boolean) => void;
  useHint: (day: number, kind: ExerciseKind) => void;
  viewSolution: (day: number, kind: ExerciseKind) => void;
  recordQuiz: (day: number, score: number) => void;
  saveDraft: (key: string, code: string) => void;
  replaceAll: (state: ProgressState) => void;
  resetAll: () => void;
}

const ProgressContext = createContext<ProgressApi | null>(null);

function getDay(state: ProgressState, day: number): DayProgress {
  return state.days[String(day)] ?? { lessonDone: false };
}

function withExercise(
  state: ProgressState,
  day: number,
  kind: ExerciseKind,
  fn: (ex: ExerciseProgress) => ExerciseProgress,
): ProgressState {
  const dp = getDay(state, day);
  const prev = dp[kind] ?? emptyExercise();
  const next = fn(prev);
  return {
    ...state,
    days: { ...state.days, [String(day)]: { ...dp, [kind]: next } },
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => localProgressStore.load());
  const stateRef = useRef(state);

  const update = useCallback((fn: (prev: ProgressState) => ProgressState) => {
    const next = fn(stateRef.current);
    stateRef.current = next;
    localProgressStore.save(next);
    setState(next);
  }, []);

  const api = useMemo<ProgressApi>(() => {
    const xp = totalXp(state.days);
    const { level, intoLevel } = levelFor(xp);
    const streakInfo = computeStreak(state, ALL_DAYS);
    const completedDays = ALL_DAYS.filter(
      (m) => m.kind === "content" && isDayComplete(state.days[String(m.day)]),
    ).length;
    const nextIncomplete = ALL_DAYS.find(
      (m) => m.kind === "content" && !isDayComplete(state.days[String(m.day)]),
    );
    return {
      state,
      xp,
      level,
      intoLevel,
      streak: streakInfo.streak,
      freezesBanked: streakInfo.freezesBanked,
      completedDays,
      nextDay: nextIncomplete ? nextIncomplete.day : 101,
      dayMeta: (day: number) => ALL_DAYS[day - 1],
      markLessonDone: (day: number) =>
        update((prev) => {
          const dp = getDay(prev, day);
          if (dp.lessonDone) return prev;
          return {
            ...prev,
            days: { ...prev.days, [String(day)]: { ...dp, lessonDone: true } },
          };
        }),
      recordAttempt: (day: number, kind: ExerciseKind, passed: boolean) =>
        update((prev) =>
          withExercise(prev, day, kind, (ex) => ({
            ...ex,
            attempts: ex.attempts + 1,
            // Once passed, the exercise stays passed.
            passed: ex.passed || passed,
          })),
        ),
      useHint: (day: number, kind: ExerciseKind) =>
        update((prev) =>
          withExercise(prev, day, kind, (ex) => ({
            ...ex,
            hintsUsed: Math.min(3, ex.hintsUsed + 1),
          })),
        ),
      viewSolution: (day: number, kind: ExerciseKind) =>
        update((prev) =>
          withExercise(prev, day, kind, (ex) => ({ ...ex, solutionViewed: true })),
        ),
      recordQuiz: (day: number, score: number) =>
        update((prev) => {
          const dp = getDay(prev, day);
          const prevQuiz = dp.quiz ?? { attempts: 0, best: 0, passed: false };
          const best = Math.max(prevQuiz.best, score);
          return {
            ...prev,
            days: {
              ...prev.days,
              [String(day)]: {
                ...dp,
                quiz: {
                  attempts: prevQuiz.attempts + 1,
                  best,
                  passed: prevQuiz.passed || best >= 4,
                },
              },
            },
          };
        }),
      saveDraft: (key: string, code: string) =>
        update((prev) => ({ ...prev, drafts: { ...prev.drafts, [key]: code } })),
      replaceAll: (next: ProgressState) => update(() => next),
      resetAll: () =>
        update(() => {
          localProgressStore.reset();
          return emptyProgress();
        }),
    };
  }, [state, update]);

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
