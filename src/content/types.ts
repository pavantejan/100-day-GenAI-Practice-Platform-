/**
 * Content model for the 100-day program.
 * Lessons, challenges, bug hunts and quizzes are data, not components,
 * so content can grow without touching the app shell.
 */

export type DayKind = "content" | "exam" | "capstone" | "buffer";

export interface TryItExample {
  /** short label shown above the example, e.g. "Count the pairs" */
  title: string;
  /** python code loaded into the editor */
  code: string;
  /** expected stdout, shown beside the editor for comparison */
  expectedOutput: string;
}

/**
 * One W3Schools-style lesson section: a single idea, a short text,
 * and 1–3 runnable examples. The lesson is the ordered list of sections.
 */
export interface LessonSection {
  heading: string;
  /** short markdown text, 2–4 paragraphs */
  text: string;
  examples: TryItExample[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  /** index into options */
  answer: number;
  explain: string;
}

export interface Exercise {
  title: string;
  /** short markdown brief shown above the editor */
  prompt: string;
  /** python code loaded into the editor */
  starter: string;
  /** reference solution, shown only after 3 failed attempts */
  solution: string;
  /**
   * python test script. Runs after the learner's code in the same
   * namespace. Prints `PASS: <name>` / `FAIL: <name> — <reason>` lines
   * and a final `RESULT: <passed>/<total> passed` line.
   */
  tests: string;
  /** hint 1, 2, 3 — cost 5, 10, 15 XP, deducted from the exercise's XP */
  hints: [string, string, string];
}

export interface DayContent {
  day: number;
  phase: number;
  kind: DayKind;
  title: string;
  concept: string;
  /** planned minutes for the day, from the outline (~80) */
  minutes: number;
  /** lesson as ordered sections (W3Schools-style: one idea each) */
  sections: LessonSection[];
  challenge?: Exercise;
  bugHunt?: Exercise;
  quiz?: QuizQuestion[];
  /** capstone brief, markdown — from the outline, no fake rubric */
  brief?: string;
}

/** One row of the 100-day index. Days 11–100 are real titles from the outline. */
export interface DayMeta {
  day: number;
  phase: number;
  kind: DayKind;
  title: string;
  concept: string;
}
