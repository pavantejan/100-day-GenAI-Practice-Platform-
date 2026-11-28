import type { DayContent } from "../types";

/**
 * Day 76 — The design method.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday76: DayContent = {
  day: 76,
  phase: 4,
  kind: "content",
  title: "The design method",
  concept: "Requirements, API, data, scale, trade-offs",
  minutes: 80,
  sections: [
    {
      heading: "The method: five steps, in order",
      text: `Every system design interview follows the same five steps, and skipping one is how answers go wrong. Requirements: what are we building, for whom, at what scale — functional and non-functional, with the numbers. API: the interface the system exposes, with the calls and their shapes. Data: the model, the storage, the access patterns. Scale: the numbers worked through — traffic, storage, bandwidth — and the components that carry them. Trade-offs: what you chose, what you gave up, and what breaks first.

The order matters. An API designed before the requirements is an answer to the wrong question; a scale discussion without the data model is hand-waving. The method is the discipline of doing them in order, out loud.

For further reading on the method, see the one-stop-system-design-resource repository (https://github.com/abhishekgoyal17/one-stop-system-design-resource) — it collects the same method across many worked cases, including AI/LLM systems, and is a good place to compare your own design docs against finished ones. Reference it; do not copy its content — the method is yours to practise, not to memorise.`,
      examples: [
        {
          title: "The five steps, as a checklist",
          code: String.raw`steps = ["requirements", "api", "data", "scale", "trade-offs"]
doc = {s: "done" for s in steps}
print("design doc covers:", ", ".join(doc))
print("complete:", len(doc) == 5)`,
          expectedOutput: "design doc covers: requirements, api, data, scale, trade-offs\ncomplete: True",
        },
      ],
    },
    {
      heading: "Requirements: ask before you build",
      text: `The first five minutes are questions, not answers. Who uses it? How many? Reads or writes — and in what ratio? How fresh must reads be? What is the availability target? The interviewer is waiting to see whether you clarify or assume, because every assumption you make silently is a requirement you will get wrong.

Write the numbers down: daily active users, requests per second at peak, average and peak payload sizes, storage over a year. Those numbers drive every later decision — the database, the cache, the queue. A design without numbers is an opinion.`,
      examples: [
        {
          title: "Back-of-the-envelope: requests per second",
          code: String.raw`daily_active_users = 1_000_000
requests_per_user_per_day = 10
seconds_per_day = 86400
avg_rps = daily_active_users * requests_per_user_per_day / seconds_per_day
peak_rps = avg_rps * 5  # evenings are busier than the average
print("average rps:", round(avg_rps, 1))
print("peak rps:", round(peak_rps, 1))`,
          expectedOutput: "average rps: 115.7\npeak rps: 578.7",
        },
      ],
    },
    {
      heading: "Trade-offs: the answer they actually grade",
      text: `The last step is the one the interview is really about. Every design is a set of trade-offs, and the grade is whether you can name yours: strong consistency costs latency; a cache buys speed and sells staleness; sharding buys scale and sells cross-shard queries. A design with no trade-offs is a design that has not been thought through.

> Why it matters in production: the method is also how real design docs are written. Requirements, API, data, scale, trade-offs — in that order, with the numbers — is the shape of every design review you will ever sit in.`,
      examples: [
        {
          title: "Name the trade-off, every time",
          code: String.raw`choices = {"strong consistency": "costs latency", "cache": "buys speed, sells staleness", "sharding": "buys scale, sells cross-shard queries"}
for choice, cost in choices.items():
    print(choice, "->", cost)`,
          expectedOutput: "strong consistency -> costs latency\ncache -> buys speed, sells staleness\nsharding -> buys scale, sells cross-shard queries",
        },
      ],
    },
  ],
  challenge: {
    title: "Design-doc completeness scorer and estimator",
    prompt: `Implement \`design_score(doc)\`: \`doc\` is a dict with keys "requirements", "api", "data", "scale", "tradeoffs"; return \`(score, missing)\` where score is the count of keys with a non-empty string value and missing is the sorted list of keys that are absent or empty. Implement \`peak_rps(daily_active_users, requests_per_user_per_day, peak_factor=5)\`: average rps = users * requests / 86400, peak = average * peak_factor, rounded to 1 decimal. Implement \`storage_gb(records_per_day, bytes_per_record, days=365)\` returning records * bytes * days / 1e9, rounded to 1 decimal.`,
    starter: String.raw`def design_score(doc):
    """(score 0-5, sorted list of missing/empty sections)."""
    raise NotImplementedError("design_score is not implemented yet")


def peak_rps(daily_active_users, requests_per_user_per_day, peak_factor=5):
    """Peak requests per second, rounded to 1 decimal."""
    raise NotImplementedError("peak_rps is not implemented yet")


def storage_gb(records_per_day, bytes_per_record, days=365):
    """Storage in GB over the retention window, rounded to 1 decimal."""
    raise NotImplementedError("storage_gb is not implemented yet")
`,
    solution: String.raw`def design_score(doc):
    """(score 0-5, sorted list of missing/empty sections)."""
    sections = ["requirements", "api", "data", "scale", "tradeoffs"]
    missing = sorted(s for s in sections if not doc.get(s))
    return (len(sections) - len(missing), missing)


def peak_rps(daily_active_users, requests_per_user_per_day, peak_factor=5):
    """Peak requests per second, rounded to 1 decimal."""
    avg = daily_active_users * requests_per_user_per_day / 86400
    return round(avg * peak_factor, 1)


def storage_gb(records_per_day, bytes_per_record, days=365):
    """Storage in GB over the retention window, rounded to 1 decimal."""
    return round(records_per_day * bytes_per_record * days / 1e9, 1)
`,
    tests: String.raw`def test_full_doc():
    doc = {"requirements": "x", "api": "x", "data": "x", "scale": "x", "tradeoffs": "x"}
    assert design_score(doc) == (5, [])


def test_missing_sections():
    doc = {"requirements": "x", "api": "", "data": "x"}
    assert design_score(doc) == (2, ["api", "scale", "tradeoffs"])


def test_empty_doc():
    assert design_score({}) == (0, ["api", "data", "requirements", "scale", "tradeoffs"])


def test_peak_rps():
    assert peak_rps(1_000_000, 10) == 578.7
    assert peak_rps(86400, 1, peak_factor=1) == 1.0


def test_storage():
    assert storage_gb(1_000_000, 1000) == 365.0
    assert storage_gb(1000, 500, days=30) == 0.0


def _run_tests():
    tests = [
        ("full doc scores 5", test_full_doc),
        ("missing sections listed", test_missing_sections),
        ("empty doc", test_empty_doc),
        ("peak rps", test_peak_rps),
        ("storage math", test_storage),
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
      "A section counts only when it is present and non-empty \u2014 an empty string is a missing section wearing a label.",
      "Peak rps is average times the peak factor, where the average is users times requests per user per day divided by 86,400 seconds.",
      "Minimal fix: missing = sorted sections where not doc.get(s); score = 5 - len(missing); peak = round(users * reqs / 86400 * factor, 1); storage = round(records * bytes * days / 1e9, 1).",
    ],
  },
  bugHunt: {
    title: "The checklist that passed an empty design",
    prompt: `A design doc with an empty trade-offs section passed the completeness check — and the review found the gap live, in front of the interviewer. The \`design_score\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def design_score(doc):
    sections = ["requirements", "api", "data", "scale", "tradeoffs"]
    missing = sorted(s for s in sections if s not in doc)
    return (len(sections) - len(missing), missing)
`,
    solution: String.raw`def design_score(doc):
    sections = ["requirements", "api", "data", "scale", "tradeoffs"]
    missing = sorted(s for s in sections if not doc.get(s))
    return (len(sections) - len(missing), missing)
`,
    tests: String.raw`def test_empty_section_is_missing():
    doc = {"requirements": "x", "api": "x", "data": "x", "scale": "x", "tradeoffs": ""}
    assert design_score(doc) == (4, ["tradeoffs"])


def test_full_doc_still_passes():
    doc = {"requirements": "x", "api": "x", "data": "x", "scale": "x", "tradeoffs": "x"}
    assert design_score(doc) == (5, [])


def test_absent_section_is_missing():
    doc = {"requirements": "x"}
    score, missing = design_score(doc)
    assert score == 1
    assert "api" in missing


def _run_tests():
    tests = [
        ("empty section is missing", test_empty_section_is_missing),
        ("full doc still passes", test_full_doc_still_passes),
        ("absent section is missing", test_absent_section_is_missing),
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
      "The buggy check tests whether the key exists in the dict. What does an empty string do to that test?",
      "A key present with an empty value passes the 'in doc' check, so an unwritten section counts as done.",
      "Minimal fix: test the value's truthiness with not doc.get(s), not just the key's presence.",
    ],
  },
  quiz: [
    {
      question: "What are the five steps of the design method, in order?",
      options: [
        "API, data, scale, requirements, trade-offs",
        "Requirements, API, data, scale, trade-offs",
        "Data, API, requirements, trade-offs, scale",
        "Scale, requirements, API, data, trade-offs",
      ],
      answer: 1,
      explain: "The order matters: requirements first, then the interface, then the data model, then the numbers, then the trade-offs. Each step depends on the one before it.",
    },
    {
      question: "Why spend the first five minutes asking questions instead of designing?",
      options: [
        "To fill time",
        "Because every assumption made silently is a requirement you may get wrong \u2014 clarification is what the interviewer is grading",
        "Because the interviewer likes questions",
        "To delay the hard part",
      ],
      answer: 1,
      explain: "The requirements decide everything downstream. Designing before clarifying is answering the wrong question, carefully.",
    },
    {
      question: "A design doc's trade-offs section is empty but present. Is the doc complete?",
      options: [
        "Yes \u2014 the section exists",
        "No \u2014 an empty section is a missing section; the trade-offs are the part the interview actually grades",
        "Only if the design is simple",
        "Yes, if the other sections are full",
      ],
      answer: 1,
      explain: "Completeness is about content, not keys. A design with no named trade-offs has not been thought through \u2014 and trade-offs are what the grade measures.",
    },
    {
      question: "One million daily users make 10 requests each per day, with a peak factor of 5. What is the peak rps?",
      options: [
        "115.7",
        "578.7",
        "10,000",
        "86.4",
      ],
      answer: 1,
      explain: "Average is 1,000,000 \u00d7 10 / 86,400 = 115.7 rps; peak is five times that, 578.7 rps. The peak, not the average, sizes the system.",
    },
    {
      question: "Why must the scale step come after the data step?",
      options: [
        "It is traditional",
        "Because the numbers depend on the data model \u2014 record sizes, access patterns, retention \u2014 and without it the scale math is hand-waving",
        "Because interviews are timed",
        "It does not matter",
      ],
      answer: 1,
      explain: "Storage and bandwidth come from records per day times bytes per record times retention. Without the data model, those numbers have no inputs.",
    },
  ],
};
