import type { DayContent } from "./types";

/** Day 36 — Capstone prep. Verified with scripts/verify-content.mjs. */
export const day36: DayContent = {
  day: 36,
  phase: 2,
  kind: "content",
  title: "Capstone prep",
  concept: "Design doc for the RAG API",
  minutes: 80,
  sections: [
    {
      heading: "Capstone 2: a production RAG API",
      text: `Capstone 2 turns the phase's pieces into one working system: a production RAG API with FastAPI, hybrid search, a reranker, and an eval harness. It is the second portfolio artifact of the program, and the first one that looks like a real service rather than a notebook.

The API has three endpoints. POST /ask takes a question and a user role, runs filtered hybrid retrieval, reranks, packs context, and returns a streamed or complete answer with citations. POST /index takes a document, chunks it, embeds it, and stores it with metadata. GET /eval runs the golden set and returns precision, recall and faithfulness — the numbers from Day 32, as an endpoint, not a notebook cell.

Everything in this phase plugs into it: the chunkers from Day 21, the embeddings from Day 22, BM25 + RRF from Day 24, the reranker from Day 25, role filtering from Day 26, the context packer from Day 28, memory from Day 29, the semantic cache from Day 33, and SSE streaming from Day 34.`,
      examples: [
        {
          title: "The three endpoints",
          code: String.raw`endpoints = ["POST /ask", "POST /index", "GET /eval"]
for e in endpoints:
    print(e)`,
          expectedOutput: "POST /ask\nPOST /index\nGET /eval",
        },
        {
          title: "The pipeline in one line",
          code: String.raw`steps = ["filter", "retrieve", "rerank", "pack", "generate", "cite"]
print(" -> ".join(steps))`,
          expectedOutput: "filter -> retrieve -> rerank -> pack -> generate -> cite",
        },
      ],
    },
    {
      heading: "The design doc, before the code",
      text: `Before writing code, write the design doc. It answers the questions that are expensive to answer later: what the API contract is (request and response shapes), what the data model is (documents, chunks, vectors, metadata), how retrieval works end to end, what the eval harness measures, and what "done" means.

"Done" for Capstone 2 is a number, not a feeling: measured precision, recall and faithfulness on the golden set, reported in the README. The phase gate is exam ≥ 80% plus those metrics reported — precision, recall and faithfulness numbers, not vibes.

The challenge today is a design-doc validator: it checks that a design doc covers every required section and that every requirement maps to a component. A doc that passes the validator is ready to build from.`,
      examples: [
        {
          title: "Done is a number",
          code: String.raw`gate = {"exam": ">= 80%", "precision": "reported", "recall": "reported", "faithfulness": "reported"}
for k, v in sorted(gate.items()):
    print(k, "->", v)`,
          expectedOutput: "exam -> >= 80%\nfaithfulness -> reported\nprecision -> reported\nrecall -> reported",
        },
      ],
    },
    {
      heading: "Milestones for the two capstone days",
      text: `Day 38 builds the API: the FastAPI skeleton (simulated here as plain classes — no real server in the browser), the hybrid search pipeline, the reranker, and the eval harness wired in. Day 39 finishes it: run the golden set, measure precision, recall and faithfulness, write the README with the numbers, and record a demo.

Split the work that way and Day 38 never blocks on Day 39's measurements. If the API is not built, there is nothing to measure; if the measurements are bad, the API is still built and the numbers tell you what to fix.`,
      examples: [
        {
          title: "Two days, two jobs",
          code: String.raw`plan = {"day 38": "build the API + eval harness", "day 39": "measure, report, demo"}
for day, job in sorted(plan.items()):
    print(day, "->", job)`,
          expectedOutput: "day 38 -> build the API + eval harness\nday 39 -> measure, report, demo",
        },
      ],
    },
  ],
  challenge: {
    title: "Design-doc validator for the RAG API",
    prompt: `Implement \`validate_design_doc\` and \`coverage_report\`. \`validate_design_doc(doc)\` takes a dict with keys "sections" (list of section names) and "requirements" (dict requirement -> component). It returns a list of problems: "missing section: <name>" for each of REQUIRED_SECTIONS absent, and "unmapped requirement: <name>" for each requirement mapped to an empty component. \`coverage_report(doc)\` returns {"sections_covered": x, "sections_total": n, "requirements_mapped": y, "requirements_total": m}.`,
    starter: String.raw`REQUIRED_SECTIONS = ["API contract", "Data model", "Retrieval pipeline", "Eval harness", "Done criteria"]


def validate_design_doc(doc):
    """Return a list of problems: missing sections and
    unmapped requirements."""
    raise NotImplementedError("validate_design_doc is not implemented yet")


def coverage_report(doc):
    """Return counts of covered sections and mapped requirements."""
    raise NotImplementedError("coverage_report is not implemented yet")
`,
    solution: String.raw`REQUIRED_SECTIONS = ["API contract", "Data model", "Retrieval pipeline", "Eval harness", "Done criteria"]


def validate_design_doc(doc):
    """Return a list of problems: missing sections and
    unmapped requirements."""
    problems = []
    sections = doc.get("sections", [])
    for section in REQUIRED_SECTIONS:
        if section not in sections:
            problems.append("missing section: " + section)
    for req, component in doc.get("requirements", {}).items():
        if not component:
            problems.append("unmapped requirement: " + req)
    return problems


def coverage_report(doc):
    """Return counts of covered sections and mapped requirements."""
    sections = doc.get("sections", [])
    requirements = doc.get("requirements", {})
    covered = len([s for s in REQUIRED_SECTIONS if s in sections])
    mapped = len([c for c in requirements.values() if c])
    return {"sections_covered": covered, "sections_total": len(REQUIRED_SECTIONS),
            "requirements_mapped": mapped, "requirements_total": len(requirements)}
`,
    tests: String.raw`GOOD_DOC = {
    "sections": ["API contract", "Data model", "Retrieval pipeline", "Eval harness", "Done criteria"],
    "requirements": {"hybrid search": "retriever", "role filtering": "filter", "streaming": "sse"},
}


def test_valid_doc():
    assert validate_design_doc(GOOD_DOC) == []


def test_missing_section():
    doc = {"sections": ["API contract"], "requirements": {}}
    problems = validate_design_doc(doc)
    assert "missing section: Data model" in problems
    assert len(problems) == 4


def test_unmapped_requirement():
    doc = {"sections": list(GOOD_DOC["sections"]),
           "requirements": {"hybrid search": "", "role filtering": "filter"}}
    assert validate_design_doc(doc) == ["unmapped requirement: hybrid search"]


def test_coverage_report():
    report = coverage_report(GOOD_DOC)
    assert report == {"sections_covered": 5, "sections_total": 5,
                      "requirements_mapped": 3, "requirements_total": 3}
    partial = coverage_report({"sections": ["API contract"], "requirements": {"a": "", "b": "x"}})
    assert partial["sections_covered"] == 1
    assert partial["requirements_mapped"] == 1

def _run_tests():
    tests = [
        ("a valid doc passes", test_valid_doc),
        ("missing sections are flagged", test_missing_section),
        ("unmapped requirements are flagged", test_unmapped_requirement),
        ("coverage report counts", test_coverage_report),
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
      "validate_design_doc checks each required section against the doc's section list, then each requirement against its component.",
      "An unmapped requirement is one whose component is empty.",
      "Minimal fix: coverage_report counts how many required sections are present and how many requirements have a non-empty component.",
    ],
  },
  bugHunt: {
    title: "The validator that approves empty docs",
    prompt: `A design doc with no sections at all passed validation and the build started from nothing. The validator below is the suspect. Find the bug and fix it.`,
    starter: String.raw`REQUIRED_SECTIONS = ["API contract", "Data model", "Retrieval pipeline", "Eval harness", "Done criteria"]


def validate_design_doc(doc):
    problems = []
    sections = doc.get("sections", [])
    for section in sections:
        if section not in REQUIRED_SECTIONS:
            problems.append("missing section: " + section)
    return problems
`,
    solution: String.raw`REQUIRED_SECTIONS = ["API contract", "Data model", "Retrieval pipeline", "Eval harness", "Done criteria"]


def validate_design_doc(doc):
    problems = []
    sections = doc.get("sections", [])
    for section in REQUIRED_SECTIONS:
        if section not in sections:
            problems.append("missing section: " + section)
    for req, component in doc.get("requirements", {}).items():
        if not component:
            problems.append("unmapped requirement: " + req)
    return problems
`,
    tests: String.raw`def test_empty_doc_fails():
    problems = validate_design_doc({"sections": [], "requirements": {}})
    assert len(problems) == 5


def test_complete_doc_passes():
    doc = {"sections": ["API contract", "Data model", "Retrieval pipeline", "Eval harness", "Done criteria"],
           "requirements": {"hybrid search": "retriever"}}
    assert validate_design_doc(doc) == []


def test_unmapped_requirement_flagged():
    doc = {"sections": ["API contract", "Data model", "Retrieval pipeline", "Eval harness", "Done criteria"],
           "requirements": {"hybrid search": ""}}
    assert validate_design_doc(doc) == ["unmapped requirement: hybrid search"]

def _run_tests():
    tests = [
        ("an empty doc fails", test_empty_doc_fails),
        ("a complete doc passes", test_complete_doc_passes),
        ("unmapped requirement is flagged", test_unmapped_requirement_flagged),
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
      "The loop iterates over the doc's sections, not the required ones. What does it check when the doc has no sections?",
      "Iterating over the doc's sections can only flag extra sections \u2014 it can never notice a missing one.",
      "Minimal fix: loop over REQUIRED_SECTIONS and flag each one that is not in the doc's sections.",
    ],
  },
  quiz: [
    {
      question: "What are Capstone 2's three endpoints?",
      options: [
        "/ask, /index, /eval",
        "/search, /chat, /docs",
        "/login, /ask, /logout",
        "/embed, /chunk, /score",
      ],
      answer: 0,
      explain: "Ask answers a question, index adds a document, eval runs the golden set and returns the metrics.",
    },
    {
      question: "What does 'done' mean for Capstone 2?",
      options: [
        "The API runs",
        "Measured precision, recall and faithfulness on the golden set, reported in the README",
        "The demo is recorded",
        "The code is pushed",
      ],
      answer: 1,
      explain: "Done is a number, not a feeling \u2014 metrics reported, not vibes.",
    },
    {
      question: "Why write the design doc before the code?",
      options: [
        "It is required by the course",
        "It answers the expensive questions \u2014 API contract, data model, retrieval, eval, done criteria \u2014 before they are expensive to change",
        "It makes the code shorter",
        "It replaces testing",
      ],
      answer: 1,
      explain: "Design decisions are cheap on paper and expensive in code.",
    },
    {
      question: "Day 38 builds the API; Day 39 does what?",
      options: [
        "Builds it again",
        "Runs the golden set, measures precision/recall/faithfulness, writes the README with the numbers, and records a demo",
        "Writes the design doc",
        "Adds authentication",
      ],
      answer: 1,
      explain: "Day 38 builds, Day 39 measures and reports.",
    },
    {
      question: "A design-doc validator that loops over the doc's own sections cannot catch\u2026",
      options: [
        "Extra sections",
        "Missing sections \u2014 it never looks at what is required",
        "Unmapped requirements",
        "Typos",
      ],
      answer: 1,
      explain: "It must loop over the required sections and flag the absent ones.",
    },
  ],
};
