import type { DayContent } from "../types";

/**
 * Day 12 — Rate limiting.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday12: DayContent = {
  day: 12,
  phase: 1,
  kind: "content",
  title: "Rate limiting",
  concept: "Token bucket, sliding window",
  minutes: 80,
  sections: [
    {
      heading: "Why rate limiting exists",
      text: `Every API has a limit: the database can do so many queries, the model can take so many tokens, the budget allows so many calls. Rate limiting is the enforcement of that limit per client, per key, per second — and it protects the system from one greedy client starving everyone else, and from a bug that retries in a tight loop.

The response to a limited client is HTTP 429, with a \`Retry-After\` header saying when to come back. A good client backs off; a bad one hammers the door.`,
      examples: [
        {
          title: "429 means slow down",
          code: String.raw`limit = 100
used = 100
print("allowed:", used < limit)
print("response: 429 Too Many Requests, Retry-After: 60")`,
          expectedOutput: "allowed: False\nresponse: 429 Too Many Requests, Retry-After: 60",
        },
      ],
    },
    {
      heading: "Token bucket, the workhorse",
      text: `A token bucket holds tokens up to a capacity. Tokens refill at a fixed rate — say 10 per second. Each request costs one token; a request with no token available is rejected. The bucket lets bursts through (spend the saved tokens) while keeping the long-run rate at the refill rate.

That burst allowance is the point. A client that is quiet for a minute can make 100 requests at once when it wakes up; a client that is constantly at the limit gets a steady 10 per second. The capacity is the burst size, the refill rate is the sustained rate.

Watch the System Design playlist video "Rate Limiting Explained: Token Bucket vs Sliding Window" (https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU) — it walks through both algorithms side by side, which is exactly the comparison this day is about.`,
      examples: [
        {
          title: "Refill over time",
          code: String.raw`capacity, rate = 10, 2
tokens = 0
for second in range(5):
    tokens = min(capacity, tokens + rate)
    print("second", second + 1, "tokens:", tokens)`,
          expectedOutput: "second 1 tokens: 2\nsecond 2 tokens: 4\nsecond 3 tokens: 6\nsecond 4 tokens: 8\nsecond 5 tokens: 10",
        },
      ],
    },
    {
      heading: "Sliding window, and the fixed-window trap",
      text: `A fixed window counts requests in a calendar minute: 100 allowed in minute 1, 100 in minute 2. The trap is the boundary: 100 requests at 11:59:59 and 100 more at 12:00:01 is 200 in two seconds, and the limit never noticed. A sliding window counts the last 60 seconds at any moment, so the boundary disappears.

Sliding windows cost more state — a timestamp per request, or a weighted count — which is why fixed windows still exist for cheap, coarse limits. The interview answer names the trap and the fix.

> Why it matters in production: rate limiting is the first line of defence for any public API and any LLM gateway. The bucket parameters — capacity and refill rate — are product decisions: how big a burst is legitimate, and what sustained rate is fair.`,
      examples: [
        {
          title: "The fixed-window trap",
          code: String.raw`print("11:59:59 — 100 requests, allowed")
print("12:00:01 — 100 requests, allowed")
print("200 requests in 2 seconds, limit never triggered")`,
          expectedOutput: "11:59:59 \u2014 100 requests, allowed\n12:00:01 \u2014 100 requests, allowed\n200 requests in 2 seconds, limit never triggered",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`TokenBucket\` — a bucket class with refill and allow/deny.
- \`fixed_window\` — count requests in a calendar window.
- \`sliding_count\` — count requests in the last N seconds.`,
      examples: [
        {
          title: "Burst vs sustained rate",
          code: String.raw`capacity, rate = 100, 10
print("burst: up to", capacity, "at once")
print("sustained:", rate, "per second")`,
          expectedOutput: "burst: up to 100 at once\nsustained: 10 per second",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a token bucket limiter",
    prompt: `Implement the \`TokenBucket\` class and the \`sliding_count\` function. \`TokenBucket(capacity, refill_per_second)\` starts full. \`allow(now)\` refills the bucket based on elapsed time since the last call (refill_per_second * elapsed, capped at capacity), then returns True and spends one token when at least one token is available, otherwise False. \`sliding_count(timestamps, now, window)\` returns how many timestamps fall in (now - window, now].`,
    starter: String.raw`class TokenBucket:
    """Token bucket rate limiter, time in simulated seconds."""

    def __init__(self, capacity, refill_per_second):
        raise NotImplementedError("TokenBucket is not implemented yet")

    def allow(self, now):
        raise NotImplementedError("allow is not implemented yet")


def sliding_count(timestamps, now, window):
    """Requests in the last window seconds, ending at now."""
    raise NotImplementedError("sliding_count is not implemented yet")
`,
    solution: String.raw`class TokenBucket:
    """Token bucket rate limiter, time in simulated seconds."""

    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.refill = refill_per_second
        self.tokens = capacity
        self.last = 0

    def allow(self, now):
        elapsed = now - self.last
        self.last = now
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill)
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False


def sliding_count(timestamps, now, window):
    """Requests in the last window seconds, ending at now."""
    return sum(1 for t in timestamps if now - window < t <= now)
`,
    tests: String.raw`def test_token_bucket_burst():
    bucket = TokenBucket(3, 1)
    assert bucket.allow(0) is True
    assert bucket.allow(0) is True
    assert bucket.allow(0) is True
    assert bucket.allow(0) is False


def test_token_bucket_refills():
    bucket = TokenBucket(3, 1)
    assert bucket.allow(0) is True
    assert bucket.allow(0) is True
    assert bucket.allow(0) is True
    assert bucket.allow(0) is False
    assert bucket.allow(2) is True  # 2 seconds refilled 2 tokens
    assert bucket.allow(2) is True
    assert bucket.allow(2) is False


def test_token_bucket_caps():
    bucket = TokenBucket(2, 10)
    bucket.allow(0)
    assert bucket.allow(100) is True  # refilled, but capped at capacity
    assert bucket.allow(100) is True
    assert bucket.allow(100) is False


def test_sliding_count():
    assert sliding_count([1, 5, 9, 10], 10, 5) == 2  # 9 and 10
    assert sliding_count([1, 5, 9, 10], 10, 10) == 4
    assert sliding_count([], 10, 5) == 0

def _run_tests():
    tests = [
        ("token bucket burst", test_token_bucket_burst),
        ("token bucket refills", test_token_bucket_refills),
        ("token bucket caps", test_token_bucket_caps),
        ("sliding count", test_sliding_count)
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
      "Refill first: add elapsed * rate, capped at capacity, then spend one token if any remain.",
      "Track the last call time so the refill is based on real elapsed time, not per call.",
      "Minimal fix: tokens = min(capacity, tokens + elapsed * refill); allow when tokens >= 1, then subtract 1.",
    ],
  },
  bugHunt: {
    title: "The limiter that never refills",
    prompt: `Clients are being locked out forever after one burst, even hours later. The token bucket below is the suspect. Only \`allow\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.refill = refill_per_second
        self.tokens = capacity
        self.last = 0

    def allow(self, now):
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
`,
    solution: String.raw`class TokenBucket:
    def __init__(self, capacity, refill_per_second):
        self.capacity = capacity
        self.refill = refill_per_second
        self.tokens = capacity
        self.last = 0

    def allow(self, now):
        elapsed = now - self.last
        self.last = now
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill)
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
`,
    tests: String.raw`def test_refills_after_wait():
    bucket = TokenBucket(2, 1)
    bucket.allow(0)
    bucket.allow(0)
    assert bucket.allow(0) is False
    assert bucket.allow(5) is True


def test_burst_still_limited():
    bucket = TokenBucket(2, 1)
    assert bucket.allow(0) is True
    assert bucket.allow(0) is True
    assert bucket.allow(0) is False

def _run_tests():
    tests = [
        ("refills after wait", test_refills_after_wait),
        ("burst still limited", test_burst_still_limited)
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
      "The bucket starts full and only ever spends. What replenishes it?",
      "There is no refill step: elapsed time is never used, so tokens never come back.",
      "Minimal fix: before checking, add elapsed * refill to the tokens, capped at capacity, and update the last-seen time.",
    ],
  },
  quiz: [
    {
      question: "What does a rate limiter protect?",
      options: [
        "The database from one greedy client starving everyone else",
        "The client from slow responses",
        "The network from encryption",
        "The cache from expiring",
      ],
      answer: 0,
      explain: "Limits per client keep one bad actor or bug from consuming the whole system's capacity.",
    },
    {
      question: "In a token bucket, what does capacity control?",
      options: [
        "The sustained rate",
        "The burst size \u2014 how many requests can arrive at once",
        "The refill speed",
        "The number of clients",
      ],
      answer: 1,
      explain: "Capacity is the bucket size: the maximum burst. The refill rate is the sustained rate.",
    },
    {
      question: "What is the fixed-window trap?",
      options: [
        "Windows are too short",
        "100 requests at the end of one window plus 100 at the start of the next is 200 in two seconds",
        "The window never resets",
        "Requests are counted twice",
      ],
      answer: 1,
      explain: "Calendar windows reset abruptly, so traffic clustered at a boundary slips past the limit.",
    },
    {
      question: "What should a limited client receive?",
      options: [
        "A 500 error",
        "429 Too Many Requests, ideally with a Retry-After header",
        "A 200 with empty data",
        "A redirect",
      ],
      answer: 1,
      explain: "429 says slow down, and Retry-After says when to come back \u2014 a good client backs off.",
    },
    {
      question: "A bucket with capacity 10 refills at 2 per second. A client idle for a minute makes 10 requests at once. What happens?",
      options: [
        "All are rejected",
        "All 10 are allowed \u2014 the saved tokens cover the burst, then the sustained rate is 2 per second",
        "Only 2 are allowed",
        "The bucket overflows",
      ],
      answer: 1,
      explain: "Idle time fills the bucket to capacity, so a burst up to the capacity is allowed; after that the refill rate governs.",
    },
  ],
};
