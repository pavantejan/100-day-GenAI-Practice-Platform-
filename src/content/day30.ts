import type { DayContent } from "./types";

/** Day 30 — RAG failure modes. Verified with scripts/verify-content.mjs. */
export const day30: DayContent = {
  day: 30,
  phase: 2,
  kind: "content",
  title: "RAG failure modes",
  concept: "Classify 10 failing Q&As by root cause",
  minutes: 80,
  sections: [
    {
      heading: "When RAG fails, blame the right layer",
      text: `A wrong RAG answer can fail in several places, and the fix depends entirely on which one. Rewriting the prompt will not help a retrieval failure; re-indexing will not help a generation failure. The first skill in debugging RAG is classification: given a failing Q&A, name the root cause.

The taxonomy used in this lesson has five causes: retrieval (the right chunk was never found), chunking (the answer was split across chunks, or the key sentence was cut), query (the question was vague or mis-parsed), generation (the right context was retrieved and the model still answered wrong), and evaluation (the answer was actually right and the judge or the golden answer was wrong).

Each cause has a different fix, and a different owner. Retrieval failures are fixed in the retriever; generation failures in the prompt or the model.`,
      examples: [
        {
          title: "Five causes, five fixes",
          code: String.raw`failures = {
    "retrieval": "fix the retriever",
    "chunking": "fix the chunker",
    "query": "transform the query",
    "generation": "fix the prompt or model",
    "evaluation": "fix the judge",
}
for cause, fix in sorted(failures.items()):
    print(cause, "->", fix)`,
          expectedOutput: "chunking -> fix the chunker\nevaluation -> fix the judge\ngeneration -> fix the prompt or model\nquery -> transform the query\nretrieval -> fix the retriever",
        },
      ],
    },
    {
      heading: "Reading the evidence",
      text: `Classify from evidence, not from vibes. For each failing case, ask three questions in order:

1. Was the right chunk retrieved? If no, it is a retrieval or chunking failure — check whether the chunk exists at all (retrieval) or exists but was split (chunking).
2. Did the model use the retrieved context? If the chunk was there and the answer contradicts it, it is a generation failure.
3. Was the answer actually right? If the golden answer is wrong or the judge is too strict, it is an evaluation failure.

The order matters: check retrieval before generation, because a generation-looking failure is often a retrieval failure in disguise — the model answered from its own knowledge because the context was empty.

> Why it matters in production: misclassification wastes sprints. Teams have rebuilt their chunker to fix what was actually a prompt bug, and tuned prompts for months to fix what was actually a missing document.`,
      examples: [
        {
          title: "Check retrieval first",
          code: String.raw`case = {"retrieved": False, "answer_correct": False}
if not case["retrieved"]:
    print("retrieval failure — check the retriever first")
else:
    print("context was there — look at generation")`,
          expectedOutput: "retrieval failure \u2014 check the retriever first",
        },
      ],
    },
    {
      heading: "The ten failing Q&As",
      text: `The challenge today classifies ten failing Q&As by root cause, using the evidence in each case: whether the gold chunk was retrieved, whether it exists in the corpus, whether the answer contradicts the context, and whether the query was vague. The classifier is a small decision tree — the same shape as the triage a production on-call engineer does, just written down as code so it can be tested.

Keep the decision tree in the right order: evaluation first (a wrong gold answer makes everything else moot), then missing chunk, then split chunk, then vague query, then contradiction. Order is the whole trick.`,
      examples: [
        {
          title: "A decision tree is a classifier",
          code: String.raw`def classify(retrieved, exists):
    if not exists:
        return "retrieval"
    if not retrieved:
        return "chunking"
    return "generation"

print(classify(False, True))
print(classify(False, False))`,
          expectedOutput: "chunking\nretrieval",
        },
      ],
    },
  ],
  challenge: {
    title: "Classify 10 failing Q&As by root cause",
    prompt: `Implement \`classify_failure\`. Each case is a dict with keys: gold_chunk_exists (bool), retrieved (bool), chunk_split (bool), query_vague (bool), answer_contradicts_context (bool), gold_answer_wrong (bool). Return one of "retrieval", "chunking", "query", "generation", "evaluation". Order: gold answer wrong -> evaluation; chunk missing from the corpus -> retrieval; chunk exists but not retrieved and split -> chunking; not retrieved -> retrieval; vague query -> query; answer contradicts context -> generation; otherwise "generation".`,
    starter: String.raw`def classify_failure(case):
    """Classify a failing RAG Q&A by root cause. Returns one of
    "retrieval", "chunking", "query", "generation", "evaluation"."""
    raise NotImplementedError("classify_failure is not implemented yet")
`,
    solution: String.raw`def classify_failure(case):
    """Classify a failing RAG Q&A by root cause. Returns one of
    "retrieval", "chunking", "query", "generation", "evaluation"."""
    if case.get("gold_answer_wrong"):
        return "evaluation"
    if not case.get("gold_chunk_exists"):
        return "retrieval"
    if not case.get("retrieved"):
        if case.get("chunk_split"):
            return "chunking"
        return "retrieval"
    if case.get("query_vague"):
        return "query"
    if case.get("answer_contradicts_context"):
        return "generation"
    return "generation"
`,
    tests: String.raw`def base(**over):
    case = {"gold_chunk_exists": True, "retrieved": True, "chunk_split": False,
            "query_vague": False, "answer_contradicts_context": False,
            "gold_answer_wrong": False}
    case.update(over)
    return case


def test_missing_chunk_is_retrieval():
    assert classify_failure(base(gold_chunk_exists=False, retrieved=False)) == "retrieval"


def test_split_chunk_is_chunking():
    assert classify_failure(base(retrieved=False, chunk_split=True)) == "chunking"


def test_not_retrieved_is_retrieval():
    assert classify_failure(base(retrieved=False)) == "retrieval"


def test_vague_query():
    assert classify_failure(base(query_vague=True)) == "query"


def test_contradiction_is_generation():
    assert classify_failure(base(answer_contradicts_context=True)) == "generation"


def test_wrong_gold_is_evaluation():
    assert classify_failure(base(gold_answer_wrong=True, retrieved=False)) == "evaluation"


def test_default_is_generation():
    assert classify_failure(base()) == "generation"

def _run_tests():
    tests = [
        ("missing chunk is retrieval", test_missing_chunk_is_retrieval),
        ("split chunk is chunking", test_split_chunk_is_chunking),
        ("not retrieved is retrieval", test_not_retrieved_is_retrieval),
        ("vague query", test_vague_query),
        ("contradiction is generation", test_contradiction_is_generation),
        ("wrong gold answer is evaluation", test_wrong_gold_is_evaluation),
        ("default is generation", test_default_is_generation),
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
      "Check the evidence in order: gold answer wrong first, then whether the chunk exists at all.",
      "A chunk that exists but was not retrieved is a retrieval failure \u2014 unless it was split across chunks, which is a chunking failure.",
      "Minimal fix: evaluation, then missing chunk, then split-or-not-retrieved, then vague query, then contradiction; default to generation.",
    ],
  },
  bugHunt: {
    title: "The classifier that blames the model for everything",
    prompt: `The triage dashboard says every failure is a generation failure, so the team keeps tuning prompts while retrieval stays broken. The classifier below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def classify_failure(case):
    if case.get("answer_contradicts_context"):
        return "generation"
    if case.get("gold_answer_wrong"):
        return "evaluation"
    return "generation"
`,
    solution: String.raw`def classify_failure(case):
    if case.get("gold_answer_wrong"):
        return "evaluation"
    if not case.get("gold_chunk_exists"):
        return "retrieval"
    if not case.get("retrieved"):
        if case.get("chunk_split"):
            return "chunking"
        return "retrieval"
    if case.get("query_vague"):
        return "query"
    if case.get("answer_contradicts_context"):
        return "generation"
    return "generation"
`,
    tests: String.raw`def base(**over):
    case = {"gold_chunk_exists": True, "retrieved": True, "chunk_split": False,
            "query_vague": False, "answer_contradicts_context": False,
            "gold_answer_wrong": False}
    case.update(over)
    return case


def test_missing_chunk_not_generation():
    assert classify_failure(base(gold_chunk_exists=False, retrieved=False)) == "retrieval"


def test_split_chunk_not_generation():
    assert classify_failure(base(retrieved=False, chunk_split=True)) == "chunking"


def test_contradiction_still_generation():
    assert classify_failure(base(answer_contradicts_context=True)) == "generation"

def _run_tests():
    tests = [
        ("missing chunk is not generation", test_missing_chunk_not_generation),
        ("split chunk is not generation", test_split_chunk_not_generation),
        ("contradiction is still generation", test_contradiction_still_generation),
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
      "The classifier never looks at whether the chunk was retrieved. What does it return when retrieval failed?",
      "It checks generation first and defaults to generation \u2014 every case lands there.",
      "Minimal fix: check retrieval evidence (chunk exists, retrieved, split) before generation.",
    ],
  },
  quiz: [
    {
      question: "The right chunk was never retrieved. What kind of failure is it?",
      options: [
        "Generation",
        "Retrieval",
        "Evaluation",
        "Query",
      ],
      answer: 1,
      explain: "The retriever failed to find the chunk that holds the answer.",
    },
    {
      question: "The answer's key sentence was cut across two chunks. What kind of failure?",
      options: [
        "Retrieval",
        "Chunking",
        "Query",
        "Generation",
      ],
      answer: 1,
      explain: "The information exists but was split by the chunker, so no single chunk answers the question.",
    },
    {
      question: "The context was right and the answer contradicts it. What kind of failure?",
      options: [
        "Retrieval",
        "Chunking",
        "Generation",
        "Evaluation",
      ],
      answer: 2,
      explain: "The model had the right context and still answered wrong \u2014 a prompt or model problem.",
    },
    {
      question: "The answer was actually right but the golden answer was wrong. What kind?",
      options: [
        "Generation",
        "Retrieval",
        "Evaluation",
        "Query",
      ],
      answer: 2,
      explain: "The system was fine; the judge or the golden set was wrong.",
    },
    {
      question: "Why check retrieval before generation when triaging?",
      options: [
        "Retrieval is easier to fix",
        "A generation-looking failure is often a retrieval failure in disguise \u2014 the model answered from its own knowledge because the context was empty",
        "Generation failures are rare",
        "The dashboard lists retrieval first",
      ],
      answer: 1,
      explain: "Order matters: misclassification sends the team to fix the wrong layer.",
    },
  ],
};
