import type { DayContent } from "../types";

/**
 * Day 72 — Multi-tenancy.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday72: DayContent = {
  day: 72,
  phase: 4,
  kind: "content",
  title: "Multi-tenancy",
  concept: "Isolation models, noisy neighbours",
  minutes: 80,
  sections: [
    {
      heading: "One system, many tenants \u2014 and they must not see each other",
      text: `Multi-tenancy is one deployment serving many customers, each isolated from the others. The isolation models are a spectrum. Shared everything: one database, one schema, a tenant_id column on every row — cheapest, and one bug away from a cross-tenant leak. Schema per tenant: the same database, separate schemas — better isolation, harder migrations. Database per tenant: the strongest isolation, the most operational cost. The model is chosen per product, not per fashion.

The rule that never changes: every query, every cache key, every queue carries the tenant. A query without a tenant filter is a data leak, and a cache key without a tenant is a leak with a performance excuse.`,
      examples: [
        {
          title: "Every key carries the tenant",
          code: String.raw`def cache_key(tenant, resource):
    return f"{tenant}:{resource}"

print(cache_key("tenant-a", "profile"))
print(cache_key("tenant-b", "profile"))  # different key, no leak`,
          expectedOutput: "tenant-a:profile\ntenant-b:profile",
        },
      ],
    },
    {
      heading: "Noisy neighbours: one tenant's spike is everyone's latency",
      text: `A tenant that suddenly sends ten times its normal traffic — a bulk import, a viral moment, a bug in a loop — can starve the others. The defences are per-tenant quotas (a fair share of requests, connections, storage), per-tenant rate limits, and detection: a tenant using more than twice the mean is a noisy neighbour, and the system throttles it before the others feel it.

Detection needs a baseline. Twice the mean is a reasonable tripwire; a fixed number is not, because the mean moves with the business. And the throttle must be graceful — a 429 with a retry-after, not a dropped connection.`,
      examples: [
        {
          title: "Twice the mean is the tripwire",
          code: String.raw`usage = {"a": 100, "b": 110, "c": 90, "d": 500}
mean = sum(usage.values()) / len(usage)
noisy = [t for t, u in usage.items() if u > 2 * mean]
print("mean usage:", mean)
print("noisy neighbours:", noisy)`,
          expectedOutput: "mean usage: 200.0\nnoisy neighbours: ['d']",
        },
      ],
    },
    {
      heading: "The migration path between models",
      text: `Tenants grow, and a tenant that outgrows the shared model needs to move — to its own schema, or its own database — without downtime. The migration is a dual-write: write to both places, backfill the history, verify the two agree, then switch reads. It is the same expand-then-contract shape as Day 64's migrations, applied to a whole tenant.

> Why it matters in production: multi-tenancy bugs are the ones that make the news — one customer's data in another customer's dashboard. The tenant filter on every query is not a feature; it is the product's trust, and it deserves a test on every code path that touches data.`,
      examples: [
        {
          title: "Dual-write, then switch reads",
          code: String.raw`steps = ["write to both old and new store",
           "backfill history into the new store",
           "verify both agree",
           "switch reads to the new store"]
for s in steps:
    print("-", s)`,
          expectedOutput: "- write to both old and new store\n- backfill history into the new store\n- verify both agree\n- switch reads to the new store",
        },
      ],
    },
  ],
  challenge: {
    title: "Noisy-neighbour detection and per-tenant quotas",
    prompt: `Implement \`noisy_tenants(usage, multiplier=2.0)\`: \`usage\` is a dict of tenant -> requests; return the sorted list of tenants whose usage exceeds \`multiplier\` times the mean usage (mean over all tenants). Implement \`check_quota(tenant, usage, quotas)\`: return True when the tenant's usage is within its quota (\`quotas.get(tenant, 0)\`), i.e. usage <= quota; return False for a tenant with no quota.`,
    starter: String.raw`def noisy_tenants(usage, multiplier=2.0):
    """Tenants using more than multiplier * the mean. Sorted."""
    raise NotImplementedError("noisy_tenants is not implemented yet")


def check_quota(tenant, usage, quotas):
    """True when the tenant's usage is within its quota."""
    raise NotImplementedError("check_quota is not implemented yet")
`,
    solution: String.raw`def noisy_tenants(usage, multiplier=2.0):
    """Tenants using more than multiplier * the mean. Sorted."""
    if not usage:
        return []
    mean = sum(usage.values()) / len(usage)
    return sorted(t for t, u in usage.items() if u > multiplier * mean)


def check_quota(tenant, usage, quotas):
    """True when the tenant's usage is within its quota."""
    if tenant not in quotas:
        return False
    return usage.get(tenant, 0) <= quotas[tenant]
`,
    tests: String.raw`def test_noisy():
    usage = {"a": 100, "b": 110, "c": 90, "d": 500}
    assert noisy_tenants(usage) == ["d"]


def test_none_noisy():
    assert noisy_tenants({"a": 100, "b": 110, "c": 90}) == []


def test_multiplier():
    usage = {"a": 100, "b": 100, "c": 250}
    assert noisy_tenants(usage, multiplier=1.5) == ["c"]
    assert noisy_tenants(usage, multiplier=2.0) == []


def test_empty():
    assert noisy_tenants({}) == []


def test_quota():
    quotas = {"a": 1000, "b": 100}
    assert check_quota("a", {"a": 900}, quotas) is True
    assert check_quota("a", {"a": 1000}, quotas) is True
    assert check_quota("a", {"a": 1001}, quotas) is False
    assert check_quota("c", {"c": 1}, quotas) is False


def _run_tests():
    tests = [
        ("noisy tenant found", test_noisy),
        ("none noisy", test_none_noisy),
        ("multiplier respected", test_multiplier),
        ("empty usage", test_empty),
        ("quota checks", test_quota),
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
      "The mean is over all tenants, including the noisy one \u2014 that is what 'twice the mean' means.",
      "A tenant with no quota has no allowance at all, so the check fails rather than passing by default.",
      "Minimal fix: mean = sum / len; return sorted tenants with usage > multiplier * mean; check_quota returns False when the tenant is not in quotas, else usage <= quota.",
    ],
  },
  bugHunt: {
    title: "The detector that flagged every tenant",
    prompt: `The noisy-neighbour alert fired for nearly every tenant, so the team stopped reading it — and missed the real spike. The \`noisy_tenants\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def noisy_tenants(usage, multiplier=2.0):
    if not usage:
        return []
    mean = sum(usage.values()) / len(usage)
    return sorted(t for t, u in usage.items() if u > mean)
`,
    solution: String.raw`def noisy_tenants(usage, multiplier=2.0):
    if not usage:
        return []
    mean = sum(usage.values()) / len(usage)
    return sorted(t for t, u in usage.items() if u > multiplier * mean)
`,
    tests: String.raw`def test_normal_tenants_not_flagged():
    # Mean is 120, twice the mean is 240. Tenant b at 180 is above the
    # mean but well below the tripwire — the buggy check flags it.
    usage = {"a": 100, "b": 180, "c": 100, "d": 100}
    assert noisy_tenants(usage) == []


def test_real_noisy_flagged():
    usage = {"a": 100, "b": 110, "c": 90, "d": 500}
    assert noisy_tenants(usage) == ["d"]


def test_all_equal_not_flagged():
    assert noisy_tenants({"a": 100, "b": 100, "c": 100}) == []


def test_multiplier_applies():
    usage = {"a": 100, "b": 100, "c": 250}
    assert noisy_tenants(usage, multiplier=1.5) == ["c"]


def _run_tests():
    tests = [
        ("normal tenants not flagged", test_normal_tenants_not_flagged),
        ("real noisy tenant flagged", test_real_noisy_flagged),
        ("all equal not flagged", test_all_equal_not_flagged),
        ("multiplier applies", test_multiplier_applies),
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
      "With usage 100, 110, 90 and 500, the mean is 200 \u2014 and three tenants sit below it. Who does the buggy check flag?",
      "The check compares against the mean instead of multiplier * mean, so every tenant above the average \u2014 about half of them, always \u2014 is flagged.",
      "Minimal fix: compare against multiplier * mean.",
    ],
  },
  quiz: [
    {
      question: "What is the cheapest multi-tenancy isolation model, and its risk?",
      options: [
        "Database per tenant \u2014 cheapest",
        "Shared everything with a tenant_id column \u2014 cheapest, and one missing filter away from a cross-tenant leak",
        "Schema per tenant \u2014 cheapest",
        "No isolation at all",
      ],
      answer: 1,
      explain: "Shared tables with a tenant column are cheapest to operate, but every query must carry the tenant filter. One forgotten filter is a data leak.",
    },
    {
      question: "Why is 'twice the mean' a better tripwire for noisy neighbours than a fixed number?",
      options: [
        "It is easier to compute",
        "The mean moves with the business, so the tripwire adapts \u2014 a fixed number goes stale as traffic grows",
        "Fixed numbers are not allowed",
        "It catches more tenants",
      ],
      answer: 1,
      explain: "Traffic grows over time. A fixed threshold that was right in January is wrong by June; a multiple of the mean stays meaningful.",
    },
    {
      question: "A tenant has no quota configured. Should its requests be allowed?",
      options: [
        "Yes \u2014 no quota means unlimited",
        "No \u2014 no quota means no allowance, so the check fails closed",
        "Only small requests",
        "Only on weekends",
      ],
      answer: 1,
      explain: "Fail closed: an unconfigured tenant gets nothing until someone sets a quota. Failing open hands an unbounded tenant the whole system.",
    },
    {
      question: "Why must cache keys carry the tenant?",
      options: [
        "To make keys longer",
        "Because a cache key without a tenant is shared across tenants \u2014 one tenant's data served to another",
        "To speed up the cache",
        "To compress the data",
      ],
      answer: 1,
      explain: "The cache is shared infrastructure. Without the tenant in the key, tenant A's profile is served to tenant B \u2014 a leak with a performance excuse.",
    },
    {
      question: "How does a tenant move from the shared model to its own database without downtime?",
      options: [
        "By stopping the system",
        "Dual-write to both, backfill history, verify they agree, then switch reads \u2014 expand then contract",
        "By copying the database file",
        "It cannot be done",
      ],
      answer: 1,
      explain: "The migration keeps both stores in sync, verifies them, and only then switches reads. At every step the system keeps serving.",
    },
  ],
};
