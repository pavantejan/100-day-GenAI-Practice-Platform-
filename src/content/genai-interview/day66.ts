import type { DayContent } from "../types";

/**
 * GenAI Interview Day 66 — Prompt caching and batch inference.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday66: DayContent = {
  day: 66,
  phase: 4,
  kind: "content",
  title: "Prompt caching and batch inference",
  concept: "Pay less per token",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "How do prompt caching and batch inference cut cost?" The model answer starts with the repeated work.

Most production prompts repeat most of their text: the same system prompt, the same few-shot examples, the same retrieved context shape. Prompt caching stores the computed prefix — the KV cache for the shared part — so a request that reuses it skips recomputing those tokens. Providers charge cached tokens at a fraction of the price, often a tenth, because the work is already done. The catch is exactness: the cache hits only when the prefix matches exactly, so prompts must be built with the stable part first and the changing part last.

Batch inference is the other lever. The Batch API and offline batching collect non-urgent requests and run them together at off-peak capacity, typically for about half the price. The trade is latency: results come back in hours, not seconds. It fits evals, bulk classification, backfills and nightly jobs — anything where the answer is needed tomorrow, not now.`,
      examples: [
        {
          title: "Stable first, variable last",
          code: String.raw`prompt = "system: ...\nuser: what is the refund policy?"
print("stable part first, user query last")`,
          expectedOutput: "stable part first, user query last",
        },
        {
          title: "Cached tokens cost a tenth",
          code: String.raw`print(10000, "tokens, 8000 cached at 90 percent off")`,
          expectedOutput: "10000 tokens, 8000 cached at 90 percent off",
        },
      ],
    },
    {
      heading: "Follow-ups: cache design, and what batching cannot do",
      text: `The first follow-up is cache design: "How do you maximise the hit rate?" Put the stable text first — system prompt, instructions, few-shot examples — and the variable text last — the user query, the retrieved chunks. A prompt that starts with the user's unique question and ends with the shared instructions never hits the cache. The ordering is the optimisation.

The second follow-up is the number: "How much does caching actually save?" It depends on the share of cached tokens. A prompt of 10,000 tokens where 8,000 are cached at a 90 percent discount costs about a fifth of the uncached price. The model answer does that arithmetic on the board, because "it saves money" is a claim and the number is the evidence.

The third follow-up is the limit: "What can batching not do?" Anything interactive. A user waiting for an answer cannot wait for a batch window, and a batch job cannot stream tokens. Batching is for work with a deadline measured in hours, and the interview answer says which workloads qualify and which do not.`,
      examples: [
        {
          title: "Batch is half price, hours later",
          code: String.raw`print("batch: half price, results in hours")`,
          expectedOutput: "batch: half price, results in hours",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers confuse the two levers. "Batch inference caches prompts" — it does not; batching runs many requests together at off-peak capacity. "Prompt caching makes the model faster" — it makes repeated prefixes cheaper and a little faster, but its main effect is cost, and the hit depends on exact prefix matching. "Caching works on any prompt" — it works only when the prefix matches exactly, so a prompt with the variable part first never hits.

Another trap: "batching halves the cost of everything." It halves the cost of batchable work — evals, classification, backfills. Interactive traffic cannot wait for a batch, and quoting the batch price for a chat product is a costing error that shows up in the first week of production.

> Why it matters in production: these are the two cheapest cost levers in serving, and they need no model change. Order the prompt stable-first, and move everything non-urgent to batch — then measure the bill, because the saving is a number, not a feeling.`,
      examples: [
        {
          title: "Interactive work cannot batch",
          code: String.raw`print("chat: now. evals: tonight.")`,
          expectedOutput: "chat: now. evals: tonight.",
        },
      ],
    },
  ],
  challenge: {
    title: "Cost with prompt caching",
    prompt: `Implement \`cache_cost(tokens, cached, price_per_1k, discount=0.9)\`. \`tokens\` is the total prompt tokens, \`cached\` of them hit the cache and cost (1 - discount) of the normal price. \`price_per_1k\` is the price per 1,000 tokens. Return the total cost as a float.

TIMEBOX: 10 minutes. Self-grade: 10,000 tokens with 8,000 cached at 90 percent off and $1 per 1k costs $2.80, not $10.`,
    starter: String.raw`def cache_cost(tokens, cached, price_per_1k, discount=0.9):
    """Return the prompt cost with cached tokens discounted.
    discount 0.9 means cached tokens cost 10% of normal."""
    raise NotImplementedError("cache_cost is not implemented yet")
`,
    solution: String.raw`def cache_cost(tokens, cached, price_per_1k, discount=0.9):
    """Return the prompt cost with cached tokens discounted.
    discount 0.9 means cached tokens cost 10% of normal."""
    uncached = tokens - cached
    return (uncached / 1000 * price_per_1k
            + cached / 1000 * price_per_1k * (1 - discount))
`,
    tests: String.raw`def test_mostly_cached():
    assert abs(cache_cost(10000, 8000, 1.0) - 2.8) < 1e-9


def test_nothing_cached():
    assert cache_cost(10000, 0, 1.0) == 10.0


def test_all_cached():
    assert abs(cache_cost(10000, 10000, 1.0) - 1.0) < 1e-9


def test_no_discount():
    assert cache_cost(10000, 8000, 1.0, discount=0.0) == 10.0


def test_price():
    assert abs(cache_cost(5000, 5000, 2.0) - 1.0) < 1e-9


def _run_tests():
    tests = [
        ("mostly cached", test_mostly_cached),
        ("nothing cached", test_nothing_cached),
        ("all cached", test_all_cached),
        ("no discount", test_no_discount),
        ("price per 1k", test_price)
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
      "Split the tokens into uncached and cached, and price each part separately.",
      "Cached tokens cost (1 - discount) of the normal price — with discount 0.9, that is a tenth.",
      "Minimal fix: (tokens - cached) / 1000 * price + cached / 1000 * price * (1 - discount).",
    ],
  },
  bugHunt: {
    title: "The bill that ignores the cache",
    prompt: `This cost calculator is used to estimate a cached workload, but the estimate never shows any saving. The tests below pin down the behaviour. Find the bug and fix it — the cached tokens are charged at full price.`,
    starter: String.raw`def cache_cost(tokens, cached, price_per_1k, discount=0.9):
    return tokens / 1000 * price_per_1k
`,
    solution: String.raw`def cache_cost(tokens, cached, price_per_1k, discount=0.9):
    uncached = tokens - cached
    return (uncached / 1000 * price_per_1k
            + cached / 1000 * price_per_1k * (1 - discount))
`,
    tests: String.raw`def test_mostly_cached():
    assert abs(cache_cost(10000, 8000, 1.0) - 2.8) < 1e-9


def test_nothing_cached():
    assert cache_cost(10000, 0, 1.0) == 10.0


def test_all_cached():
    assert abs(cache_cost(10000, 10000, 1.0) - 1.0) < 1e-9


def _run_tests():
    tests = [
        ("mostly cached", test_mostly_cached),
        ("nothing cached", test_nothing_cached),
        ("all cached", test_all_cached)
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
      "With 8,000 of 10,000 tokens cached at 90 percent off, what should the cost be — and what does the buggy code charge?",
      "The buggy code prices every token at full price. The cached ones should cost a tenth.",
      "Minimal fix: price uncached and cached tokens separately, applying (1 - discount) to the cached part.",
    ],
  },
  quiz: [
    {
      question: "How does prompt caching save money?",
      options: [
        "It shortens the prompt",
        "It reuses the computed prefix for repeated text, and providers charge cached tokens at a fraction of the price",
        "It uses a smaller model",
        "It batches requests",
      ],
      answer: 1,
      explain: "The shared prefix — system prompt, examples — is computed once. Cached tokens often cost a tenth, because the work is already done.",
    },
    {
      question: "How do you maximise the cache hit rate?",
      options: [
        "Put the variable text first",
        "Put the stable text first — system prompt, instructions, examples — and the variable text last",
        "Make prompts shorter",
        "Use more few-shot examples",
      ],
      answer: 1,
      explain: "The cache hits only on an exact prefix match. A prompt that starts with the unique user question never hits.",
    },
    {
      question: "What is batch inference for?",
      options: [
        "Interactive chat",
        "Non-urgent work — evals, bulk classification, backfills — run together at off-peak capacity for about half the price",
        "Streaming answers",
        "Faster single requests",
      ],
      answer: 1,
      explain: "Batch trades latency for price: results in hours, not seconds. It fits work with a deadline measured in hours.",
    },
    {
      question: "10,000 tokens, 8,000 cached at 90 percent off, $1 per 1k. What is the cost?",
      options: [
        "$10.00",
        "$2.80",
        "$1.00",
        "$8.00",
      ],
      answer: 1,
      explain: "Uncached: 2,000 tokens at $1 per 1k is $2. Cached: 8,000 at a tenth is $0.80. Total $2.80.",
    },
    {
      question: "Why can batch pricing not be quoted for a chat product?",
      options: [
        "Chat is too expensive",
        "Interactive traffic cannot wait for a batch window, and a batch job cannot stream",
        "Batching does not work for chat models",
        "Chat has no bulk work",
      ],
      answer: 1,
      explain: "A user waiting for an answer cannot wait hours. Quoting the batch price for chat is a costing error.",
    },
  ],
};
