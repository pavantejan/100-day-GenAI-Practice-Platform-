import type { DayContent } from "../types";

/**
 * GenAI Interview Day 15 — Data pipelines: ingestion, dedupe, freshness.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday15: DayContent = {
  day: 15,
  phase: 1,
  kind: "content",
  title: "Data pipelines: ingestion, dedupe, freshness",
  concept: "Garbage in, hallucination out",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "What breaks when the data feeding the system is messy?" The model answer is the pipeline, in order: ingest, clean, dedupe, keep fresh.

**Ingestion** takes documents from wherever they live — PDFs, a CMS, menus, social posts — and turns them into text. Every source has its own failure mode: a PDF with a scanned page, a CMS field that is empty, a menu that changed its layout. The pipeline logs what it could not parse instead of silently skipping it.

**Dedupe** removes the copies: the same document in two folders, the same paragraph pasted into three pages, the old version and the new version of one policy. Duplicates do not just waste storage — they crowd the retrieval results with the same answer three times and they make the evals lie, because the same question matches three "different" chunks.

**Freshness** is the schedule: how fast does a changed document reach the answers? A policy updated on Monday must not be answered from the Friday version on Wednesday. Every chunk carries a timestamp and a source version, and a stale chunk is either re-indexed or refused.`,
      examples: [
        {
          title: "Normalise, then dedupe",
          code: String.raw`def normalise(text):
    return " ".join(text.lower().split())

docs = ["Refund  Policy", "refund policy", "Shipping times", "refund   policy"]
seen = set()
for doc in docs:
    key = normalise(doc)
    if key in seen:
        print("duplicate:", repr(doc))
    else:
        seen.add(key)
        print("kept:", repr(doc))`,
          expectedOutput: "kept: 'Refund  Policy'\nduplicate: 'refund policy'\nkept: 'Shipping times'\nduplicate: 'refund   policy'",
        }
      ],
    },
    {
      heading: "Garbage in, hallucination out",
      text: `The interview line is "garbage in, hallucination out": a model that retrieves a wrong or outdated chunk will answer from it confidently, because the model trusts the context it is given. The pipeline is therefore part of the product's correctness, not an ops afterthought.

Three checks belong in every pipeline. A **validation** check: every document must have the fields the system needs (title, source, date) or it is quarantined, not indexed. A **dedupe** check: the same normalised text must not be indexed twice, and when two versions exist the newest wins. A **freshness** check: chunks older than the time-to-live are re-ingested or dropped, and the system can say how old its newest and oldest chunks are.

The follow-up interviewers ask: "How do you know the pipeline is healthy?" The answer is pipeline metrics: documents ingested per day, parse failures, duplicates removed, average chunk age. A pipeline with no metrics is a pipeline that fails silently.`,
      examples: [
        {
          title: "Freshness is an age, not a feeling",
          code: String.raw`def is_stale(age_days, ttl_days):
    return age_days > ttl_days

for doc, age in [("policy v3", 2), ("policy v2", 40), ("menu", 1)]:
    print(doc, "age", age, "->", "STALE" if is_stale(age, 30) else "fresh")`,
          expectedOutput: "policy v3 age 2 -> fresh\npolicy v2 age 40 -> STALE\nmenu age 1 -> fresh",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"We index everything."** Indexing everything means indexing duplicates, drafts, and outdated versions — and retrieval will serve them. Curate the corpus; the index is only as good as what goes into it.
- **"Dedupe is a nice-to-have."** Duplicates crowd retrieval, waste the context window, and corrupt evals. It is a correctness control, not housekeeping.
- **"Freshness will sort itself out."** It will not. Without a schedule, a version, and a staleness check, the system answers from last quarter's policy with this quarter's confidence.

> Why it matters in production: the retrieval layer can only return what the pipeline put in. Every RAG failure that looks like a model problem is often a pipeline problem wearing a costume.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Dedupe keeping the newest, and a freshness check",
    prompt: `Implement \`normalise(text)\`, \`dedupe(docs)\` and \`is_stale(age_days, ttl_days)\`. \`normalise\` lowercases and collapses all whitespace to single spaces. \`docs\` is a list of (doc_id, text, updated_day) tuples; \`dedupe\` returns the list with duplicates removed — two docs are duplicates when their normalised texts match — keeping the one with the largest updated_day, in first-seen order of the surviving docs. \`is_stale\` is True when age_days is strictly greater than ttl_days.`,
    starter: String.raw`def normalise(text):
    """Lowercase and collapse whitespace to single spaces."""
    raise NotImplementedError("normalise is not implemented yet")


def dedupe(docs):
    """Remove duplicate docs, keeping the newest version of each."""
    raise NotImplementedError("dedupe is not implemented yet")


def is_stale(age_days, ttl_days):
    """True when the chunk is older than its time-to-live."""
    raise NotImplementedError("is_stale is not implemented yet")
`,
    solution: String.raw`def normalise(text):
    """Lowercase and collapse whitespace to single spaces."""
    return " ".join(text.lower().split())


def dedupe(docs):
    """Remove duplicate docs, keeping the newest version of each."""
    best = {}
    order = []
    for doc_id, text, updated_day in docs:
        key = normalise(text)
        if key not in best:
            order.append(key)
            best[key] = (doc_id, text, updated_day)
        elif updated_day > best[key][2]:
            best[key] = (doc_id, text, updated_day)
    return [best[key] for key in order]


def is_stale(age_days, ttl_days):
    """True when the chunk is older than its time-to-live."""
    return age_days > ttl_days
`,
    tests: String.raw`def test_norm():
    assert normalise("Refund   POLICY") == "refund policy"
    assert normalise("  Shipping\nTimes  ") == "shipping times"
def test_dedupe():
    docs = [("a", "Refund policy", 1), ("b", "refund  POLICY", 5), ("c", "Shipping", 2)]
    assert dedupe(docs) == [("b", "refund  POLICY", 5), ("c", "Shipping", 2)]
def test_tie():
    docs = [("a", "Refund policy", 3), ("b", "refund policy", 3)]
    assert dedupe(docs) == [("a", "Refund policy", 3)]
def test_stale():
    assert is_stale(31, 30) is True
    assert is_stale(30, 30) is False
    assert is_stale(0, 30) is False
def _run_tests():
    tests = [
        ("normalise collapses case and whitespace", test_norm),
        ("dedupe keeps the newest version", test_dedupe),
        ("dedupe keeps the first when equally new", test_tie),
        ("freshness boundary is strict", test_stale),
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
      "Normalise before comparing: lowercase and collapse the whitespace.",
      "Keep the newest version per normalised text, but preserve the order the texts first appeared in.",
      "Minimal fix: track the best (newest) doc per normalised key; is_stale is age > ttl, strictly.",
    ],
  },
  bugHunt:   {
    title: "The dedupe that keeps the old policy",
    prompt: `This dedupe keeps the first version of each document, so the index serves last quarter's policy with this quarter's confidence. The normalisation is right and the freshness check is right — only which duplicate survives is wrong. Find the bug and fix it.`,
    starter: String.raw`def normalise(text):
    return " ".join(text.lower().split())


def dedupe(docs):
    seen = {}
    order = []
    for doc_id, text, updated_day in docs:
        key = normalise(text)
        if key not in seen:
            order.append(key)
            seen[key] = (doc_id, text, updated_day)
    return [seen[key] for key in order]


def is_stale(age_days, ttl_days):
    return age_days > ttl_days
`,
    solution: String.raw`def normalise(text):
    return " ".join(text.lower().split())


def dedupe(docs):
    best = {}
    order = []
    for doc_id, text, updated_day in docs:
        key = normalise(text)
        if key not in best:
            order.append(key)
            best[key] = (doc_id, text, updated_day)
        elif updated_day > best[key][2]:
            best[key] = (doc_id, text, updated_day)
    return [best[key] for key in order]


def is_stale(age_days, ttl_days):
    return age_days > ttl_days
`,
    tests: String.raw`def test_newest():
    docs = [("a", "Refund policy", 1), ("b", "refund  POLICY", 5)]
    assert dedupe(docs) == [("b", "refund  POLICY", 5)]
def test_first_newest():
    docs = [("a", "Refund policy", 9), ("b", "refund policy", 2)]
    assert dedupe(docs) == [("a", "Refund policy", 9)]
def test_distinct():
    docs = [("a", "Refund policy", 1), ("b", "Shipping", 1)]
    assert dedupe(docs) == docs
def _run_tests():
    tests = [
        ("newest version survives", test_newest),
        ("newest can arrive first", test_first_newest),
        ("distinct docs all survive", test_distinct),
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
      "Two versions of the same policy arrive — which one does the code keep?",
      "First-seen wins in the buggy code, but the newest version should win.",
      "Minimal fix: replace the stored doc when a duplicate arrives with a larger updated_day.",
    ],
  },
  quiz: [
    {
      question: "What does 'garbage in, hallucination out' mean?",
      options: [
        "Bad prompts cause hallucinations",
        "A model that retrieves a wrong or outdated chunk will answer from it confidently",
        "Hallucinations corrupt the index",
        "Old data makes the model slower",
      ],
      answer: 1,
      explain: "The model trusts the context it is given. If the pipeline indexed the wrong version, the answer is confidently wrong — a pipeline problem, not a model problem.",
    },
    {
      question: "Why are duplicates a correctness problem, not just wasted storage?",
      options: [
        "They slow the index",
        "They crowd retrieval results with the same answer and corrupt evals",
        "They cost more tokens",
        "They break the chunker",
      ],
      answer: 1,
      explain: "Duplicates fill the top-k with copies of one answer and make evals lie, because the same question matches three 'different' chunks.",
    },
    {
      question: "When two versions of a document exist, which one should the index keep?",
      options: [
        "The first one indexed",
        "The newest one",
        "Both",
        "The shortest one",
      ],
      answer: 1,
      explain: "The newest version is the current truth. Keeping the first means serving last quarter's policy with this quarter's confidence.",
    },
    {
      question: "What three checks belong in every ingestion pipeline?",
      options: [
        "Speed, size, cost",
        "Validation (required fields), dedupe, freshness",
        "Spelling, grammar, length",
        "Encryption, backup, compression",
      ],
      answer: 1,
      explain: "Validate fields or quarantine, dedupe keeping the newest, and check freshness against a TTL. Those three keep the corpus trustworthy.",
    },
    {
      question: "How do you know an ingestion pipeline is healthy?",
      options: [
        "It runs without crashing",
        "Pipeline metrics: ingested per day, parse failures, duplicates removed, average chunk age",
        "The index is large",
        "Nobody complained",
      ],
      answer: 1,
      explain: "A pipeline with no metrics fails silently. Ingestion counts, parse failures, dedupe counts and chunk age make its health visible.",
    }
  ],
};
