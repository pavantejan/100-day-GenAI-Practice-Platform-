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
 * Solo v1 note: exam and capstone days cannot be completed yet (no exam
 * engine, no peer review), so they are skipped in the sequence rather
 * than counted as gaps. The full rule applies them when they are built.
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
  return isDayComplete(days[String(meta.day)]);
}

export function computeStreak(days: Record<string, DayProgress>, metas: DayMeta[]): StreakResult {
  const sequence = metas
    .filter((m) => m.kind === "content" || m.kind === "buffer")
    .sort((a, b) => a.day - b.day);

  // Freezes: 1 per week, earned by completing all non-buffer program days
  // that week; max 1 banked. A program week is 5 consecutive day numbers.
  // A week containing exam/capstone days cannot be earned in solo v1,
  // because those days are not completable yet.
  let freezesEarned = 0;
  for (let start = 1; start <= 100; start += 5) {
    const week = metas.filter((m) => m.day >= start && m.day < start + 5);
    const required = week.filter((m) => m.kind !== "buffer");
    if (required.length === 0) continue;
    const complete = required.every((m) => {
      if (m.kind === "content") return isDayComplete(days[String(m.day)]);
      // exam / capstone: not completable in solo v1
      return false;
    });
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
