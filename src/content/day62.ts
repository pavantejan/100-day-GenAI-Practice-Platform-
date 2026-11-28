import type { DayContent } from "./types";

export const day62: DayContent = {
  day: 62,
  phase: 4,
  kind: "content",
  title: "LLM-as-judge: biases, calibration",
  concept: "A calibrated judge with a rubric",
  minutes: 80,
  sections: [
    {
      heading: "A judge that grades its own homework",
      text: `Human grading does not scale. A thousand RAG answers need a thousand reads, so teams use an LLM as a judge: give the model a rubric, the question, and two answers, and ask it to score them. It is fast, cheap, and dangerously easy to trust.

The danger is that the judge has biases of its own, and they are systematic. It prefers the answer shown first. It prefers longer answers. It prefers its own style, and it prefers confident wording over correct wording. A judge with these biases does not measure quality — it measures resemblance to the judge.`,
      examples: [
        {
          title: "A rubric beats a vibe",
          code: String.raw`rubric = {"accuracy": 0.5, "groundedness": 0.3, "conciseness": 0.2}
scores = {"accuracy": 4, "groundedness": 5, "conciseness": 3}
total = sum(scores[k] * w for k, w in rubric.items())
print("rubric score:", round(total, 2))`,
          expectedOutput: "rubric score: 4.1",
        },
      ],
    },
    {
      heading: "The three biases to calibrate away",
      text: `Position bias: the judge favours whichever answer appears first. The fix is to run the comparison twice, with the order swapped, and average each answer's two scores. If the verdict flips when the order flips, the judge was voting on position, not quality.

Length bias: longer answers score higher even when they add nothing. The fix is a rubric that rewards conciseness, and a check that flags cases where a much longer answer wins by a small margin — those are the cases to read by hand.

Self-preference: a judge built on the same model family rates its own style higher. The fix is to use a different model as judge than as generator, and to spot-check a sample of judgements against human grades.`,
      examples: [
        {
          title: "Swap the order, average the scores",
          code: String.raw`run1 = (8, 5)   # A first: A=8, B=5
run2 = (7, 4)   # B first: B=7, A=4
a = (run1[0] + run2[1]) / 2
b = (run1[1] + run2[0]) / 2
print("A:", a, "B:", b, "-> tie" if a == b else "-> winner")`,
          expectedOutput: "A: 6.0 B: 6.0 -> tie",
        },
      ],
    },
    {
      heading: "Calibrating against humans",
      text: `A calibrated judge is still a proxy. The honest way to use one is to measure its agreement with humans on a small sample: take 50 graded pairs, have a human grade them too, and compute the agreement rate. If the judge agrees with humans 85% of the time, you know exactly how much to trust it — and you know the 15% is where human review still belongs.

Never let the judge grade the system that produced its own training data, and never tune your prompts to please the judge instead of the user. When the judge and the user disagree, the user is right.

> Why it matters in production: LLM-as-judge is how evals scale, and uncalibrated judges are how teams ship regressions while all their dashboards stay green.`,
      examples: [
        {
          title: "Judge-human agreement",
          code: String.raw`judge_calls = ["A", "B", "A", "A", "B", "B", "A", "B", "A", "B"]
human_calls = ["A", "B", "B", "A", "B", "A", "A", "B", "A", "A"]
agree = sum(1 for j, h in zip(judge_calls, human_calls) if j == h)
print("agreement:", agree, "/", len(judge_calls))
print("rate:", agree / len(judge_calls))`,
          expectedOutput: "agreement: 7 / 10\nrate: 0.7",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "A calibrated judge with a rubric",
    prompt: `Implement the judge toolkit. rubric_score takes a list of per-criterion scores and a same-length list of weights and returns the weighted mean. judge_pair takes two scores and returns "A", "B" or "tie". calibrated_judge takes two runs — run1 is (score of A, score of B) with A shown first, run2 is (score of B, score of A) with B shown first — and returns a dict with each answer's average score across both orders and the winner. length_bias_suspect takes (len_a, len_b, score_a, score_b) and returns True when one answer is at least 3x longer than the other but wins by less than 0.5 points.`,
    starter: String.raw`def rubric_score(scores, weights):
    """Weighted mean of per-criterion scores."""
    raise NotImplementedError("rubric_score is not implemented yet")


def judge_pair(score_a, score_b):
    """Return "A", "B" or "tie"."""
    raise NotImplementedError("judge_pair is not implemented yet")


def calibrated_judge(run1, run2):
    """Average each answer's score across both presentation orders.
    run1 = (A, B) with A first; run2 = (B, A) with B first.
    Return {"a": ..., "b": ..., "winner": ...}."""
    raise NotImplementedError("calibrated_judge is not implemented yet")


def length_bias_suspect(len_a, len_b, score_a, score_b):
    """True when the longer answer wins by less than 0.5 points
    while being at least 3x as long."""
    raise NotImplementedError("length_bias_suspect is not implemented yet")
`,
    solution: String.raw`def rubric_score(scores, weights):
    """Weighted mean of per-criterion scores."""
    total = sum(s * w for s, w in zip(scores, weights))
    return total / sum(weights)


def judge_pair(score_a, score_b):
    """Return "A", "B" or "tie"."""
    if score_a > score_b:
        return "A"
    if score_b > score_a:
        return "B"
    return "tie"


def calibrated_judge(run1, run2):
    """Average each answer's score across both presentation orders.
    run1 = (A, B) with A first; run2 = (B, A) with B first.
    Return {"a": ..., "b": ..., "winner": ...}."""
    a = (run1[0] + run2[1]) / 2
    b = (run1[1] + run2[0]) / 2
    return {"a": a, "b": b, "winner": judge_pair(a, b)}


def length_bias_suspect(len_a, len_b, score_a, score_b):
    """True when the longer answer wins by less than 0.5 points
    while being at least 3x as long."""
    if len_a >= 3 * len_b and score_a > score_b and score_a - score_b < 0.5:
        return True
    if len_b >= 3 * len_a and score_b > score_a and score_b - score_a < 0.5:
        return True
    return False
`,
    tests: String.raw`def test_weighted_rubric():
    assert rubric_score([4, 3, 5], [0.5, 0.3, 0.2]) == 4.0 * 0.5 + 3 * 0.3 + 5 * 0.2
    assert rubric_score([5, 5], [0.5, 0.5]) == 5.0


def test_judge_pair():
    assert judge_pair(4.5, 3.0) == "A"
    assert judge_pair(2.0, 4.0) == "B"
    assert judge_pair(3.0, 3.0) == "tie"


def test_calibrated_judge_removes_position_bias():
    # Judge favours whichever answer is shown first: in run 1 A scores
    # 8 and B 5; with the order swapped B scores 7 and A 4.
    result = calibrated_judge((8, 5), (7, 4))
    assert result["a"] == 6.0
    assert result["b"] == 6.0
    assert result["winner"] == "tie"


def test_calibrated_judge_real_difference():
    result = calibrated_judge((9, 4), (8, 5))
    assert result["a"] == 7.0
    assert result["b"] == 6.0
    assert result["winner"] == "A"


def test_length_bias_flag():
    # A is much longer but only slightly better: flag it.
    assert length_bias_suspect(200, 50, 4.2, 4.0) is True
    assert length_bias_suspect(60, 50, 4.2, 4.0) is False
    assert length_bias_suspect(200, 50, 4.9, 3.0) is False

def _run_tests():
    tests = [
        ("rubric scores are weighted means", test_weighted_rubric),
        ("judge picks the higher score", test_judge_pair),
        ("calibration averages both orders to a tie", test_calibrated_judge_removes_position_bias),
        ("calibration keeps a real difference", test_calibrated_judge_real_difference),
        ("length bias is flagged only when length dominates", test_length_bias_flag),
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
      "Calibration is an average over two runs — but the second run lists the answers in the opposite order, so A's second score is run2[1], not run2[0].",
      "rubric_score divides the weighted sum by the sum of the weights, so weights need not add up to 1.",
      "Minimal fix: rubric_score returns sum(s*w)/sum(weights); judge_pair compares the two scores; calibrated_judge averages (run1[0]+run2[1])/2 for A and (run1[1]+run2[0])/2 for B; length_bias_suspect checks a 3x length ratio with a sub-0.5 winning margin.",
    ],
  },
  bugHunt: 
  {
    title: "The calibration that kept the bias",
    prompt: `The team added order-swapping to their judge, but position bias did not go away: the answer shown first still won. The calibrated_judge below is the suspect. Only the averaging is wrong.`,
    starter: String.raw`def calibrated_judge(run1, run2):
    """Average each answer's score across both presentation orders.
    run1 = (A, B) with A first; run2 = (B, A) with B first."""
    a = (run1[0] + run2[0]) / 2
    b = (run1[1] + run2[1]) / 2
    if a > b:
        winner = "A"
    elif b > a:
        winner = "B"
    else:
        winner = "tie"
    return {"a": a, "b": b, "winner": winner}
`,
    solution: String.raw`def calibrated_judge(run1, run2):
    """Average each answer's score across both presentation orders.
    run1 = (A, B) with A first; run2 = (B, A) with B first."""
    a = (run1[0] + run2[1]) / 2
    b = (run1[1] + run2[0]) / 2
    if a > b:
        winner = "A"
    elif b > a:
        winner = "B"
    else:
        winner = "tie"
    return {"a": a, "b": b, "winner": winner}
`,
    tests: String.raw`def test_calibration_swaps_the_second_run():
    # Run 1: A first, scores (8, 5). Run 2: B first, scores (7, 4),
    # so A is the SECOND score in run 2.
    result = calibrated_judge((8, 5), (7, 4))
    assert result["a"] == 6.0
    assert result["b"] == 6.0
    assert result["winner"] == "tie"


def test_calibration_keeps_winner():
    result = calibrated_judge((9, 4), (8, 5))
    assert result["winner"] == "A"

def _run_tests():
    tests = [
        ("second run scores are read in swapped order", test_calibration_swaps_the_second_run),
        ("a genuine winner survives calibration", test_calibration_keeps_winner),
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
      "Run 2 presents the answers in the opposite order. Which position is A in during run 2?",
      "The buggy code averages run2[0] into A — but run2[0] is B's score, because B was shown first in run 2.",
      "Minimal fix: A averages run1[0] and run2[1]; B averages run1[1] and run2[0].",
    ],
  },
  quiz: [
    {
      question: "What is position bias in an LLM judge?",
      options: [
        "The judge scores answers in the wrong order",
        "The judge favours whichever answer is shown first, regardless of quality",
        "The judge refuses to rank answers",
        "The judge only reads the first paragraph",
      ],
      answer: 1,
      explain: "LLM judges systematically prefer the first-presented option. Swapping the order and averaging both runs cancels most of it.",
    },
    {
      question: "How do you calibrate away position bias?",
      options: [
        "Ask the judge to explain its reasoning",
        "Run each comparison twice with the order swapped and average each answer's scores",
        "Use a bigger judge model",
        "Score each answer separately, never in pairs",
      ],
      answer: 1,
      explain: "Two runs with swapped order give each answer one first-position score and one second-position score; averaging them removes the position advantage.",
    },
    {
      question: "A much longer answer wins by 0.2 points. What should you suspect?",
      options: [
        "The longer answer is definitely better",
        "Length bias — the judge may be rewarding length, not content",
        "The rubric is broken",
        "The shorter answer was empty",
      ],
      answer: 1,
      explain: "Length bias makes judges prefer verbose answers. A big length gap with a tiny score gap is the signature — flag it for human review.",
    },
    {
      question: "Why use a different model as judge than as generator?",
      options: [
        "It is cheaper",
        "To avoid self-preference: a judge rates its own model's style higher",
        "Different models cannot share a rubric",
        "Judges must be smaller than generators",
      ],
      answer: 1,
      explain: "A judge from the same model family systematically favours answers written in its own style, which inflates scores for its own generator.",
    },
    {
      question: "Your judge agrees with humans on 85% of 50 sampled pairs. What does that mean in practice?",
      options: [
        "The judge is useless",
        "The judge is a good proxy, but about 15% of judgements still need human review",
        "Humans are wrong 15% of the time",
        "You should stop grading with humans entirely",
      ],
      answer: 1,
      explain: "Agreement rate is the calibration number: it tells you exactly how much to trust the judge, and where human review still belongs.",
    },
  ],
};
