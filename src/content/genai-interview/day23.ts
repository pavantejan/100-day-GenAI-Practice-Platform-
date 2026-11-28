import type { DayContent } from "../types";

/**
 * GenAI Interview Day 23 — Cost blow-up.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday23: DayContent = {
  day: 23,
  phase: 2,
  kind: "content",
  title: "Cost blow-up",
  concept: "Find the leak",
  minutes: 80,
  sections: [
    {
      heading: "The incident: the bill doubled and nobody deployed anything",
      text: `Finance forwards the invoice: the monthly LLM bill doubled, and the deploy log is empty. No new model, no new feature, no traffic spike on the dashboard. The triage write-up starts the same way — what happened, the evidence, the suspected layer, the mitigation, the fix and its proof — and the evidence here is the bill broken into line items.

A doubled bill with flat traffic means the cost per request doubled. The suspects, in order: the prompts got longer (a retrieval change returning more chunks, a system prompt that grew), the answers got longer (a prompt change asking for detail, a higher max-tokens cap), the model changed (a router sending more traffic to the expensive model, a version pin that slipped), or a new caller appeared (a retry loop, a batch job, a test script hitting production).

The evidence is a table: requests, input tokens per request, output tokens per request, and cost — before and after. One line will have moved. That line is the leak.`,
      examples: [
        {
          title: "The bill, broken into lines",
          code: String.raw`BEFORE = {"requests": 100000, "in_per_req": 900, "out_per_req": 220}
AFTER = {"requests": 100000, "in_per_req": 2400, "out_per_req": 230}
print("requests:", BEFORE["requests"], "->", AFTER["requests"])
print("input tokens per request:", BEFORE["in_per_req"], "->", AFTER["in_per_req"])
print("output tokens per request:", BEFORE["out_per_req"], "->", AFTER["out_per_req"])`,
          expectedOutput: "requests: 100000 -> 100000\ninput tokens per request: 900 -> 2400\noutput tokens per request: 220 -> 230",
        }
      ],
    },
    {
      heading: "Find the leak, then plug it",
      text: `The leak is the line item with the largest absolute cost increase — not the largest bill. A line that was always expensive is not a leak; a line that grew is. Compute the increase per line item, and the share of the total increase each one explains, and the ranking will point at one thing.

Mitigation is usually a cap, not a fix: cap the retrieved chunks, cap the completion tokens, cap the retries, or route the expensive slice back to the cheap model. A cap stops the bleeding today; the fix — the prompt change, the router rule, the runaway job — lands after, with the eval set proving nothing broke.

The proof is the daily cost per request, before and after, on the same traffic. And the lasting fix is an alert: cost per request, with a threshold, so the next leak pages someone on day one instead of arriving as an invoice at month end.`,
      examples: [
        {
          title: "Cost per request is the alarm",
          code: String.raw`def cost_per_request(requests, in_tokens, out_tokens):
    return round((in_tokens * 3.0 + out_tokens * 12.0) / 1_000_000 / requests, 5)

print("before: $", cost_per_request(100000, 100000 * 900, 100000 * 220))
print("after:  $", cost_per_request(100000, 100000 * 2400, 100000 * 230))`,
          expectedOutput: "before: $ 0.00534\nafter:  $ 0.00996",
        }
      ],
    },
    {
      heading: "The common wrong moves",
      text: `Three moves that make it worse:

- **"Switch to the cheapest model everywhere."** The cheapest model fails the eval on the hard slice, and the quality regression costs more than the bill saved. Route by difficulty, do not downgrade everything.
- **"It must be the traffic — the dashboard says requests are up."** Requests and cost per request are different numbers. If requests doubled, the bill doubling is expected; if cost per request doubled, the leak is in the prompt, the retrieval or the router.
- **"We will review the bill monthly."** Monthly review finds leaks a month late. Cost per request deserves a daily chart and an alert threshold, like latency has.

> Why it matters in production: a cost leak is a slow incident — no pager, no user complaint, just money leaving every hour. The engineer who can read the bill line by line is the one who catches it.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Find the cost leak",
    prompt: `Implement \`find_leak(baseline, current)\`. Both are dicts of line-item name -> cost in dollars. Return (item, increase, share) for the item with the largest absolute increase, where share is the increase divided by the total increase across all items (0.0 when nothing increased). Ties go to the first item in \`baseline\` order. 30-minute timebox. Triage write-up: (1) what happened, in one sentence; (2) the evidence — the numbers and the trace; (3) the suspected layer; (4) the immediate mitigation; (5) the fix and how you will prove it. Write the triage before you touch any code.`,
    starter: String.raw`def find_leak(baseline, current):
    """Return (item, increase, share_of_total_increase) for the leak,
    or (None, 0.0, 0.0) when nothing increased."""
    raise NotImplementedError("find_leak is not implemented yet")
`,
    solution: String.raw`def find_leak(baseline, current):
    """Return (item, increase, share_of_total_increase) for the leak,
    or (None, 0.0, 0.0) when nothing increased."""
    increases = {item: current.get(item, cost) - cost for item, cost in baseline.items()}
    total = sum(v for v in increases.values() if v > 0)
    if total <= 0:
        return (None, 0.0, 0.0)
    best_item = None
    best_inc = 0.0
    for item, inc in increases.items():
        if inc > best_inc:
            best_inc = inc
            best_item = item
    return (best_item, best_inc, best_inc / total)
`,
    tests: String.raw`def test_leak():
    baseline = {"retrieval": 100.0, "model": 800.0, "tts": 50.0}
    current = {"retrieval": 110.0, "model": 1600.0, "tts": 55.0}
    item, inc, share = find_leak(baseline, current)
    assert item == "model"
    assert inc == 800.0
    assert abs(share - 800.0 / 815.0) < 1e-9
def test_not_biggest():
    baseline = {"model": 800.0, "retrieval": 100.0}
    current = {"model": 810.0, "retrieval": 300.0}
    assert find_leak(baseline, current)[0] == "retrieval"
def test_none():
    assert find_leak({"a": 100.0}, {"a": 90.0}) == (None, 0.0, 0.0)
def test_share():
    baseline = {"a": 100.0, "b": 100.0}
    current = {"a": 150.0, "b": 200.0}
    _, _, share = find_leak(baseline, current)
    assert share == 100.0 / 150.0
def _run_tests():
    tests = [
        ("finds the largest increase", test_leak),
        ("largest bill is not the leak", test_not_biggest),
        ("no increase returns None", test_none),
        ("share sums to one across items", test_share),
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
      "The leak is the largest absolute increase, not the largest bill.",
      "Share is the item's increase divided by the total of all positive increases.",
      "Minimal fix: compute per-item increases, take the largest positive one, divide by the sum of positive increases.",
    ],
  },
  bugHunt:   {
    title: "The leak finder that blames the biggest bill",
    prompt: `This finder blamed the model line — always the biggest bill — while the real leak was a retrieval line that had tripled. The increase math is right — only the ranking is wrong. Find the bug and fix it.`,
    starter: String.raw`def find_leak(baseline, current):
    increases = {item: current.get(item, cost) - cost for item, cost in baseline.items()}
    total = sum(v for v in increases.values() if v > 0)
    if total <= 0:
        return (None, 0.0, 0.0)
    best_item = max(current, key=lambda item: current[item])
    best_inc = increases[best_item]
    return (best_item, best_inc, best_inc / total)
`,
    solution: String.raw`def find_leak(baseline, current):
    increases = {item: current.get(item, cost) - cost for item, cost in baseline.items()}
    total = sum(v for v in increases.values() if v > 0)
    if total <= 0:
        return (None, 0.0, 0.0)
    best_item = None
    best_inc = 0.0
    for item, inc in increases.items():
        if inc > best_inc:
            best_inc = inc
            best_item = item
    return (best_item, best_inc, best_inc / total)
`,
    tests: String.raw`def test_growth():
    baseline = {"model": 800.0, "retrieval": 100.0}
    current = {"model": 810.0, "retrieval": 300.0}
    assert find_leak(baseline, current)[0] == "retrieval"
def test_real():
    baseline = {"retrieval": 100.0, "model": 800.0}
    current = {"retrieval": 110.0, "model": 1600.0}
    assert find_leak(baseline, current)[0] == "model"
def test_none():
    assert find_leak({"a": 100.0}, {"a": 90.0}) == (None, 0.0, 0.0)
def _run_tests():
    tests = [
        ("leak is the growth, not the size", test_growth),
        ("real leak still found", test_real),
        ("no increase returns None", test_none),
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
      "The model line is the biggest bill in both months — did it grow the most?",
      "Ranking by current cost finds the biggest line, not the leak. Rank by increase.",
      "Minimal fix: pick the item with the largest increase, not the largest current cost.",
    ],
  },
  quiz: [
    {
      question: "The bill doubled with flat traffic. What does that mean?",
      options: [
        "More users",
        "Cost per request doubled — the leak is in the prompt, retrieval, router or a new caller",
        "The provider raised prices",
        "The dashboard is wrong",
      ],
      answer: 1,
      explain: "Flat traffic with a doubled bill means cost per request doubled. The table of requests, input tokens and output tokens per request will show which line moved.",
    },
    {
      question: "Input tokens per request went from 900 to 2,400 while output stayed flat. What is the most likely cause?",
      options: [
        "Longer answers",
        "The prompts got longer — more retrieved chunks, a bigger system prompt, or a router change",
        "More requests",
        "A price rise",
      ],
      answer: 1,
      explain: "Input tokens are the prompt. A jump in input per request with flat output points at retrieval or prompt growth, not at answer length.",
    },
    {
      question: "What is the right first mitigation for a cost leak?",
      options: [
        "Switch every call to the cheapest model",
        "A cap: retrieved chunks, completion tokens, retries, or routing the expensive slice back",
        "Wait for next month's bill",
        "Delete the logs",
      ],
      answer: 1,
      explain: "A cap stops the bleeding today. Downgrading everything trades a quality regression for the saving; the fix lands after, proven by the eval set.",
    },
    {
      question: "How do you catch the next leak on day one instead of at month end?",
      options: [
        "Review the bill monthly",
        "A daily chart of cost per request with an alert threshold",
        "Trust the provider",
        "Cap all spending",
      ],
      answer: 1,
      explain: "Cost per request deserves a daily chart and an alert, like latency has. Monthly review finds leaks a month late.",
    },
    {
      question: "Why is the largest bill usually not the leak?",
      options: [
        "Big bills never grow",
        "A leak is growth — the line that increased the most, not the line that was always expensive",
        "Small lines matter more",
        "The bill is wrong",
      ],
      answer: 1,
      explain: "The model line is almost always the biggest bill. The leak is the largest increase; ranking by size points at the same line every month.",
    }
  ],
};
