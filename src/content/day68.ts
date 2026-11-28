import type { DayContent } from "./types";

export const day68: DayContent = {
  day: 68,
  phase: 4,
  kind: "content",
  title: "Hallucination detection",
  concept: "Self-consistency scorer for answers",
  minutes: 80,
  sections: [
    {
      heading: "A confident answer can still be invented",
      text: `Hallucinations are the quiet failure of LLM systems: the answer is fluent, confident, and wrong. No error is raised, no exception is thrown, and the user has no reason to doubt it. The model does not know it is guessing — that is what makes it dangerous.

You cannot detect a hallucination by reading one answer harder. The trick is to ask the same question several times, at a temperature above zero, and compare the answers. A model that knows the answer gives you the same facts every time. A model that is guessing gives you a different guess each time.`,
      examples: [
        {
          title: "Same question, three samples",
          code: String.raw`samples = [
    "Paris is the capital of France",
    "The capital of France is Paris",
    "The Eiffel Tower is in Rome",
]
for s in samples:
    print("-", s)`,
          expectedOutput: "- Paris is the capital of France\n- The capital of France is Paris\n- The Eiffel Tower is in Rome",
        },
      ],
    },
    {
      heading: "Self-consistency as a score",
      text: `Self-consistency turns that intuition into a number. Sample the model three to five times, measure how much the answers agree with each other — word overlap is the simplest measure — and average the pairwise agreement. High agreement means the model is stable on this question; low agreement means it is guessing, and the answer should be flagged, verified against retrieval, or refused.

The majority answer — the sample that agrees most with the others — is usually the best single answer to return. It is the wisdom of the crowd, with the crowd being the same model asked five times. This is also why self-consistency costs five times the tokens: you are buying reliability with compute, so use it on the answers that matter, not on every chat reply.`,
      examples: [
        {
          title: "Word overlap between two answers",
          code: String.raw`def overlap(a, b):
    wa = set(a.lower().split())
    wb = set(b.lower().split())
    if not wa or not wb:
        return 0.0
    return len(wa & wb) / len(wa | wb)

print(overlap("Paris is the capital of France",
              "The capital of France is Paris"))`,
          expectedOutput: "1.0",
        },
      ],
    },
    {
      heading: "What self-consistency cannot catch",
      text: `Self-consistency catches guessing, not confident error. If the model has a wrong fact baked into its weights — a misconception it "knows" firmly — it will repeat the same wrong answer five times with perfect consistency. Agreement is evidence of stability, not of truth.

So pair it with grounding: check the answer's claims against retrieved context, the way faithfulness does on Day 61. Self-consistency says "the model is sure"; faithfulness says "the documents agree". An answer needs both before you trust it on anything that matters.

> Why it matters in production: a hallucination detector that flags unstable answers for verification is the difference between a wrong answer and a wrong answer that reached a customer.`,
      examples: [
        {
          title: "Flag unstable answers",
          code: String.raw`def flag(score, threshold=0.5):
    return "FLAG: verify before showing" if score < threshold else "ok"

print(flag(0.85))
print(flag(0.31))`,
          expectedOutput: "ok\nFLAG: verify before showing",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Self-consistency scorer for answers",
    prompt: `Implement the hallucination detector. word_overlap(a, b) returns the Jaccard similarity of the two answers' word sets (lowercased, split on whitespace): size of the intersection over size of the union, 0.0 when either set is empty. self_consistency_score(samples) returns the mean pairwise overlap over all pairs (1.0 for a single sample). majority_answer(samples) returns the sample with the highest mean overlap against the other samples (first sample wins ties).`,
    starter: String.raw`def word_overlap(a, b):
    """Jaccard similarity of the two answers' word sets."""
    raise NotImplementedError("word_overlap is not implemented yet")


def self_consistency_score(samples):
    """Mean pairwise word overlap. 1.0 for a single sample."""
    raise NotImplementedError("self_consistency_score is not implemented yet")


def majority_answer(samples):
    """The sample that agrees most with the others."""
    raise NotImplementedError("majority_answer is not implemented yet")
`,
    solution: String.raw`def word_overlap(a, b):
    """Jaccard similarity of the two answers' word sets."""
    wa = set(a.lower().split())
    wb = set(b.lower().split())
    if not wa or not wb:
        return 0.0
    return len(wa & wb) / len(wa | wb)


def self_consistency_score(samples):
    """Mean pairwise word overlap. 1.0 for a single sample."""
    if len(samples) < 2:
        return 1.0
    total = 0.0
    pairs = 0
    for i in range(len(samples)):
        for j in range(i + 1, len(samples)):
            total += word_overlap(samples[i], samples[j])
            pairs += 1
    return total / pairs


def majority_answer(samples):
    """The sample that agrees most with the others."""
    best = samples[0]
    best_score = -1.0
    for i, s in enumerate(samples):
        others = [t for j, t in enumerate(samples) if j != i]
        if not others:
            return s
        score = sum(word_overlap(s, t) for t in others) / len(others)
        if score > best_score:
            best_score = score
            best = s
    return best
`,
    tests: String.raw`def test_overlap_identical():
    assert word_overlap("paris is the capital", "paris is the capital") == 1.0


def test_overlap_disjoint():
    assert word_overlap("cats are cute", "dogs are loyal") == 0.2


def test_overlap_empty():
    assert word_overlap("", "hello world") == 0.0
    assert word_overlap("", "") == 0.0


def test_self_consistency_agreeing():
    samples = [
        "Paris is the capital of France",
        "The capital of France is Paris",
        "Paris, the capital of France",
    ]
    score = self_consistency_score(samples)
    assert score > 0.5


def test_self_consistency_disagreeing():
    samples = [
        "Paris is the capital of France",
        "The Eiffel Tower is in Rome",
        "Sydney is the capital of Australia",
    ]
    score = self_consistency_score(samples)
    assert score < 0.5


def test_majority_answer():
    samples = [
        "cats are cute",
        "cats are cute",
        "dogs are loyal",
    ]
    assert majority_answer(samples) == "cats are cute"


def test_single_sample():
    assert self_consistency_score(["only one"]) == 1.0
    assert majority_answer(["only one"]) == "only one"

def _run_tests():
    tests = [
        ("identical answers overlap 1.0", test_overlap_identical),
        ("different answers overlap little", test_overlap_disjoint),
        ("empty answers overlap 0", test_overlap_empty),
        ("agreeing samples score high", test_self_consistency_agreeing),
        ("disagreeing samples score low", test_self_consistency_disagreeing),
        ("majority answer is the most agreed-with", test_majority_answer),
        ("a single sample is trivially consistent", test_single_sample),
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
      "Jaccard is intersection over union of the word sets. Lowercase and split on whitespace first.",
      "The score averages every pair (i, j) with i < j — not just the pairs that include the first sample.",
      "Minimal fix: word_overlap returns len(wa & wb) / len(wa | wb) with 0.0 for empty sets; the score averages all pairs; majority_answer picks the sample with the highest mean overlap against the rest.",
    ],
  },
  bugHunt: 
  {
    title: "The detector that trusted the first guess",
    prompt: `The hallucination detector kept passing answers that were clearly unstable — the first sample was an outlier, and the rest disagreed with it. The scorer below is the suspect. Only self_consistency_score is wrong.`,
    starter: String.raw`def word_overlap(a, b):
    """Jaccard similarity of the two answers' word sets."""
    wa = set(a.lower().split())
    wb = set(b.lower().split())
    if not wa or not wb:
        return 0.0
    return len(wa & wb) / len(wa | wb)


def self_consistency_score(samples):
    """Mean pairwise word overlap. 1.0 for a single sample."""
    if len(samples) < 2:
        return 1.0
    total = 0.0
    for j in range(1, len(samples)):
        total += word_overlap(samples[0], samples[j])
    return total / (len(samples) - 1)
`,
    solution: String.raw`def word_overlap(a, b):
    """Jaccard similarity of the two answers' word sets."""
    wa = set(a.lower().split())
    wb = set(b.lower().split())
    if not wa or not wb:
        return 0.0
    return len(wa & wb) / len(wa | wb)


def self_consistency_score(samples):
    """Mean pairwise word overlap. 1.0 for a single sample."""
    if len(samples) < 2:
        return 1.0
    total = 0.0
    pairs = 0
    for i in range(len(samples)):
        for j in range(i + 1, len(samples)):
            total += word_overlap(samples[i], samples[j])
            pairs += 1
    return total / pairs
`,
    tests: String.raw`def test_score_is_pairwise_mean():
    samples = ["cats are cute", "cats are cute", "dogs are loyal"]
    # pairs: 1.0, 0.2, 0.2 -> mean about 0.467
    score = self_consistency_score(samples)
    assert abs(score - (1.0 + 0.2 + 0.2) / 3) < 1e-9


def test_disagreeing_scores_low():
    samples = [
        "Paris is the capital of France",
        "The Eiffel Tower is in Rome",
        "Sydney is the capital of Australia",
    ]
    assert self_consistency_score(samples) < 0.5

def _run_tests():
    tests = [
        ("score averages all pairs, not just pairs with the first", test_score_is_pairwise_mean),
        ("disagreeing samples score low", test_disagreeing_scores_low),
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
      "The buggy version only compares every sample against samples[0]. What happens when samples[0] is the outlier?",
      "With samples ['cats are cute', 'cats are cute', 'dogs are loyal'], the buggy score averages only the pairs with the first sample — 1.0 and 0.2 — and misses the 0.2 pair between samples 2 and 3.",
      "Minimal fix: loop over all pairs i < j and divide by the number of pairs.",
    ],
  },
  quiz: [
    {
      question: "What does a low self-consistency score tell you?",
      options: [
        "The model is broken",
        "The model gives different answers each time, so it is probably guessing and the answer needs verification",
        "The question is too easy",
        "The temperature is too low",
      ],
      answer: 1,
      explain: "Sampling the same question several times and getting different facts means the model is not stable on it — a hallucination risk, not a certainty.",
    },
    {
      question: "Why sample at a temperature above zero for self-consistency?",
      options: [
        "It is faster",
        "At temperature zero every sample is identical, so agreement tells you nothing",
        "High temperature improves accuracy",
        "It saves tokens",
      ],
      answer: 1,
      explain: "With greedy decoding the model returns the same answer every time, so the samples would agree trivially. You need sampling diversity to measure stability.",
    },
    {
      question: "What is the majority answer?",
      options: [
        "The longest sample",
        "The first sample",
        "The sample that agrees most with the other samples",
        "The sample with the most words",
      ],
      answer: 2,
      explain: "The majority answer is the one with the highest mean agreement with the rest — the consensus of the samples, which is usually the most reliable single answer.",
    },
    {
      question: "Self-consistency is 1.0 on a wrong answer. What happened?",
      options: [
        "The detector is broken",
        "The model confidently repeats the same wrong fact — self-consistency catches guessing, not confident error",
        "The temperature was too high",
        "The samples were too short",
      ],
      answer: 1,
      explain: "A wrong fact baked into the weights is stable, so it scores perfectly consistent. Pair self-consistency with grounding against retrieved context to catch this.",
    },
    {
      question: "Why not run self-consistency on every answer?",
      options: [
        "It does not work on short answers",
        "It costs 3-5x the tokens, so use it where a wrong answer is expensive",
        "It only works on factual questions",
        "It slows down the model",
      ],
      answer: 1,
      explain: "Five samples cost five generations. Spend that where a hallucination is costly — factual answers, citations, medical or financial content — not on casual chat.",
    },
  ],
};
