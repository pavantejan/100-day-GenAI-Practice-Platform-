import type { DayContent } from "./types";

/** Day 35 — Copilot Studio vs custom RAG. Verified with scripts/verify-content.mjs. */
export const day35: DayContent = {
  day: 35,
  phase: 2,
  kind: "content",
  title: "Copilot Studio vs custom RAG",
  concept: "Decision matrix and justification",
  minutes: 80,
  sections: [
    {
      heading: "Build or buy is a decision, not a default",
      text: `Copilot Studio and a custom RAG system solve the same problem — answers from your documents — with opposite trade-offs. Copilot Studio is fast to launch, managed, and integrated with Microsoft 365; a custom RAG is slower to build, fully controlled, and tunable at every layer.

The right choice depends on the constraints, not on the technology. A team that needs a working assistant this month, on SharePoint documents, with no engineers to maintain it, should not build a custom RAG. A team with strict data residency, custom retrieval, or eval gates in CI should not force those into a low-code tool.

The decision matrix in this lesson makes the trade-off explicit: list the criteria, weight them by what matters to this project, score each option, and let the arithmetic argue with your gut.`,
      examples: [
        {
          title: "Criteria, not vibes",
          code: String.raw`criteria = ["time to launch", "control", "cost", "data residency", "eval gates"]
print(len(criteria), "criteria")
print("score each option 1-5 on each, then weight them")`,
          expectedOutput: "5 criteria\nscore each option 1-5 on each, then weight them",
        },
        {
          title: "A fast launch has value",
          code: String.raw`weeks_custom = 8
weeks_copilot = 2
print("Copilot Studio ships", weeks_custom - weeks_copilot, "weeks sooner")`,
          expectedOutput: "Copilot Studio ships 6 weeks sooner",
        },
      ],
    },
    {
      heading: "The matrix, and its traps",
      text: `A weighted matrix has two traps. First, weights are opinions dressed as numbers — if "time to launch" gets a weight of 5 because the deadline is real, say so; if it gets 5 because someone likes the tool, the matrix is laundering a preference. Second, a matrix cannot capture a hard constraint: if data must stay in a specific region and one option cannot do that, no score rescues it. Constraints disqualify; criteria rank what remains.

Write the justification alongside the score. A matrix without a paragraph explaining the decision is a number nobody trusts — and a number nobody can revisit when the constraints change.

> Why it matters in production: this is the decision you will be asked to defend in an interview and in a design review. "We picked custom RAG because we needed per-role retrieval filtering and eval gates, and Copilot Studio could not provide either" is a defensible answer. "We picked it because it is better" is not.`,
      examples: [
        {
          title: "Constraints disqualify",
          code: String.raw`def allowed(option, constraints):
    return all(option.get(k) == v for k, v in constraints.items())

print(allowed({"residency": "in"}, {"residency": "in"}))
print(allowed({"residency": "eu"}, {"residency": "in"}))`,
          expectedOutput: "True\nFalse",
        },
      ],
    },
    {
      heading: "When the answer changes",
      text: `Revisit the decision when the facts change: the team grows an engineer, the document count passes a million, the compliance requirement arrives, or the low-code tool ships the feature you were missing. A decision matrix is a living document, not a one-time verdict — re-score it quarterly, or when a constraint changes.

The deliverable for today is a one-page matrix and justification for a realistic scenario: a company choosing between Copilot Studio and a custom RAG for an internal HR assistant. The challenge implements the scoring; the lesson is the reasoning.`,
      examples: [
        {
          title: "Re-score when facts change",
          code: String.raw`scores = {"copilot": 3.8, "custom": 4.1}
print("today:", max(scores, key=scores.get))
print("revisit when a constraint changes")`,
          expectedOutput: "today: custom\nrevisit when a constraint changes",
        },
      ],
    },
  ],
  challenge: {
    title: "Decision matrix and justification",
    prompt: `Implement \`score_option\`, \`recommend\` and \`check_constraints\`. \`score_option(option, weights)\` is the weighted average: sum(score * weight) / sum(weights) over the criteria present in both dicts. \`check_constraints(option, constraints)\` returns a list of the constraint keys the option violates (option value != required value). \`recommend(options, weights, constraints)\` returns the name of the highest-scoring option that violates no constraints, or None when every option violates one.`,
    starter: String.raw`def score_option(option, weights):
    """Weighted average of option's scores over the criteria
    present in both dicts. No shared criteria -> 0.0."""
    raise NotImplementedError("score_option is not implemented yet")


def check_constraints(option, constraints):
    """Return the list of constraint keys the option violates
    (option value differs from the required value)."""
    raise NotImplementedError("check_constraints is not implemented yet")


def recommend(options, weights, constraints):
    """options is a dict name -> {"scores": {...}, "facts": {...}}.
    Return the name of the highest-scoring option that violates
    no constraints, or None. Ties break by name."""
    raise NotImplementedError("recommend is not implemented yet")
`,
    solution: String.raw`def score_option(option, weights):
    """Weighted average of option's scores over the criteria
    present in both dicts. No shared criteria -> 0.0."""
    total = 0.0
    weight_sum = 0.0
    for criterion, weight in weights.items():
        if criterion in option:
            total += option[criterion] * weight
            weight_sum += weight
    if weight_sum == 0:
        return 0.0
    return total / weight_sum


def check_constraints(option, constraints):
    """Return the list of constraint keys the option violates
    (option value differs from the required value)."""
    return [key for key, value in constraints.items() if option.get(key) != value]


def recommend(options, weights, constraints):
    """options is a dict name -> {"scores": {...}, "facts": {...}}.
    Return the name of the highest-scoring option that violates
    no constraints, or None. Ties break by name."""
    best = None
    best_score = None
    for name in sorted(options):
        entry = options[name]
        if check_constraints(entry.get("facts", {}), constraints):
            continue
        score = score_option(entry.get("scores", {}), weights)
        if best_score is None or score > best_score:
            best = name
            best_score = score
    return best
`,
    tests: String.raw`WEIGHTS = {"speed": 5, "control": 3, "cost": 2}
OPTIONS = {
    "copilot": {"scores": {"speed": 5, "control": 2, "cost": 3},
                "facts": {"residency": "in"}},
    "custom": {"scores": {"speed": 2, "control": 5, "cost": 2},
               "facts": {"residency": "in"}},
}


def test_score_option():
    assert abs(score_option({"speed": 5, "control": 2}, {"speed": 5, "control": 3}) - 3.875) < 0.001
    assert score_option({}, WEIGHTS) == 0.0


def test_check_constraints():
    assert check_constraints({"residency": "eu"}, {"residency": "in"}) == ["residency"]
    assert check_constraints({"residency": "in"}, {"residency": "in"}) == []


def test_recommend():
    assert recommend(OPTIONS, WEIGHTS, {"residency": "in"}) == "copilot"
    assert recommend(OPTIONS, {"speed": 1, "control": 5, "cost": 1}, {"residency": "in"}) == "custom"


def test_recommend_none_when_all_violate():
    assert recommend(OPTIONS, WEIGHTS, {"residency": "us"}) is None

def _run_tests():
    tests = [
        ("weighted score", test_score_option),
        ("constraint check", test_check_constraints),
        ("recommendation follows weights", test_recommend),
        ("no option when all violate", test_recommend_none_when_all_violate),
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
      "score_option multiplies each shared criterion's score by its weight, sums, and divides by the sum of the weights used.",
      "check_constraints compares each required value with the option's fact and lists the keys that differ.",
      "Minimal fix: recommend skips any option with a violation, scores the rest, and keeps the highest (ties by name, since names are visited sorted).",
    ],
  },
  bugHunt: {
    title: "The matrix that ignores the deal-breaker",
    prompt: `The team picked a tool that cannot meet the data-residency requirement, because the decision matrix scored it highest. The recommend function below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def score_option(option, weights):
    total = 0.0
    weight_sum = 0.0
    for criterion, weight in weights.items():
        if criterion in option:
            total += option[criterion] * weight
            weight_sum += weight
    return total / weight_sum if weight_sum else 0.0


def recommend(options, weights, constraints):
    best = None
    best_score = None
    for name in sorted(options):
        entry = options[name]
        score = score_option(entry.get("scores", {}), weights)
        if best_score is None or score > best_score:
            best = name
            best_score = score
    return best
`,
    solution: String.raw`def score_option(option, weights):
    total = 0.0
    weight_sum = 0.0
    for criterion, weight in weights.items():
        if criterion in option:
            total += option[criterion] * weight
            weight_sum += weight
    return total / weight_sum if weight_sum else 0.0


def check_constraints(option, constraints):
    return [key for key, value in constraints.items() if option.get(key) != value]


def recommend(options, weights, constraints):
    best = None
    best_score = None
    for name in sorted(options):
        entry = options[name]
        if check_constraints(entry.get("facts", {}), constraints):
            continue
        score = score_option(entry.get("scores", {}), weights)
        if best_score is None or score > best_score:
            best = name
            best_score = score
    return best
`,
    tests: String.raw`OPTIONS = {
    "copilot": {"scores": {"speed": 5}, "facts": {"residency": "eu"}},
    "custom": {"scores": {"speed": 2}, "facts": {"residency": "in"}},
}


def test_violating_option_is_not_recommended():
    assert recommend(OPTIONS, {"speed": 5}, {"residency": "in"}) == "custom"


def test_none_when_all_violate():
    assert recommend(OPTIONS, {"speed": 5}, {"residency": "us"}) is None


def test_no_constraints_picks_highest():
    assert recommend(OPTIONS, {"speed": 5}, {}) == "copilot"

def _run_tests():
    tests = [
        ("violating option is not recommended", test_violating_option_is_not_recommended),
        ("none when all violate", test_none_when_all_violate),
        ("no constraints picks the highest", test_no_constraints_picks_highest),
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
      "The function scores every option and picks the highest. What does it never check?",
      "Constraints are passed in but never used \u2014 a disqualified option can still win on score.",
      "Minimal fix: skip any option whose facts violate a constraint before scoring it.",
    ],
  },
  quiz: [
    {
      question: "Copilot Studio's main advantage over custom RAG is\u2026",
      options: [
        "Lower cost always",
        "Speed to launch, managed hosting, and Microsoft 365 integration",
        "Better retrieval accuracy",
        "Full control of every layer",
      ],
      answer: 1,
      explain: "Low-code tools trade control for time-to-value.",
    },
    {
      question: "Custom RAG's main advantage is\u2026",
      options: [
        "It is always cheaper",
        "Full control: custom retrieval, per-role filtering, eval gates in CI",
        "It needs no engineers",
        "It launches in a week",
      ],
      answer: 1,
      explain: "When the requirements are specific, control is the reason to build.",
    },
    {
      question: "What is the first trap in a weighted decision matrix?",
      options: [
        "The weights are too small",
        "Weights are opinions dressed as numbers \u2014 a weight of 5 must be justified by a real deadline or requirement",
        "The scores are integers",
        "The matrix is too long",
      ],
      answer: 1,
      explain: "A matrix launders a preference when its weights are not defended.",
    },
    {
      question: "A hard constraint (e.g. data residency) should\u2026",
      options: [
        "Lower the option's score slightly",
        "Disqualify the option entirely, whatever its score",
        "Be ignored if the score is high",
        "Be weighted 1",
      ],
      answer: 1,
      explain: "Constraints disqualify; criteria rank what remains.",
    },
    {
      question: "When should the build-vs-buy decision be revisited?",
      options: [
        "Never \u2014 it is final",
        "When the facts change: team, scale, compliance, or a missing feature ships",
        "Every week",
        "Only when the vendor asks",
      ],
      answer: 1,
      explain: "A decision matrix is a living document, re-scored when a constraint changes.",
    },
  ],
};
