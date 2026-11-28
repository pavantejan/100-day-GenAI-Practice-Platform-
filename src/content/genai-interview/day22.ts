import type { DayContent } from "../types";

/**
 * GenAI Interview Day 22 — Latency regression.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday22: DayContent = {
  day: 22,
  phase: 2,
  kind: "content",
  title: "Latency regression",
  concept: "Find the bottleneck",
  minutes: 80,
  sections: [
    {
      heading: "The incident: p95 latency doubled after the deploy",
      text: `The deploy went out at 2pm. By 3pm the p95 latency has doubled — from 1.4 seconds to 2.9 — while the p50 barely moved. That shape is the first clue: the median user is fine, the tail user is not, so something got slower for a subset of requests, not for all of them.

The triage write-up starts with the same five lines: what happened, the evidence, the suspected layer, the mitigation, the fix and its proof. The evidence here is per-stage: retrieval, rerank, model time to first token, generation, post-processing — before and after the deploy. One stage will have grown; the others will be flat. That stage is the incident.

The usual suspects, in order: retrieval grew because the new chunk size doubled the tokens retrieved; generation grew because the new prompt asks for longer answers; the model call grew because the deploy switched models or the provider is degraded. The deploy diff tells you which of these changed — read it before you guess.`,
      examples: [
        {
          title: "Before and after, per stage",
          code: String.raw`BEFORE = {"retrieval": 120, "rerank": 80, "model": 900, "post": 40}
AFTER = {"retrieval": 130, "rerank": 90, "model": 2400, "post": 45}
for stage in BEFORE:
    print(stage, BEFORE[stage], "->", AFTER[stage], "ms (+", AFTER[stage] - BEFORE[stage], ")")`,
          expectedOutput: "retrieval 120 -> 130 ms (+ 10 )\nrerank 80 -> 90 ms (+ 10 )\nmodel 900 -> 2400 ms (+ 1500 )\npost 40 -> 45 ms (+ 5 )",
        }
      ],
    },
    {
      heading: "Find the bottleneck, then mitigate",
      text: `The bottleneck is the stage with the largest absolute increase, not the largest ratio — a stage that went from 10ms to 20ms doubled, but it is not the incident; a stage that went from 900ms to 2,400ms is. Absolute milliseconds are what the user waits for.

Mitigation depends on the stage. Retrieval growth: cut the top-k, shrink the chunks, or cache the common queries. Generation growth: cap the completion tokens, shorten the prompt, or stream so the user sees the first token sooner. Model growth: pin the previous model version, or route the affected traffic to the old deployment while you investigate. Rolling back the deploy is always on the table — and a rollback that takes five minutes beats a diagnosis that takes five hours.

The proof is the same shape as the evidence: per-stage p50/p95 before and after the fix, on the same traffic. If the model stage is back to 900ms, the incident is over; if only the total is back, you have not found it yet.`,
      examples: [
        {
          title: "Absolute increase, not ratio",
          code: String.raw`BEFORE = {"retrieval": 10, "model": 900}
AFTER = {"retrieval": 20, "model": 2400}
worst = max(BEFORE, key=lambda s: AFTER[s] - BEFORE[s])
print("ratio leader: retrieval (2x)")
print("absolute leader:", worst, "(+", AFTER[worst] - BEFORE[worst], "ms)")`,
          expectedOutput: "ratio leader: retrieval (2x)\nabsolute leader: model (+ 1500 ms)",
        }
      ],
    },
    {
      heading: "The common wrong moves",
      text: `Three moves that make it worse:

- **"Scale up the servers."** The model call is not your server. Adding capacity to your side does nothing when the bottleneck is the provider or the prompt.
- **"It is just the p95, most users are fine."** The p95 user is one user in twenty, and they are the ones who churn and complain. Tail latency is the product experience for a real slice of users.
- **"Revert everything and investigate later."** A rollback is a good mitigation, but "investigate later" usually means never. Write the triage before the rollback, so the investigation has a starting point.

> Why it matters in production: latency incidents are diagnosed per stage, in absolute milliseconds. The engineer who brings the before/after table to the incident call is the one who ends it.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Find the regressed stage",
    prompt: `Implement \`regressed_stage(before, after)\`. Both are dicts of stage name -> p95 ms. Return (stage, increase_ms) for the stage with the largest absolute increase (after - before). Ties go to the first stage in \`before\` order. Return (None, 0) when there is no increase anywhere. 30-minute timebox. Triage write-up: (1) what happened, in one sentence; (2) the evidence — the numbers and the trace; (3) the suspected layer; (4) the immediate mitigation; (5) the fix and how you will prove it. Write the triage before you touch any code.`,
    starter: String.raw`def regressed_stage(before, after):
    """Return (stage, increase_ms) for the largest absolute regression,
    or (None, 0) when nothing regressed."""
    raise NotImplementedError("regressed_stage is not implemented yet")
`,
    solution: String.raw`def regressed_stage(before, after):
    """Return (stage, increase_ms) for the largest absolute regression,
    or (None, 0) when nothing regressed."""
    best_stage = None
    best_increase = 0
    for stage, ms in before.items():
        increase = after.get(stage, ms) - ms
        if increase > best_increase:
            best_increase = increase
            best_stage = stage
    return (best_stage, best_increase)
`,
    tests: String.raw`def test_regressed():
    before = {"retrieval": 120, "rerank": 80, "model": 900}
    after = {"retrieval": 130, "rerank": 90, "model": 2400}
    assert regressed_stage(before, after) == ("model", 1500)
def test_absolute():
    before = {"retrieval": 10, "model": 900}
    after = {"retrieval": 20, "model": 1500}
    assert regressed_stage(before, after) == ("model", 600)
def test_none():
    before = {"retrieval": 120, "model": 900}
    after = {"retrieval": 100, "model": 900}
    assert regressed_stage(before, after) == (None, 0)
def test_missing():
    before = {"retrieval": 120, "model": 900}
    after = {"model": 2400}
    assert regressed_stage(before, after) == ("model", 1500)
def _run_tests():
    tests = [
        ("finds the largest absolute increase", test_regressed),
        ("absolute beats ratio", test_absolute),
        ("no regression returns None", test_none),
        ("missing stage counts as unchanged", test_missing),
    ]
    passed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS: {name}")
            passed += 1
        except Exception as e:
            print(f"FAIL: {name} — {e}")
    print(f"RESULT: {passed}/{len(tests)} passed")


_run_tests()
`,
    hints: [
      "Compare absolute increases in milliseconds — the user waits for milliseconds, not ratios.",
      "A stage that doubled from 10ms to 20ms is not the incident; a stage that grew 600ms is.",
      "Minimal fix: track the largest after - before across stages, returning (None, 0) when no stage grew.",
    ],
  },
  bugHunt:   {
    title: "The detector that blames the fastest stage",
    prompt: `This detector blamed the retrieval stage (10ms to 20ms) while the model stage grew by 1,500ms — the team spent a day optimising the wrong thing. The increase math is right — only the comparison is wrong. Find the bug and fix it.`,
    starter: String.raw`def regressed_stage(before, after):
    best_stage = None
    best_ratio = 1.0
    for stage, ms in before.items():
        ratio = after.get(stage, ms) / ms if ms else 1.0
        if ratio > best_ratio:
            best_ratio = ratio
            best_stage = stage
    if best_stage is None:
        return (None, 0)
    return (best_stage, after[best_stage] - before[best_stage])
`,
    solution: String.raw`def regressed_stage(before, after):
    best_stage = None
    best_increase = 0
    for stage, ms in before.items():
        increase = after.get(stage, ms) - ms
        if increase > best_increase:
            best_increase = increase
            best_stage = stage
    return (best_stage, best_increase)
`,
    tests: String.raw`def test_absolute():
    before = {"retrieval": 10, "model": 900}
    after = {"retrieval": 20, "model": 1500}
    assert regressed_stage(before, after) == ("model", 600)
def test_real():
    before = {"retrieval": 120, "model": 900}
    after = {"retrieval": 130, "model": 2400}
    assert regressed_stage(before, after) == ("model", 1500)
def test_none():
    before = {"retrieval": 120, "model": 900}
    after = {"retrieval": 100, "model": 900}
    assert regressed_stage(before, after) == (None, 0)
def _run_tests():
    tests = [
        ("absolute increase wins", test_absolute),
        ("real regression still found", test_real),
        ("no regression returns None", test_none),
    ]
    passed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS: {name}")
            passed += 1
        except Exception as e:
            print(f"FAIL: {name} — {e}")
    print(f"RESULT: {passed}/{len(tests)} passed")


_run_tests()
`,
    hints: [
      "The stage that doubled is 10ms to 20ms — how many milliseconds did the user actually lose there?",
      "Ratios mislead when the base is tiny. Compare absolute milliseconds.",
      "Minimal fix: track the largest after - before, not the largest ratio.",
    ],
  },
  quiz: [
    {
      question: "p95 doubled but p50 barely moved. What does that shape tell you?",
      options: [
        "Everything got slower",
        "Something got slower for a subset of requests, not all of them",
        "The measurement is broken",
        "Users got faster",
      ],
      answer: 1,
      explain: "A flat median with a doubled tail means a subset of requests regressed. The per-stage before/after table will show which subset and which stage.",
    },
    {
      question: "Which stage is the bottleneck when retrieval went 10ms to 20ms and the model went 900ms to 2,400ms?",
      options: [
        "Retrieval — it doubled",
        "The model — it grew by 1,500ms, and users wait for milliseconds",
        "Both equally",
        "Neither",
      ],
      answer: 1,
      explain: "Absolute milliseconds are what the user waits for. A 10ms increase is noise; a 1,500ms increase is the incident.",
    },
    {
      question: "What is the first mitigation for a model-stage regression after a deploy?",
      options: [
        "Scale up your servers",
        "Pin the previous model version or roll back the deploy while you investigate",
        "Increase the timeout",
        "Add caching",
      ],
      answer: 1,
      explain: "The model call is not your server, so scaling yours does nothing. Pinning the old version or rolling back restores the user experience in minutes.",
    },
    {
      question: "How do you prove a latency incident is fixed?",
      options: [
        "The total latency is back",
        "Per-stage p50/p95 before and after the fix, on the same traffic",
        "The pager stops",
        "Users stop complaining",
      ],
      answer: 1,
      explain: "Only per-stage numbers prove the regressed stage recovered. A total that is back could be hiding a stage that is still slow.",
    },
    {
      question: "Why write the triage before rolling back?",
      options: [
        "It is required by law",
        "So the investigation has a starting point — 'investigate later' usually means never",
        "It slows the rollback",
        "The rollback needs the text",
      ],
      answer: 1,
      explain: "A rollback without a triage ends the incident and loses the diagnosis. The write-up is what the investigation starts from.",
    }
  ],
};
