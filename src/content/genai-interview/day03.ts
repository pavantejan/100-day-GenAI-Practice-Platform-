import type { DayContent } from "../types";

/**
 * GenAI Interview Day 3 — RAG failure modes and fixes.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday03: DayContent = {
  day: 3,
  phase: 1,
  kind: "content",
  title: "RAG failure modes and fixes",
  concept: "Classify the failure, name the fix",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "The RAG system gives a wrong answer. How do you find out why?" The answer they want is a classification, not a guess: name the failure mode first, then the fix follows from the name.

There are four usual suspects. **Retrieval miss** — the right chunk was never returned, so the model had nothing to work from. **Bad chunks** — the text was split across a boundary, or a chunk mixes two topics, so the retrieved text is unusable. **Hallucination** — the model answered from its own weights instead of the retrieved text, adding facts the context never contained. **Stale or wrong context** — the retrieved chunk is real but out of date, or it answers a different question than the one asked.

Say the failure out loud before you touch anything: "the context did not contain the answer, so this is a retrieval miss, not a model problem." That one sentence is the difference between a fix and a week of tuning the wrong layer.`,
      examples: [
        {
          title: "Name the failure from the evidence",
          code: String.raw`def classify(answer_facts, context_facts, gold_facts):
    if not context_facts:
        return "empty_context"
    if any(f not in context_facts for f in answer_facts):
        return "hallucination"
    if any(f not in context_facts for f in gold_facts):
        return "retrieval_miss"
    return "grounded"

print(classify(["Paris is the capital"], ["Paris is the capital"], ["Paris is the capital"]))
print(classify(["Paris is the capital"], [], ["Paris is the capital"]))
print(classify(["Lyon is the capital"], ["Paris is the capital"], ["Paris is the capital"]))`,
          expectedOutput: "grounded\nempty_context\nhallucination",
        }
      ],
    },
    {
      heading: "Classify first, fix second",
      text: `Each failure has its own fix, and the fixes do not transfer. A retrieval miss is fixed at the retrieval layer: better chunking, hybrid search, a reranker, or a query rewrite. A hallucination is fixed at the generation layer: a stricter grounding instruction, a lower temperature, or a citation requirement that forces the model to point at the text it used.

A bad chunk is fixed at ingestion: smaller chunks, overlap at the boundary, metadata so a chunk knows which document it came from. A stale context is fixed by the pipeline: re-indexing on a schedule, versioning, and a freshness check that refuses to answer from a chunk older than the data it describes.

The follow-up interviewers always ask: "How do you tell a retrieval miss from a hallucination in production?" The answer is logging: log the retrieved chunks with every answer, and a human (or an eval) can check whether the answer's claims appear in the logged context. Without that log, you are guessing.`,
      examples: [
        {
          title: "The fix follows the failure",
          code: String.raw`FIXES = {
    "retrieval_miss": "hybrid search + reranker + query rewrite",
    "hallucination": "stricter grounding prompt + citations required",
    "bad_chunks": "smaller chunks + overlap + metadata",
    "stale_context": "re-index on schedule + freshness check",
}
for failure in ["retrieval_miss", "hallucination", "bad_chunks"]:
    print(failure, "->", FIXES[failure])`,
          expectedOutput: "retrieval_miss -> hybrid search + reranker + query rewrite\nhallucination -> stricter grounding prompt + citations required\nbad_chunks -> smaller chunks + overlap + metadata",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"Use a bigger model."** A bigger model does not retrieve better chunks. If the context never contained the answer, a smarter model just hallucinates more fluently. Fix the layer that failed.
- **"Retrieve more chunks."** More context is not better context. Ten mediocre chunks crowd out the two good ones, eat the context window, and cost more per call. Retrieve fewer, better chunks — then rerank.
- **"It worked in the demo, so it works."** Demos use clean questions over a tiny corpus. Production questions are ambiguous, the corpus is messy, and the failure rate is measured by an eval set, not by one good demo answer.

> Why it matters in production: every RAG incident is one of these four failures wearing a different costume. Classifying first means the fix lands in the right layer on the first try.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Classify the RAG failure",
    prompt: `Implement \`classify_failure(answer_claims, context_claims, gold_claims)\`. Rules, in order: (1) no context claims at all -> "empty_context"; (2) any answer claim not present in the context -> "hallucination"; (3) any gold claim not present in the context -> "retrieval_miss"; (4) otherwise -> "grounded". Claims are plain strings; compare them exactly.`,
    starter: String.raw`def classify_failure(answer_claims, context_claims, gold_claims):
    """Return one of: empty_context, hallucination, retrieval_miss, grounded.
    Check in order: empty context, then hallucination, then retrieval miss."""
    raise NotImplementedError("classify_failure is not implemented yet")
`,
    solution: String.raw`def classify_failure(answer_claims, context_claims, gold_claims):
    """Return one of: empty_context, hallucination, retrieval_miss, grounded.
    Check in order: empty context, then hallucination, then retrieval miss."""
    if not context_claims:
        return "empty_context"
    if any(c not in context_claims for c in answer_claims):
        return "hallucination"
    if any(c not in context_claims for c in gold_claims):
        return "retrieval_miss"
    return "grounded"
`,
    tests: String.raw`def test_grounded():
    ctx = ["Paris is the capital", "France is in Europe"]
    assert classify_failure(["Paris is the capital"], ctx, ["Paris is the capital"]) == "grounded"
    assert classify_failure([], ctx, ["Paris is the capital"]) == "grounded"
def test_empty():
    assert classify_failure(["anything"], [], ["anything"]) == "empty_context"
    assert classify_failure([], [], []) == "empty_context"
def test_hallucination():
    ctx = ["Paris is the capital"]
    assert classify_failure(["Lyon is the capital"], ctx, ["Paris is the capital"]) == "hallucination"
def test_miss():
    ctx = ["France is in Europe"]
    assert classify_failure(["France is in Europe"], ctx, ["Paris is the capital"]) == "retrieval_miss"
def test_order():
    ctx = ["France is in Europe"]
    assert classify_failure(["Lyon is the capital"], ctx, ["Paris is the capital"]) == "hallucination"
def _run_tests():
    tests = [
        ("grounded when everything checks out", test_grounded),
        ("empty context wins over everything", test_empty),
        ("ungrounded answer is hallucination", test_hallucination),
        ("missing gold fact is retrieval miss", test_miss),
        ("hallucination is checked before retrieval miss", test_order),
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
      "Check the failure modes in a fixed order — the order is part of the spec.",
      "Empty context first, then any answer claim missing from the context, then any gold claim missing.",
      "Minimal fix: return 'empty_context' when the context is empty; 'hallucination' when an answer claim is absent; 'retrieval_miss' when a gold claim is absent; 'grounded' otherwise.",
    ],
  },
  bugHunt:   {
    title: "The classifier that never sees a hallucination",
    prompt: `This classifier labels hallucinated answers as grounded. The order of checks is right and the retrieval-miss branch is right — only the hallucination check is wrong. Find the bug and fix it.`,
    starter: String.raw`def classify_failure(answer_claims, context_claims, gold_claims):
    if not context_claims:
        return "empty_context"
    if any(c in context_claims for c in answer_claims):
        return "grounded"
    if any(c not in context_claims for c in gold_claims):
        return "retrieval_miss"
    return "hallucination"
`,
    solution: String.raw`def classify_failure(answer_claims, context_claims, gold_claims):
    if not context_claims:
        return "empty_context"
    if any(c not in context_claims for c in answer_claims):
        return "hallucination"
    if any(c not in context_claims for c in gold_claims):
        return "retrieval_miss"
    return "grounded"
`,
    tests: String.raw`def test_hallucination():
    ctx = ["Paris is the capital"]
    assert classify_failure(["Lyon is the capital"], ctx, ["Paris is the capital"]) == "hallucination"
def test_grounded():
    ctx = ["Paris is the capital", "France is in Europe"]
    assert classify_failure(["Paris is the capital"], ctx, ["Paris is the capital"]) == "grounded"
def test_partial():
    ctx = ["Paris is the capital"]
    assert classify_failure(["Paris is the capital", "Lyon is the capital"], ctx, ["Paris is the capital"]) == "hallucination"
def _run_tests():
    tests = [
        ("ungrounded answer is hallucination", test_hallucination),
        ("grounded answer stays grounded", test_grounded),
        ("partially grounded is still hallucination", test_partial),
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
      "One answer claim is grounded and one is invented — what does the buggy check return?",
      "The check uses 'any claim IS in the context' when it should check whether any claim is NOT in it.",
      "Minimal fix: hallucination when any answer claim is not in the context; grounded only when every claim is.",
    ],
  },
  quiz: [
    {
      question: "The retrieved chunks never contained the answer. Which failure is this?",
      options: [
        "Hallucination",
        "Retrieval miss",
        "Bad chunking",
        "Stale context",
      ],
      answer: 1,
      explain: "The context did not contain the answer, so the retrieval layer failed to return the right chunk. That is a retrieval miss.",
    },
    {
      question: "The answer states a fact that appears nowhere in the retrieved context. Which failure is this?",
      options: [
        "Retrieval miss",
        "Stale context",
        "Hallucination",
        "Bad chunking",
      ],
      answer: 2,
      explain: "A claim with no support in the context came from the model's own weights — a hallucination, fixed at the generation layer.",
    },
    {
      question: "What is the first step when a RAG system gives a wrong answer?",
      options: [
        "Switch to a bigger model",
        "Retrieve more chunks",
        "Classify the failure mode from the logged context and answer",
        "Lower the temperature",
      ],
      answer: 2,
      explain: "Name the failure first: the fix follows from the name, and fixes do not transfer between layers.",
    },
    {
      question: "How do you tell a retrieval miss from a hallucination in production?",
      options: [
        "Ask the model which one it was",
        "Log the retrieved chunks with every answer and check whether the claims appear in them",
        "Count the tokens",
        "Re-run the query",
      ],
      answer: 1,
      explain: "With the retrieved chunks logged, a human or an eval can check claim support directly. Without that log, you are guessing.",
    },
    {
      question: "Why is 'retrieve more chunks' usually the wrong fix?",
      options: [
        "It makes the answer slower only",
        "More mediocre chunks crowd out the good ones, eat the window and cost more",
        "The model cannot read more than 3 chunks",
        "It breaks the embedding model",
      ],
      answer: 1,
      explain: "Extra chunks dilute the good ones and consume context and money. Retrieve fewer, better chunks — then rerank.",
    }
  ],
};
