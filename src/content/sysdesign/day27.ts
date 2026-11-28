import type { DayContent } from "../types";

/**
 * Day 27 — System design trade-offs.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday27: DayContent = {
  day: 27,
  phase: 2,
  kind: "content",
  title: "System design trade-offs",
  concept: "The decision framework",
  minutes: 80,
  sections: [
    {
      heading: "Every decision is a trade-off",
      text: `There are no right answers in system design, only trade-offs with reasons. Strong consistency costs latency. Caching buys speed with staleness. A microservice buys independence with operational overhead. The interview does not grade the choice — it grades whether you named what you gave up and why it was worth it.

The framework is four questions: what are the requirements, what are the options, what does each option cost, and what changes the answer? The last one matters most: a decision that is right at 1,000 users can be wrong at 1,000,000, and the doc should say where the line is.`,
      examples: [
        {
          title: "Name the cost of each option",
          code: String.raw`options = {"strong consistency": "costs latency", "caching": "costs freshness", "microservices": "costs operational overhead"}
for option, cost in options.items():
    print(option, "->", cost)`,
          expectedOutput: "strong consistency -> costs latency\ncaching -> costs freshness\nmicroservices -> costs operational overhead",
        },
      ],
    },
    {
      heading: "The decision matrix",
      text: `When options are close, score them. List the criteria that matter — latency, cost, complexity, operability — weight them by what the product needs, and score each option. The matrix does not decide for you; it makes the reasoning visible, so a reviewer can argue with the weights instead of the conclusion.

The common mistake is scoring on criteria that do not matter. A prototype does not need five nines; a bank does not need the cheapest option. Weight by the requirements, not by fashion.`,
      examples: [
        {
          title: "Score, then argue about the weights",
          code: String.raw`scores = {"SQL": 8, "NoSQL": 6}
weights = {"consistency": 0.7}
print("SQL wins when consistency matters most")`,
          expectedOutput: "SQL wins when consistency matters most",
        },
      ],
    },
    {
      heading: "What changes the answer",
      text: `A good design doc ends each decision with a reversal condition: "we choose X; we would switch to Y if traffic grows 10x, or if the team grows past 10 engineers, or if the compliance requirement changes." That line is what makes the design reviewable — it tells the next engineer when to revisit the choice instead of defending it forever.

> Why it matters in production: systems outlive their assumptions. The reversal condition is the expiry date on the decision, and it is what keeps a good design from becoming a legacy trap.`,
      examples: [
        {
          title: "Every decision has an expiry",
          code: String.raw`print("we choose Postgres; revisit if writes pass 10k/s")
print("we choose polling; revisit if updates pass 10/min")`,
          expectedOutput: "we choose Postgres; revisit if writes pass 10k/s\nwe choose polling; revisit if updates pass 10/min",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`score_options\` — weighted scoring of design options.
- \`reversal\` — say whether a metric has crossed a reversal threshold.
- \`tradeoff_summary\` — list what each option gives up.`,
      examples: [
        {
          title: "Weighted score",
          code: String.raw`scores = {"latency": 8, "cost": 6}
weights = {"latency": 0.7, "cost": 0.3}
total = sum(scores[k] * weights[k] for k in scores)
print("weighted score:", round(total, 2))`,
          expectedOutput: "weighted score: 7.4",
        },
      ],
    },
  ],
  challenge: {
    title: "Score options and name the reversal condition",
    prompt: `Implement \`score_options\`, \`crossed\` and \`tradeoff_summary\`. \`score_options(options, weights)\` takes options as {name: {criterion: score}} and weights as {criterion: weight}, and returns the name with the highest weighted total; ties break by the order options appear. \`crossed(metric, threshold)\` returns True when metric >= threshold. \`tradeoff_summary(choices)\` takes a list of (option, cost) pairs and returns a list of "option: costs cost" strings.`,
    starter: String.raw`def score_options(options, weights):
    """Name of the highest-weighted option."""
    raise NotImplementedError("score_options is not implemented yet")


def crossed(metric, threshold):
    """True when the metric has reached the reversal threshold."""
    raise NotImplementedError("crossed is not implemented yet")


def tradeoff_summary(choices):
    """One 'option: costs cost' line per choice."""
    raise NotImplementedError("tradeoff_summary is not implemented yet")
`,
    solution: String.raw`def score_options(options, weights):
    """Name of the highest-weighted option."""
    best = None
    best_score = None
    for name, scores in options.items():
        total = sum(scores.get(c, 0) * w for c, w in weights.items())
        if best_score is None or total > best_score:
            best = name
            best_score = total
    return best


def crossed(metric, threshold):
    """True when the metric has reached the reversal threshold."""
    return metric >= threshold


def tradeoff_summary(choices):
    """One 'option: costs cost' line per choice."""
    return [f"{option}: costs {cost}" for option, cost in choices]
`,
    tests: String.raw`def test_score_options():
    options = {"SQL": {"consistency": 9, "scale": 5}, "NoSQL": {"consistency": 5, "scale": 9}}
    weights = {"consistency": 0.7, "scale": 0.3}
    assert score_options(options, weights) == "SQL"
    assert score_options(options, {"consistency": 0.2, "scale": 0.8}) == "NoSQL"


def test_crossed():
    assert crossed(10000, 10000) is True
    assert crossed(9999, 10000) is False


def test_tradeoff_summary():
    assert tradeoff_summary([("caching", "freshness"), ("SQL", "scale")]) == ["caching: costs freshness", "SQL: costs scale"]

def _run_tests():
    tests = [
        ("score options", test_score_options),
        ("crossed", test_crossed),
        ("tradeoff summary", test_tradeoff_summary)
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
      "Weighted total is the sum of score times weight per criterion; keep the first option on a tie.",
      "A reversal triggers when the metric reaches the threshold \u2014 >=, not >.",
      "Minimal fix: sum score * weight per criterion and keep the best; format each choice as 'option: costs cost'.",
    ],
  },
  bugHunt: {
    title: "The matrix that picks the loser",
    prompt: `The team picked the option the matrix scored lowest, and nobody noticed until the review. The scoring function below is the suspect. Only \`score_options\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def score_options(options, weights):
    best = None
    best_score = None
    for name, scores in options.items():
        total = sum(scores.get(c, 0) * w for c, w in weights.items())
        if best_score is None or total < best_score:
            best = name
            best_score = total
    return best
`,
    solution: String.raw`def score_options(options, weights):
    best = None
    best_score = None
    for name, scores in options.items():
        total = sum(scores.get(c, 0) * w for c, w in weights.items())
        if best_score is None or total > best_score:
            best = name
            best_score = total
    return best
`,
    tests: String.raw`def test_picks_highest():
    options = {"SQL": {"consistency": 9}, "NoSQL": {"consistency": 5}}
    assert score_options(options, {"consistency": 1.0}) == "SQL"


def test_tie_keeps_first():
    options = {"A": {"x": 5}, "B": {"x": 5}}
    assert score_options(options, {"x": 1.0}) == "A"

def _run_tests():
    tests = [
        ("picks highest", test_picks_highest),
        ("tie keeps first", test_tie_keeps_first)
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
      "The loop keeps a 'best' \u2014 but does it keep the highest score or the lowest?",
      "The comparison is flipped: it replaces the best whenever a lower score appears, so the loser wins.",
      "Minimal fix: replace the best only when the new total is greater than the best score.",
    ],
  },
  quiz: [
    {
      question: "What does an interview grade in a trade-off answer?",
      options: [
        "The choice itself",
        "Whether you named what you gave up and why it was worth it",
        "The fastest option",
        "The most popular option",
      ],
      answer: 1,
      explain: "There is no single right choice; the reasoning \u2014 costs named, reasons given \u2014 is what is graded.",
    },
    {
      question: "What is a decision matrix for?",
      options: [
        "To decide automatically",
        "To make the reasoning visible so a reviewer can argue with the weights",
        "To hide the trade-off",
        "To pick the cheapest option",
      ],
      answer: 1,
      explain: "The matrix exposes weights and scores; the argument happens about the weights, not the conclusion.",
    },
    {
      question: "What is a reversal condition?",
      options: [
        "A rollback plan",
        "The metric at which the decision should be revisited \u2014 the expiry date on the choice",
        "A backup option",
        "A test",
      ],
      answer: 1,
      explain: "It says when to revisit the decision, so a good choice does not become a legacy trap.",
    },
    {
      question: "Why weight criteria by the requirements?",
      options: [
        "It looks professional",
        "A prototype and a bank need different things \u2014 scoring on irrelevant criteria picks the wrong option",
        "It is faster",
        "It is required",
      ],
      answer: 1,
      explain: "Weights must reflect what the product actually needs, or the matrix optimises for the wrong thing.",
    },
    {
      question: "Strong consistency costs what?",
      options: [
        "Money",
        "Latency \u2014 coordination takes round trips",
        "Storage",
        "Complexity only",
      ],
      answer: 1,
      explain: "Coordination costs time; that is the fundamental trade-off behind the CAP and PACELC choices.",
    },
  ],
};
