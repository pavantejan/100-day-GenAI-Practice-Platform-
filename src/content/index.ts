import type { DayContent, DayMeta } from "./types";
import type { TrackId, TrackPhase } from "./tracks";
import { TRACKS } from "./tracks";
import { day01 } from "./day01";
import { day02 } from "./day02";
import { day03 } from "./day03";
import { day04 } from "./day04";
import { day05 } from "./day05";
import { day06 } from "./day06";
import { day07 } from "./day07";
import { day08 } from "./day08";
import { day09 } from "./day09";
import { day10 } from "./day10";
import { iday01 } from "./interview/day01";
import { iday02 } from "./interview/day02";
import { iday03 } from "./interview/day03";
import { iday04 } from "./interview/day04";
import { iday05 } from "./interview/day05";
import { iday06 } from "./interview/day06";
import { iday07 } from "./interview/day07";
import { iday08 } from "./interview/day08";
import { iday09 } from "./interview/day09";
import { iday10 } from "./interview/day10";

/** Full content per track. Days 11–100 are outline-only in both tracks. */
const FULL_DAYS: Record<TrackId, Record<number, DayContent>> = {
  genai: {
    1: day01,
    2: day02,
    3: day03,
    4: day04,
    5: day05,
    6: day06,
    7: day07,
    8: day08,
    9: day09,
    10: day10,
  },
  interview: {
    1: iday01,
    2: iday02,
    3: iday03,
    4: iday04,
    5: iday05,
    6: iday06,
    7: iday07,
    8: iday08,
    9: iday09,
    10: iday10,
  },
};

/** Full content for a track's day, or null when only the outline entry exists. */
export function getDay(track: TrackId, day: number): DayContent | null {
  return FULL_DAYS[track][day] ?? null;
}

/** True when a track's day has full lesson + challenge + bug hunt + quiz. */
export function hasFullContent(track: TrackId, day: number): boolean {
  return day in FULL_DAYS[track];
}

/** Outline metadata for every day of a track, 1-100. */
export function getDayMeta(track: TrackId, day: number): DayMeta | undefined {
  return TRACKS[track].days.find((d) => d.day === day);
}

/** Days with full content in a track, in order. */
export function fullContentDays(track: TrackId): number[] {
  return Object.keys(FULL_DAYS[track])
    .map(Number)
    .sort((a, b) => a - b);
}

/** All 100 outline entries for a track, in order. */
export function trackDays(track: TrackId): DayMeta[] {
  return TRACKS[track].days;
}

/** The five phases of a track. */
export function trackPhases(track: TrackId): readonly TrackPhase[] {
  return TRACKS[track].phases;
}
