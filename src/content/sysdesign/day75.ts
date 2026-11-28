import type { DayContent } from "../types";

/**
 * Day 75 — Data pipelines at scale.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday75: DayContent = {
  day: 75,
  phase: 4,
  kind: "content",
  title: "Data pipelines at scale",
  concept: "Ingestion, dedupe, freshness",
  minutes: 80,
  sections: [
    {
      heading: "Ingestion: accept everything, trust nothing",
      text: `A pipeline's first job is ingestion: take data from sources that are messy, late, duplicated and wrong, and land it somewhere durable without losing it. The landing zone is append-only and raw — the original record, with its source and arrival time — because the raw data is the only thing you cannot recreate. Cleaning happens downstream, on a copy, and the raw zone is what lets you re-run the cleaning when the rules change.

Ingestion must be idempotent: a source that retries its delivery must not create two records. The record's natural id — or a hash of its content — is the dedupe key, and the pipeline keeps the latest version per id.`,
      examples: [
        {
          title: "The raw zone keeps the original",
          code: String.raw`raw = {"id": "evt-1", "source": "mobile-app", "arrived": "10:00", "payload": {"amount": 500}}
print("raw record kept as-is:", raw)
print("cleaning happens downstream, on a copy")`,
          expectedOutput: "raw record kept as-is: {'id': 'evt-1', 'source': 'mobile-app', 'arrived': '10:00', 'payload': {'amount': 500}}\ncleaning happens downstream, on a copy",
        },
      ],
    },
    {
      heading: "Dedupe: keep the latest, drop the rest",
      text: `Duplicates arrive for ordinary reasons: a retry, a redelivery, two sources reporting the same event. The dedupe rule is simple — one record per id, and the latest timestamp wins — but it must be applied everywhere the data flows, not just at the end. A duplicate that reaches the aggregate has already corrupted the total.

Late-arriving data is the same problem in a different hat: an event with an old timestamp arriving after the window closed. The pipeline either holds the window open for a lateness allowance, or routes the late event to a correction path that updates the already-published total.`,
      examples: [
        {
          title: "Dedupe keeps the latest per id",
          code: String.raw`records = [("evt-1", 10, "v1"), ("evt-2", 11, "v1"), ("evt-1", 15, "v2")]
best = {}
for rid, ts, payload in records:
    if rid not in best or ts > best[rid][0]:
        best[rid] = (ts, payload)
print("deduped:", best)`,
          expectedOutput: "deduped: {'evt-1': (15, 'v2'), 'evt-2': (11, 'v1')}",
        },
      ],
    },
    {
      heading: "Freshness: the data's age is a metric",
      text: `A pipeline that is silently six hours behind is worse than one that is down — down is visible, stale looks fine. Freshness is the age of the newest data in the system, and it is a monitored metric with an SLA: the dashboard must be at most 15 minutes behind, the billing feed at most an hour. When freshness breaches, the alert fires, and the pipeline's lag is a first-class incident.

> Why it matters in production: pipelines fail quietly. The dedupe bug inflates totals by a few percent, the stale feed shows yesterday's numbers, and nobody notices for a week. Tests on dedupe and freshness are the pipeline's unit tests — write them first.`,
      examples: [
        {
          title: "Freshness is the age of the newest data",
          code: String.raw`now, newest = 600, 590  # minutes
print("freshness lag:", now - newest, "minutes")
print("SLA 15 minutes met:", now - newest <= 15)`,
          expectedOutput: "freshness lag: 10 minutes\nSLA 15 minutes met: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Pipeline dedupe and freshness checks",
    prompt: `Implement \`dedupe(records)\`: \`records\` is a list of \`(id, ts, payload)\` tuples; return a dict of id -> \`(ts, payload)\` keeping the latest \`ts\` per id (ties keep the first seen). Implement \`freshness_ok(latest_ts, now, sla_minutes)\` returning True when \`now - latest_ts <= sla_minutes\`. Implement \`stale_records(records, now, sla_minutes)\` returning the sorted list of ids whose latest timestamp is older than the SLA.`,
    starter: String.raw`def dedupe(records):
    """Dict id -> (ts, payload), keeping the latest ts per id."""
    raise NotImplementedError("dedupe is not implemented yet")


def freshness_ok(latest_ts, now, sla_minutes):
    """True when the data is no older than the SLA."""
    raise NotImplementedError("freshness_ok is not implemented yet")


def stale_records(records, now, sla_minutes):
    """Sorted ids whose latest record is older than the SLA."""
    raise NotImplementedError("stale_records is not implemented yet")
`,
    solution: String.raw`def dedupe(records):
    """Dict id -> (ts, payload), keeping the latest ts per id."""
    best = {}
    for rid, ts, payload in records:
        if rid not in best or ts > best[rid][0]:
            best[rid] = (ts, payload)
    return best


def freshness_ok(latest_ts, now, sla_minutes):
    """True when the data is no older than the SLA."""
    return now - latest_ts <= sla_minutes


def stale_records(records, now, sla_minutes):
    """Sorted ids whose latest record is older than the SLA."""
    latest = dedupe(records)
    return sorted(rid for rid, (ts, _) in latest.items() if now - ts > sla_minutes)
`,
    tests: String.raw`def test_dedupe_latest_wins():
    records = [("a", 10, "v1"), ("b", 11, "v1"), ("a", 15, "v2")]
    assert dedupe(records) == {"a": (15, "v2"), "b": (11, "v1")}


def test_dedupe_tie_keeps_first():
    records = [("a", 10, "v1"), ("a", 10, "v2")]
    assert dedupe(records) == {"a": (10, "v1")}


def test_dedupe_empty():
    assert dedupe([]) == {}


def test_freshness():
    assert freshness_ok(590, 600, 15) is True
    assert freshness_ok(580, 600, 15) is False
    assert freshness_ok(585, 600, 15) is True


def test_stale_records():
    records = [("a", 590, "x"), ("b", 500, "y"), ("c", 595, "z")]
    assert stale_records(records, 600, 15) == ["b"]
    assert stale_records(records, 600, 200) == []


def _run_tests():
    tests = [
        ("dedupe latest wins", test_dedupe_latest_wins),
        ("dedupe tie keeps first", test_dedupe_tie_keeps_first),
        ("dedupe empty", test_dedupe_empty),
        ("freshness", test_freshness),
        ("stale records", test_stale_records),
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
      "Dedupe is a 'best per id' pass: keep the record with the highest timestamp, and only replace on a strictly greater timestamp so ties keep the first.",
      "Freshness is an age: now minus the latest timestamp, compared with the SLA.",
      "Minimal fix: dedupe tracks the max-ts record per id; freshness_ok is now - latest_ts <= sla; stale_records dedupes first, then lists ids with now - ts > sla, sorted.",
    ],
  },
  bugHunt: {
    title: "The pipeline that kept the first copy, not the latest",
    prompt: `Corrections were being lost: when a source re-sent an event with a fixed payload, the pipeline kept the original, broken copy. The \`dedupe\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def dedupe(records):
    best = {}
    for rid, ts, payload in records:
        if rid not in best:
            best[rid] = (ts, payload)
    return best
`,
    solution: String.raw`def dedupe(records):
    best = {}
    for rid, ts, payload in records:
        if rid not in best or ts > best[rid][0]:
            best[rid] = (ts, payload)
    return best
`,
    tests: String.raw`def test_latest_wins():
    records = [("a", 10, "v1"), ("a", 15, "v2")]
    assert dedupe(records) == {"a": (15, "v2")}


def test_older_arriving_later_loses():
    records = [("a", 15, "v2"), ("a", 10, "v1")]
    assert dedupe(records) == {"a": (15, "v2")}


def test_first_seen_kept_when_unique():
    records = [("a", 10, "v1"), ("b", 11, "v1")]
    assert dedupe(records) == {"a": (10, "v1"), "b": (11, "v1")}


def _run_tests():
    tests = [
        ("latest wins", test_latest_wins),
        ("older arriving later loses", test_older_arriving_later_loses),
        ("unique records kept", test_first_seen_kept_when_unique),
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
      "The buggy version keeps the first record it sees for an id and never looks at the timestamp again.",
      "A correction is a later record with the same id \u2014 'first wins' throws the correction away and keeps the broken original.",
      "Minimal fix: replace the stored record when the new timestamp is strictly greater than the stored one.",
    ],
  },
  quiz: [
    {
      question: "Why must the ingestion landing zone be append-only and raw?",
      options: [
        "To save disk",
        "Because the raw record cannot be recreated \u2014 cleaning happens downstream on a copy, and the raw zone lets you re-run it when the rules change",
        "To make queries faster",
        "To avoid duplicates",
      ],
      answer: 1,
      explain: "Cleaning rules change. If the raw data is gone, the cleaned data cannot be rebuilt. The raw zone is the pipeline's source of truth.",
    },
    {
      question: "Two copies of the same event arrive, one with a corrected payload and a later timestamp. Which survives dedupe?",
      options: [
        "The first one seen",
        "The one with the latest timestamp \u2014 the correction",
        "Both",
        "Neither",
      ],
      answer: 1,
      explain: "Dedupe keeps the latest per id. First-wins keeps the broken original and throws the correction away.",
    },
    {
      question: "What is freshness, and why is it monitored?",
      options: [
        "How fast the pipeline runs",
        "The age of the newest data \u2014 a silently stale pipeline looks fine while showing yesterday's numbers, so its lag is a first-class incident",
        "How clean the data is",
        "How many records arrived",
      ],
      answer: 1,
      explain: "Down is visible; stale is not. Freshness is the metric that catches a pipeline that is quietly six hours behind.",
    },
    {
      question: "Why must ingestion be idempotent?",
      options: [
        "To make it faster",
        "Because a source that retries its delivery must not create two records \u2014 the record's id dedupes the retry",
        "To save bandwidth",
        "To order the records",
      ],
      answer: 1,
      explain: "Retries are normal. Without idempotency, every retry is a duplicate, and a duplicate that reaches the aggregate has already corrupted the total.",
    },
    {
      question: "An event arrives after its window closed. What are the options?",
      options: [
        "Ignore it always",
        "Hold the window open for a lateness allowance, or route the late event to a correction path that updates the published total",
        "Delete the window",
        "Restart the pipeline",
      ],
      answer: 1,
      explain: "Late data is real data. Either the window tolerates lateness, or a correction path fixes the published result \u2014 silently dropping it corrupts the totals.",
    },
  ],
};
