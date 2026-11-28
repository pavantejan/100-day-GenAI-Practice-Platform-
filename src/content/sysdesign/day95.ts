import type { DayContent } from "../types";

/**
 * System Design Day 95 — Mock design round 2.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday95: DayContent = {
  day: 95,
  phase: 5,
  kind: "content",
  title: "Mock design round 2",
  concept: "Timed, rubric, GenAI case",
  minutes: 80,
  sections: [
    {
      heading: "How this mock works",
      text: `Round 2 is the GenAI case: design the RAG platform from day 85, or the agent platform from day 86, in 45 minutes, timed, no AI help. The case is harder than round 1 in one specific way — the interviewer will push on the GenAI parts: retrieval quality, evaluation, cost, and guardrails. A classic-systems answer that never mentions evals or hallucination is a fail on this case, however good the boxes are.

Pick your case before the timer starts and say it out loud. Then run the same split as round 1: five minutes requirements, five API and data, fifteen deep dive, ten scale and trade-offs, ten questions. The deep dive this time is retrieval and eval — if you spend it on the API gateway, you have designed the wrong system.`,
      examples: [
        {
          title: "The 45 minutes, GenAI edition",
          code: String.raw`parts = [("requirements", 5), ("api and data", 5), ("retrieval and eval deep dive", 15), ("scale, cost, guardrails", 10), ("questions", 10)]
print("total minutes:", sum(m for _, m in parts))
print("deep dive topic: retrieval and eval")`,
          expectedOutput: "total minutes: 45\ndeep dive topic: retrieval and eval",
        },
      ],
    },
    {
      heading: "The rubric: weighted for GenAI",
      text: `Five criteria, weighted this time, 16 points in total. Retrieval (weight 2): hybrid search, RRF, per-user filtering, freshness. Eval (weight 2): a golden set, a pass-rate gate, what happens on regression. Cost (weight 1): routing, caching, the numbers. Guardrails (weight 2): prompt injection in retrieved text, PII, the refusal path. Scale (weight 1): ingest as a queue, index sharding, failure modes.

A pass is 11 out of 16, with retrieval and guardrails both at least 1. Those two are the load-bearing criteria: retrieval is the product, guardrails are the safety case. A round that scores well on cost and scale but zero on guardrails is a system nobody should ship.

Grade yourself with the same honesty as round 1, then compare the two rounds: which criterion moved, and which one is still the weakest.`,
      examples: [
        {
          title: "Score the GenAI round",
          code: String.raw`weights = {"retrieval": 2, "eval": 2, "cost": 1, "guardrails": 2, "scale": 1}
scores = {"retrieval": 2, "eval": 1, "cost": 2, "guardrails": 1, "scale": 2}
total = sum(scores[c] * weights[c] for c in weights)
print("total:", total, "/ 16")
print("passed:", total >= 11 and scores["retrieval"] >= 1 and scores["guardrails"] >= 1)`,
          expectedOutput: "total: 12 / 16\npassed: True",
        },
      ],
    },
    {
      heading: "Debrief: round 1 versus round 2",
      text: `Compare the two mocks side by side. The criterion that moved least is the one to drill in the 7-day plan — it is usually the same one both times, which is the point of doing two rounds instead of one.

The GenAI-specific failure to watch for is the confident answer with no evidence: a design that says the model will answer well, with no eval, no golden set, and no refusal path. In the debrief, ask yourself one question for every claim you made: how would I know if this stopped being true. If the answer is a user complaint, the design needs a metric.

> Why it matters in production: the second mock is where the GenAI design either becomes a system or stays a demo. Retrieval, eval, and guardrails are the difference — and they are the criteria the rubric weights highest for exactly that reason.`,
      examples: [
        {
          title: "What moved between rounds",
          code: String.raw`round1 = {"requirements": 2, "api_data": 1, "scale": 2, "tradeoffs": 1, "communication": 2}
round2 = {"retrieval": 2, "eval": 1, "cost": 2, "guardrails": 1, "scale": 2}
print("round 1 total:", sum(round1.values()), "/ 10")
print("round 2 total:", sum(round2.values()), "/ 10")`,
          expectedOutput: "round 1 total: 8 / 10\nround 2 total: 8 / 10",
        },
      ],
    },
  ],
  challenge: {
    title: "Grade the GenAI mock round",
    prompt: `Implement \`grade_genai_mock(scores)\`: \`scores\` maps retrieval, eval, cost, guardrails, scale to 0, 1 or 2. Weights are retrieval 2, eval 2, cost 1, guardrails 2, scale 1 (16 points total). Return (total, passed, weakest): passed is True when total >= 11 AND retrieval >= 1 AND guardrails >= 1; weakest is the criteria with the lowest raw score, in the order retrieval, eval, cost, guardrails, scale. Timebox: 45 minutes on a GenAI case (RAG or agent platform), then grade it.`,
    starter: String.raw`CRITERIA = ["retrieval", "eval", "cost", "guardrails", "scale"]
WEIGHTS = {"retrieval": 2, "eval": 2, "cost": 1, "guardrails": 2, "scale": 1}


def grade_genai_mock(scores):
    """Grade a 45-minute GenAI mock round.
    Returns (total, passed, weakest). Total is weighted
    out of 16. Pass: total >= 11 and retrieval >= 1 and
    guardrails >= 1. Weakest: lowest raw score, in order."""
    raise NotImplementedError("grade_genai_mock is not implemented yet")
`,
    solution: String.raw`CRITERIA = ["retrieval", "eval", "cost", "guardrails", "scale"]
WEIGHTS = {"retrieval": 2, "eval": 2, "cost": 1, "guardrails": 2, "scale": 1}


def grade_genai_mock(scores):
    """Grade a 45-minute GenAI mock round.
    Returns (total, passed, weakest). Total is weighted
    out of 16. Pass: total >= 11 and retrieval >= 1 and
    guardrails >= 1. Weakest: lowest raw score, in order."""
    total = sum(scores[c] * WEIGHTS[c] for c in CRITERIA)
    lowest = min(scores[c] for c in CRITERIA)
    weakest = [c for c in CRITERIA if scores[c] == lowest]
    passed = total >= 11 and scores["retrieval"] >= 1 and scores["guardrails"] >= 1
    return (total, passed, weakest)
`,
    tests: String.raw`def test_pass():
    scores = {"retrieval": 2, "eval": 1, "cost": 2, "guardrails": 1, "scale": 2}
    assert grade_genai_mock(scores) == (12, True, ["eval", "guardrails"])


def test_zero_guardrails_fails():
    scores = {"retrieval": 2, "eval": 2, "cost": 2, "guardrails": 0, "scale": 2}
    total, passed, weakest = grade_genai_mock(scores)
    assert total == 12
    assert passed is False
    assert weakest == ["guardrails"]


def test_zero_retrieval_fails():
    scores = {"retrieval": 0, "eval": 2, "cost": 2, "guardrails": 2, "scale": 2}
    total, passed, _ = grade_genai_mock(scores)
    assert total == 12
    assert passed is False


def test_low_total_fails():
    scores = {"retrieval": 1, "eval": 1, "cost": 1, "guardrails": 1, "scale": 1}
    assert grade_genai_mock(scores) == (8, False, ["retrieval", "eval", "cost", "guardrails", "scale"])


def test_exactly_eleven_passes():
    scores = {"retrieval": 1, "eval": 2, "cost": 1, "guardrails": 2, "scale": 0}
    assert grade_genai_mock(scores) == (11, True, ["scale"])


def _run_tests():
    tests = [
        ("pass", test_pass),
        ("zero guardrails fails", test_zero_guardrails_fails),
        ("zero retrieval fails", test_zero_retrieval_fails),
        ("low total fails", test_low_total_fails),
        ("exactly eleven passes", test_exactly_eleven_passes)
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
      "Total is the weighted sum — multiply each score by its weight before adding.",
      "Passed needs three conditions: total >= 11, retrieval >= 1, guardrails >= 1.",
      "Minimal fix: total = sum(scores[c] * WEIGHTS[c]); passed = total >= 11 and retrieval >= 1 and guardrails >= 1.",
    ],
  },
  bugHunt: {
    title: "The rubric that undervalues guardrails",
    prompt: `A round that ignored guardrails entirely still passed with a high total, and the candidate walked in believing safety was optional. The grader below is the suspect — only the weights are wrong. Find the bug and fix it.`,
    starter: String.raw`CRITERIA = ["retrieval", "eval", "cost", "guardrails", "scale"]
WEIGHTS = {"retrieval": 2, "eval": 2, "cost": 1, "guardrails": 1, "scale": 1}


def grade_genai_mock(scores):
    total = sum(scores[c] * WEIGHTS[c] for c in CRITERIA)
    lowest = min(scores[c] for c in CRITERIA)
    weakest = [c for c in CRITERIA if scores[c] == lowest]
    passed = total >= 11 and scores["retrieval"] >= 1 and scores["guardrails"] >= 1
    return (total, passed, weakest)
`,
    solution: String.raw`CRITERIA = ["retrieval", "eval", "cost", "guardrails", "scale"]
WEIGHTS = {"retrieval": 2, "eval": 2, "cost": 1, "guardrails": 2, "scale": 1}


def grade_genai_mock(scores):
    total = sum(scores[c] * WEIGHTS[c] for c in CRITERIA)
    lowest = min(scores[c] for c in CRITERIA)
    weakest = [c for c in CRITERIA if scores[c] == lowest]
    passed = total >= 11 and scores["retrieval"] >= 1 and scores["guardrails"] >= 1
    return (total, passed, weakest)
`,
    tests: String.raw`def test_guardrails_weight_is_two():
    scores = {"retrieval": 1, "eval": 1, "cost": 1, "guardrails": 2, "scale": 1}
    total, _, _ = grade_genai_mock(scores)
    assert total == 10, total


def test_perfect_is_sixteen():
    scores = {c: 2 for c in ["retrieval", "eval", "cost", "guardrails", "scale"]}
    total, passed, _ = grade_genai_mock(scores)
    assert total == 16
    assert passed is True


def _run_tests():
    tests = [
        ("guardrails weight is two", test_guardrails_weight_is_two),
        ("perfect is sixteen", test_perfect_is_sixteen)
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
      "The total is right for most rounds but low when guardrails score well. Which weight is off?",
      "Guardrails should count double — it is a load-bearing criterion on a GenAI case, weighted 2 like retrieval and eval.",
      "Minimal fix: WEIGHTS guardrails is 2, not 1.",
    ],
  },
  quiz: [
    {
      question: "Why is the deep dive for this mock retrieval and eval, not the API gateway?",
      options: [
        "The gateway is unimportant",
        "On a GenAI case, retrieval quality and evaluation are the product — a classic-systems answer that never mentions them fails the case",
        "Evals are easy",
        "The gateway has no trade-offs",
      ],
      answer: 1,
      explain: "The case decides the deep dive. For RAG and agent platforms, retrieval and eval are where the design lives or dies.",
    },
    {
      question: "A round scores 14 out of 16 but guardrails is 0. Pass or fail?",
      options: [
        "Pass — 14 is high",
        "Fail — guardrails is load-bearing: a system nobody should ship cannot pass on total alone",
        "Pass with a warning",
        "It depends on the model",
      ],
      answer: 1,
      explain: "The pass rule needs retrieval >= 1 and guardrails >= 1 as well as the total. Safety is not averaged away.",
    },
    {
      question: "What does weighting retrieval, eval and guardrails at 2 actually say?",
      options: [
        "They are harder",
        "They are the load-bearing criteria — the difference between a system and a demo",
        "They take longer",
        "They are worth more XP",
      ],
      answer: 1,
      explain: "Weights are a statement of what matters. On a GenAI case, retrieval, eval and guardrails carry the design.",
    },
    {
      question: "For every claim you made in the round, what question should the debrief ask?",
      options: [
        "Was it impressive?",
        "How would I know if this stopped being true — if the answer is a user complaint, the design needs a metric",
        "Was it fast?",
        "Did the interviewer like it?",
      ],
      answer: 1,
      explain: "A claim without a metric is a hope. The debrief turns each claim into something measurable.",
    },
    {
      question: "Round 1 and round 2 share the same weakest criterion. What does that tell you?",
      options: [
        "Nothing",
        "That is the one to drill in the 7-day plan — doing two rounds instead of one is how you find it",
        "The rubric is wrong",
        "Round 2 was wasted",
      ],
      answer: 1,
      explain: "A weakness that survives two rounds is the real gap. The plan targets it, not everything at once.",
    },
  ],
};
