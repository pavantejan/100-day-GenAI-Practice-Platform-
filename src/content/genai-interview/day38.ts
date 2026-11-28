import type { DayContent } from "../types";

/**
 * GenAI Interview Day 38 — Capstone 2 — incident post-mortem and one fixed drill.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday38: DayContent = {
  day: 38,
  phase: 2,
  kind: "capstone",
  title: "Capstone 2 — incident post-mortem and one fixed drill",
  concept: "Post-mortem write-up and the fix",
  minutes: 80,
  brief: `Capstone 2 — incident post-mortem and one fixed drill: pick one incident from days 21–28, write a full post-mortem (timeline, impact, root cause, what went well, what went badly, action items), and implement the fix as a working drill from days 29–36. The post-mortem must name the layer that failed and the evidence that proved it; the fix must be the drill that would have caught it. A pass is a post-mortem a teammate could act on without asking you a question, plus a drill whose tests all pass.`,
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 2 — incident post-mortem and one fixed drill: pick one incident from days 21–28, write a full post-mortem (timeline, impact, root cause, what went well, what went badly, action items), and implement the fix as a working drill from days 29–36. The post-mortem must name the layer that failed and the evidence that proved it; the fix must be the drill that would have caught it. A pass is a post-mortem a teammate could act on without asking you a question, plus a drill whose tests all pass.

Today is the write-up day. Choose the incident you found hardest — the hallucination spike, the latency regression, the cost blow-up, the retrieval drift, the PII leak, the eval regression, the injection, or the runaway agent — and reconstruct it as if it had happened to you in production. The timeline is the spine: when the alert fired, what the numbers showed, what you checked, what you contained, what you fixed. Every claim in the post-mortem needs its evidence attached: the rate, the trace, the before/after table.

Acceptance criteria: a post-mortem with a timeline, a quantified impact, a root cause named to the layer, and action items with owners; plus the drill you chose, implemented with passing tests. The measured before/after is tomorrow.`,
      examples: [
        {
          title: "The post-mortem skeleton",
          code: String.raw`SECTIONS = ["timeline", "impact", "root cause", "what went well", "what went badly", "action items"]
for i, section in enumerate(SECTIONS, start=1):
    print(str(i) + ".", section)`,
          expectedOutput: "1. timeline\n2. impact\n3. root cause\n4. what went well\n5. what went badly\n6. action items",
        }
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead.

1. **Pick the incident.** Choose one from days 21–28 — the one whose triage you would least want to do live. Write its one-sentence summary first; if you cannot summarise it in one sentence, you do not understand it yet.
2. **Timeline.** Reconstruct the incident hour by hour from the day's evidence: the alert, the numbers, the checks, the containment, the fix. A timeline without numbers is a story, not a post-mortem.
3. **Root cause to the layer.** Name the layer that failed — retrieval, model, prompt, pipeline, guardrail — and the evidence that proved it. "The model was bad" is not a root cause; "the re-index changed the chunking rule, and the probe overlap fell to 0.4" is.
4. **The drill.** Implement the fix as the matching drill from days 29–36 — the spike detector, the stage finder, the leak finder, the drift check, the PII scanner, the regression report, the injection classifier, or the loop guard — with its tests passing. The drill is the fix, in code.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A written post-mortem and a working drill with passing tests, saved together. The post-mortem must be readable by a teammate who was not in the incident: if they have to ask you what happened, it is not finished.

Do not polish the prose, do not add a second incident, and do not start the measurement work — that is tomorrow. The capstone is judged on the acceptance criteria, and the before/after numbers are what tomorrow is for.`,
      examples: [],
    },
  ],
};
