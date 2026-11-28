import type { DayContent } from "../types";

/**
 * GenAI Interview Day 67 — LLM gateway.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday67: DayContent = {
  day: 67,
  phase: 4,
  kind: "content",
  title: "LLM gateway",
  concept: "One door for every model call",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "What is an LLM gateway, and why would you build one?" The model answer starts with the mess it replaces.

Without a gateway, every service calls the model provider directly: its own API key, its own retry logic, its own cost tracking, its own fallback. Keys leak into different repos, one service's retry storm takes down the rate limit for all of them, and nobody knows what the month's bill will be until it arrives. A gateway is one door for every model call: every request passes through it, and it owns auth, rate limits, routing, fallbacks, cost tracking and audit logs in one place.

Routing is the gateway's core job. A request arrives with a task and a budget; the gateway picks the model — the cheap one for classification, the strong one for reasoning, the fallback when the primary is down. Semantic caching sits beside it: an incoming prompt similar enough to a cached one returns the cached answer without a model call at all. The gateway is where policy lives, and policy in one place is policy that actually holds.`,
      examples: [
        {
          title: "One door, many policies",
          code: String.raw`policies = ["auth", "rate limits", "routing", "fallbacks", "cost", "audit"]
print(len(policies), "policies in one place")`,
          expectedOutput: "6 policies in one place",
        },
        {
          title: "Cheap model for classification",
          code: String.raw`print("classification: cheap model. reasoning: strong model.")`,
          expectedOutput: "classification: cheap model. reasoning: strong model.",
        },
      ],
    },
    {
      heading: "Follow-ups: fallbacks, limits, and the single point of failure",
      text: `The first follow-up is the fallback: "What happens when the primary model is down?" The gateway routes to the fallback model, marks the response as degraded so cost reporting and confidence labels stay honest, and alerts. A fallback that silently serves weaker answers is a correctness bug; a fallback that says so is a design decision.

The second follow-up is the limit: "How do you stop one service from eating the budget?" Per-service and per-user rate limits and spend caps, enforced at the gateway, with a clear error when the cap is hit. The gateway is also where the spend dashboard lives — cost per service, per model, per day — because it sees every call.

The third follow-up is the risk: "Isn't the gateway a single point of failure?" Yes, and the answer names the mitigation: the gateway itself is stateless and horizontally scaled, its config is versioned, and clients carry a direct-provider fallback for the gateway's own outage. One door is a risk only if the door cannot fail safely.`,
      examples: [
        {
          title: "Semantic cache skips the call",
          code: String.raw`print("similar prompt: cached answer, no model call")`,
          expectedOutput: "similar prompt: cached answer, no model call",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers describe a proxy and stop. "A gateway forwards requests" is a load balancer, not a gateway — the interviewer wants routing, fallbacks, limits, cost tracking and audit logs. "A gateway makes calls faster" — it does not; it adds a hop, and it pays for that hop in policy. "Every service should have its own gateway" — that is the mess the gateway exists to replace.

Another trap: "the gateway removes the need for retries." It centralises retries — one backoff policy, one set of retryable errors — but the retries still exist, and the gateway is where they are tuned. A gateway that retries everything, including bad API keys, is a gateway that turns one bad request into many.

> Why it matters in production: the gateway is the control plane for every model call in the company. Auth, limits, routing, fallbacks, cost and audit — one place, or nowhere.`,
      examples: [
        {
          title: "A fallback must say so",
          code: String.raw`print("degraded answer, labelled as degraded")`,
          expectedOutput: "degraded answer, labelled as degraded",
        },
      ],
    },
  ],
  challenge: {
    title: "Gateway routing with budget and latency",
    prompt: `Implement \`gateway_route(model, cost, budget, latency_ms, latency_budget_ms)\`. Return \`model\` when the call fits both budgets; return "fallback" when the cost is over budget OR the latency is over budget. A call that fits one budget but not the other still falls back.

TIMEBOX: 10 minutes. Self-grade: cost over budget falls back, latency over budget falls back, both fitting returns the model.`,
    starter: String.raw`def gateway_route(model, cost, budget, latency_ms, latency_budget_ms):
    """Return model when cost and latency fit their budgets,
    else "fallback"."""
    raise NotImplementedError("gateway_route is not implemented yet")
`,
    solution: String.raw`def gateway_route(model, cost, budget, latency_ms, latency_budget_ms):
    """Return model when cost and latency fit their budgets,
    else "fallback"."""
    if cost > budget or latency_ms > latency_budget_ms:
        return "fallback"
    return model
`,
    tests: String.raw`def test_fits_both():
    assert gateway_route("gpt-4", 0.5, 1.0, 800, 1000) == "gpt-4"


def test_cost_over():
    assert gateway_route("gpt-4", 1.5, 1.0, 800, 1000) == "fallback"


def test_latency_over():
    assert gateway_route("gpt-4", 0.5, 1.0, 1500, 1000) == "fallback"


def test_both_over():
    assert gateway_route("gpt-4", 1.5, 1.0, 1500, 1000) == "fallback"


def test_exactly_at_budget():
    assert gateway_route("gpt-4", 1.0, 1.0, 1000, 1000) == "gpt-4"


def _run_tests():
    tests = [
        ("fits both budgets", test_fits_both),
        ("cost over", test_cost_over),
        ("latency over", test_latency_over),
        ("both over", test_both_over),
        ("exactly at budget", test_exactly_at_budget)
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
      "Two conditions, either of which triggers the fallback: cost over budget, or latency over budget.",
      "Use or, not and — fitting one budget is not enough.",
      "Minimal fix: if cost > budget or latency_ms > latency_budget_ms: return 'fallback'; return model.",
    ],
  },
  bugHunt: {
    title: "The gateway that ignores latency",
    prompt: `This gateway router is used in production, but slow calls keep going to the expensive model instead of the fallback. The tests below pin down the behaviour. Find the bug and fix it — one budget is never checked.`,
    starter: String.raw`def gateway_route(model, cost, budget, latency_ms, latency_budget_ms):
    if cost > budget:
        return "fallback"
    return model
`,
    solution: String.raw`def gateway_route(model, cost, budget, latency_ms, latency_budget_ms):
    if cost > budget or latency_ms > latency_budget_ms:
        return "fallback"
    return model
`,
    tests: String.raw`def test_latency_over():
    assert gateway_route("gpt-4", 0.5, 1.0, 1500, 1000) == "fallback"


def test_fits_both():
    assert gateway_route("gpt-4", 0.5, 1.0, 800, 1000) == "gpt-4"


def test_cost_over():
    assert gateway_route("gpt-4", 1.5, 1.0, 800, 1000) == "fallback"


def _run_tests():
    tests = [
        ("latency over", test_latency_over),
        ("fits both budgets", test_fits_both),
        ("cost over", test_cost_over)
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
      "A call at 1500ms against a 1000ms budget should fall back. What does the buggy code check?",
      "The buggy code never looks at latency at all — only cost.",
      "Minimal fix: also fall back when latency_ms > latency_budget_ms.",
    ],
  },
  quiz: [
    {
      question: "What problem does an LLM gateway solve?",
      options: [
        "Slow models",
        "Every service calling the provider directly, with its own keys, retries, cost tracking and fallbacks",
        "Long prompts",
        "Bad retrieval",
      ],
      answer: 1,
      explain: "Without a gateway, keys leak, one service's retry storm takes the rate limit for all, and nobody knows the bill until it arrives.",
    },
    {
      question: "What is the gateway's core job?",
      options: [
        "Forwarding requests faster",
        "Routing: picking the model per request by task and budget, with fallbacks when the primary is down",
        "Storing prompts",
        "Training models",
      ],
      answer: 1,
      explain: "Cheap model for classification, strong model for reasoning, fallback when the primary is down — plus semantic caching beside it.",
    },
    {
      question: "What must a fallback response carry?",
      options: [
        "Nothing — it is just an answer",
        "A degraded label, so cost reporting and confidence labels stay honest",
        "An apology",
        "A retry button",
      ],
      answer: 1,
      explain: "A fallback that silently serves weaker answers is a correctness bug. A fallback that says so is a design decision.",
    },
    {
      question: "How does the gateway stop one service eating the budget?",
      options: [
        "It trusts services to behave",
        "Per-service and per-user rate limits and spend caps, enforced at the gateway, with a clear error at the cap",
        "It blocks all services equally",
        "It raises the budget",
      ],
      answer: 1,
      explain: "Limits and caps at the gateway, plus a spend dashboard — cost per service, per model, per day — because it sees every call.",
    },
    {
      question: "Isn't the gateway a single point of failure?",
      options: [
        "Yes, and that is fine",
        "Yes — so it is stateless, horizontally scaled, versioned, and clients carry a direct-provider fallback for its own outage",
        "No, gateways never fail",
        "Yes, so do not build one",
      ],
      answer: 1,
      explain: "One door is a risk only if the door cannot fail safely. Stateless, scaled, versioned, with a client fallback.",
    },
  ],
};
