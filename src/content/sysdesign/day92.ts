import type { DayContent } from "../types";

/**
 * System Design Day 92 — Design a multi-tenant SaaS.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday92: DayContent = {
  day: 92,
  phase: 5,
  kind: "content",
  title: "Design a multi-tenant SaaS",
  concept: "Tenancy, isolation, billing",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `A multi-tenant SaaS runs one system for many customers, and the design question is how much they share. The spectrum runs from shared everything — one database, rows separated by a tenant id — to one deployment per tenant. The interview answer picks a point on that spectrum and says what it costs and what it protects.

State the shape first: how many tenants, how big the biggest one is, and what the isolation requirement actually is. Ten tenants on a free tier share happily; one tenant with a compliance requirement for data residency does not share a database with anyone.

The failure that defines this system is a leak: one tenant seeing another tenant's data. Every design decision is judged against that one failure.`,
      examples: [
        {
          title: "Tenants and the biggest one",
          code: String.raw`tenants = 1000
largest_tenant_users = 5000
median_tenant_users = 20
print("total users:", tenants * median_tenant_users)
print("largest tenant is bigger by:", largest_tenant_users // median_tenant_users, "x")`,
          expectedOutput: "total users: 20000\nlargest tenant is bigger by: 250 x",
        },
        {
          title: "One noisy tenant",
          code: String.raw`total_rps = 10_000
noisy_share = 0.8
print("requests from one tenant:", int(total_rps * noisy_share))
print("left for the other 999:", int(total_rps * (1 - noisy_share)))`,
          expectedOutput: "requests from one tenant: 8000\nleft for the other 999: 1999",
        },
      ],
    },
    {
      heading: "The API and the tenancy boundary",
      text: `Every request carries a tenant identity — from the login, the API key, or the subdomain — and the boundary is enforced in exactly one place: the data layer. The application code never writes a query without a tenant filter, because a filter that lives in every handler is a filter that one handler will forget. Row-level tenancy means every row carries a tenant id, every query filters on it, and the filter is added by the data layer, not by the caller.

The storage shapes differ by isolation need. Shared tables with a tenant column are cheap and scale well, and they are the default. Separate schemas per tenant isolate better and cost more to operate. Separate databases per tenant isolate completely and cost the most — the choice for the tenant who pays for isolation or whose regulator demands it.

Billing is per-tenant metering: requests, storage, and seats, recorded as the system runs. The meter is the invoice, so it must be as reliable as the ledger — a meter that under-counts gives revenue away, and one that over-counts loses the customer.`,
      examples: [
        {
          title: "Namespaced keys keep tenants apart",
          code: String.raw`def namespaced(tenant, key):
    return tenant + ":" + key

print(namespaced("acme", "settings"))
print(namespaced("globex", "settings"))
print("same key, different tenants:", namespaced("acme", "settings") != namespaced("globex", "settings"))`,
          expectedOutput: "acme:settings\nglobex:settings\nsame key, different tenants: True",
        },
        {
          title: "Per-tenant quota",
          code: String.raw`quota_rps = 100
used_rps = 95
print("quota left:", quota_rps - used_rps)
print("throttled:", used_rps >= quota_rps)`,
          expectedOutput: "quota left: 5\nthrottled: False",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `The noisy-neighbour problem is the scaling story. One tenant's spike must not take down the other 999, so capacity is enforced per tenant: rate limits, query timeouts, and connection pools per tenant or per tenant class. The free tier gets a small pool; the enterprise tier gets a large one, and the price reflects it.

Migration is the hidden cost of the shared model. Moving one tenant to their own database — because they outgrew the shared pool or their regulator asked — must be possible without downtime for everyone else. A per-tenant identifier that travels with every row is what makes that migration a copy instead of a rewrite.

The trade-off to name: isolation versus cost. Shared everything is cheapest and leaks easiest; separate everything is safest and costs the most to run. The honest answer is tiered: shared by default, isolated for the tenants who pay for it or need it, with the migration path built in from day one.

> Why it matters in production: tenancy is a security boundary, not a column. The design that wins can say where the boundary is enforced, what happens when one tenant spikes, and how a tenant leaves the shared pool.`,
      examples: [
        {
          title: "Tiered isolation, tiered cost",
          code: String.raw`shared_cost = 1
dedicated_cost = 20
print("dedicated costs", dedicated_cost, "x shared")
print("tenants on dedicated:", 5)
print("extra cost for 5 dedicated:", 5 * dedicated_cost)`,
          expectedOutput: "dedicated costs 20 x shared\ntenants on dedicated: 5\nextra cost for 5 dedicated: 100",
        },
      ],
    },
  ],
  challenge: {
    title: "A tenant-isolated key store",
    prompt: `Implement \`TenantStore\`: \`put(tenant, key, value)\` stores a value for one tenant; \`get(tenant, key)\` returns it, or \`None\` when that tenant has no such key; \`list_keys(tenant)\` returns the sorted list of that tenant's keys only. Two tenants may use the same key without seeing each other.`,
    starter: String.raw`class TenantStore:
    """Per-tenant key-value store. Keys are namespaced by
    tenant: the same key in two tenants is two values.
    get returns None for a missing key. list_keys returns
    only that tenant's keys, sorted."""

    def __init__(self):
        raise NotImplementedError("__init__ is not implemented yet")

    def put(self, tenant, key, value):
        raise NotImplementedError("put is not implemented yet")

    def get(self, tenant, key):
        raise NotImplementedError("get is not implemented yet")

    def list_keys(self, tenant):
        raise NotImplementedError("list_keys is not implemented yet")
`,
    solution: String.raw`class TenantStore:
    """Per-tenant key-value store. Keys are namespaced by
    tenant: the same key in two tenants is two values.
    get returns None for a missing key. list_keys returns
    only that tenant's keys, sorted."""

    def __init__(self):
        self._data = {}

    def put(self, tenant, key, value):
        self._data[(tenant, key)] = value

    def get(self, tenant, key):
        return self._data.get((tenant, key))

    def list_keys(self, tenant):
        return sorted(k for (t, k) in self._data if t == tenant)
`,
    tests: String.raw`def test_same_key_isolated():
    s = TenantStore()
    s.put("acme", "settings", "acme-value")
    s.put("globex", "settings", "globex-value")
    assert s.get("acme", "settings") == "acme-value"
    assert s.get("globex", "settings") == "globex-value"


def test_missing_key_is_none():
    s = TenantStore()
    s.put("acme", "a", 1)
    assert s.get("acme", "missing") is None
    assert s.get("nobody", "a") is None


def test_list_keys_only_own():
    s = TenantStore()
    s.put("acme", "b", 1)
    s.put("acme", "a", 2)
    s.put("globex", "c", 3)
    assert s.list_keys("acme") == ["a", "b"]
    assert s.list_keys("globex") == ["c"]


def test_overwrite_same_tenant():
    s = TenantStore()
    s.put("acme", "k", 1)
    s.put("acme", "k", 2)
    assert s.get("acme", "k") == 2
    assert s.list_keys("acme") == ["k"]


def test_empty_tenant():
    s = TenantStore()
    assert s.list_keys("nobody") == []


def _run_tests():
    tests = [
        ("same key isolated", test_same_key_isolated),
        ("missing key is None", test_missing_key_is_none),
        ("list keys only own", test_list_keys_only_own),
        ("overwrite same tenant", test_overwrite_same_tenant),
        ("empty tenant", test_empty_tenant)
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
      "Store the tenant together with the key — a (tenant, key) pair is the real key.",
      "Every operation filters by tenant: get looks up the pair, list_keys keeps only rows whose tenant matches.",
      "Minimal fix: self._data[(tenant, key)] = value; get returns self._data.get((tenant, key)); list_keys filters by tenant and sorts.",
    ],
  },
  bugHunt: {
    title: "The store that lists another tenant's keys",
    prompt: `A tenant's settings page lists keys that belong to another company. The store below is the suspect — only \`list_keys\` is wrong. Find the bug and fix it.`,
    starter: String.raw`class TenantStore:
    def __init__(self):
        self._data = {}

    def put(self, tenant, key, value):
        self._data[(tenant, key)] = value

    def get(self, tenant, key):
        return self._data.get((tenant, key))

    def list_keys(self, tenant):
        return sorted(k for (t, k) in self._data)
`,
    solution: String.raw`class TenantStore:
    def __init__(self):
        self._data = {}

    def put(self, tenant, key, value):
        self._data[(tenant, key)] = value

    def get(self, tenant, key):
        return self._data.get((tenant, key))

    def list_keys(self, tenant):
        return sorted(k for (t, k) in self._data if t == tenant)
`,
    tests: String.raw`def test_list_keys_only_own():
    s = TenantStore()
    s.put("acme", "b", 1)
    s.put("acme", "a", 2)
    s.put("globex", "c", 3)
    assert s.list_keys("acme") == ["a", "b"]
    assert s.list_keys("globex") == ["c"]


def test_get_still_isolated():
    s = TenantStore()
    s.put("acme", "k", "acme-value")
    s.put("globex", "k", "globex-value")
    assert s.get("acme", "k") == "acme-value"


def _run_tests():
    tests = [
        ("list keys only own", test_list_keys_only_own),
        ("get still isolated", test_get_still_isolated)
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
      "get is isolated but list_keys is not. What does the list comprehension filter on?",
      "It iterates every stored row and returns every key — the tenant argument is never used.",
      "Minimal fix: add `if t == tenant` to the comprehension.",
    ],
  },
  quiz: [
    {
      question: "Where should the tenant filter be enforced?",
      options: [
        "In every handler, by hand",
        "In exactly one place — the data layer — so no handler can forget it",
        "In the frontend",
        "In the billing service",
      ],
      answer: 1,
      explain: "A filter in every handler is a filter one handler will forget. The data layer adds it for every query.",
    },
    {
      question: "What is the defining failure of a multi-tenant system?",
      options: [
        "Slow queries",
        "A leak — one tenant seeing another tenant's data",
        "A tenant using too much storage",
        "A billing error",
      ],
      answer: 1,
      explain: "Isolation is the product. A leak is not a bug among others; it is the failure the whole design exists to prevent.",
    },
    {
      question: "One tenant spikes to 80 percent of all requests. What protects the other 999?",
      options: [
        "Nothing — shared means shared",
        "Per-tenant rate limits, timeouts and connection pools, so one tenant's spike cannot take down the rest",
        "A bigger database",
        "Asking the tenant to stop",
      ],
      answer: 1,
      explain: "Capacity is enforced per tenant. The noisy-neighbour problem is solved by quotas, not by hope.",
    },
    {
      question: "Shared tables are cheapest; separate databases isolate best. What is the honest answer?",
      options: [
        "Always separate databases",
        "Tiered: shared by default, isolated for tenants who pay for it or need it, with a migration path built in",
        "Always shared tables",
        "One database per user",
      ],
      answer: 1,
      explain: "Isolation versus cost is a spectrum. Tiering matches the isolation to the tenant who needs it.",
    },
    {
      question: "Why must the tenant id travel with every row?",
      options: [
        "For billing",
        "So a tenant can be migrated out of the shared pool by copying their rows, without a rewrite",
        "For analytics",
        "It is required by SQL",
      ],
      answer: 1,
      explain: "Migration is a copy when the tenant id is on every row. Without it, extracting one tenant is a project.",
    },
  ],
};
