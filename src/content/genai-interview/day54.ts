import type { DayContent } from "../types";

/**
 * GenAI Interview Day 54 — Weak-topic pass.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday54: DayContent = {
  day: 54,
  phase: 3,
  kind: "content",
  title: "Weak-topic pass",
  concept: "Revisit the lowest scores",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the list",
      text: `The mock scores are in, and three topics sit below 70: retrieval drift, the KV cache, and the OWASP list. That list — not your feelings — is what this day is for.

A weak-topic pass is a focused week, not a restart. For each topic on the list, do three things: re-read the day that taught it, redo its challenge and bug hunt from scratch, and answer one fresh question on it out loud, timed. Three topics, three days of work, one mock at the end to re-measure. If a topic is still below 70 after the pass, it stays on the list for the next pass — the list only shrinks by measurement, never by hope.

Do not study the strong topics. The marginal hour spent on a topic you already score 85 on buys almost nothing; the same hour on a 55 buys the difference between a pass and a fail. The weak-topic pass is triage, and triage means the worst first.`,
      examples: [
        {
          title: "Worst first",
          code: String.raw`scores = {"retrieval drift": 55, "KV cache": 62, "OWASP": 68, "RAG": 85}
print(min(scores, key=scores.get))`,
          expectedOutput: "retrieval drift",
        },
        {
          title: "Three steps per weak topic",
          code: String.raw`print("re-read, redo the drills, answer a fresh question timed")`,
          expectedOutput: "re-read, redo the drills, answer a fresh question timed",
        },
      ],
    },
    {
      heading: "How to re-measure, honestly",
      text: `Re-measurement needs a fresh question, not the one you already answered. Answering the same question twice measures memory; a new question on the same topic measures understanding. Ask it out loud, timed, and grade it with the same rubric — example, trade-off, timebox — that produced the original score.

Set the bar before you start: the topic leaves the list only at 70 or above on a fresh question. A 68 is still on the list. That sounds harsh, and it is meant to be — a topic that leaves the list at 68 will fail on the real call, where the question is harder and the nerves are worse.

Keep the list visible. A sticky note, a page in the notebook, the top of the score sheet — somewhere you see it every day until it is empty. A weak topic you cannot see is a weak topic you forget, and a forgotten weak topic is the one the interviewer asks about.`,
      examples: [
        {
          title: "The bar is 70",
          code: String.raw`print("68 is still on the list")`,
          expectedOutput: "68 is still on the list",
        },
      ],
    },
    {
      heading: "The wrong ways to do a weak-topic pass",
      text: `The common wrong answers are about comfort. "I will re-read my strong topics to build confidence" — confidence built on strong topics does not survive the first weak-topic question. "I will study everything again, evenly" — even study is the opposite of triage, and it spends the week everywhere except where the points are. "I will drop a topic from the list because I feel better about it" — the list shrinks by measurement only.

Another trap: the pass that never re-measures. A week of study with no fresh mock at the end is a week of unknown progress. The mock at the end is not optional; it is the instrument that tells you whether the pass worked.

> Why it matters in production: this is the same loop as an incident follow-up — the fix is verified by measurement, not by the feeling that it should work. Study the weakest topic, re-measure, and let the number decide.`,
      examples: [
        {
          title: "Re-measure with a fresh question",
          code: String.raw`print("same question twice measures memory, not understanding")`,
          expectedOutput: "same question twice measures memory, not understanding",
        },
      ],
    },
  ],
  challenge: {
    title: "List the weak topics, worst first",
    prompt: `Implement \`weak_topics(scores, threshold=70)\`. Return the topic names scoring below \`threshold\`, sorted worst first (lowest score first). Ties keep insertion order.

TIMEBOX: 10 minutes. Self-grade: the list drives the study week — a topic at 70 is not weak, and the order must be worst first.`,
    starter: String.raw`def weak_topics(scores, threshold=70):
    """Return topics scoring below threshold, worst first."""
    raise NotImplementedError("weak_topics is not implemented yet")
`,
    solution: String.raw`def weak_topics(scores, threshold=70):
    """Return topics scoring below threshold, worst first."""
    weak = [name for name, s in scores.items() if s < threshold]
    return sorted(weak, key=lambda name: scores[name])
`,
    tests: String.raw`def test_worst_first():
    scores = {"rag": 85, "agents": 55, "evals": 68, "cache": 62}
    assert weak_topics(scores) == ["agents", "cache", "evals"]


def test_threshold_is_exclusive():
    assert weak_topics({"a": 70, "b": 69}) == ["b"]


def test_none_weak():
    assert weak_topics({"a": 80, "b": 90}) == []


def test_custom_threshold():
    assert weak_topics({"a": 75, "b": 85}, threshold=80) == ["a"]


def test_empty():
    assert weak_topics({}) == []


def _run_tests():
    tests = [
        ("worst first", test_worst_first),
        ("threshold is exclusive", test_threshold_is_exclusive),
        ("none weak", test_none_weak),
        ("custom threshold", test_custom_threshold),
        ("empty mapping", test_empty)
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
      "Keep only the topics below the threshold, then sort them by score, lowest first.",
      "sorted with a key of the score gives worst-first order; ties keep their original order.",
      "Minimal fix: weak = [name for name, s in scores.items() if s < threshold]; return sorted(weak, key=lambda name: scores[name]).",
    ],
  },
  bugHunt: {
    title: "The pass that studies the strong topics",
    prompt: `This weak-topic lister drives the study week, but the week keeps going to the strongest topics. The tests below pin down the behaviour. Find the bug and fix it — only the comparison is wrong.`,
    starter: String.raw`def weak_topics(scores, threshold=70):
    weak = [name for name, s in scores.items() if s > threshold]
    return sorted(weak, key=lambda name: scores[name])
`,
    solution: String.raw`def weak_topics(scores, threshold=70):
    weak = [name for name, s in scores.items() if s < threshold]
    return sorted(weak, key=lambda name: scores[name])
`,
    tests: String.raw`def test_worst_first():
    scores = {"rag": 85, "agents": 55, "evals": 68, "cache": 62}
    assert weak_topics(scores) == ["agents", "cache", "evals"]


def test_none_weak():
    assert weak_topics({"a": 80, "b": 90}) == []


def test_threshold_is_exclusive():
    assert weak_topics({"a": 70, "b": 69}) == ["b"]


def _run_tests():
    tests = [
        ("worst first", test_worst_first),
        ("none weak", test_none_weak),
        ("threshold is exclusive", test_threshold_is_exclusive)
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
      "Weak means below the threshold. Which comparison does the buggy code use?",
      "With the wrong comparison, the list holds the strong topics — exactly the ones the week should not study.",
      "Minimal fix: keep topics where s < threshold, not s > threshold.",
    ],
  },
  quiz: [
    {
      question: "What is a weak-topic pass?",
      options: [
        "A restart of the whole track",
        "A focused pass over the topics below 70, worst first, re-measured at the end",
        "A week of studying your strongest topics",
        "A mock with no grading",
      ],
      answer: 1,
      explain: "Three steps per weak topic — re-read, redo the drills, answer a fresh question timed — then a mock to re-measure.",
    },
    {
      question: "When does a topic leave the weak list?",
      options: [
        "When you feel better about it",
        "Only at 70 or above on a fresh question",
        "After one day of study",
        "When the list gets too long",
      ],
      answer: 1,
      explain: "The list shrinks by measurement only. A 68 is still on the list, because the real call is harder than the mock.",
    },
    {
      question: "Why must the re-measurement use a fresh question?",
      options: [
        "Fresh questions are easier",
        "Answering the same question twice measures memory, not understanding",
        "The rubric requires it",
        "Fresh questions are shorter",
      ],
      answer: 1,
      explain: "A new question on the same topic measures understanding. The same question measures recall.",
    },
    {
      question: "Why not study the strong topics to build confidence?",
      options: [
        "Confidence does not matter",
        "The marginal hour on an 85 buys almost nothing; the same hour on a 55 buys the pass",
        "Strong topics cannot improve",
        "Interviewers never ask about strong topics",
      ],
      answer: 1,
      explain: "Triage means worst first. An hour on a weak topic is worth far more than an hour on a topic you already pass.",
    },
    {
      question: "What makes the weak-topic pass complete?",
      options: [
        "A week of study",
        "A fresh mock at the end that re-measures every weak topic",
        "An empty notebook",
        "A feeling of readiness",
      ],
      answer: 1,
      explain: "A pass without re-measurement is a week of unknown progress. The mock at the end is the instrument.",
    },
  ],
};
