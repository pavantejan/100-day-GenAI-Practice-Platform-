import type { DayContent } from "./types";

/**
 * Day 92 — Serving LLMs at scale: vLLM, KV cache, speculative decoding.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * The KV cache and scheduler are pure-Python simulations — no vllm
 * import anywhere. Load balancing lives in the System Design module.
 */
export const day92: DayContent = {
  day: 92,
  phase: 5,
  kind: "content",
  title: "Serving LLMs at scale: vLLM, KV cache, speculative decoding",
  concept: "vLLM, KV cache, batching and the LLM gateway",
  minutes: 80,
  sections: [
    {
      heading: "The KV cache: never recompute what you already know",
      text: `Every token a model generates attends to every token before it. Without a cache, generating token 500 means recomputing the keys and values for all 499 earlier tokens — quadratic work for every single token. The KV cache stores those keys and values once, so each new token only computes its own. It is the single biggest reason modern serving is fast.

The cache is also the biggest memory cost in serving. Its size is layers × 2 (keys and values) × tokens × hidden size × bytes per value — for a 32-layer model with a 4096 hidden size, 1024 tokens at 2 bytes each is half a gigabyte for one sequence. vLLM's core trick is PagedAttention: it stores the cache in fixed-size blocks, like operating-system pages, so memory is allocated in blocks, shared between sequences that share a prefix, and never wasted on a half-empty giant allocation.`,
      examples: [
        {
          title: "How big is one sequence's KV cache?",
          code: String.raw`layers = 32
hidden = 4096
tokens = 1024
bytes_per_value = 2
size = layers * 2 * tokens * hidden * bytes_per_value
print("KV cache bytes:", size)
print("KV cache MB:", size // (1024 * 1024))`,
          expectedOutput: "KV cache bytes: 536870912\nKV cache MB: 512",
        },
        {
          title: "Evict the oldest, never the newest",
          code: String.raw`cache = ["seq-a", "seq-b", "seq-c"]
cache.pop(0)
print("after eviction:", cache)
print("newest still cached:", "seq-c" in cache)`,
          expectedOutput: "after eviction: ['seq-b', 'seq-c']\nnewest still cached: True",
        },
      ],
    },
    {
      heading: "Continuous batching: fill every step",
      text: `Old serving waited for a whole batch to finish before starting the next — a short request stuck behind a long one, GPU idle between batches. vLLM's continuous batching works token by token: at every step, the scheduler packs as many requests as the token budget allows, starts new ones the moment a slot frees, and never waits for the slowest request in the batch.

The budget is the guard: each step can spend only so many tokens, so the scheduler fills greedily in order and defers the rest to the next step. A request that does not fit this step is not rejected — it waits one step, which at 20ms a step is invisible. The result is throughput several times higher than static batching on the same GPU, because the GPU is never idle and never over-committed.`,
      examples: [
        {
          title: "Greedy fill against a token budget",
          code: String.raw`budget = 512
requests = [200, 200, 200, 100]
batch = []
used = 0
for r in requests:
    if used + r <= budget:
        batch.append(r)
        used += r
print("batched:", batch)
print("tokens used:", used)
print("deferred:", len(requests) - len(batch))`,
          expectedOutput: "batched: [200, 200, 100]\ntokens used: 500\ndeferred: 1",
        },
      ],
    },
    {
      heading: "Speculative decoding and the LLM gateway",
      text: `Speculative decoding makes generation faster without a bigger model: a small draft model proposes several tokens at once, and the big target model checks them all in one forward pass. Tokens the target agrees with are kept; the first disagreement stops the run, and the target writes one corrected token. When the draft is usually right, one big-model pass produces several tokens instead of one.

In front of all of this sits the LLM gateway: one door for every model call. It routes ("cheap" tasks to the small model, "smart" tasks to the large one), authenticates callers, enforces per-model rate limits and budgets, and logs every call for cost accounting. The gateway is not a load balancer — that lives in the System Design module — it is the policy layer: who may call which model, how much they may spend, and what happens when they exceed it.

> Why it matters in production: serving is where the model's cost becomes the product's cost. The KV cache decides your memory, batching decides your throughput, speculative decoding decides your latency, and the gateway decides who pays for all of it.`,
      examples: [
        {
          title: "Draft tokens the target accepts",
          code: String.raw`draft = ["the", "cat", "sat", "down"]
target = ["the", "cat", "sat", "up"]
accepted = 0
for d, t in zip(draft, target):
    if d == t:
        accepted += 1
    else:
        break
print("accepted draft tokens:", accepted)
print("tokens generated this step:", accepted + 1)`,
          expectedOutput: "accepted draft tokens: 3\ntokens generated this step: 4",
        },
        {
          title: "The gateway routes by task",
          code: String.raw`ROUTES = {"cheap": "small-model", "smart": "large-model"}


def route(task):
    return ROUTES.get(task, "small-model")


print(route("cheap"))
print(route("smart"))
print(route("unknown"))`,
          expectedOutput: "small-model\nlarge-model\nsmall-model",
        },
      ],
    },
  ],
  challenge: {
    title: "Simulate vLLM: KV cache, batching, speculative decoding",
    prompt: `Implement \`KVCache\`, \`schedule\` and \`speculative_accept\`. \`KVCache(capacity_tokens)\` stores entries as (request id, token count): \`store(req_id, n_tokens)\` appends an entry and evicts the OLDEST entries until the total fits the capacity; \`total_tokens()\` returns the stored total; \`has(req_id)\` reports whether that request still has cached tokens. \`schedule(requests, token_budget)\` takes (req_id, tokens) pairs and greedily accepts them in order while they fit the budget, returning (accepted_ids, deferred_ids). \`speculative_accept(draft, target)\` returns the count of matching tokens from the start of both lists.`,
    starter: String.raw`class KVCache:
    """A tiny vLLM-style KV cache. Entries are (request id,
    token count) in insertion order; over capacity, the
    OLDEST entries are evicted first."""

    def __init__(self, capacity_tokens):
        self.capacity = capacity_tokens
        self.entries = []

    def store(self, req_id, n_tokens):
        raise NotImplementedError("store is not implemented yet")

    def total_tokens(self):
        raise NotImplementedError("total_tokens is not implemented yet")

    def has(self, req_id):
        raise NotImplementedError("has is not implemented yet")


def schedule(requests, token_budget):
    """Greedy continuous batching: accept requests in order
    while they fit the token budget. Returns
    (accepted_ids, deferred_ids)."""
    raise NotImplementedError("schedule is not implemented yet")


def speculative_accept(draft, target):
    """Count the draft tokens the target model accepts:
    the matching prefix of draft and target."""
    raise NotImplementedError("speculative_accept is not implemented yet")
`,
    solution: String.raw`class KVCache:
    """A tiny vLLM-style KV cache. Entries are (request id,
    token count) in insertion order; over capacity, the
    OLDEST entries are evicted first."""

    def __init__(self, capacity_tokens):
        self.capacity = capacity_tokens
        self.entries = []

    def store(self, req_id, n_tokens):
        self.entries.append([req_id, n_tokens])
        while self.total_tokens() > self.capacity and self.entries:
            self.entries.pop(0)

    def total_tokens(self):
        return sum(n for _, n in self.entries)

    def has(self, req_id):
        return any(req == req_id for req, _ in self.entries)


def schedule(requests, token_budget):
    """Greedy continuous batching: accept requests in order
    while they fit the token budget. Returns
    (accepted_ids, deferred_ids)."""
    accepted = []
    deferred = []
    used = 0
    for req_id, tokens in requests:
        if used + tokens <= token_budget:
            accepted.append(req_id)
            used += tokens
        else:
            deferred.append(req_id)
    return accepted, deferred


def speculative_accept(draft, target):
    """Count the draft tokens the target model accepts:
    the matching prefix of draft and target."""
    accepted = 0
    for d, t in zip(draft, target):
        if d == t:
            accepted += 1
        else:
            break
    return accepted
`,
    tests: String.raw`def test_kv_cache_stores_within_capacity():
    cache = KVCache(1000)
    cache.store("a", 400)
    cache.store("b", 400)
    assert cache.total_tokens() == 800
    assert cache.has("a") is True
    assert cache.has("b") is True


def test_kv_cache_evicts_oldest():
    cache = KVCache(1000)
    cache.store("a", 400)
    cache.store("b", 400)
    cache.store("c", 400)
    assert cache.total_tokens() == 800
    assert cache.has("a") is False
    assert cache.has("b") is True
    assert cache.has("c") is True


def test_kv_cache_evicts_whole_entries():
    cache = KVCache(500)
    cache.store("a", 400)
    cache.store("b", 400)
    assert cache.total_tokens() == 400
    assert cache.has("a") is False
    assert cache.has("b") is True


def test_schedule_greedy_fill():
    accepted, deferred = schedule([("r1", 200), ("r2", 200), ("r3", 200), ("r4", 100)], 512)
    assert accepted == ["r1", "r2", "r4"]
    assert deferred == ["r3"]


def test_schedule_empty_and_exact():
    assert schedule([], 512) == ([], [])
    accepted, deferred = schedule([("r1", 512)], 512)
    assert accepted == ["r1"] and deferred == []


def test_speculative_accept():
    assert speculative_accept(["the", "cat", "sat", "down"], ["the", "cat", "sat", "up"]) == 3
    assert speculative_accept(["a", "b"], ["a", "b"]) == 2
    assert speculative_accept(["a", "b"], ["x", "b"]) == 0
    assert speculative_accept([], ["a"]) == 0


def _run_tests():
    tests = [
        ("KV cache stores within capacity", test_kv_cache_stores_within_capacity),
        ("KV cache evicts the oldest", test_kv_cache_evicts_oldest),
        ("KV cache evicts whole oldest entries", test_kv_cache_evicts_whole_entries),
        ("scheduler fills greedily", test_schedule_greedy_fill),
        ("scheduler handles empty and exact fits", test_schedule_empty_and_exact),
        ("speculative accept counts the prefix", test_speculative_accept),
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
      "store appends the new entry, then evicts whole entries from the front while the total is over capacity.",
      "schedule walks the requests in order, accepting while used + tokens fits the budget and deferring the rest.",
      "Minimal fix: speculative_accept walks both lists together and stops at the first mismatch; the KV cache pops from the front, never the back.",
    ],
  },
  bugHunt: {
    title: "The KV cache that evicted the newest",
    prompt: `After a deploy, cache hit rates collapsed: sequences that were just stored are gone, while ancient sequences linger. The eviction in the KV cache below is the suspect. Only \`store\` is wrong.`,
    starter: String.raw`class KVCache:
    def __init__(self, capacity_tokens):
        self.capacity = capacity_tokens
        self.entries = []

    def store(self, req_id, n_tokens):
        self.entries.append([req_id, n_tokens])
        while self.total_tokens() > self.capacity and self.entries:
            self.entries.pop()

    def total_tokens(self):
        return sum(n for _, n in self.entries)

    def has(self, req_id):
        return any(req == req_id for req, _ in self.entries)
`,
    solution: String.raw`class KVCache:
    def __init__(self, capacity_tokens):
        self.capacity = capacity_tokens
        self.entries = []

    def store(self, req_id, n_tokens):
        self.entries.append([req_id, n_tokens])
        while self.total_tokens() > self.capacity and self.entries:
            self.entries.pop(0)

    def total_tokens(self):
        return sum(n for _, n in self.entries)

    def has(self, req_id):
        return any(req == req_id for req, _ in self.entries)
`,
    tests: String.raw`def test_oldest_evicted_first():
    cache = KVCache(1000)
    cache.store("a", 400)
    cache.store("b", 400)
    cache.store("c", 400)
    assert cache.has("a") is False
    assert cache.has("c") is True


def test_newest_survives():
    cache = KVCache(500)
    cache.store("a", 100)
    cache.store("b", 400)
    cache.store("c", 400)
    assert cache.has("a") is False
    assert cache.has("c") is True
    assert cache.total_tokens() == 400


def _run_tests():
    tests = [
        ("oldest evicted first", test_oldest_evicted_first),
        ("newest survives", test_newest_survives),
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
      "The cache evicts to make room. Which end of the entries list does it evict from — the front or the back?",
      "It pops from the back, so the newest entry — the one just stored — is the first to go.",
      "Minimal fix: evict from the front (pop(0)) so the oldest entry goes first and the newest survives.",
    ],
  },
  quiz: [
    {
      question: "What does the KV cache store, and why?",
      options: [
        "The model weights, to load them faster",
        "The keys and values of earlier tokens, so each new token only computes its own",
        "The prompts, to reuse them",
        "The outputs, to cache answers",
      ],
      answer: 1,
      explain: "Without the cache, generating token 500 recomputes keys and values for all 499 earlier tokens. The cache makes each step O(1) in past tokens.",
    },
    {
      question: "What is PagedAttention's trick?",
      options: [
        "It pages results to disk",
        "It stores the KV cache in fixed-size blocks, shared between sequences with a common prefix, so memory is never wasted",
        "It uses smaller pages for short prompts",
        "It compresses the model",
      ],
      answer: 1,
      explain: "Block allocation means no half-empty giant allocation per sequence, and shared prefixes share blocks instead of duplicating them.",
    },
    {
      question: "How does continuous batching beat static batching?",
      options: [
        "It uses bigger batches",
        "It packs requests token by token at every step and starts new ones the moment a slot frees, so the GPU is never idle",
        "It skips short requests",
        "It runs requests one at a time",
      ],
      answer: 1,
      explain: "Static batching waits for the slowest request in the batch. Continuous batching fills every step against a token budget.",
    },
    {
      question: "What does speculative decoding do?",
      options: [
        "It guesses the answer without running the model",
        "A small draft model proposes tokens and the big model verifies them all in one pass, keeping the ones it agrees with",
        "It runs two models and averages their answers",
        "It caches speculative answers",
      ],
      answer: 1,
      explain: "One big-model pass can confirm several draft tokens at once, so generation produces multiple tokens per step when the draft is usually right.",
    },
    {
      question: "Cache hit rates collapsed after a deploy: just-stored sequences are gone while old ones linger. What is the bug?",
      options: [
        "The capacity is too small",
        "Eviction pops from the back of the entries list, removing the newest instead of the oldest",
        "The scheduler is too slow",
        "The gateway routes wrongly",
      ],
      answer: 1,
      explain: "Eviction must take the oldest entry first. Popping from the back evicts the sequence that was just stored.",
    },
  ],
};
