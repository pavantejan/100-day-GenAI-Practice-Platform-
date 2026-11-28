import type { DayContent } from "../types";

/**
 * GenAI Interview Day 73 — Multi-tenancy.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday73: DayContent = {
  day: 73,
  phase: 4,
  kind: "content",
  title: "Multi-tenancy",
  concept: "Isolation models, noisy neighbours",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "How do you build a multi-tenant GenAI service, and how do you isolate tenants?" The model answer starts with the three isolation models, cheapest first.

Shared everything: one deployment, one database, one model, tenants separated by a tenant id on every row and every request. It is the cheapest to run and the hardest to get right — one missing tenant filter is a data leak. Schema per tenant: one database, one schema per tenant, the same code. It is more isolated and still cheap. Dedicated per tenant: separate deployments, separate databases, separate models. It is the most isolated and the most expensive, and it is what enterprise tenants pay for.

The choice is a trade, and the model answer says who gets what: free and small tenants share, team tenants get a schema, enterprise tenants get dedicated resources. The isolation model follows the money and the risk, not the other way round.`,
      examples: [
        {
          title: "Three isolation models",
          code: String.raw`models = ["shared", "schema per tenant", "dedicated"]
print(len(models), "models, cheapest first")`,
          expectedOutput: "3 models, cheapest first",
        },
        {
          title: "Free shares, enterprise is dedicated",
          code: String.raw`print("free: shared. team: schema. enterprise: dedicated.")`,
          expectedOutput: "free: shared. team: schema. enterprise: dedicated.",
        },
      ],
    },
    {
      heading: "Follow-ups: noisy neighbours, data leaks, and cost",
      text: `The first follow-up is the noisy neighbour: "One tenant floods the service — what happens to the others?" Quotas per tenant — requests per minute, tokens per day — enforced at the gateway, with a clear error at the cap. Without quotas, one tenant's load is every tenant's latency problem, and the loudest tenant is the one who decides everyone's experience.

The second follow-up is the leak: "How do you prove tenant A cannot see tenant B's data?" Three layers: the tenant id is part of every query and every cache key, the retrieval index is filtered by tenant before ranking, and the tests include a cross-tenant probe — a query as tenant A for tenant B's document, which must return nothing. A system with no cross-tenant test has no evidence its isolation works.

The third follow-up is cost: "Who pays for the shared model?" The gateway meters tokens per tenant, and the bill follows the meter. A tenant that uses ten times the tokens pays ten times the cost — or the pricing is flat and the heavy tenant is subsidised by the light ones, which is a business decision the answer should name, not hide.`,
      examples: [
        {
          title: "Quotas stop the noisy neighbour",
          code: String.raw`print("per-tenant requests per minute and tokens per day")`,
          expectedOutput: "per-tenant requests per minute and tokens per day",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers pick one model for everyone. "Everyone shares everything" ignores the enterprise tenant who will not accept shared storage for their data. "Everyone gets dedicated resources" ignores the cost — a dedicated deployment per free-tier user is a bill that ends the company. The model answer segments tenants and says why each segment gets its model.

Another trap: "the tenant id is in the request, so we are isolated." The tenant id must be in every query, every cache key, and every retrieval filter — one place that forgets it is the leak. And "we trust the model not to mix tenants" is not isolation at all: the model will happily repeat tenant B's document to tenant A if the retrieval hands it over. Isolation lives in the data layer, not in the prompt.

> Why it matters in production: multi-tenancy is where GenAI services make their money and lose their reputation. Quotas for the noisy neighbour, tenant filters for the leak, metering for the bill — the three controls, named together.`,
      examples: [
        {
          title: "Cross-tenant probe must return nothing",
          code: String.raw`print("tenant A asking for tenant B's document: nothing")`,
          expectedOutput: "tenant A asking for tenant B's document: nothing",
        },
      ],
    },
  ],
  challenge: {
    title: "Isolation level for a tenant tier",
    prompt: `Implement \`tenant_isolation(tier)\`. Return "dedicated" for "enterprise", "schema" for "team", and "shared" for "free" or any unknown tier. The tier match is case-insensitive.

TIMEBOX: 10 minutes. Self-grade: enterprise is dedicated, team is schema, everything else shares.`,
    starter: String.raw`def tenant_isolation(tier):
    """Return the isolation model for a tenant tier:
    enterprise -> dedicated, team -> schema, else shared."""
    raise NotImplementedError("tenant_isolation is not implemented yet")
`,
    solution: String.raw`def tenant_isolation(tier):
    """Return the isolation model for a tenant tier:
    enterprise -> dedicated, team -> schema, else shared."""
    tier = tier.strip().lower()
    if tier == "enterprise":
        return "dedicated"
    if tier == "team":
        return "schema"
    return "shared"
`,
    tests: String.raw`def test_enterprise():
    assert tenant_isolation("enterprise") == "dedicated"


def test_team():
    assert tenant_isolation("team") == "schema"


def test_free():
    assert tenant_isolation("free") == "shared"


def test_unknown_is_shared():
    assert tenant_isolation("trial") == "shared"
    assert tenant_isolation("") == "shared"


def test_case_insensitive():
    assert tenant_isolation("Enterprise") == "dedicated"
    assert tenant_isolation("TEAM") == "schema"


def _run_tests():
    tests = [
        ("enterprise", test_enterprise),
        ("team", test_team),
        ("free", test_free),
        ("unknown is shared", test_unknown_is_shared),
        ("case insensitive", test_case_insensitive)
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
      "Check the tier from the top: enterprise first, then team, then everything else.",
      "Lowercase and strip the tier first, so 'Enterprise' still matches.",
      "Minimal fix: tier = tier.strip().lower(); if tier == 'enterprise': return 'dedicated'; if tier == 'team': return 'schema'; return 'shared'.",
    ],
  },
  bugHunt: {
    title: "The enterprise tenant on shared storage",
    prompt: `This isolation mapper assigns tenant tiers, but enterprise tenants keep landing on shared infrastructure. The tests below pin down the behaviour. Find the bug and fix it — one tier maps to the wrong model.`,
    starter: String.raw`def tenant_isolation(tier):
    tier = tier.strip().lower()
    if tier == "enterprise":
        return "schema"
    if tier == "team":
        return "schema"
    return "shared"
`,
    solution: String.raw`def tenant_isolation(tier):
    tier = tier.strip().lower()
    if tier == "enterprise":
        return "dedicated"
    if tier == "team":
        return "schema"
    return "shared"
`,
    tests: String.raw`def test_enterprise():
    assert tenant_isolation("enterprise") == "dedicated"


def test_team():
    assert tenant_isolation("team") == "schema"


def test_free():
    assert tenant_isolation("free") == "shared"


def _run_tests():
    tests = [
        ("enterprise", test_enterprise),
        ("team", test_team),
        ("free", test_free)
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
      "Enterprise tenants pay for dedicated resources. What does the buggy code give them?",
      "Enterprise and team both map to 'schema' in the buggy code. One of them is wrong.",
      "Minimal fix: enterprise returns 'dedicated'.",
    ],
  },
  quiz: [
    {
      question: "What are the three multi-tenancy isolation models?",
      options: [
        "Shared, schema per tenant, dedicated per tenant",
        "Public, private, hybrid",
        "Small, medium, large",
        "Free, paid, enterprise",
      ],
      answer: 0,
      explain: "Shared everything is cheapest and hardest to get right; schema per tenant is more isolated; dedicated is most isolated and most expensive.",
    },
    {
      question: "Who gets which isolation model?",
      options: [
        "Everyone shares",
        "Everyone is dedicated",
        "Free and small tenants share, team tenants get a schema, enterprise tenants get dedicated resources",
        "It is random",
      ],
      answer: 2,
      explain: "The isolation model follows the money and the risk. Segment tenants and say why each segment gets its model.",
    },
    {
      question: "What stops one tenant flooding the service for everyone else?",
      options: [
        "A bigger model",
        "Per-tenant quotas — requests per minute, tokens per day — enforced at the gateway",
        "Trust",
        "A longer context window",
      ],
      answer: 1,
      explain: "Without quotas, one tenant's load is every tenant's latency problem. The loudest tenant decides everyone's experience.",
    },
    {
      question: "How do you prove tenant A cannot see tenant B's data?",
      options: [
        "Trust the model",
        "Tenant id in every query and cache key, retrieval filtered by tenant before ranking, and a cross-tenant probe test that must return nothing",
        "Ask tenant A",
        "Check the logs once",
      ],
      answer: 1,
      explain: "A system with no cross-tenant test has no evidence its isolation works. The probe is the proof.",
    },
    {
      question: "Where does tenant isolation live?",
      options: [
        "In the prompt",
        "In the data layer — queries, cache keys, retrieval filters — not in the model",
        "In the frontend",
        "In the billing system",
      ],
      answer: 1,
      explain: "The model will happily repeat tenant B's document to tenant A if retrieval hands it over. Isolation is a data-layer property.",
    },
  ],
};
