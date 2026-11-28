import type { DayContent } from "../types";

/**
 * Day 30 — Storage systems.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday30: DayContent = {
  day: 30,
  phase: 2,
  kind: "content",
  title: "Storage systems",
  concept: "Object, block, file; hot vs cold",
  minutes: 80,
  sections: [
    {
      heading: "Object, block and file",
      text: `Three storage shapes, three uses. Block storage is a raw disk over the network: a database writes blocks to it, fast, and it is the volume behind most cloud databases. File storage is a shared filesystem: many machines read and write the same files, simple, and slow at scale. Object storage is a key-value store for blobs: put an object, get it back by key, no hierarchy, no random writes — and effectively infinite, at cents per gigabyte.

The shape follows the access pattern: databases need blocks, shared config needs files, photos and videos need objects.`,
      examples: [
        {
          title: "Pick the shape by the access pattern",
          code: String.raw`uses = {"database": "block — random reads and writes", "shared config": "file — many readers, one tree", "photos": "object — put by key, get by key"}
for use, shape in uses.items():
    print(use, "->", shape)`,
          expectedOutput: "database -> block \u2014 random reads and writes\nshared config -> file \u2014 many readers, one tree\nphotos -> object \u2014 put by key, get by key",
        },
      ],
    },
    {
      heading: "Hot, warm and cold",
      text: `Not all data is equally wanted. Hot data is read constantly and lives on fast, expensive storage. Warm data is read sometimes and lives on cheaper disks. Cold data is almost never read — backups, old logs, compliance archives — and lives on the cheapest storage available, where retrieval takes minutes or hours.

The lifecycle moves data down the tiers as it ages: last week's photos are hot, last year's are warm, the 2019 backup is cold. The storage bill is the sum of the tiers, and the tiers are where the money is saved.`,
      examples: [
        {
          title: "Age decides the tier",
          code: String.raw`def tier(age_days):
    if age_days < 30:
        return "hot"
    if age_days < 365:
        return "warm"
    return "cold"

for age in [7, 100, 900]:
    print(age, "days ->", tier(age))`,
          expectedOutput: "7 days -> hot\n100 days -> warm\n900 days -> cold",
        },
      ],
    },
    {
      heading: "Durability and the 11 nines",
      text: `Object storage promises eleven nines of durability — 99.999999999% — which sounds absurd until you see how it is done: every object is copied to several disks in several facilities, with checksums and constant repair. Eleven nines means losing one object in ten thousand years of storing a million objects.

> Why it matters in production: the storage choice is a cost and durability decision, not a preference. The interview answer names the access pattern, the tier, and the durability number — and the lifecycle rule that moves data between tiers.`,
      examples: [
        {
          title: "Eleven nines, in plain words",
          code: String.raw`print("11 nines: losing one object in 10,000 years")
print("achieved by copies, checksums and constant repair")`,
          expectedOutput: "11 nines: losing one object in 10,000 years\nachieved by copies, checksums and constant repair",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`tier_for\` — hot, warm or cold by age in days.
- \`storage_cost\` — monthly cost from gigabytes per tier and per-tier prices.
- \`pick_storage\` — object, block or file from the access pattern.`,
      examples: [
        {
          title: "The bill is the sum of the tiers",
          code: String.raw`hot_gb, warm_gb, cold_gb = 100, 500, 5000
cost = hot_gb * 0.023 + warm_gb * 0.0125 + cold_gb * 0.004
print("monthly cost: $", round(cost, 2))`,
          expectedOutput: "monthly cost: $ 28.55",
        },
      ],
    },
  ],
  challenge: {
    title: "Storage tiers and costs",
    prompt: `Implement \`tier_for\`, \`storage_cost\` and \`pick_storage\`. \`tier_for(age_days)\` returns "hot" for under 30 days, "warm" for under 365 days, and "cold" otherwise. \`storage_cost(tiers)\` takes a dict of tier name to gigabytes and returns the monthly cost using prices hot $0.023/GB, warm $0.0125/GB, cold $0.004/GB. \`pick_storage(needs_random_writes, shared_files, is_blob)\` returns "block" when random writes are needed, "file" when shared files are needed, and "object" for blobs.`,
    starter: String.raw`def tier_for(age_days):
    """Hot, warm or cold by age in days."""
    raise NotImplementedError("tier_for is not implemented yet")


def storage_cost(tiers):
    """Monthly cost in dollars for gigabytes per tier."""
    raise NotImplementedError("storage_cost is not implemented yet")


def pick_storage(needs_random_writes, shared_files, is_blob):
    """Pick block, file or object storage."""
    raise NotImplementedError("pick_storage is not implemented yet")
`,
    solution: String.raw`def tier_for(age_days):
    """Hot, warm or cold by age in days."""
    if age_days < 30:
        return "hot"
    if age_days < 365:
        return "warm"
    return "cold"


def storage_cost(tiers):
    """Monthly cost in dollars for gigabytes per tier."""
    prices = {"hot": 0.023, "warm": 0.0125, "cold": 0.004}
    return sum(gb * prices[tier] for tier, gb in tiers.items())


def pick_storage(needs_random_writes, shared_files, is_blob):
    """Pick block, file or object storage."""
    if needs_random_writes:
        return "block"
    if shared_files:
        return "file"
    return "object"
`,
    tests: String.raw`def test_tier_for():
    assert tier_for(7) == "hot"
    assert tier_for(29) == "hot"
    assert tier_for(30) == "warm"
    assert tier_for(364) == "warm"
    assert tier_for(365) == "cold"


def test_storage_cost():
    assert abs(storage_cost({"hot": 100, "warm": 0, "cold": 0}) - 2.3) < 1e-9
    assert abs(storage_cost({"hot": 100, "warm": 500, "cold": 5000}) - 28.55) < 1e-9


def test_pick_storage():
    assert pick_storage(True, False, False) == "block"
    assert pick_storage(False, True, False) == "file"
    assert pick_storage(False, False, True) == "object"

def _run_tests():
    tests = [
        ("tier for", test_tier_for),
        ("storage cost", test_storage_cost),
        ("pick storage", test_pick_storage)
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
      "The boundaries are 30 and 365 days; check them in order, hot first.",
      "Cost is gigabytes times the per-tier price, summed across tiers.",
      "Minimal fix: random writes need block, shared files need file, blobs go to object.",
    ],
  },
  bugHunt: {
    title: "The tiering rule that keeps everything hot",
    prompt: `The storage bill tripled: nothing ever moves to cold storage. The tier function below is the suspect. Only \`tier_for\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def tier_for(age_days):
    if age_days < 30:
        return "hot"
    if age_days < 365:
        return "hot"
    return "cold"
`,
    solution: String.raw`def tier_for(age_days):
    if age_days < 30:
        return "hot"
    if age_days < 365:
        return "warm"
    return "cold"
`,
    tests: String.raw`def test_warm_exists():
    assert tier_for(100) == "warm"


def test_boundaries():
    assert tier_for(29) == "hot"
    assert tier_for(365) == "cold"

def _run_tests():
    tests = [
        ("warm exists", test_warm_exists),
        ("boundaries", test_boundaries)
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
      "A 100-day-old object should be warm. What does the second branch return?",
      "The middle branch returns 'hot' instead of 'warm', so data stays on expensive storage for a year.",
      "Minimal fix: the 30-to-365-day branch returns 'warm'.",
    ],
  },
  quiz: [
    {
      question: "What is object storage best for?",
      options: [
        "A database's random writes",
        "Blobs \u2014 photos and videos stored by key, retrieved whole",
        "Shared config files",
        "Temporary files",
      ],
      answer: 1,
      explain: "Object storage is put-by-key, get-by-key for whole blobs; it has no random writes or hierarchy.",
    },
    {
      question: "Why does a database use block storage?",
      options: [
        "It is cheapest",
        "It needs fast random reads and writes at block level",
        "It is infinite",
        "It is shared",
      ],
      answer: 1,
      explain: "Databases write blocks, not whole files, so they need a raw disk \u2014 block storage is that disk over the network.",
    },
    {
      question: "What decides hot, warm or cold?",
      options: [
        "File size",
        "How often the data is read, proxied by age",
        "The file type",
        "The owner",
      ],
      answer: 1,
      explain: "Access frequency decides the tier; age is the usual proxy, and the lifecycle moves data down as it ages.",
    },
    {
      question: "What does eleven nines of durability mean?",
      options: [
        "The data is never lost",
        "About one object lost per 10,000 years per million objects \u2014 achieved with copies, checksums and repair",
        "Eleven copies",
        "Nine backups",
      ],
      answer: 1,
      explain: "Eleven nines is a statistical promise built from replication and constant repair, not magic.",
    },
    {
      question: "Old logs are almost never read. Where should they live?",
      options: [
        "Hot storage",
        "Cold storage \u2014 cheapest, with slow retrieval",
        "Block storage",
        "In memory",
      ],
      answer: 1,
      explain: "Cold storage trades slow retrieval for the lowest price, which fits data that is almost never read.",
    },
  ],
};
