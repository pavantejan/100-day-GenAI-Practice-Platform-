import type { DayContent } from "../types";

/**
 * Day 53 — Bulkheads and isolation.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday53: DayContent = {
  day: 53,
  phase: 3,
  kind: "content",
  title: "Bulkheads and isolation",
  concept: "Containing blast radius",
  minutes: 80,
  sections: [
    {
      heading: "One slow dependency must not sink the ship",
      text: `A bulkhead is a wall between compartments: if one compartment floods, the ship stays afloat. In software, a bulkhead is a separate pool of threads, connections, or permits per dependency. The payments service gets its own pool; the recommendations service gets its own. When recommendations slows down and its pool fills, payments is untouched — the failure stays in its compartment.

Without bulkheads there is one shared pool, and one slow dependency consumes it all. The outage of a non-critical service takes down the critical path with it.`,
      examples: [
        {
          title: "Separate pools, separate fates",
          code: String.raw`pools = {"payments": {"limit": 10, "used": 2}, "reco": {"limit": 10, "used": 10}}
for name, pool in pools.items():
    print(name, "has room:", pool["used"] < pool["limit"])`,
          expectedOutput: "payments has room: True\nreco has room: False",
        },
      ],
    },
    {
      heading: "The pattern: acquire, work, release",
      text: `Every call through a bulkhead acquires a permit, does the work, and releases the permit — in a finally block, so a failure still frees the slot. If no permit is available, the call fails fast with a clear error instead of waiting in a queue that will never drain. Failing fast is the point: the caller can degrade, retry later, or serve a cached answer.

Size the pools from the dependency's latency and the traffic it sees — Little's law from Day 62 is the tool — and make the critical path's pool big enough that it never starves because of a neighbour.`,
      examples: [
        {
          title: "Acquire, work, release \u2014 always",
          code: String.raw`pool = {"limit": 2, "used": 0}

def call(name):
    if pool["used"] >= pool["limit"]:
        return f"{name}: rejected, pool full"
    pool["used"] += 1
    try:
        return f"{name}: ok"
    finally:
        pool["used"] -= 1

print(call("a"))
print(call("b"))
print("pool used after both:", pool["used"])`,
          expectedOutput: "a: ok\nb: ok\npool used after both: 0",
        },
      ],
    },
    {
      heading: "Bulkheads everywhere, not just threads",
      text: `The same shape appears at every layer: separate connection pools per database, separate queues per tenant, separate rate limits per client. The principle is always the same — a shared resource with no partitions is a single point of failure wearing a different name.

> Why it matters in production: the post-mortem that says 'the recommendations outage took down checkout' is a bulkhead post-mortem. The fix is not a faster recommendations service; it is a wall between them.`,
      examples: [
        {
          title: "A shared pool lets one tenant starve the rest",
          code: String.raw`# One pool of 10, tenant A takes all 10: tenants B and C get nothing.
shared = {"limit": 10, "used_by_a": 10}
print("room for tenant B:", shared["used_by_a"] < shared["limit"])
print("with per-tenant pools of 4 each, B and C always have room")`,
          expectedOutput: "room for tenant B: False\nwith per-tenant pools of 4 each, B and C always have room",
        },
      ],
    },
  ],
  challenge: {
    title: "Per-dependency bulkhead pools",
    prompt: `Implement Bulkhead(pools): \`pools\` is a dict of dependency name -> permit limit. \`try_acquire(dep)\` returns True and takes a permit when one is free, False when the pool is full or the dependency is unknown; \`release(dep)\` returns a permit (never below 0, and never for an unknown dependency); \`available(dep)\` returns free permits, or 0 for an unknown dependency; \`call(dep, fn)\` runs \`fn()\` when a permit is available and returns its result, otherwise raises BulkheadFull; the permit is released even when \`fn\` raises.`,
    starter: String.raw`class BulkheadFull(Exception):
    """Raised when a bulkhead pool has no free permit."""


class Bulkhead:
    """Per-dependency permit pools."""

    def __init__(self, pools):
        self.limits = dict(pools)
        self.used = {name: 0 for name in pools}

    def try_acquire(self, dep):
        """Take a permit when one is free. Return True/False."""
        raise NotImplementedError("try_acquire is not implemented yet")

    def release(self, dep):
        """Return a permit. Never below 0; ignore unknown deps."""
        raise NotImplementedError("release is not implemented yet")

    def available(self, dep):
        """Free permits for dep, or 0 when unknown."""
        raise NotImplementedError("available is not implemented yet")

    def call(self, dep, fn):
        """Run fn under a permit; raise BulkheadFull when the pool is full.
        The permit is released even when fn raises."""
        raise NotImplementedError("call is not implemented yet")
`,
    solution: String.raw`class BulkheadFull(Exception):
    """Raised when a bulkhead pool has no free permit."""


class Bulkhead:
    """Per-dependency permit pools."""

    def __init__(self, pools):
        self.limits = dict(pools)
        self.used = {name: 0 for name in pools}

    def try_acquire(self, dep):
        """Take a permit when one is free. Return True/False."""
        if dep not in self.limits:
            return False
        if self.used[dep] >= self.limits[dep]:
            return False
        self.used[dep] += 1
        return True

    def release(self, dep):
        """Return a permit. Never below 0; ignore unknown deps."""
        if dep in self.used and self.used[dep] > 0:
            self.used[dep] -= 1

    def available(self, dep):
        """Free permits for dep, or 0 when unknown."""
        if dep not in self.limits:
            return 0
        return self.limits[dep] - self.used[dep]

    def call(self, dep, fn):
        """Run fn under a permit; raise BulkheadFull when the pool is full.
        The permit is released even when fn raises."""
        if not self.try_acquire(dep):
            raise BulkheadFull(f"no permits for {dep}")
        try:
            return fn()
        finally:
            self.release(dep)
`,
    tests: String.raw`def test_acquire_and_release():
    b = Bulkhead({"payments": 2})
    assert b.try_acquire("payments") is True
    assert b.available("payments") == 1
    b.release("payments")
    assert b.available("payments") == 2


def test_full_pool_rejects():
    b = Bulkhead({"reco": 1})
    assert b.try_acquire("reco") is True
    assert b.try_acquire("reco") is False
    assert b.available("reco") == 0


def test_pools_are_independent():
    b = Bulkhead({"payments": 1, "reco": 1})
    assert b.try_acquire("reco") is True
    assert b.try_acquire("payments") is True  # reco being full does not matter
    assert b.available("payments") == 0


def test_unknown_dependency():
    b = Bulkhead({"payments": 1})
    assert b.try_acquire("nope") is False
    assert b.available("nope") == 0
    b.release("nope")  # must not crash


def test_call_releases_on_error():
    b = Bulkhead({"payments": 1})

    def boom():
        raise RuntimeError("down")

    try:
        b.call("payments", boom)
    except RuntimeError:
        pass
    assert b.available("payments") == 1


def test_call_full_raises():
    b = Bulkhead({"payments": 1})
    b.try_acquire("payments")
    try:
        b.call("payments", lambda: "ok")
    except BulkheadFull:
        pass
    else:
        raise AssertionError("should have raised BulkheadFull")


def _run_tests():
    tests = [
        ("acquire and release", test_acquire_and_release),
        ("full pool rejects", test_full_pool_rejects),
        ("pools are independent", test_pools_are_independent),
        ("unknown dependency", test_unknown_dependency),
        ("call releases on error", test_call_releases_on_error),
        ("call when full raises", test_call_full_raises),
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
      "Keep two dicts: limits per dependency and used counts per dependency. A permit is free when used < limit.",
      "call must use try/finally for the release \u2014 a raised error is exactly when the slot must be freed.",
      "Minimal fix: try_acquire checks the dep exists and used < limit, then increments; release decrements only when used > 0; call raises BulkheadFull when try_acquire fails and releases in a finally.",
    ],
  },
  bugHunt: {
    title: "The release that freed the wrong pool",
    prompt: `After a payments failure, the recommendations pool kept growing until it hit its limit — while the payments pool sat empty. The \`release\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`class Bulkhead:
    def __init__(self, pools):
        self.limits = dict(pools)
        self.used = {name: 0 for name in pools}

    def try_acquire(self, dep):
        if dep not in self.limits:
            return False
        if self.used[dep] >= self.limits[dep]:
            return False
        self.used[dep] += 1
        return True

    def release(self, dep):
        first = next(iter(self.used))
        if self.used[first] > 0:
            self.used[first] -= 1

    def available(self, dep):
        if dep not in self.limits:
            return 0
        return self.limits[dep] - self.used[dep]
`,
    solution: String.raw`class Bulkhead:
    def __init__(self, pools):
        self.limits = dict(pools)
        self.used = {name: 0 for name in pools}

    def try_acquire(self, dep):
        if dep not in self.limits:
            return False
        if self.used[dep] >= self.limits[dep]:
            return False
        self.used[dep] += 1
        return True

    def release(self, dep):
        if dep in self.used and self.used[dep] > 0:
            self.used[dep] -= 1

    def available(self, dep):
        if dep not in self.limits:
            return 0
        return self.limits[dep] - self.used[dep]
`,
    tests: String.raw`def test_release_frees_the_right_pool():
    # "reco" is inserted first, so the buggy release (which always
    # decrements the first pool) frees reco when payments is released.
    b = Bulkhead({"reco": 2, "payments": 2})
    b.try_acquire("payments")
    b.try_acquire("reco")
    b.release("payments")
    assert b.available("payments") == 2
    assert b.available("reco") == 1


def test_release_never_below_zero():
    b = Bulkhead({"payments": 1})
    b.release("payments")
    assert b.available("payments") == 1


def _run_tests():
    tests = [
        ("release frees the right pool", test_release_frees_the_right_pool),
        ("release never goes below zero", test_release_never_below_zero),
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
      "Releasing a payments permit made the recommendations pool's count drop. Which pool does release actually touch?",
      "The buggy release always decrements the first pool in the dict, whatever dep was passed.",
      "Minimal fix: decrement self.used[dep], guarded by dep in self.used and used > 0.",
    ],
  },
  quiz: [
    {
      question: "What is a bulkhead in software?",
      options: [
        "A firewall rule",
        "A separate pool of threads or connections per dependency, so one slow dependency cannot consume the shared pool",
        "A backup database",
        "A cache layer",
      ],
      answer: 1,
      explain: "A bulkhead partitions a shared resource. When one compartment fills, the others keep working \u2014 the failure stays contained.",
    },
    {
      question: "Why must the permit be released in a finally block?",
      options: [
        "To make the code shorter",
        "So a failure still frees the slot \u2014 otherwise one error leaks a permit forever",
        "To log the error",
        "To retry the call",
      ],
      answer: 1,
      explain: "If fn raises and the release is skipped, the permit leaks. Enough leaks and the pool is permanently full even though nothing is running.",
    },
    {
      question: "A bulkhead pool is full. What should the caller do?",
      options: [
        "Wait in a queue indefinitely",
        "Fail fast with a clear error, so it can degrade or retry later",
        "Take a permit from another pool",
        "Increase the pool size",
      ],
      answer: 1,
      explain: "Waiting in a queue that will never drain is how a slow dependency becomes a cascade. Failing fast lets the caller serve a degraded answer.",
    },
    {
      question: "The recommendations service is down and its pool is full. Why is checkout still working?",
      options: [
        "Because recommendations is fast",
        "Because checkout has its own pool \u2014 the failure is contained in the recommendations compartment",
        "Because the database is shared",
        "Because of the circuit breaker",
      ],
      answer: 1,
      explain: "That is the bulkhead doing its job: separate pools mean one dependency's exhaustion cannot starve the critical path.",
    },
    {
      question: "How do you size a bulkhead pool?",
      options: [
        "Guess a round number",
        "From the dependency's latency and the traffic it sees \u2014 Little's law: permits \u2248 arrival rate \u00d7 latency",
        "As large as memory allows",
        "One permit per user",
      ],
      answer: 1,
      explain: "A pool holds the calls in flight. Arrival rate times latency is the number in flight at steady state \u2014 that is the pool size that neither starves nor overflows.",
    },
  ],
};
