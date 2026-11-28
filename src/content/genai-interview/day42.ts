import type { DayContent } from "../types";

/**
 * GenAI Interview Day 42 — Timed mock 2: system design.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday42: DayContent = {
  day: 42,
  phase: 3,
  kind: "content",
  title: "Timed mock 2: system design",
  concept: "45 minutes, rubric",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the whiteboard",
      text: `The interviewer asks: "Design a RAG platform that serves 1,000 queries a second." That is mock 2: a system design round, 45 minutes, one case, no code.

The 45 minutes split four ways: requirements and estimation (10 minutes), the API and data model (10), the scale and components (15), and trade-offs plus failure modes (10). The rubric scores five things: requirements clarified (20 percent), estimation with numbers (20), a component diagram you can defend (25), trade-offs named (20), and failure modes covered (15). A design with no numbers scores at most 80; a design with no failure modes scores at most 85.

Start with the numbers, not the boxes. 1,000 queries a second, each query embedding plus retrieval plus a model call: how many embedding calls, how big the index, how many model tokens per minute. The estimation is what separates a design answer from a drawing. Draw boxes only after the numbers say how big each box must be.`,
      examples: [
        {
          title: "Queries per minute",
          code: String.raw`qps = 1000
print(qps * 60, "queries per minute")`,
          expectedOutput: "60000 queries per minute",
        },
        {
          title: "Tokens per minute at 500 per query",
          code: String.raw`qps = 1000
tokens_per_query = 500
print(qps * tokens_per_query * 60, "tokens per minute")`,
          expectedOutput: "30000000 tokens per minute",
        },
      ],
    },
    {
      heading: "The follow-ups that test the design",
      text: `A good design answer invites follow-ups, and mock 2 is where they land. "What breaks first when traffic doubles?" The answer is a bottleneck named with a number: the embedding service at 2,000 calls a second, the vector index memory at 10 million chunks, the model gateway's rate limit. "What happens when the model provider is down?" The answer is the fallback: a smaller model, a cached answer, a clear error — never a silent empty result.

"What would you change if the budget were halved?" That is the trade-off question, and it is the one most candidates fail. Halving the budget means a smaller model for most queries, aggressive caching, cheaper embeddings, batch inference for anything that is not interactive. If your design has no cheap path, it has no answer to this question.

Practise saying the bottleneck out loud before the interviewer asks. "The first thing to break is..." is the sentence that marks a senior answer.`,
      examples: [
        {
          title: "Servers for 1000 qps at 300 each",
          code: String.raw`import math
print(math.ceil(1000 / 300), "servers")`,
          expectedOutput: "4 servers",
        },
      ],
    },
    {
      heading: "The wrong ways to design on the clock",
      text: `The common wrong answers are about where the time goes. "I will draw the whole system first and estimate later" — then the diagram is ungrounded and the last ten minutes are a scramble. "I will list every technology I know" — the interviewer asked for a design, not a catalogue; each component needs a reason it exists and a number that sizes it. "I will skip failure modes if time is short" — failure modes are 15 percent of the rubric and the easiest points in the round, because they are the same list every time: provider down, index stale, cache cold, one tenant flooding the rest.

Another trap: designing the system you wish you had built, instead of the one asked for. The question says 1,000 queries a second; a design for 10 queries a second with a paragraph about "it scales later" is not an answer. Match the scale in the question, name the bottleneck at that scale, and stop.

> Why it matters in production: this is the same method as the System Design module's day 76. Requirements, API, data, scale, trade-offs — in that order, every time.`,
      examples: [
        {
          title: "The rubric adds to 100",
          code: String.raw`weights = [20, 20, 25, 20, 15]
print(sum(weights))`,
          expectedOutput: "100",
        },
      ],
    },
  ],
  challenge: {
    title: "Servers needed for a design",
    prompt: `Implement \`servers_needed(qps, per_server_qps)\`. A design estimate needs the number of servers to handle \`qps\` when each server handles \`per_server_qps\` requests a second. Round UP — a fraction of a server still needs a whole server. Zero traffic needs zero servers.

TIMEBOX: 45 minutes for the whole mock; this drill is 10 minutes of it. Self-grade: a correct estimate with the rounding justified is a pass; a floor division that under-provisions is a fail.`,
    starter: String.raw`import math


def servers_needed(qps, per_server_qps):
    """Return the number of servers to handle qps, rounding up.
    Zero traffic needs zero servers."""
    raise NotImplementedError("servers_needed is not implemented yet")
`,
    solution: String.raw`import math


def servers_needed(qps, per_server_qps):
    """Return the number of servers to handle qps, rounding up.
    Zero traffic needs zero servers."""
    if qps <= 0:
        return 0
    return math.ceil(qps / per_server_qps)
`,
    tests: String.raw`def test_rounds_up():
    assert servers_needed(1000, 300) == 4


def test_exact_fit():
    assert servers_needed(900, 300) == 3


def test_one_server_enough():
    assert servers_needed(1, 300) == 1


def test_zero_traffic():
    assert servers_needed(0, 300) == 0


def test_large():
    assert servers_needed(100000, 1000) == 100


def _run_tests():
    tests = [
        ("rounds up", test_rounds_up),
        ("exact fit", test_exact_fit),
        ("one server enough", test_one_server_enough),
        ("zero traffic", test_zero_traffic),
        ("large traffic", test_large)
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
      "A fraction of a server still needs a whole server, so this is a ceiling, not a floor.",
      "Python has math.ceil, and integer ceiling division is -(-qps // per_server_qps).",
      "Minimal fix: return 0 when qps <= 0, else math.ceil(qps / per_server_qps).",
    ],
  },
  bugHunt: {
    title: "The design that under-provisions",
    prompt: `This estimator was used in a mock design, and the design under-provisioned every service by one server. The tests below pin down the behaviour. Find the bug and fix it — only the rounding is wrong.`,
    starter: String.raw`def servers_needed(qps, per_server_qps):
    if qps <= 0:
        return 0
    return qps // per_server_qps
`,
    solution: String.raw`import math


def servers_needed(qps, per_server_qps):
    if qps <= 0:
        return 0
    return math.ceil(qps / per_server_qps)
`,
    tests: String.raw`def test_rounds_up():
    assert servers_needed(1000, 300) == 4


def test_exact_fit():
    assert servers_needed(900, 300) == 3


def test_one_server_enough():
    assert servers_needed(1, 300) == 1


def _run_tests():
    tests = [
        ("rounds up", test_rounds_up),
        ("exact fit", test_exact_fit),
        ("one server enough", test_one_server_enough)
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
      "1000 / 300 is 3.33 servers. How many whole servers does the design actually need?",
      "Floor division drops the fraction. A design that drops it is short one server at peak.",
      "Minimal fix: use math.ceil(qps / per_server_qps) instead of qps // per_server_qps.",
    ],
  },
  quiz: [
    {
      question: "How does the 45 minutes of mock 2 split?",
      options: [
        "Requirements 10, API and data 10, scale 15, trade-offs and failures 10",
        "Design 40, questions 5",
        "Estimation 30, diagram 15",
        "Coding 25, design 20",
      ],
      answer: 0,
      explain: "Requirements and estimation 10, API and data model 10, scale and components 15, trade-offs plus failure modes 10.",
    },
    {
      question: "A design has no numbers in it. What is its ceiling on the rubric?",
      options: [
        "100 — numbers are optional",
        "80, because estimation is 20 percent",
        "85",
        "60",
      ],
      answer: 1,
      explain: "Estimation is 20 percent of the rubric. No numbers caps the score at 80, however good the diagram is.",
    },
    {
      question: "Traffic doubles. What should the answer name first?",
      options: [
        "A new technology to adopt",
        "The bottleneck, with a number: which component breaks first and at what load",
        "A bigger budget",
        "More engineers",
      ],
      answer: 1,
      explain: "Senior design answers name the bottleneck with a number. 'The first thing to break is...' is the sentence interviewers remember.",
    },
    {
      question: "What is the right answer to 'what if the budget were halved?'",
      options: [
        "It cannot be done",
        "A cheaper path: smaller model for most queries, caching, cheaper embeddings, batch inference",
        "The same design, run slower",
        "Ask for more budget",
      ],
      answer: 1,
      explain: "The trade-off question tests whether the design has a cheap path. A design with no cheap path has no answer.",
    },
    {
      question: "Why are failure modes the easiest points in a design round?",
      options: [
        "They are not graded",
        "They are the same list every time: provider down, stale index, cold cache, one tenant flooding the rest",
        "Interviewers skip them",
        "They take no time to explain",
      ],
      answer: 1,
      explain: "Failure modes are a known list worth 15 percent. Skipping them to save time throws away the easiest points in the round.",
    },
  ],
};
