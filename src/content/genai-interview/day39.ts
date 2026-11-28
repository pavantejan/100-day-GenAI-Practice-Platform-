import type { DayContent } from "../types";

/**
 * GenAI Interview Day 39 — Capstone 2 — incident post-mortem and one fixed drill.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday39: DayContent = {
  day: 39,
  phase: 2,
  kind: "capstone",
  title: "Capstone 2 — incident post-mortem and one fixed drill",
  concept: "The fixed drill, measured before and after",
  minutes: 80,
  brief: `Capstone 2, day 2 — the fixed drill, measured before and after: run the drill you fixed yesterday against the incident's numbers, before and after the fix. Report the metric that proves the fix: the hallucination rate back at baseline, the p95 back to 1.4s, the cost per request back to the old level, the probe overlap back above 0.7, zero PII findings, no category regressed, zero injections through, the loop stopping at the third repeat. Deliverable: the before/after table plus a one-page note on what the numbers prove and what is still unproven.`,
  sections: [
    {
      heading: "What you are measuring today",
      text: `Capstone 2, day 2 — the fixed drill, measured before and after: run the drill you fixed yesterday against the incident's numbers, before and after the fix. Report the metric that proves the fix: the hallucination rate back at baseline, the p95 back to 1.4s, the cost per request back to the old level, the probe overlap back above 0.7, zero PII findings, no category regressed, zero injections through, the loop stopping at the third repeat. Deliverable: the before/after table plus a one-page note on what the numbers prove and what is still unproven.

Today is the measurement day. Yesterday's drill is the instrument; today's numbers are the proof. Run it against the incident's before numbers and after numbers, on the same inputs, and write the table: metric, before, after, threshold, pass or fail. A fix without a before/after table is a claim; with the table, it is evidence.`,
      examples: [
        {
          title: "The before/after table",
          code: String.raw`ROWS = [("hallucination rate", "13%", "4%", "< 5%"), ("p95 latency", "2.9s", "1.4s", "< 1.5s")]
for metric, before, after, threshold in ROWS:
    print(metric, "| before:", before, "| after:", after, "| bar:", threshold)`,
          expectedOutput: "hallucination rate | before: 13% | after: 4% | bar: < 5%\np95 latency | before: 2.9s | after: 1.4s | bar: < 1.5s",
        }
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order.

1. **The before numbers.** Write down the incident's metric before the fix, from the post-mortem — the rate, the latency, the cost, the overlap, the findings count. If the post-mortem does not have the number, go back and add it; a fix cannot be measured against a number that was never written down.
2. **Run the drill.** Execute the fixed drill on the before inputs and the after inputs. Record the outputs exactly as the drill reports them — no rounding to make them look better.
3. **The table.** One row per metric: before, after, the threshold it must meet, pass or fail. A row that fails is not a disaster — it is the next action item, written down honestly.
4. **The note.** One page: what the numbers prove, what they do not prove, and what you would still watch for a week. A fix that is proven on one metric and unproven on another is a partial fix, and the note must say so.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `The before/after table and the one-page note, alongside yesterday's post-mortem and drill. The pass bar: every metric in the table meets its threshold, and the note names what is still unproven.

If a metric still fails, do not hide it and do not re-run the drill until it passes. Write the failing row down, name the next fix, and carry it into Phase 3 — the mocks in days 41–45 will ask you to defend a fix under pressure, and an honest failing row is better preparation than a polished passing one.`,
      examples: [],
    },
  ],
};
