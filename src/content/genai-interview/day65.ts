import type { DayContent } from "../types";

/**
 * GenAI Interview Day 65 — Speculative decoding and MoE.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday65: DayContent = {
  day: 65,
  phase: 4,
  kind: "content",
  title: "Speculative decoding and MoE",
  concept: "Faster tokens, sparser experts",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "How does speculative decoding speed up generation, and what is a mixture of experts?" The model answer has two halves, and both are about doing less work per token.

Speculative decoding drafts ahead. A small, fast draft model proposes several tokens; the large target model then checks them all in one forward pass, accepting the ones it agrees with and correcting the first one it rejects. When the draft is usually right, most tokens cost a cheap draft step instead of an expensive target step, and generation runs two to three times faster. When the draft is usually wrong, the verification still costs one target pass — so the speedup depends entirely on how often the draft agrees with the target.

A mixture of experts makes the model itself sparser. Instead of one feed-forward network per layer, the layer has many expert networks, and a router sends each token to only the top one or two. A model with 8 experts and top-2 routing activates about a quarter of its parameters per token: the capacity of a big model at the compute cost of a much smaller one. The price is the router — it must balance load across experts, or some experts starve and others overload.`,
      examples: [
        {
          title: "Draft, then verify in one pass",
          code: String.raw`draft = ["the", "cat", "sat"]
print(len(draft), "drafted tokens, one verification pass")`,
          expectedOutput: "3 drafted tokens, one verification pass",
        },
        {
          title: "Acceptance rate decides the speedup",
          code: String.raw`accepted = 8
proposed = 10
print(accepted / proposed * 100, "percent accepted")`,
          expectedOutput: "80.0 percent accepted",
        },
      ],
    },
    {
      heading: "Follow-ups: acceptance rate, routing, and the trade",
      text: `The first follow-up is the acceptance rate: "What decides the speedup?" The fraction of drafted tokens the target accepts. A draft that agrees 80 percent of the time gives a large speedup; a draft that agrees 30 percent of the time gives almost none, because every rejection still costs a verification pass. The model answer names the number that matters, not just the mechanism.

The second follow-up is routing: "What breaks in MoE?" Load imbalance. If the router sends most tokens to two experts, those experts become the bottleneck and the rest sit idle; training adds a load-balancing loss to spread tokens evenly. At serving time, the same imbalance shows up as latency — the slow expert decides the step time.

The third follow-up is the trade: "When would you not use either?" Speculative decoding needs a good draft model — without one, it is overhead. MoE needs enough traffic to keep many experts busy and enough memory to hold them all. For a small deployment, a dense small model is simpler and often faster.`,
      examples: [
        {
          title: "Top-2 of 8 experts",
          code: String.raw`print("2 of 8 experts active per token")`,
          expectedOutput: "2 of 8 experts active per token",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers overclaim. "Speculative decoding makes the model generate better tokens" — it does not; the accepted tokens are exactly the target model's tokens, so quality is identical and only speed changes. "MoE activates all experts for every token" — it does not; that would be a dense model with extra steps. Top-1 or top-2 routing is the whole point.

Another trap: "more experts is always better." More experts means more capacity, but also more memory, a harder router, and worse load balance. The interviewer wants the trade: capacity against routing cost and memory, with the acceptance rate or the load balance as the number that decides it.

> Why it matters in production: both ideas are throughput levers, and both have a single number that decides whether they help — the acceptance rate for speculation, the load balance for MoE. Name the number and the answer is complete.`,
      examples: [
        {
          title: "Quality is identical",
          code: String.raw`print("accepted tokens are the target model's tokens")`,
          expectedOutput: "accepted tokens are the target model's tokens",
        },
      ],
    },
  ],
  challenge: {
    title: "Count the accepted draft prefix",
    prompt: `Implement \`accepted_prefix(flags)\`. \`flags\` is a list of booleans: True when the target model accepted that drafted token, False when it rejected it. Verification stops at the first rejection, so return the count of True values before the first False. All True returns the full length; an empty list returns 0.

TIMEBOX: 10 minutes. Self-grade: [True, True, False, True] accepts 2, not 3 — the token after the rejection never runs.`,
    starter: String.raw`def accepted_prefix(flags):
    """Return the number of accepted tokens before the first
    rejection."""
    raise NotImplementedError("accepted_prefix is not implemented yet")
`,
    solution: String.raw`def accepted_prefix(flags):
    """Return the number of accepted tokens before the first
    rejection."""
    count = 0
    for flag in flags:
        if not flag:
            break
        count += 1
    return count
`,
    tests: String.raw`def test_stops_at_first_rejection():
    assert accepted_prefix([True, True, False, True]) == 2


def test_all_accepted():
    assert accepted_prefix([True, True, True]) == 3


def test_first_rejected():
    assert accepted_prefix([False, True, True]) == 0


def test_empty():
    assert accepted_prefix([]) == 0


def test_all_rejected():
    assert accepted_prefix([False, False]) == 0


def _run_tests():
    tests = [
        ("stops at first rejection", test_stops_at_first_rejection),
        ("all accepted", test_all_accepted),
        ("first rejected", test_first_rejected),
        ("empty list", test_empty),
        ("all rejected", test_all_rejected)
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
      "Walk the flags in order and stop at the first False — the tokens after it never count.",
      "Count the True values before the break, and return 0 when the first flag is False.",
      "Minimal fix: count = 0; for flag in flags: if not flag: break; count += 1; return count.",
    ],
  },
  bugHunt: {
    title: "The verifier that counts rejected tokens",
    prompt: `This acceptance counter feeds a speculative-decoding dashboard, but it reports more accepted tokens than the target model actually verified. The tests below pin down the behaviour. Find the bug and fix it — the count runs past the rejection.`,
    starter: String.raw`def accepted_prefix(flags):
    return sum(1 for flag in flags if flag)
`,
    solution: String.raw`def accepted_prefix(flags):
    count = 0
    for flag in flags:
        if not flag:
            break
        count += 1
    return count
`,
    tests: String.raw`def test_stops_at_first_rejection():
    assert accepted_prefix([True, True, False, True]) == 2


def test_first_rejected():
    assert accepted_prefix([False, True, True]) == 0


def test_all_accepted():
    assert accepted_prefix([True, True, True]) == 3


def _run_tests():
    tests = [
        ("stops at first rejection", test_stops_at_first_rejection),
        ("first rejected", test_first_rejected),
        ("all accepted", test_all_accepted)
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
      "With flags [True, True, False, True], how many tokens did the target actually accept?",
      "Verification stops at the first rejection — the True after the False never runs, so it must not be counted.",
      "Minimal fix: break at the first False instead of counting every True.",
    ],
  },
  quiz: [
    {
      question: "How does speculative decoding speed up generation?",
      options: [
        "A bigger model",
        "A small draft model proposes tokens; the large target verifies them all in one pass, accepting the ones it agrees with",
        "A longer context window",
        "More GPUs",
      ],
      answer: 1,
      explain: "When the draft is usually right, most tokens cost a cheap draft step. Quality is identical — the accepted tokens are the target's tokens.",
    },
    {
      question: "What decides the speculative-decoding speedup?",
      options: [
        "The draft model's size",
        "The acceptance rate — the fraction of drafted tokens the target accepts",
        "The context length",
        "The batch size",
      ],
      answer: 1,
      explain: "An 80 percent acceptance rate gives a large speedup; 30 percent gives almost none, because every rejection still costs a verification pass.",
    },
    {
      question: "What is a mixture of experts?",
      options: [
        "Many models voting",
        "One layer with many expert networks, where a router sends each token to only the top one or two",
        "A model trained on many domains",
        "An ensemble of small models",
      ],
      answer: 1,
      explain: "Top-2 routing over 8 experts activates about a quarter of the parameters per token: big-model capacity at small-model compute cost.",
    },
    {
      question: "What breaks in MoE serving?",
      options: [
        "Too many experts",
        "Load imbalance: the router sends most tokens to a few experts, which become the bottleneck while the rest idle",
        "Too few tokens",
        "The draft model",
      ],
      answer: 1,
      explain: "The slow expert decides the step time. Training adds a load-balancing loss; serving must watch the same imbalance.",
    },
    {
      question: "Does speculative decoding change answer quality?",
      options: [
        "Yes, it improves it",
        "No — accepted tokens are exactly the target model's tokens, so quality is identical and only speed changes",
        "Yes, it makes it worse",
        "It depends on the draft model",
      ],
      answer: 1,
      explain: "The target verifies every token. Speculation is a speed lever, not a quality lever.",
    },
  ],
};
