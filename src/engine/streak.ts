import { isDayComplete } from "./rules";
import type { DayMeta } from "../content/types";
import type { DayProgress } from "../progress/types";

/**
 * Streaks — plan-v3 §5.
 * A streak counts consecutive completed *program days* in day order.
 * Buffer days count automatically. Weekends are not program days and
 * never break a streak, because the sequence is day order, not calendar
 * days — Friday to Monday is not a gap.
 *
 * The caller passes the days record to count from. With two tracks, the
 * caller merges them: a program day counts when it is complete in
 * either track (see ProgressContext).
 *
 * Exam and capstone days complete under the full rule (outline §3b):
 * exam on a passed quiz, capstone when the learner marks the build done.
 * Buffer days count automatically and never block.
 */

export interface StreakResult {
  streak: number;
  freezesEarned: number;
  freezesUsed: number;
  freezesBanked: number;
}

function isDone(days: Record<string, DayProgress>, meta: DayMeta): boolean {
  // Buffer days never block: they count automatically.
  if (meta.kind === "buffer") return true;
  return isDayComplete(days[String(meta.day)], meta.kind);
}

export function computeStreak(days: Record<string, DayProgress>, metas: DayMeta[]): StreakResult {
  // Every program day is in the sequence; buffer days count automatically
  // via isDone, exam/capstone days under the full completion rule.
  const sequence = [...metas].sort((a, b) => a.day - b.day);

  // Freezes: 1 per week, earned by completing all non-buffer program days
  // that week; max 1 banked. A program week is 5 consecutive day numbers.
  let freezesEarned = 0;
  for (let start = 1; start <= 100; start += 5) {
    const week = metas.filter((m) => m.day >= start && m.day < start + 5);
    const required = week.filter((m) => m.kind !== "buffer");
    if (required.length === 0) continue;
    const complete = required.every((m) => isDayComplete(days[String(m.day)], m.kind));
    if (complete) freezesEarned += 1;
  }
  // Max 1 banked at a time.
  freezesEarned = Math.min(freezesEarned, 1);

  // Walk backwards from the latest completed program day.
  const doneDays = sequence.filter((m) => isDone(days, m)).map((m) => m.day);
  if (doneDays.length === 0) {
    return { streak: 0, freezesEarned, freezesUsed: 0, freezesBanked: freezesEarned };
  }
  const latest = doneDays[doneDays.length - 1];
  const upto = sequence.filter((m) => m.day <= latest);

  let streak = 0;
  let freezesUsed = 0;
  for (let i = upto.length - 1; i >= 0; i -= 1) {
    const meta = upto[i];
    if (isDone(days, meta)) {
      streak += 1;
      continue;
    }
    // First missed program day: a banked freeze covers it.
    if (freezesUsed < freezesEarned) {
      freezesUsed += 1;
      streak += 1;
      continue;
    }
    break;
  }

  return {
    streak,
    freezesEarned,
    freezesUsed,
    freezesBanked: Math.max(0, freezesEarned - freezesUsed),
  };
}
