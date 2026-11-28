import type { DayContent, DayMeta } from "./types";
import { ALL_DAYS } from "./days";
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

const FULL_DAYS: Record<number, DayContent> = {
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
};

/** Full content for a day, or null when only the outline entry exists. */
export function getDay(day: number): DayContent | null {
  return FULL_DAYS[day] ?? null;
}

/** True when a day has full lesson + challenge + bug hunt + quiz. */
export function hasFullContent(day: number): boolean {
  return day in FULL_DAYS;
}

/** Outline metadata for every day, 1-100. */
export function getDayMeta(day: number): DayMeta | undefined {
  return ALL_DAYS.find((d) => d.day === day);
}

/** Days with full content, in order. */
export function fullContentDays(): number[] {
  return Object.keys(FULL_DAYS)
    .map(Number)
    .sort((a, b) => a - b);
}
