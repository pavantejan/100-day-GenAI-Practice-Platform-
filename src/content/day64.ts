import type { DayContent } from "./types";

export const day64: DayContent = {
  day: 64,
  phase: 4,
  kind: "content",
  title: "A/B testing LLM changes",
  concept: "A/B harness for two prompts, significance check",
  minutes: 80,
  sections: [
    {
      heading: "Two prompts walk into production",
      text: `You have two prompts. The new one feels better — shorter answers, cleaner citations. Feeling is not evidence, and in LLM work the difference between two prompts is usually small, noisy, and easy to imagine. An A/B test is how you stop guessing.

Split traffic at random: half the users get prompt A, half get prompt B. Measure the same outcome for both — task success, user thumbs-up, or an eval score on the same golden set. Then ask the only question that matters: is the difference bigger than chance would produce?`,
      examples: [
        {
          title: "Lift, plainly",
          code: String.raw`a_success, a_total = 100, 1000
b_success, b_total = 125, 1000
rate_a = a_success / a_total
rate_b = b_success / b_total
print("A:", rate_a, "B:", rate_b)
print("lift:", round(rate_b - rate_a, 3))`,
          expectedOutput: "A: 0.1 B: 0.125\nlift: 0.025",
        },
      ],
    },
    {
      heading: "Significance: is it real or noise?",
      text: `With 100 successes out of 1,000, the true rate could plausibly be anywhere from about 8% to 12%. So a 2.5-point lift between two arms of 1,000 users each is inside the noise — it would happen by chance about 8% of the time even if the prompts were identical.

The two-proportion z-test turns that intuition into a number. Pool the two arms to estimate the common rate, compute the standard error of the difference, and divide the observed lift by it to get a z-score. The p-value is the probability of seeing a difference at least this big if the prompts were truly equal. Below 0.05, you call it significant; above it, you keep testing or accept you cannot tell.

Two traps: peeking — checking significance every day and stopping the moment it dips below 0.05 inflates false positives, so fix the sample size before you start. And multiple comparisons — test ten prompts at once and one will look significant by luck alone.`,
      examples: [
        {
          title: "Z-test by hand",
          code: String.raw`import math

a, na, b, nb = 100, 1000, 150, 1000
pooled = (a + b) / (na + nb)
se = math.sqrt(pooled * (1 - pooled) * (1 / na + 1 / nb))
z = (b / nb - a / na) / se
p = 2 * (1 - 0.5 * (1 + math.erf(abs(z) / math.sqrt(2))))
print("z:", round(z, 2))
print("p:", round(p, 4))`,
          expectedOutput: "z: 3.38\np: 0.0007",
        },
      ],
    },
    {
      heading: "What to measure, and when to stop",
      text: `Pick one primary metric before the test starts — the one that decides the winner — and write it down. Secondary metrics are for diagnosis, not for shopping around for a win after the fact. If you test five metrics and declare victory on whichever one moved, you have run five tests and reported the luckiest.

Decide the sample size up front from the smallest lift you care about. A 1-point lift on a 10% base rate needs roughly 14,000 users per arm to detect; if you do not have that traffic, a golden-set eval with a paired comparison is the better tool. And when the test ends, ship the winner to everyone — an A/B test that never concludes is just two prompts forever.

> Why it matters in production: prompt changes are the most frequent change in an LLM system. Without an A/B harness, every one of them is a guess with a changelog.`,
      examples: [
        {
          title: "How many users do you need?",
          code: String.raw`import math

# Rough rule: to detect lift d on base rate p, per arm n ~ 16*p*(1-p)/d^2
for lift in [0.01, 0.02, 0.05]:
    n = 16 * 0.10 * 0.90 / (lift ** 2)
    print("lift", lift, "-> about", int(n), "users per arm")`,
          expectedOutput: "lift 0.01 -> about 14400 users per arm\nlift 0.02 -> about 3600 users per arm\nlift 0.05 -> about 576 users per arm",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "A/B harness for two prompts, significance check",
    prompt: `Implement the A/B harness. ab_test(a_conv, a_n, b_conv, b_n) returns a dict with lift (rate B minus rate A), z (two-proportion z-score), p (two-sided p-value) and significant (p < 0.05). Use the pooled proportion for the standard error, and the normal CDF via math.erf. Zero conversions in both arms gives lift 0, z 0, p 1.0.`,
    starter: String.raw`import math


def ab_test(a_conv, a_n, b_conv, b_n):
    """Two-proportion z-test for prompt A vs prompt B.
    Return {"lift": ..., "z": ..., "p": ..., "significant": ...}."""
    raise NotImplementedError("ab_test is not implemented yet")
`,
    solution: String.raw`import math


def _norm_cdf(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def ab_test(a_conv, a_n, b_conv, b_n):
    """Two-proportion z-test for prompt A vs prompt B.
    Return {"lift": ..., "z": ..., "p": ..., "significant": ...}."""
    rate_a = a_conv / a_n
    rate_b = b_conv / b_n
    lift = rate_b - rate_a
    pooled = (a_conv + b_conv) / (a_n + b_n)
    se = math.sqrt(pooled * (1 - pooled) * (1 / a_n + 1 / b_n))
    if se == 0:
        return {"lift": lift, "z": 0.0, "p": 1.0, "significant": False}
    z = lift / se
    p = 2 * (1 - _norm_cdf(abs(z)))
    return {"lift": lift, "z": z, "p": p, "significant": p < 0.05}
`,
    tests: String.raw`def test_no_difference():
    r = ab_test(100, 1000, 100, 1000)
    assert r["lift"] == 0.0
    assert r["z"] == 0.0
    assert r["p"] == 1.0
    assert r["significant"] is False


def test_small_lift_not_significant():
    # 10.0% vs 12.5%: z about 1.77, two-sided p about 0.077.
    r = ab_test(100, 1000, 125, 1000)
    assert abs(r["lift"] - 0.025) < 1e-9
    assert r["significant"] is False
    assert 0.05 < r["p"] < 0.10


def test_big_lift_significant():
    r = ab_test(100, 1000, 150, 1000)
    assert r["significant"] is True
    assert r["p"] < 0.05
    assert abs(r["lift"] - 0.05) < 1e-9


def test_negative_lift():
    r = ab_test(150, 1000, 100, 1000)
    assert abs(r["lift"] - (-0.05)) < 1e-9
    assert r["significant"] is True


def test_unequal_sample_sizes():
    r = ab_test(50, 500, 90, 600)
    assert abs(r["lift"] - 0.05) < 1e-9
    assert r["significant"] is True

def _run_tests():
    tests = [
        ("identical arms give lift 0 and p 1", test_no_difference),
        ("a small lift is not significant", test_small_lift_not_significant),
        ("a big lift is significant", test_big_lift_significant),
        ("a negative lift is detected too", test_negative_lift),
        ("unequal sample sizes work", test_unequal_sample_sizes),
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
      "Pooled proportion first: (a_conv + b_conv) / (a_n + b_n). The standard error is sqrt(p*(1-p)*(1/a_n + 1/b_n)).",
      "The p-value is two-sided: double the one-sided tail, 2 * (1 - CDF(|z|)). The normal CDF comes from math.erf.",
      "Minimal fix: lift = b rate minus a rate; z = lift / se; p = 2*(1 - norm_cdf(abs(z))); significant is p < 0.05; guard se == 0 with p 1.0.",
    ],
  },
  bugHunt: 
  {
    title: "The test that always shipped",
    prompt: `Every prompt change shipped as a "significant win" — even the ones that were worse. The A/B harness below is the suspect. Only the p-value is wrong.`,
    starter: String.raw`import math


def _norm_cdf(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def ab_test(a_conv, a_n, b_conv, b_n):
    """Two-proportion z-test for prompt A vs prompt B."""
    rate_a = a_conv / a_n
    rate_b = b_conv / b_n
    lift = rate_b - rate_a
    pooled = (a_conv + b_conv) / (a_n + b_n)
    se = math.sqrt(pooled * (1 - pooled) * (1 / a_n + 1 / b_n))
    if se == 0:
        return {"lift": lift, "z": 0.0, "p": 1.0, "significant": False}
    z = lift / se
    p = 1 - _norm_cdf(abs(z))
    return {"lift": lift, "z": z, "p": p, "significant": p < 0.05}
`,
    solution: String.raw`import math


def _norm_cdf(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def ab_test(a_conv, a_n, b_conv, b_n):
    """Two-proportion z-test for prompt A vs prompt B."""
    rate_a = a_conv / a_n
    rate_b = b_conv / b_n
    lift = rate_b - rate_a
    pooled = (a_conv + b_conv) / (a_n + b_n)
    se = math.sqrt(pooled * (1 - pooled) * (1 / a_n + 1 / b_n))
    if se == 0:
        return {"lift": lift, "z": 0.0, "p": 1.0, "significant": False}
    z = lift / se
    p = 2 * (1 - _norm_cdf(abs(z)))
    return {"lift": lift, "z": z, "p": p, "significant": p < 0.05}
`,
    tests: String.raw`def test_borderline_is_not_significant():
    # Two-sided p about 0.077: not significant at 0.05.
    r = ab_test(100, 1000, 125, 1000)
    assert r["significant"] is False
    assert r["p"] > 0.05


def test_clear_win_still_significant():
    r = ab_test(100, 1000, 150, 1000)
    assert r["significant"] is True


def test_no_difference():
    r = ab_test(100, 1000, 100, 1000)
    assert r["significant"] is False

def _run_tests():
    tests = [
        ("a borderline result is not significant", test_borderline_is_not_significant),
        ("a clear win stays significant", test_clear_win_still_significant),
        ("no difference stays not significant", test_no_difference),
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
      "The lift in the borderline case is 2.5 points, and the true two-sided p is about 0.077 — not significant. What p does the buggy code report?",
      "A one-sided p is half the two-sided p. This code computes the one-sided tail, so borderline results look significant.",
      "Minimal fix: multiply the tail by 2 — p = 2 * (1 - norm_cdf(abs(z))).",
    ],
  },
  quiz: [
    {
      question: "What does a p-value of 0.08 mean in an A/B test?",
      options: [
        "There is an 8% chance prompt B is better",
        "If the prompts were truly equal, a difference this big would appear about 8% of the time by chance",
        "Prompt B is 8% better",
        "The test had 8% bad data",
      ],
      answer: 1,
      explain: "The p-value is the probability of the observed difference (or bigger) under the null hypothesis that the prompts are equal. It is not the probability that B is better.",
    },
    {
      question: "Why fix the sample size before starting an A/B test?",
      options: [
        "To save money",
        "Peeking and stopping the moment p dips below 0.05 inflates false positives",
        "The test framework requires it",
        "Users prefer fixed tests",
      ],
      answer: 1,
      explain: "Repeatedly checking significance and stopping at the first dip below 0.05 is peeking — it turns a 5% false-positive rate into something far higher.",
    },
    {
      question: "You test 10 prompts at once and one shows p = 0.04. What should you suspect?",
      options: [
        "A certain win",
        "A false positive from multiple comparisons — one of ten tests will look significant by luck alone",
        "A bug in the harness",
        "The other nine prompts are broken",
      ],
      answer: 1,
      explain: "At a 5% threshold, ten tests give roughly a 40% chance that at least one looks significant by chance. Correct for multiple comparisons or test one thing at a time.",
    },
    {
      question: "A 1-point lift on a 10% base rate needs about 14,000 users per arm. You have 500 users a day. What is the better tool?",
      options: [
        "Run the A/B test for a month anyway",
        "Use a golden-set eval with a paired comparison instead",
        "Lower the significance threshold to 0.2",
        "Test with 500 users and ship whatever wins",
      ],
      answer: 1,
      explain: "Small traffic cannot detect small lifts. A paired eval on the same golden set removes user-to-user noise and can detect differences with far fewer samples.",
    },
    {
      question: "Why pick one primary metric before the test starts?",
      options: [
        "Secondary metrics are useless",
        "So you cannot shop around after the fact for whichever metric happened to move",
        "The harness only supports one metric",
        "Primary metrics are always the most important",
      ],
      answer: 1,
      explain: "Testing five metrics and declaring victory on the one that moved is five tests reported as one. The primary metric is the decision rule; the rest are diagnosis.",
    },
  ],
};
