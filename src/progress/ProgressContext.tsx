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
import { loadActiveTrack, localProgressStore, saveActiveTrack } from "./localStore";
import { computeStreak } from "../engine/streak";
import { isDayComplete, levelFor, totalXp } from "../engine/rules";
import { TRACKS } from "../content/tracks";
import type { TrackId } from "../content/tracks";
import type { DayMeta } from "../content/types";

export type ExerciseKind = "challenge" | "bugHunt";

interface ProgressApi {
  state: ProgressState;
  /** the track the UI is showing; routes resolve against it */
  activeTrack: TrackId;
  setActiveTrack: (track: TrackId) => void;
  /** active track's per-day records (state.tracks holds both tracks) */
  days: Record<string, DayProgress>;
  drafts: Record<string, string>;
  /** total XP, global across both tracks */
  xp: number;
  level: number;
  intoLevel: number;
  /** merged streak: a program day counts when it is complete in either track */
  streak: number;
  freezesBanked: number;
  /** completed non-buffer days, both tracks together (0–190) */
  completedDays: number;
  completedDaysByTrack: Record<TrackId, number>;
  /** first incomplete non-buffer day in the active track (1–100), or 101 when done */
  nextDay: number;
  nextDayByTrack: Record<TrackId, number>;
  dayMeta: (day: number) => DayMeta;
  markLessonDone: (day: number) => void;
  /** Solo capstone completion: learner marks the build done once it runs and its tests pass. */
  markCapstoneDone: (day: number) => void;
  recordAttempt: (day: number, kind: ExerciseKind, passed: boolean) => void;
  useHint: (day: number, kind: ExerciseKind) => void;
  viewSolution: (day: number, kind: ExerciseKind) => void;
  recordQuiz: (day: number, score: number) => void;
  saveDraft: (key: string, code: string) => void;
  replaceAll: (state: ProgressState) => void;
  resetAll: () => void;
}

const ProgressContext = createContext<ProgressApi | null>(null);

function getDay(
  state: ProgressState,
  track: TrackId,
  day: number,
): DayProgress {
  return state.tracks[track].days[String(day)] ?? { lessonDone: false };
}

function withExercise(
  state: ProgressState,
  track: TrackId,
  day: number,
  kind: ExerciseKind,
  fn: (ex: ExerciseProgress) => ExerciseProgress,
): ProgressState {
  const dp = getDay(state, track, day);
  const prev = dp[kind] ?? emptyExercise();
  const next = fn(prev);
  const trackState = state.tracks[track];
  return {
    ...state,
    tracks: {
      ...state.tracks,
      [track]: {
        ...trackState,
        days: { ...trackState.days, [String(day)]: { ...dp, [kind]: next } },
      },
    },
  };
}

/** Merge two tracks' day records for the streak: a day counts when it is complete in either track. */
function mergedDays(state: ProgressState): Record<string, DayProgress> {
  const merged: Record<string, DayProgress> = {};
  for (let day = 1; day <= 100; day += 1) {
    const key = String(day);
    const kind = TRACKS.genai.days[day - 1].kind;
    const g = state.tracks.genai.days[key];
    const i = state.tracks.interview.days[key];
    if (isDayComplete(g, kind)) merged[key] = g;
    else if (isDayComplete(i, kind)) merged[key] = i;
    else if (g ?? i) merged[key] = (g ?? i) as DayProgress;
  }
  return merged;
}

function countCompleted(
  state: ProgressState,
  track: TrackId,
): number {
  return TRACKS[track].days.filter(
    (m) => m.kind !== "buffer" && isDayComplete(state.tracks[track].days[String(m.day)], m.kind),
  ).length;
}

function nextIncomplete(state: ProgressState, track: TrackId): number {
  const found = TRACKS[track].days.find(
    (m) => m.kind !== "buffer" && !isDayComplete(state.tracks[track].days[String(m.day)], m.kind),
  );
  return found ? found.day : 101;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => localProgressStore.load());
  const stateRef = useRef(state);
  const [activeTrack, setActiveTrackState] = useState<TrackId>(() => loadActiveTrack());
  const trackRef = useRef(activeTrack);

  const update = useCallback((fn: (prev: ProgressState) => ProgressState) => {
    const next = fn(stateRef.current);
    stateRef.current = next;
    localProgressStore.save(next);
    setState(next);
  }, []);

  const setActiveTrack = useCallback((track: TrackId) => {
    trackRef.current = track;
    saveActiveTrack(track);
    setActiveTrackState(track);
  }, []);

  const api = useMemo<ProgressApi>(() => {
    const xp = totalXp(state.tracks.genai.days, "genai") + totalXp(state.tracks.interview.days, "interview");
    const { level, intoLevel } = levelFor(xp);
    // Both tracks share the same day structure (content 1–16, exam 17,
    // capstone 18–19, buffer 20 per phase), so the genai metas define
    // the program-day sequence for the merged streak.
    const streakInfo = computeStreak(mergedDays(state), TRACKS.genai.days);
    const completedDaysByTrack: Record<TrackId, number> = {
      genai: countCompleted(state, "genai"),
      interview: countCompleted(state, "interview"),
    };
    const nextDayByTrack: Record<TrackId, number> = {
      genai: nextIncomplete(state, "genai"),
      interview: nextIncomplete(state, "interview"),
    };
    // activeTrack is a useMemo dependency, so this recomputes on switch.
    // Mutators below use trackRef instead: they run outside render and
    // must see the latest track even before a re-render.
    const track = activeTrack;
    return {
      state,
      activeTrack: track,
      setActiveTrack,
      days: state.tracks[track].days,
      drafts: state.tracks[track].drafts,
      xp,
      level,
      intoLevel,
      streak: streakInfo.streak,
      freezesBanked: streakInfo.freezesBanked,
      completedDays: completedDaysByTrack.genai + completedDaysByTrack.interview,
      completedDaysByTrack,
      nextDay: nextDayByTrack[track],
      nextDayByTrack,
      dayMeta: (day: number) => TRACKS[track].days[day - 1],
      markLessonDone: (day: number) =>
        update((prev) => {
          const t = trackRef.current;
          const dp = getDay(prev, t, day);
          if (dp.lessonDone) return prev;
          const trackState = prev.tracks[t];
          return {
            ...prev,
            tracks: {
              ...prev.tracks,
              [t]: {
                ...trackState,
                days: { ...trackState.days, [String(day)]: { ...dp, lessonDone: true } },
              },
            },
          };
        }),
      markCapstoneDone: (day: number) =>
        update((prev) => {
          const t = trackRef.current;
          const dp = getDay(prev, t, day);
          if (dp.capstoneDone) return prev;
          const trackState = prev.tracks[t];
          return {
            ...prev,
            tracks: {
              ...prev.tracks,
              [t]: {
                ...trackState,
                days: { ...trackState.days, [String(day)]: { ...dp, capstoneDone: true } },
              },
            },
          };
        }),
      recordAttempt: (day: number, kind: ExerciseKind, passed: boolean) =>
        update((prev) =>
          withExercise(prev, trackRef.current, day, kind, (ex) => ({
            ...ex,
            attempts: ex.attempts + 1,
            // Once passed, the exercise stays passed.
            passed: ex.passed || passed,
          })),
        ),
      useHint: (day: number, kind: ExerciseKind) =>
        update((prev) =>
          withExercise(prev, trackRef.current, day, kind, (ex) => ({
            ...ex,
            hintsUsed: Math.min(3, ex.hintsUsed + 1),
          })),
        ),
      viewSolution: (day: number, kind: ExerciseKind) =>
        update((prev) =>
          withExercise(prev, trackRef.current, day, kind, (ex) => ({ ...ex, solutionViewed: true })),
        ),
      recordQuiz: (day: number, score: number) =>
        update((prev) => {
          const t = trackRef.current;
          const dp = getDay(prev, t, day);
          const prevQuiz = dp.quiz ?? { attempts: 0, best: 0, passed: false };
          const best = Math.max(prevQuiz.best, score);
          const trackState = prev.tracks[t];
          return {
            ...prev,
            tracks: {
              ...prev.tracks,
              [t]: {
                ...trackState,
                days: {
                  ...trackState.days,
                  [String(day)]: {
                    ...dp,
                    quiz: {
                      attempts: prevQuiz.attempts + 1,
                      best,
                      passed: prevQuiz.passed || best >= 4,
                    },
                  },
                },
              },
            },
          };
        }),
      saveDraft: (key: string, code: string) =>
        update((prev) => {
          const t = trackRef.current;
          const trackState = prev.tracks[t];
          return {
            ...prev,
            tracks: {
              ...prev.tracks,
              [t]: { ...trackState, drafts: { ...trackState.drafts, [key]: code } },
            },
          };
        }),
      replaceAll: (next: ProgressState) => update(() => next),
      resetAll: () =>
        update(() => {
          localProgressStore.reset();
          return emptyProgress();
        }),
    };
  }, [state, update, setActiveTrack, activeTrack]);

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
