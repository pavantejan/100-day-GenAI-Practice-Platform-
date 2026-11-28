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

import { sday01 } from "./sysdesign/day01";
import { sday02 } from "./sysdesign/day02";
import { sday03 } from "./sysdesign/day03";
import { sday04 } from "./sysdesign/day04";
import { sday05 } from "./sysdesign/day05";
import { sday06 } from "./sysdesign/day06";
import { sday07 } from "./sysdesign/day07";
import { sday08 } from "./sysdesign/day08";
import { sday09 } from "./sysdesign/day09";
import { sday10 } from "./sysdesign/day10";
import { sday11 } from "./sysdesign/day11";
import { sday12 } from "./sysdesign/day12";
import { sday13 } from "./sysdesign/day13";
import { sday14 } from "./sysdesign/day14";
import { sday15 } from "./sysdesign/day15";
import { sday16 } from "./sysdesign/day16";
import { sday17 } from "./sysdesign/day17";
import { sday18 } from "./sysdesign/day18";
import { sday19 } from "./sysdesign/day19";
import { sday21 } from "./sysdesign/day21";
import { sday22 } from "./sysdesign/day22";
import { sday23 } from "./sysdesign/day23";
import { sday24 } from "./sysdesign/day24";
import { sday25 } from "./sysdesign/day25";
import { sday26 } from "./sysdesign/day26";
import { sday27 } from "./sysdesign/day27";
import { sday28 } from "./sysdesign/day28";
import { sday29 } from "./sysdesign/day29";
import { sday30 } from "./sysdesign/day30";
import { sday31 } from "./sysdesign/day31";
import { sday32 } from "./sysdesign/day32";
import { sday33 } from "./sysdesign/day33";
import { sday34 } from "./sysdesign/day34";
import { sday35 } from "./sysdesign/day35";
import { sday36 } from "./sysdesign/day36";
import { sday37 } from "./sysdesign/day37";
import { sday38 } from "./sysdesign/day38";
import { sday39 } from "./sysdesign/day39";
import { sday41 } from "./sysdesign/day41";
import { sday42 } from "./sysdesign/day42";
import { sday43 } from "./sysdesign/day43";
import { sday44 } from "./sysdesign/day44";
import { sday45 } from "./sysdesign/day45";
import { sday46 } from "./sysdesign/day46";
import { sday47 } from "./sysdesign/day47";
import { sday48 } from "./sysdesign/day48";
import { sday49 } from "./sysdesign/day49";
import { sday50 } from "./sysdesign/day50";
import { sday51 } from "./sysdesign/day51";
import { sday52 } from "./sysdesign/day52";
import { sday53 } from "./sysdesign/day53";
import { sday54 } from "./sysdesign/day54";
import { sday55 } from "./sysdesign/day55";
import { sday56 } from "./sysdesign/day56";
import { sday57 } from "./sysdesign/day57";
import { sday58 } from "./sysdesign/day58";
import { sday59 } from "./sysdesign/day59";
import { sday61 } from "./sysdesign/day61";
import { sday62 } from "./sysdesign/day62";
import { sday63 } from "./sysdesign/day63";
import { sday64 } from "./sysdesign/day64";
import { sday65 } from "./sysdesign/day65";
import { sday66 } from "./sysdesign/day66";
import { sday67 } from "./sysdesign/day67";
import { sday68 } from "./sysdesign/day68";
import { sday69 } from "./sysdesign/day69";
import { sday70 } from "./sysdesign/day70";
import { sday71 } from "./sysdesign/day71";
import { sday72 } from "./sysdesign/day72";
import { sday73 } from "./sysdesign/day73";
import { sday74 } from "./sysdesign/day74";
import { sday75 } from "./sysdesign/day75";
import { sday76 } from "./sysdesign/day76";
import { sday77 } from "./sysdesign/day77";
import { sday78 } from "./sysdesign/day78";
import { sday79 } from "./sysdesign/day79";
import { sday81 } from "./sysdesign/day81";
import { sday82 } from "./sysdesign/day82";
import { sday83 } from "./sysdesign/day83";
import { sday84 } from "./sysdesign/day84";
import { sday85 } from "./sysdesign/day85";
import { sday86 } from "./sysdesign/day86";
import { sday87 } from "./sysdesign/day87";
import { sday88 } from "./sysdesign/day88";
import { sday89 } from "./sysdesign/day89";
import { sday90 } from "./sysdesign/day90";
import { sday91 } from "./sysdesign/day91";
import { sday92 } from "./sysdesign/day92";
import { sday93 } from "./sysdesign/day93";
import { sday94 } from "./sysdesign/day94";
import { sday95 } from "./sysdesign/day95";
import { sday96 } from "./sysdesign/day96";
import { sday97 } from "./sysdesign/day97";
import { sday98 } from "./sysdesign/day98";
import { sday99 } from "./sysdesign/day99";
import { gday01 } from "./genai-interview/day01";
import { gday02 } from "./genai-interview/day02";
import { gday03 } from "./genai-interview/day03";
import { gday04 } from "./genai-interview/day04";
import { gday05 } from "./genai-interview/day05";
import { gday06 } from "./genai-interview/day06";
import { gday07 } from "./genai-interview/day07";
import { gday08 } from "./genai-interview/day08";
import { gday09 } from "./genai-interview/day09";
import { gday10 } from "./genai-interview/day10";
import { gday11 } from "./genai-interview/day11";
import { gday12 } from "./genai-interview/day12";
import { gday13 } from "./genai-interview/day13";
import { gday14 } from "./genai-interview/day14";
import { gday15 } from "./genai-interview/day15";
import { gday16 } from "./genai-interview/day16";
import { gday17 } from "./genai-interview/day17";
import { gday18 } from "./genai-interview/day18";
import { gday19 } from "./genai-interview/day19";
import { gday21 } from "./genai-interview/day21";
import { gday22 } from "./genai-interview/day22";
import { gday23 } from "./genai-interview/day23";
import { gday24 } from "./genai-interview/day24";
import { gday25 } from "./genai-interview/day25";
import { gday26 } from "./genai-interview/day26";
import { gday27 } from "./genai-interview/day27";
import { gday28 } from "./genai-interview/day28";
import { gday29 } from "./genai-interview/day29";
import { gday30 } from "./genai-interview/day30";
import { gday31 } from "./genai-interview/day31";
import { gday32 } from "./genai-interview/day32";
import { gday33 } from "./genai-interview/day33";
import { gday34 } from "./genai-interview/day34";
import { gday35 } from "./genai-interview/day35";
import { gday36 } from "./genai-interview/day36";
import { gday37 } from "./genai-interview/day37";
import { gday38 } from "./genai-interview/day38";
import { gday39 } from "./genai-interview/day39";
import { gday41 } from "./genai-interview/day41";
import { gday42 } from "./genai-interview/day42";
import { gday43 } from "./genai-interview/day43";
import { gday44 } from "./genai-interview/day44";
import { gday45 } from "./genai-interview/day45";
import { gday46 } from "./genai-interview/day46";
import { gday47 } from "./genai-interview/day47";
import { gday48 } from "./genai-interview/day48";
import { gday49 } from "./genai-interview/day49";
import { gday50 } from "./genai-interview/day50";
import { gday51 } from "./genai-interview/day51";
import { gday52 } from "./genai-interview/day52";
import { gday53 } from "./genai-interview/day53";
import { gday54 } from "./genai-interview/day54";
import { gday55 } from "./genai-interview/day55";
import { gday56 } from "./genai-interview/day56";
import { gday57 } from "./genai-interview/day57";
import { gday58 } from "./genai-interview/day58";
import { gday59 } from "./genai-interview/day59";
import { gday61 } from "./genai-interview/day61";
import { gday62 } from "./genai-interview/day62";
import { gday63 } from "./genai-interview/day63";
import { gday64 } from "./genai-interview/day64";
import { gday65 } from "./genai-interview/day65";
import { gday66 } from "./genai-interview/day66";
import { gday67 } from "./genai-interview/day67";
import { gday68 } from "./genai-interview/day68";
import { gday69 } from "./genai-interview/day69";
import { gday70 } from "./genai-interview/day70";
import { gday71 } from "./genai-interview/day71";
import { gday72 } from "./genai-interview/day72";
import { gday73 } from "./genai-interview/day73";
import { gday74 } from "./genai-interview/day74";
import { gday75 } from "./genai-interview/day75";
import { gday76 } from "./genai-interview/day76";
import { gday77 } from "./genai-interview/day77";
import { gday78 } from "./genai-interview/day78";
import { gday79 } from "./genai-interview/day79";

/** Full content per track. All days have full content except buffer days (20, 40, 60, 80, 100 — and 20/40/60/80 for the 80-day GenAI Interview track), which are outline-only by design. */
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
  sysdesign: {
    1: sday01,
    2: sday02,
    3: sday03,
    4: sday04,
    5: sday05,
    6: sday06,
    7: sday07,
    8: sday08,
    9: sday09,
    10: sday10,
    11: sday11,
    12: sday12,
    13: sday13,
    14: sday14,
    15: sday15,
    16: sday16,
    17: sday17,
    18: sday18,
    19: sday19,
    21: sday21,
    22: sday22,
    23: sday23,
    24: sday24,
    25: sday25,
    26: sday26,
    27: sday27,
    28: sday28,
    29: sday29,
    30: sday30,
    31: sday31,
    32: sday32,
    33: sday33,
    34: sday34,
    35: sday35,
    36: sday36,
    37: sday37,
    38: sday38,
    39: sday39,
    41: sday41,
    42: sday42,
    43: sday43,
    44: sday44,
    45: sday45,
    46: sday46,
    47: sday47,
    48: sday48,
    49: sday49,
    50: sday50,
    51: sday51,
    52: sday52,
    53: sday53,
    54: sday54,
    55: sday55,
    56: sday56,
    57: sday57,
    58: sday58,
    59: sday59,
    61: sday61,
    62: sday62,
    63: sday63,
    64: sday64,
    65: sday65,
    66: sday66,
    67: sday67,
    68: sday68,
    69: sday69,
    70: sday70,
    71: sday71,
    72: sday72,
    73: sday73,
    74: sday74,
    75: sday75,
    76: sday76,
    77: sday77,
    78: sday78,
    79: sday79,
    81: sday81,
    82: sday82,
    83: sday83,
    84: sday84,
    85: sday85,
    86: sday86,
    87: sday87,
    88: sday88,
    89: sday89,
    90: sday90,
    91: sday91,
    92: sday92,
    93: sday93,
    94: sday94,
    95: sday95,
    96: sday96,
    97: sday97,
    98: sday98,
    99: sday99,
  },
  "genai-interview": {
    1: gday01,
    2: gday02,
    3: gday03,
    4: gday04,
    5: gday05,
    6: gday06,
    7: gday07,
    8: gday08,
    9: gday09,
    10: gday10,
    11: gday11,
    12: gday12,
    13: gday13,
    14: gday14,
    15: gday15,
    16: gday16,
    17: gday17,
    18: gday18,
    19: gday19,
    21: gday21,
    22: gday22,
    23: gday23,
    24: gday24,
    25: gday25,
    26: gday26,
    27: gday27,
    28: gday28,
    29: gday29,
    30: gday30,
    31: gday31,
    32: gday32,
    33: gday33,
    34: gday34,
    35: gday35,
    36: gday36,
    37: gday37,
    38: gday38,
    39: gday39,
    41: gday41,
    42: gday42,
    43: gday43,
    44: gday44,
    45: gday45,
    46: gday46,
    47: gday47,
    48: gday48,
    49: gday49,
    50: gday50,
    51: gday51,
    52: gday52,
    53: gday53,
    54: gday54,
    55: gday55,
    56: gday56,
    57: gday57,
    58: gday58,
    59: gday59,
    61: gday61,
    62: gday62,
    63: gday63,
    64: gday64,
    65: gday65,
    66: gday66,
    67: gday67,
    68: gday68,
    69: gday69,
    70: gday70,
    71: gday71,
    72: gday72,
    73: gday73,
    74: gday74,
    75: gday75,
    76: gday76,
    77: gday77,
    78: gday78,
    79: gday79,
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
