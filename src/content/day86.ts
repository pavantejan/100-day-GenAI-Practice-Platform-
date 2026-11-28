import type { DayContent } from "./types";

export const day86: DayContent = {
  day: 86,
  phase: 5,
  kind: "content",
  title: "Cost engineering",
  concept: "Model router, cheap model first, escalate",
  minutes: 80,
  sections: [
    {
      heading: "The bill is a design input",
      text: `Model prices differ by 10x to 60x per token. A service that sends every query to the biggest model pays the biggest price for every greeting, every yes/no question, every trivial lookup. Cost engineering treats the model choice as a routing decision: the cheapest model that can answer correctly, with escalation only when the answer looks weak. The savings are not a rounding error — routing 80% of traffic to a model 60x cheaper cuts the bill by roughly 80%.`,
      examples: [
        {
          title: "Same tokens, 60x price gap",
          code: String.raw`COST_PER_1K = {"cheap": 0.001, "mid": 0.01, "big": 0.06}

def cost(model, tokens):
    return COST_PER_1K[model] * tokens / 1000

print("cheap 1000 tokens: $", cost("cheap", 1000))
print("big 1000 tokens: $", cost("big", 1000))`,
          expectedOutput: "cheap 1000 tokens: $ 0.001\nbig 1000 tokens: $ 0.06",
        },
      ],
    },
    {
      heading: "Route cheap first, escalate on doubt",
      text: `The router looks at the query before spending anything: short and simple goes cheap, medium goes mid, long or complex goes big. The second signal is confidence — if the cheap model answers with low confidence, re-ask the bigger model instead of serving a bad answer. Escalation costs a second call, so the threshold matters: escalate too eagerly and you pay twice for everything; too rarely and quality drops. Measure both: cost per request and answer quality per tier.`,
      examples: [
        {
          title: "Length-based routing",
          code: String.raw`def route(query):
    if len(query) < 40 and "?" not in query:
        return "cheap"
    return "big"

print(route("hi"))
print(route("Explain quantum entanglement in detail?"))`,
          expectedOutput: "cheap\nbig",
        },
      ],
    },
    {
      heading: "Track spend per model, per user, per day",
      text: `You cannot control a cost you cannot see. Record every call: model, tokens, dollars. A daily rollup per model shows whether the router is actually shifting load, and a per-user rollup shows who is spending the budget. Set a budget alert at 80% of the monthly cap — the alert that fires while there is still time to act is worth more than the one that fires after the money is gone.`,
      examples: [
        {
          title: "Spend ledger per model",
          code: String.raw`spend = {"cheap": 0.0, "big": 0.0}

def charge(model, tokens):
    rates = {"cheap": 0.001, "big": 0.06}
    spend[model] += rates[model] * tokens / 1000

charge("cheap", 2000)
charge("big", 500)
print(spend)
print("total: $", round(sum(spend.values()), 4))`,
          expectedOutput: "{'cheap': 0.002, 'big': 0.03}\ntotal: $ 0.032",
        },
      ],
    },
  ],
  challenge: {
    title: "Model router: cheap first, escalate",
    prompt: `Implement ModelRouter: route(query, confidence=1.0) returns 'big' when confidence < 0.5, 'cheap' for queries under 40 chars, 'mid' under 120 chars, else 'big'. charge(model, tokens) adds RATES[model] * tokens / 1000 to self.spend[model]. total_spend() returns the sum.`,
    starter: String.raw`RATES = {"cheap": 0.001, "mid": 0.01, "big": 0.06}


class ModelRouter:
    """Cheap model first, escalate only when needed.
    route(query, confidence): 'cheap' for short simple queries,
    'mid' for medium ones, 'big' when confidence is low or the
    query is complex. charge(model, tokens) records spend.
    total_spend() returns the sum across models."""

    def __init__(self):
        self.spend = {"cheap": 0.0, "mid": 0.0, "big": 0.0}

    def route(self, query, confidence=1.0):
        raise NotImplementedError("route is not implemented yet")

    def charge(self, model, tokens):
        raise NotImplementedError("charge is not implemented yet")

    def total_spend(self):
        raise NotImplementedError("total_spend is not implemented yet")
`,
    solution: String.raw`RATES = {"cheap": 0.001, "mid": 0.01, "big": 0.06}


class ModelRouter:
    """Cheap model first, escalate only when needed.
    route(query, confidence): 'cheap' for short simple queries,
    'mid' for medium ones, 'big' when confidence is low or the
    query is complex. charge(model, tokens) records spend.
    total_spend() returns the sum across models."""

    def __init__(self):
        self.spend = {"cheap": 0.0, "mid": 0.0, "big": 0.0}

    def route(self, query, confidence=1.0):
        if confidence < 0.5:
            return "big"
        if len(query) < 40:
            return "cheap"
        if len(query) < 120:
            return "mid"
        return "big"

    def charge(self, model, tokens):
        self.spend[model] += RATES[model] * tokens / 1000

    def total_spend(self):
        return sum(self.spend.values())
`,
    tests: String.raw`def test_short_query_is_cheap():
    r = ModelRouter()
    assert r.route("hi") == "cheap"
    assert r.route("what time is it") == "cheap"


def test_medium_query_is_mid():
    r = ModelRouter()
    q = "summarise the key points of this quarterly report for me"
    assert r.route(q) == "mid"


def test_long_query_is_big():
    r = ModelRouter()
    q = "x" * 200
    assert r.route(q) == "big"


def test_low_confidence_escalates():
    r = ModelRouter()
    assert r.route("hi", confidence=0.2) == "big"
    assert r.route("hi", confidence=0.9) == "cheap"


def test_spend_accounting():
    r = ModelRouter()
    r.charge("cheap", 1000)
    r.charge("big", 1000)
    assert abs(r.spend["cheap"] - 0.001) < 1e-9
    assert abs(r.spend["big"] - 0.06) < 1e-9
    assert abs(r.total_spend() - 0.061) < 1e-9

def _run_tests():
    tests = [
        ("short query routes cheap", test_short_query_is_cheap),
        ("medium query routes mid", test_medium_query_is_mid),
        ("long query routes big", test_long_query_is_big),
        ("low confidence escalates", test_low_confidence_escalates),
        ("spend accounting", test_spend_accounting),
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
      "Check confidence first \u2014 a low-confidence answer escalates no matter how short the query is.",
      "Then check length with two cutoffs: under 40 is cheap, under 120 is mid, anything longer is big.",
      "Minimal fix: confidence < 0.5 returns 'big'; len < 40 'cheap'; len < 120 'mid'; else 'big'; charge adds rate * tokens / 1000.",
    ],
  },
  bugHunt: {
    title: "The router that escalates everything",
    prompt: `The cost dashboard shows the big model handling 98% of traffic — including two-word greetings. The router is supposed to send short queries to the cheap model. The length checks look right. Find the bug.`,
    starter: String.raw`RATES = {"cheap": 0.001, "mid": 0.01, "big": 0.06}


class ModelRouter:
    def __init__(self):
        self.spend = {"cheap": 0.0, "mid": 0.0, "big": 0.0}

    def route(self, query, confidence=1.0):
        if confidence > 0.5:
            return "big"
        if len(query) < 40:
            return "cheap"
        if len(query) < 120:
            return "mid"
        return "big"

    def charge(self, model, tokens):
        self.spend[model] += RATES[model] * tokens / 1000

    def total_spend(self):
        return sum(self.spend.values())
`,
    solution: String.raw`RATES = {"cheap": 0.001, "mid": 0.01, "big": 0.06}


class ModelRouter:
    """Cheap model first, escalate only when needed.
    route(query, confidence): 'cheap' for short simple queries,
    'mid' for medium ones, 'big' when confidence is low or the
    query is complex. charge(model, tokens) records spend.
    total_spend() returns the sum across models."""

    def __init__(self):
        self.spend = {"cheap": 0.0, "mid": 0.0, "big": 0.0}

    def route(self, query, confidence=1.0):
        if confidence < 0.5:
            return "big"
        if len(query) < 40:
            return "cheap"
        if len(query) < 120:
            return "mid"
        return "big"

    def charge(self, model, tokens):
        self.spend[model] += RATES[model] * tokens / 1000

    def total_spend(self):
        return sum(self.spend.values())
`,
    tests: String.raw`def test_high_confidence_stays_cheap():
    r = ModelRouter()
    assert r.route("hi", confidence=0.9) == "cheap"


def test_low_confidence_escalates():
    r = ModelRouter()
    assert r.route("hi", confidence=0.2) == "big"

def _run_tests():
    tests = [
        ("high confidence stays cheap", test_high_confidence_stays_cheap),
        ("low confidence escalates", test_low_confidence_escalates),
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
      "Short queries with high confidence are going to the big model. Which check runs first?",
      "The confidence check fires on confidence > 0.5 \u2014 but high confidence should mean the cheap model is fine.",
      "Minimal fix: escalate when confidence < 0.5, not > 0.5 \u2014 low confidence is the reason to spend more.",
    ],
  },
  quiz: [
    {
      question: "Why route cheap first instead of sending everything to the best model?",
      options: [
        "Cheap models are smarter",
        "Model prices differ by 10x-60x, so routing most traffic cheap cuts the bill by most of its size",
        "Big models are slower to start",
        "Cheap models never make mistakes",
      ],
      answer: 1,
      explain: "The price gap is the whole game: 80% of traffic on a 60x-cheaper model is roughly an 80% smaller bill.",
    },
    {
      question: "When should the router escalate to a bigger model?",
      options: [
        "On every request",
        "When the query is complex or the cheap model's confidence is low",
        "When the user is new",
        "At random",
      ],
      answer: 1,
      explain: "Escalation is a quality decision, not a default. Complex input or a doubtful answer is the trigger.",
    },
    {
      question: "What is the risk of escalating too eagerly?",
      options: [
        "Quality drops",
        "You pay for two calls on most requests, erasing the savings",
        "The router gets slower",
        "Users notice",
      ],
      answer: 1,
      explain: "Every escalation is a second billable call. The threshold is a cost-versus-quality trade-off to measure, not guess.",
    },
    {
      question: "What should a spend ledger record per call?",
      options: [
        "Only the total",
        "Model, tokens and dollars \u2014 so you can see cost per model and per user",
        "Only the user",
        "Only the date",
      ],
      answer: 1,
      explain: "Per-model and per-user rollups show whether the router is working and who is spending the budget.",
    },
    {
      question: "A budget alert should fire at\u2026",
      options: [
        "100% of the cap, when the money is gone",
        "80% of the cap, while there is still time to act",
        "Never \u2014 alerts are noise",
        "1% of the cap",
      ],
      answer: 1,
      explain: "An alert that fires after the money is spent is a post-mortem, not a control.",
    },
  ],
};
