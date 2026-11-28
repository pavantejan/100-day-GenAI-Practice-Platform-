import type { DayContent } from "../types";

/**
 * Day 18 — Capstone 1 — design a URL shortener.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday18: DayContent = {
  day: 18,
  phase: 1,
  kind: "capstone",
  title: "Capstone 1 \u2014 design a URL shortener",
  concept: "Design doc and estimation",
  minutes: 80,
  brief: "Capstone 1 \u2014 design a URL shortener: a full design doc plus the back-of-the-envelope estimation, and a working Python simulator of the core. The shortener takes a long URL and returns a short code; visiting the code redirects to the original. Portfolio artifact #1.\n\nAcceptance criteria: the design doc covers requirements, API, data model, scale estimation, and trade-offs; the simulator generates short codes that are unique, reversible to the original URL, and collision-free across 10,000 generated codes; the estimation shows QPS, storage and bandwidth with peak multiples; the doc names what breaks first at 10x scale.",
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 1 is a URL shortener: a full design doc plus the back-of-the-envelope estimation, and a working Python simulator of the core. The shortener takes a long URL and returns a short code; visiting the code redirects to the original. This is portfolio artifact #1 — the first thing in the program that is a design, not an exercise.

Today is the design day. The method is the one from the whole phase: requirements first, then the API, then the data model, then the numbers, then the trade-offs. The simulator is the proof that the core works: code generation must be unique and reversible.

Acceptance criteria, written as tests that must pass: the design doc covers requirements, API, data model, scale estimation, and trade-offs; the simulator generates short codes that are unique, reversible to the original URL, and collision-free across 10,000 generated codes; the estimation shows QPS, storage and bandwidth with peak multiples; the doc names what breaks first at 10x scale.`,
      examples: [
        {
          title: "The shortener's shape",
          code: String.raw`# POST /shorten {url} -> {code}; GET /{code} -> 302 redirect
def shorten(url):
    return "abc123"  # placeholder — today you design the real one

print("POST /shorten ->", shorten("https://example.com/a/very/long/path"))
print("GET /abc123 -> 302 to the original")`,
          expectedOutput: "POST /shorten -> abc123\nGET /abc123 -> 302 to the original",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead — each milestone is a finished piece of the doc, not a half-written file.

1. **Requirements.** Functional: shorten a URL, redirect a code, custom aliases, expiry. Non-functional: 100M URLs a day, 100:1 read-to-write ratio, redirect under 100ms, codes never reused. Write down what is out of scope: analytics, user accounts, link editing.
2. **API and data model.** Two endpoints, the shape of each request and response, the status codes. One table: code, original URL, created_at, expiry. The code is the primary key; the URL is the value.
3. **Estimation.** 100M shortens a day is about 1,200 writes per second; reads at 100:1 are 120,000 per second. Storage: 100M rows a day at ~500 bytes is 50GB a day, 18TB a year — and that number is what drives the database choice.
4. **The simulator.** A Python class that generates a 6-character base-62 code from a counter, stores the mapping, and resolves it. Prove uniqueness across 10,000 codes and that every code resolves back to its URL.

Stop at the end of milestone 4 with a doc and a simulator that run. Tests and the demo are tomorrow.`,
      examples: [
      ],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A design doc with the five sections — requirements, API, data model, estimation, trade-offs — and a \`shortener.py\` simulator with its uniqueness test. Run it once yourself with 10,000 URLs and check the collision count is zero and every code resolves.

Do not add analytics, do not add user accounts, and do not build a web UI today. The capstone is judged on the acceptance criteria, and every extra feature is time taken from the tests and demo tomorrow.`,
      examples: [
      ],
    },
  ],
};
