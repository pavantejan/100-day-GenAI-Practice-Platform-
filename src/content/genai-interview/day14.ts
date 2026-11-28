import type { DayContent } from "../types";

/**
 * GenAI Interview Day 14 — Model selection: open vs closed, size vs quality.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday14: DayContent = {
  day: 14,
  phase: 1,
  kind: "content",
  title: "Model selection: open vs closed, size vs quality",
  concept: "The trade-off answer",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "How do you choose between models — open vs closed, big vs small?" The model answer is a trade-off, scored against the actual workload.

**Closed models** (an API) give you the strongest quality with zero hosting: you pay per token, you get the newest version when the provider ships it, and you accept that your data leaves your network and the model can change under you. **Open models** (weights you run yourself) give you control: data stays in your network, the version never changes unless you change it, and you pay for the hardware whether it is busy or not.

**Size vs quality** is a curve, not a ranking: the smallest model that passes your eval on your questions wins, because it is faster and cheaper per token. The strong model is for the slice the small one fails — and a router that sends easy questions to the cheap model and hard ones to the strong model is usually the highest-leverage design in the whole system.

The answer must name the workload: "for a customer support bot answering from our own documents, I would start with a mid-size closed model behind a router, because…" — a model choice without a workload is a guess.`,
      examples: [
        {
          title: "Score models against the workload",
          code: String.raw`MODELS = [
    ("small-open", 72, 0.20, 300),
    ("mid-closed", 88, 3.00, 900),
    ("large-closed", 94, 12.00, 2200),
]

def pick(models, min_quality, max_cost, max_latency):
    eligible = [m for m in models if m[1] >= min_quality and m[2] <= max_cost and m[3] <= max_latency]
    if not eligible:
        return None
    return max(eligible, key=lambda m: m[1])[0]

print(pick(MODELS, 80, 5.0, 1500))
print(pick(MODELS, 90, 5.0, 1500))
print(pick(MODELS, 99, 5.0, 1500))`,
          expectedOutput: "mid-closed\nNone\nNone",
        }
      ],
    },
    {
      heading: "The follow-ups: lock-in, drift and the router",
      text: `The follow-up is usually "what if the provider changes the model?" That is model drift, and it is real: an API model can be updated without warning, and your eval scores move with it. The defences are pinning a versioned model name, re-running the eval set on every provider change, and keeping the prompt and retrieval logic model-agnostic so a swap is a config change, not a rewrite.

The router follow-up: "how do you know the router is right?" The router is itself a classifier, so it gets its own eval: what share of questions did it send to the cheap model, and what did the cheap model get wrong that the strong model would have got right? A router that saves 50% of the cost and loses 2 points of quality is a win; one that saves 50% and loses 15 points is a bug.

And the open-model follow-up: "when is self-hosting actually cheaper?" When volume is high and steady — the hardware is a fixed cost, so at enough requests per day it beats per-token pricing — or when the data cannot leave the network. At low or spiky volume, the API wins.`,
      examples: [
        {
          title: "When self-hosting beats the API",
          code: String.raw`def api_monthly(requests, tokens_per_request, price_per_million):
    return requests * tokens_per_request * price_per_million / 1_000_000

hosted_fixed = 1500.0  # dollars per month for the GPU box
for requests in [100_000, 1_000_000, 10_000_000]:
    api = api_monthly(requests, 1500, 3.0)
    print(requests, "requests: API $", round(api), "vs hosted $", hosted_fixed)`,
          expectedOutput: "100000 requests: API $ 450 vs hosted $ 1500.0\n1000000 requests: API $ 4500 vs hosted $ 1500.0\n10000000 requests: API $ 45000 vs hosted $ 1500.0",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"Use the biggest model — quality first."** Quality is a curve and the biggest model is the slowest and most expensive. The smallest model that passes the eval wins; the big one is for the hard slice.
- **"Open models are free."** The weights are free; the GPUs, the serving, the monitoring and the on-call are not. Open is a control choice and sometimes a cost choice at scale — never a free choice.
- **"We will switch models whenever a better one appears."** Every switch is a re-eval, a re-test of prompts, and a risk of drift. Switching is a decision with a cost, made on eval evidence, not on release notes.

> Why it matters in production: the model is the most expensive line item and the hardest to change. Choosing it against the workload, with a router and a version pin, is the design — picking the newest name is not.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Pick the best model under constraints",
    prompt: `Implement \`pick_model(models, min_quality, max_cost, max_latency)\`. Each model is a dict with "name", "quality" (0-100), "cost_per_m" (dollars per million tokens) and "latency_ms". Return the name of the highest-quality model that meets all three constraints, or None when no model qualifies. Break quality ties by the lower cost.`,
    starter: String.raw`def pick_model(models, min_quality, max_cost, max_latency):
    """Name of the best qualifying model, or None."""
    raise NotImplementedError("pick_model is not implemented yet")
`,
    solution: String.raw`def pick_model(models, min_quality, max_cost, max_latency):
    """Name of the best qualifying model, or None."""
    eligible = [m for m in models
                if m["quality"] >= min_quality
                and m["cost_per_m"] <= max_cost
                and m["latency_ms"] <= max_latency]
    if not eligible:
        return None
    best = max(eligible, key=lambda m: (m["quality"], -m["cost_per_m"]))
    return best["name"]
`,
    tests: String.raw`def test_pick():
    models = [
        {"name": "small", "quality": 72, "cost_per_m": 0.2, "latency_ms": 300},
        {"name": "mid", "quality": 88, "cost_per_m": 3.0, "latency_ms": 900},
        {"name": "large", "quality": 94, "cost_per_m": 12.0, "latency_ms": 2200},
    ]
    assert pick_model(models, 80, 5.0, 1500) == "mid"
    assert pick_model(models, 90, 20.0, 3000) == "large"
def test_constraints():
    models = [
        {"name": "cheap", "quality": 95, "cost_per_m": 0.2, "latency_ms": 300},
        {"name": "pricey", "quality": 96, "cost_per_m": 50.0, "latency_ms": 300},
    ]
    assert pick_model(models, 90, 5.0, 1000) == "cheap"
def test_none():
    models = [{"name": "small", "quality": 72, "cost_per_m": 0.2, "latency_ms": 300}]
    assert pick_model(models, 99, 5.0, 1500) is None
    assert pick_model([], 50, 5.0, 1500) is None
def test_tie():
    models = [
        {"name": "a", "quality": 85, "cost_per_m": 4.0, "latency_ms": 500},
        {"name": "b", "quality": 85, "cost_per_m": 2.0, "latency_ms": 500},
    ]
    assert pick_model(models, 80, 5.0, 1000) == "b"
def _run_tests():
    tests = [
        ("picks the best qualifying model", test_pick),
        ("constraints exclude models", test_constraints),
        ("no model qualifies", test_none),
        ("quality tie breaks by lower cost", test_tie),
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
      "Filter first: quality, cost and latency are all hard constraints.",
      "Among the survivors, highest quality wins; ties go to the cheaper model.",
      "Minimal fix: filter on all three constraints, then max by (quality, -cost), or None when empty.",
    ],
  },
  bugHunt:   {
    title: "The picker that always chooses the cheapest",
    prompt: `This picker recommends the cheapest model even when it fails the quality bar — and the team shipped a model that fails the eval. The constraint filter is right — only the final choice is wrong. Find the bug and fix it.`,
    starter: String.raw`def pick_model(models, min_quality, max_cost, max_latency):
    eligible = [m for m in models
                if m["quality"] >= min_quality
                and m["cost_per_m"] <= max_cost
                and m["latency_ms"] <= max_latency]
    if not eligible:
        return None
    best = min(eligible, key=lambda m: m["cost_per_m"])
    return best["name"]
`,
    solution: String.raw`def pick_model(models, min_quality, max_cost, max_latency):
    eligible = [m for m in models
                if m["quality"] >= min_quality
                and m["cost_per_m"] <= max_cost
                and m["latency_ms"] <= max_latency]
    if not eligible:
        return None
    best = max(eligible, key=lambda m: (m["quality"], -m["cost_per_m"]))
    return best["name"]
`,
    tests: String.raw`def test_quality():
    models = [
        {"name": "cheap", "quality": 80, "cost_per_m": 0.2, "latency_ms": 300},
        {"name": "strong", "quality": 92, "cost_per_m": 3.0, "latency_ms": 900},
    ]
    assert pick_model(models, 75, 5.0, 1500) == "strong"
def test_constraints():
    models = [
        {"name": "strong", "quality": 92, "cost_per_m": 50.0, "latency_ms": 900},
        {"name": "ok", "quality": 80, "cost_per_m": 3.0, "latency_ms": 900},
    ]
    assert pick_model(models, 75, 5.0, 1500) == "ok"
def test_none():
    models = [{"name": "small", "quality": 72, "cost_per_m": 0.2, "latency_ms": 300}]
    assert pick_model(models, 99, 5.0, 1500) is None
def _run_tests():
    tests = [
        ("picks quality over price", test_quality),
        ("still respects constraints", test_constraints),
        ("none when nothing qualifies", test_none),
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
      "The filter is right but the winner is the cheapest eligible model — is cheapest the goal?",
      "Among eligible models, quality is the objective and cost is only the tie-break.",
      "Minimal fix: pick max by (quality, -cost) instead of min by cost.",
    ],
  },
  quiz: [
    {
      question: "What is the usual right answer for model size?",
      options: [
        "Always the biggest",
        "The smallest model that passes your eval on your questions",
        "Always the cheapest",
        "The newest release",
      ],
      answer: 1,
      explain: "Quality is a curve. The smallest model that passes the eval wins on latency and cost; the strong model is for the slice the small one fails.",
    },
    {
      question: "What do you give up with a closed (API) model?",
      options: [
        "Quality",
        "Control: your data leaves your network and the model can change under you",
        "Speed",
        "The ability to prompt",
      ],
      answer: 1,
      explain: "API models give top quality with zero hosting, but the data leaves your network and version changes arrive unannounced.",
    },
    {
      question: "How do you defend against a provider silently updating the model?",
      options: [
        "Trust the provider",
        "Pin a versioned model name and re-run the eval set on every change",
        "Use a bigger model",
        "Cache everything",
      ],
      answer: 1,
      explain: "Version pinning plus eval re-runs make drift visible. Keeping prompts model-agnostic makes a swap a config change.",
    },
    {
      question: "How do you know a cost-saving router is actually working?",
      options: [
        "The bill went down",
        "Measure what it routed where, and what the cheap model got wrong that the strong model would have got right",
        "Users stopped complaining",
        "It routes fast",
      ],
      answer: 1,
      explain: "A router is a classifier with its own eval. Saving 50% while losing 2 quality points is a win; losing 15 points is a bug.",
    },
    {
      question: "When is self-hosting an open model actually cheaper than the API?",
      options: [
        "Always — the weights are free",
        "At high, steady volume, where fixed hardware beats per-token pricing, or when data cannot leave the network",
        "Never",
        "At low volume",
      ],
      answer: 1,
      explain: "The weights are free; the GPUs and operations are not. Self-hosting wins at high steady volume or under data-residency constraints.",
    }
  ],
};
