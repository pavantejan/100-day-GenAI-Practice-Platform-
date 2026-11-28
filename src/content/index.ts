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
import { day11 } from "./day11";
import { day12 } from "./day12";
import { day13 } from "./day13";
import { day14 } from "./day14";
import { day15 } from "./day15";
import { day16 } from "./day16";
import { day17 } from "./day17";
import { day18 } from "./day18";
import { day19 } from "./day19";
import { day21 } from "./day21";
import { day22 } from "./day22";
import { day23 } from "./day23";
import { day24 } from "./day24";
import { day25 } from "./day25";
import { day26 } from "./day26";
import { day27 } from "./day27";
import { day28 } from "./day28";
import { day29 } from "./day29";
import { day30 } from "./day30";
import { day31 } from "./day31";
import { day32 } from "./day32";
import { day33 } from "./day33";
import { day34 } from "./day34";
import { day35 } from "./day35";
import { day36 } from "./day36";
import { day37 } from "./day37";
import { day38 } from "./day38";
import { day39 } from "./day39";
import { day41 } from "./day41";
import { day42 } from "./day42";
import { day43 } from "./day43";
import { day44 } from "./day44";
import { day45 } from "./day45";
import { day46 } from "./day46";
import { day47 } from "./day47";
import { day48 } from "./day48";
import { day49 } from "./day49";
import { day50 } from "./day50";
import { day51 } from "./day51";
import { day52 } from "./day52";
import { day53 } from "./day53";
import { day54 } from "./day54";
import { day55 } from "./day55";
import { day56 } from "./day56";
import { day57 } from "./day57";
import { day58 } from "./day58";
import { day59 } from "./day59";
import { day61 } from "./day61";
import { day62 } from "./day62";
import { day63 } from "./day63";
import { day64 } from "./day64";
import { day65 } from "./day65";
import { day66 } from "./day66";
import { day67 } from "./day67";
import { day68 } from "./day68";
import { day69 } from "./day69";
import { day70 } from "./day70";
import { day71 } from "./day71";
import { day72 } from "./day72";
import { day73 } from "./day73";
import { day74 } from "./day74";
import { day75 } from "./day75";
import { day76 } from "./day76";
import { day77 } from "./day77";
import { day78 } from "./day78";
import { day79 } from "./day79";
import { day81 } from "./day81";
import { day82 } from "./day82";
import { day83 } from "./day83";
import { day84 } from "./day84";
import { day85 } from "./day85";
import { day86 } from "./day86";
import { day87 } from "./day87";
import { day88 } from "./day88";
import { day89 } from "./day89";
import { day90 } from "./day90";
import { day91 } from "./day91";
import { day92 } from "./day92";
import { day93 } from "./day93";
import { day94 } from "./day94";
import { day95 } from "./day95";
import { day96 } from "./day96";
import { day97 } from "./day97";
import { day98 } from "./day98";
import { day99 } from "./day99";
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
import { iday11 } from "./interview/day11";
import { iday12 } from "./interview/day12";
import { iday13 } from "./interview/day13";
import { iday14 } from "./interview/day14";
import { iday15 } from "./interview/day15";
import { iday16 } from "./interview/day16";
import { iday17 } from "./interview/day17";
import { iday18 } from "./interview/day18";
import { iday19 } from "./interview/day19";
import { iday21 } from "./interview/day21";
import { iday22 } from "./interview/day22";
import { iday23 } from "./interview/day23";
import { iday24 } from "./interview/day24";
import { iday25 } from "./interview/day25";
import { iday26 } from "./interview/day26";
import { iday27 } from "./interview/day27";
import { iday28 } from "./interview/day28";
import { iday29 } from "./interview/day29";
import { iday30 } from "./interview/day30";
import { iday31 } from "./interview/day31";
import { iday32 } from "./interview/day32";
import { iday33 } from "./interview/day33";
import { iday34 } from "./interview/day34";
import { iday35 } from "./interview/day35";
import { iday36 } from "./interview/day36";
import { iday37 } from "./interview/day37";
import { iday38 } from "./interview/day38";
import { iday39 } from "./interview/day39";
import { iday41 } from "./interview/day41";
import { iday42 } from "./interview/day42";
import { iday43 } from "./interview/day43";
import { iday44 } from "./interview/day44";
import { iday45 } from "./interview/day45";
import { iday46 } from "./interview/day46";
import { iday47 } from "./interview/day47";
import { iday48 } from "./interview/day48";
import { iday49 } from "./interview/day49";
import { iday50 } from "./interview/day50";
import { iday51 } from "./interview/day51";
import { iday52 } from "./interview/day52";
import { iday53 } from "./interview/day53";
import { iday54 } from "./interview/day54";
import { iday55 } from "./interview/day55";
import { iday56 } from "./interview/day56";
import { iday57 } from "./interview/day57";
import { iday58 } from "./interview/day58";
import { iday59 } from "./interview/day59";
import { iday61 } from "./interview/day61";
import { iday62 } from "./interview/day62";
import { iday63 } from "./interview/day63";
import { iday64 } from "./interview/day64";
import { iday65 } from "./interview/day65";
import { iday66 } from "./interview/day66";
import { iday67 } from "./interview/day67";
import { iday68 } from "./interview/day68";
import { iday69 } from "./interview/day69";
import { iday70 } from "./interview/day70";
import { iday71 } from "./interview/day71";
import { iday72 } from "./interview/day72";
import { iday73 } from "./interview/day73";
import { iday74 } from "./interview/day74";
import { iday75 } from "./interview/day75";
import { iday76 } from "./interview/day76";
import { iday77 } from "./interview/day77";
import { iday78 } from "./interview/day78";
import { iday79 } from "./interview/day79";
import { iday81 } from "./interview/day81";
import { iday82 } from "./interview/day82";
import { iday83 } from "./interview/day83";
import { iday84 } from "./interview/day84";
import { iday85 } from "./interview/day85";
import { iday86 } from "./interview/day86";
import { iday87 } from "./interview/day87";
import { iday88 } from "./interview/day88";
import { iday89 } from "./interview/day89";
import { iday90 } from "./interview/day90";
import { iday91 } from "./interview/day91";
import { iday92 } from "./interview/day92";
import { iday93 } from "./interview/day93";
import { iday94 } from "./interview/day94";
import { iday95 } from "./interview/day95";
import { iday96 } from "./interview/day96";
import { iday97 } from "./interview/day97";
import { iday98 } from "./interview/day98";
import { iday99 } from "./interview/day99";

/** Full content per track. All 100 days have full content except buffer days (20, 40, 60, 80, 100), which are outline-only by design. */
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
    11: day11,
    12: day12,
    13: day13,
    14: day14,
    15: day15,
    16: day16,
    17: day17,
    18: day18,
    19: day19,
    21: day21,
    22: day22,
    23: day23,
    24: day24,
    25: day25,
    26: day26,
    27: day27,
    28: day28,
    29: day29,
    30: day30,
    31: day31,
    32: day32,
    33: day33,
    34: day34,
    35: day35,
    36: day36,
    37: day37,
    38: day38,
    39: day39,
    41: day41,
    42: day42,
    43: day43,
    44: day44,
    45: day45,
    46: day46,
    47: day47,
    48: day48,
    49: day49,
    50: day50,
    51: day51,
    52: day52,
    53: day53,
    54: day54,
    55: day55,
    56: day56,
    57: day57,
    58: day58,
    59: day59,
    61: day61,
    62: day62,
    63: day63,
    64: day64,
    65: day65,
    66: day66,
    67: day67,
    68: day68,
    69: day69,
    70: day70,
    71: day71,
    72: day72,
    73: day73,
    74: day74,
    75: day75,
    76: day76,
    77: day77,
    78: day78,
    79: day79,
    81: day81,
    82: day82,
    83: day83,
    84: day84,
    85: day85,
    86: day86,
    87: day87,
    88: day88,
    89: day89,
    90: day90,
    91: day91,
    92: day92,
    93: day93,
    94: day94,
    95: day95,
    96: day96,
    97: day97,
    98: day98,
    99: day99,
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
    11: iday11,
    12: iday12,
    13: iday13,
    14: iday14,
    15: iday15,
    16: iday16,
    17: iday17,
    18: iday18,
    19: iday19,
    21: iday21,
    22: iday22,
    23: iday23,
    24: iday24,
    25: iday25,
    26: iday26,
    27: iday27,
    28: iday28,
    29: iday29,
    30: iday30,
    31: iday31,
    32: iday32,
    33: iday33,
    34: iday34,
    35: iday35,
    36: iday36,
    37: iday37,
    38: iday38,
    39: iday39,
    41: iday41,
    42: iday42,
    43: iday43,
    44: iday44,
    45: iday45,
    46: iday46,
    47: iday47,
    48: iday48,
    49: iday49,
    50: iday50,
    51: iday51,
    52: iday52,
    53: iday53,
    54: iday54,
    55: iday55,
    56: iday56,
    57: iday57,
    58: iday58,
    59: iday59,
    61: iday61,
    62: iday62,
    63: iday63,
    64: iday64,
    65: iday65,
    66: iday66,
    67: iday67,
    68: iday68,
    69: iday69,
    70: iday70,
    71: iday71,
    72: iday72,
    73: iday73,
    74: iday74,
    75: iday75,
    76: iday76,
    77: iday77,
    78: iday78,
    79: iday79,
    81: iday81,
    82: iday82,
    83: iday83,
    84: iday84,
    85: iday85,
    86: iday86,
    87: iday87,
    88: iday88,
    89: iday89,
    90: iday90,
    91: iday91,
    92: iday92,
    93: iday93,
    94: iday94,
    95: iday95,
    96: iday96,
    97: iday97,
    98: iday98,
    99: iday99,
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
