import type { DayContent } from "../types";

/**
 * GenAI Interview Day 64 — Serving: vLLM and KV cache.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday64: DayContent = {
  day: 64,
  phase: 4,
  kind: "content",
  title: "Serving: vLLM and KV cache",
  concept: "Throughput is a design choice",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "How does vLLM serve LLMs so much faster, and what is the KV cache?" The model answer starts with what generation actually does.

Every generated token attends to every previous token, and the key and value vectors for those tokens are recomputed on every step unless they are cached. The KV cache stores them: after the first token, each new token only computes its own key and value, and reuses the cached ones for everything before it. Without the cache, generation is quadratic in the sequence length; with it, each step is linear. The cache is the difference between a usable service and a slow one.

vLLM builds on that with three ideas. PagedAttention stores the KV cache in fixed-size blocks, like virtual memory pages, so memory is not wasted on half-empty sequences and long prompts do not fragment the cache. Continuous batching packs new requests into the running batch the moment a slot frees up, instead of waiting for the whole batch to finish. And the scheduler runs the batch as one efficient kernel launch, so the GPU stays busy instead of idling between requests.`,
      examples: [
        {
          title: "KV cache bytes for 1000 tokens",
          code: String.raw`tokens, layers, hidden = 1000, 32, 4096
print(tokens * layers * hidden * 2 * 2, "bytes")`,
          expectedOutput: "524288000 bytes",
        },
        {
          title: "Half a gigabyte, roughly",
          code: String.raw`print(round(524288000 / 1e9, 2), "GB")`,
          expectedOutput: "0.52 GB",
        },
      ],
    },
    {
      heading: "Follow-ups: eviction, prefix caching, and throughput vs latency",
      text: `The first follow-up is eviction: "What happens when the KV cache fills?" The cache is finite GPU memory, and when it fills, prefixes evict and requests recompute — throughput falls off a cliff. The model answer names the mitigation: prefix caching shares the cached prompt prefix across requests with the same system prompt, and the scheduler limits concurrency so the cache does not thrash.

The second follow-up is the trade: "Does vLLM help latency or throughput?" Mostly throughput. Continuous batching and PagedAttention raise the number of requests served per second; a single request's latency improves only a little, from the cache. If the interview question is about one user's wait, the answer is different — smaller model, speculative decoding, streaming — and saying so shows you know which knob moves which number.

The third follow-up is the number: "How big is the cache for a 32-layer model with 4,096 hidden size?" Tokens times layers times hidden size times 2 (keys and values) times bytes per value. A thousand tokens is about half a gigabyte at 16-bit precision — the kind of number an interviewer expects you to compute on the board.`,
      examples: [
        {
          title: "PagedAttention wastes less",
          code: String.raw`print("fixed-size blocks, like virtual memory pages")`,
          expectedOutput: "fixed-size blocks, like virtual memory pages",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers confuse the cache with the model. "The KV cache stores the model weights" — it does not; it stores the per-token key and value vectors computed during generation. "vLLM makes the model smarter" — it does not; it makes serving faster, and the answers are the same. "Bigger batches always help" — beyond the cache's capacity, bigger batches evict each other and throughput falls.

Another trap: forgetting the factor of 2. The cache holds keys AND values, so the size formula has a 2 in it. A candidate who computes tokens times layers times hidden size and stops has under-sized the cache by half — and in a design round, that half is the difference between a cache that fits and one that thrashes.

> Why it matters in production: serving is where GenAI cost lives. The KV cache, PagedAttention and continuous batching are the three ideas that turn a model into a service that can afford its users.`,
      examples: [
        {
          title: "Continuous batching fills freed slots",
          code: String.raw`print("new request joins when a slot frees, no waiting")`,
          expectedOutput: "new request joins when a slot frees, no waiting",
        },
      ],
    },
  ],
  challenge: {
    title: "KV cache size in bytes",
    prompt: `Implement \`kv_cache_bytes(tokens, layers, hidden, bytes_per=2)\`. The cache holds a key vector and a value vector per token per layer, each of \`hidden\` numbers at \`bytes_per\` bytes. Return the total bytes as an integer.

TIMEBOX: 10 minutes. Self-grade: the factor of 2 for keys AND values is the whole test — forget it and the cache is half the size it really is.`,
    starter: String.raw`def kv_cache_bytes(tokens, layers, hidden, bytes_per=2):
    """Return the KV cache size in bytes for a sequence.
    Keys and values, per token per layer."""
    raise NotImplementedError("kv_cache_bytes is not implemented yet")
`,
    solution: String.raw`def kv_cache_bytes(tokens, layers, hidden, bytes_per=2):
    """Return the KV cache size in bytes for a sequence.
    Keys and values, per token per layer."""
    return tokens * layers * hidden * 2 * bytes_per
`,
    tests: String.raw`def test_thousand_tokens():
    assert kv_cache_bytes(1000, 32, 4096) == 524288000


def test_one_token():
    assert kv_cache_bytes(1, 32, 4096) == 524288


def test_zero_tokens():
    assert kv_cache_bytes(0, 32, 4096) == 0


def test_eight_bit():
    assert kv_cache_bytes(1000, 32, 4096, bytes_per=1) == 262144000


def test_small_model():
    assert kv_cache_bytes(100, 12, 768) == 3686400


def _run_tests():
    tests = [
        ("thousand tokens", test_thousand_tokens),
        ("one token", test_one_token),
        ("zero tokens", test_zero_tokens),
        ("eight bit values", test_eight_bit),
        ("small model", test_small_model)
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
      "Multiply tokens by layers by hidden size — then remember what else is stored per token.",
      "The cache holds keys AND values, so there is a factor of 2, times bytes_per per number.",
      "Minimal fix: return tokens * layers * hidden * 2 * bytes_per.",
    ],
  },
  bugHunt: {
    title: "The cache sized at half its real size",
    prompt: `This KV cache calculator sized a deployment, and the cache thrashed from day one — it was half the size it needed to be. The tests below pin down the behaviour. Find the bug and fix it — one factor is missing.`,
    starter: String.raw`def kv_cache_bytes(tokens, layers, hidden, bytes_per=2):
    return tokens * layers * hidden * bytes_per
`,
    solution: String.raw`def kv_cache_bytes(tokens, layers, hidden, bytes_per=2):
    return tokens * layers * hidden * 2 * bytes_per
`,
    tests: String.raw`def test_thousand_tokens():
    assert kv_cache_bytes(1000, 32, 4096) == 524288000


def test_one_token():
    assert kv_cache_bytes(1, 32, 4096) == 524288


def test_eight_bit():
    assert kv_cache_bytes(1000, 32, 4096, bytes_per=1) == 262144000


def _run_tests():
    tests = [
        ("thousand tokens", test_thousand_tokens),
        ("one token", test_one_token),
        ("eight bit values", test_eight_bit)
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
      "1000 tokens, 32 layers, 4096 hidden, 2 bytes per value — what does the buggy code compute, and what is the true size?",
      "The cache holds keys and values. The formula needs a factor for both.",
      "Minimal fix: multiply by 2 for keys and values.",
    ],
  },
  quiz: [
    {
      question: "What does the KV cache store?",
      options: [
        "The model weights",
        "The per-token key and value vectors computed during generation, so each new token reuses them",
        "The prompts",
        "The token ids",
      ],
      answer: 1,
      explain: "Without the cache, every token recomputes every previous token's keys and values. With it, each step only computes its own.",
    },
    {
      question: "What is PagedAttention in vLLM?",
      options: [
        "A faster attention formula",
        "Storing the KV cache in fixed-size blocks, like virtual memory pages, so memory is not wasted on half-empty sequences",
        "A new model architecture",
        "A prompt template",
      ],
      answer: 1,
      explain: "Paged blocks stop long prompts fragmenting the cache and stop memory being wasted on half-empty sequences.",
    },
    {
      question: "What is continuous batching?",
      options: [
        "Waiting for a full batch before running",
        "Packing new requests into the running batch the moment a slot frees up, instead of waiting for the whole batch to finish",
        "Running one request at a time",
        "Batching only at night",
      ],
      answer: 1,
      explain: "Continuous batching keeps the GPU busy. Waiting for a whole batch to finish leaves slots idle.",
    },
    {
      question: "What happens when the KV cache fills?",
      options: [
        "Nothing — it grows",
        "Prefixes evict and requests recompute, so throughput falls off a cliff",
        "The model gets smarter",
        "Requests queue politely",
      ],
      answer: 1,
      explain: "The cache is finite GPU memory. Mitigations: prefix caching for shared system prompts, and limiting concurrency so it does not thrash.",
    },
    {
      question: "Does vLLM mainly help latency or throughput?",
      options: [
        "Latency — one user's wait",
        "Mostly throughput: more requests per second. A single request's latency improves only a little, from the cache",
        "Neither — it helps accuracy",
        "Both equally",
      ],
      answer: 1,
      explain: "Know which knob moves which number. For one user's wait, the answers are a smaller model, speculative decoding, or streaming.",
    },
  ],
};
