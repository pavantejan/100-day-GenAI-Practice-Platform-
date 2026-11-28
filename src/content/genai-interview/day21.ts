import type { DayContent } from "../types";

/**
 * GenAI Interview Day 21 — Hallucination spike.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday21: DayContent = {
  day: 21,
  phase: 2,
  kind: "content",
  title: "Hallucination spike",
  concept: "Detect, triage, fix",
  minutes: 80,
  sections: [
    {
      heading: "The incident: hallucination rate tripled overnight",
      text: `The alert fires at 9am: hallucination rate — the share of answers containing at least one unsupported claim — went from 4% to 13% overnight. No deploy happened. The first job is not to fix anything; it is to triage.

The triage write-up has five lines: what happened, in one sentence; the evidence — the numbers and one example trace; the suspected layer; the immediate mitigation; the fix and how you will prove it. Write it before touching code, because the write-up is what stops the team fixing the wrong layer.

The evidence to gather first: which questions hallucinated — one topic, or everything? Did the retrieved chunks change — a re-index, a new document, a chunking change? Did the model change — a provider update, a version pin that slipped? Did the traffic change — new users asking questions the corpus cannot answer? A spike across all topics points at the model or the retrieval layer; a spike in one topic points at one document or one chunk.`,
      examples: [
        {
          title: "The spike, as numbers",
          code: String.raw`rates = [0.04, 0.05, 0.04, 0.03, 0.13, 0.14]
baseline = sum(rates[:4]) / 4
print("baseline hallucination rate:", round(baseline, 3))
print("today:", rates[-1])
print("increase:", round(rates[-1] - baseline, 3))`,
          expectedOutput: "baseline hallucination rate: 0.04\ntoday: 0.14\nincrease: 0.1",
        }
      ],
    },
    {
      heading: "Detect, then contain, then fix",
      text: `Detection is a threshold on a rate, not a feeling: the daily hallucination rate against its 7-day baseline, with an alert when it rises more than the margin. The margin matters — too tight and the pager fires every Monday, too loose and a real spike hides for a week.

Containment comes before the fix: raise the grounding bar (require citations, refuse when the best chunk scores below the threshold), route the affected topic to a human review queue, or roll back the last change to the index. A contained incident is a bad morning; an uncontained one is a week of wrong answers in production.

The fix depends on the layer the triage named. Stale chunks mean re-indexing and a freshness check. A model update means re-running the eval set and pinning the version. New traffic the corpus cannot answer means a "don't know" path, not a better model. And the proof is the same as ever: the eval set, before and after, showing the rate back at baseline.`,
      examples: [
        {
          title: "Contain first: raise the bar",
          code: String.raw`def should_answer(best_score, threshold):
    return best_score >= threshold

print("normal threshold 0.3:", should_answer(0.35, 0.3))
print("contained threshold 0.6:", should_answer(0.35, 0.6))
print("contained threshold 0.6:", should_answer(0.72, 0.6))`,
          expectedOutput: "normal threshold 0.3: True\ncontained threshold 0.6: False\ncontained threshold 0.6: True",
        }
      ],
    },
    {
      heading: "The common wrong moves",
      text: `Three moves that make it worse:

- **"Turn the temperature down."** Temperature changes the wording, not the grounding. A hallucination caused by missing context stays a hallucination at temperature zero — it just sounds more confident.
- **"Retrain the model."** Nothing about a hallucination spike says the model needs retraining. Check the chunks, the index and the traffic first; retraining is the most expensive way to fix a data problem.
- **"Wait and see if it goes away."** A spike that goes away on its own was probably a provider-side change or a traffic blip — and if you never found out which, it will come back. Every spike gets a triage write-up, even the ones that resolve themselves.

> Why it matters in production: incidents are graded on the triage, not the fix. The engineer who names the layer in ten minutes is worth more than the one who fixes the wrong layer in a day.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Hallucination spike detector",
    prompt: `Implement \`grounding_rate(results)\` and \`detect_spike(rates, margin=0.1)\`. \`results\` is a list of (claims, context) pairs; a result is grounded when every claim appears in the context (lowercased), and \`grounding_rate\` returns the fraction grounded (1.0 when empty). \`rates\` is a list of daily hallucination rates, oldest first; \`detect_spike\` returns True when the latest rate exceeds the mean of all earlier days by more than \`margin\`. `,
    starter: String.raw`def grounding_rate(results):
    """Fraction of (claims, context) pairs that are fully grounded."""
    raise NotImplementedError("grounding_rate is not implemented yet")


def detect_spike(rates, margin=0.1):
    """True when the latest daily rate is above the earlier mean + margin."""
    raise NotImplementedError("detect_spike is not implemented yet")
`,
    solution: String.raw`def grounding_rate(results):
    """Fraction of (claims, context) pairs that are fully grounded."""
    if not results:
        return 1.0
    grounded = sum(1 for claims, ctx in results
                   if all(c.lower() in ctx.lower() for c in claims))
    return grounded / len(results)


def detect_spike(rates, margin=0.1):
    """True when the latest daily rate is above the earlier mean + margin."""
    if len(rates) < 2:
        return False
    baseline = sum(rates[:-1]) / len(rates[:-1])
    return rates[-1] > baseline + margin
`,
    tests: String.raw`def test_ground():
    ctx = "Paris is the capital of France."
    results = [(["Paris is the capital"], ctx), (["Lyon is the capital"], ctx)]
    assert grounding_rate(results) == 0.5
    assert grounding_rate([]) == 1.0
def test_spike():
    assert detect_spike([0.04, 0.05, 0.04, 0.15]) is True
    assert detect_spike([0.04, 0.05, 0.04, 0.06]) is False
def test_margin():
    assert detect_spike([0.04, 0.04, 0.14], margin=0.2) is False
    assert detect_spike([0.04, 0.04, 0.14], margin=0.05) is True
def test_short():
    assert detect_spike([0.5]) is False
    assert detect_spike([]) is False
def _run_tests():
    tests = [
        ("grounding rate counts fully grounded answers", test_ground),
        ("spike detected against the baseline", test_spike),
        ("margin is respected", test_margin),
        ("one day of data cannot spike", test_short),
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
      "A result is grounded only when every claim appears in the context.",
      "The baseline is the mean of all days except the latest — the latest day is what you are testing.",
      "Minimal fix: grounding_rate counts fully-grounded pairs; detect_spike compares the last rate against the mean of the rest plus the margin.",
    ],
  },
  bugHunt:   {
    title: "The spike detector that never fires",
    prompt: `This detector stayed silent through a real spike: the baseline kept absorbing the bad day, so the alarm never went off. The grounding-rate function is right — only the baseline in \`detect_spike\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def grounding_rate(results):
    if not results:
        return 1.0
    grounded = sum(1 for claims, ctx in results
                   if all(c.lower() in ctx.lower() for c in claims))
    return grounded / len(results)


def detect_spike(rates, margin=0.1):
    if len(rates) < 2:
        return False
    baseline = sum(rates) / len(rates)
    return rates[-1] > baseline + margin
`,
    solution: String.raw`def grounding_rate(results):
    if not results:
        return 1.0
    grounded = sum(1 for claims, ctx in results
                   if all(c.lower() in ctx.lower() for c in claims))
    return grounded / len(results)


def detect_spike(rates, margin=0.1):
    if len(rates) < 2:
        return False
    baseline = sum(rates[:-1]) / len(rates[:-1])
    return rates[-1] > baseline + margin
`,
    tests: String.raw`def test_spike():
    assert detect_spike([0.04, 0.05, 0.04, 0.15]) is True
def test_flat():
    assert detect_spike([0.04, 0.05, 0.04, 0.06]) is False
def test_short():
    assert detect_spike([0.5]) is False
def _run_tests():
    tests = [
        ("spike fires on a real jump", test_spike),
        ("no spike on a flat series", test_flat),
        ("short series cannot spike", test_short),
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
      "The baseline includes the spike day itself — what does that do to the mean?",
      "A baseline that contains the day under test dilutes the signal it is meant to detect.",
      "Minimal fix: compute the baseline from rates[:-1], not from all of rates.",
    ],
  },
  quiz: [
    {
      question: "Hallucination rate tripled overnight with no deploy. What is the first job?",
      options: [
        "Retrain the model",
        "Triage: write what happened, the evidence, the suspected layer, the mitigation",
        "Turn the temperature down",
        "Wait and see",
      ],
      answer: 1,
      explain: "Triage first. The write-up names the layer before anyone touches code — it is what stops the team fixing the wrong layer.",
    },
    {
      question: "The spike hits every topic equally. What does that point at?",
      options: [
        "One bad document",
        "The model or the retrieval layer — something shared across topics",
        "One user",
        "The eval set",
      ],
      answer: 1,
      explain: "A spike in one topic points at one document or chunk. A spike across all topics points at a shared layer: the model, the index, or the traffic.",
    },
    {
      question: "What comes before the fix in an incident?",
      options: [
        "The post-mortem",
        "Containment: raise the grounding bar, route to human review, or roll back",
        "The eval run",
        "The deploy",
      ],
      answer: 1,
      explain: "Contain first — a contained incident is a bad morning; an uncontained one is a week of wrong answers in production.",
    },
    {
      question: "Why is 'turn the temperature down' the wrong fix for a hallucination spike?",
      options: [
        "Temperature does not exist",
        "Temperature changes wording, not grounding — a missing-context hallucination stays at temperature zero",
        "It makes the model slower",
        "It costs more",
      ],
      answer: 1,
      explain: "Temperature controls sampling randomness. Grounding comes from the context; if the context is missing, the hallucination stays, more confidently worded.",
    },
    {
      question: "How do you prove the spike is fixed?",
      options: [
        "The demo looks good",
        "The eval set, before and after, showing the rate back at baseline",
        "Users stop complaining",
        "The pager stops",
      ],
      answer: 1,
      explain: "Only the eval set before and after is proof. The demo, the silence and the pager are all weaker signals.",
    }
  ],
};
