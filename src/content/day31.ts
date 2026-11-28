import type { DayContent } from "./types";

/** Day 31 — Building an eval set. Verified with scripts/verify-content.mjs. */
export const day31: DayContent = {
  day: 31,
  phase: 2,
  kind: "content",
  title: "Building an eval set",
  concept: "A 30-question golden set for a corpus",
  minutes: 80,
  sections: [
    {
      heading: "You cannot improve what you do not measure",
      text: `Every retrieval improvement in this phase was measured against something: recall@5, precision@5, faithfulness. Those numbers need a golden set — a fixed list of questions with known correct answers, drawn from your own corpus.

A golden set is not a random list of questions. It needs coverage: every major topic in the corpus, every question type (factual, procedural, comparison, "what if"), and the hard cases — the questions users actually ask, including the vague and the misspelled ones. Thirty questions is a good starting size: small enough to build by hand, large enough that a 10-point swing means something.

The set is fixed once built. If you change the questions every time you change the system, you are moving the goalposts, and no comparison is honest.`,
      examples: [
        {
          title: "Coverage, not just count",
          code: String.raw`topics = ["refunds", "shipping", "accounts", "orders"]
questions_per_topic = 30 // len(topics)
print("topics:", len(topics))
print("questions per topic:", questions_per_topic)`,
          expectedOutput: "topics: 4\nquestions per topic: 7",
        },
        {
          title: "A golden question has a known answer",
          code: String.raw`golden = {"q": "How long is the refund window?",
          "answer": "30 days",
          "gold_chunk": 1}
print(golden["q"], "->", golden["answer"])`,
          expectedOutput: "How long is the refund window? -> 30 days",
        },
      ],
    },
    {
      heading: "Building the set, step by step",
      text: `Build it from the corpus, not from imagination. For each document, write questions that only that document can answer — that is what makes the gold chunk unambiguous. Mix question types: a factual question ("how long?"), a procedural one ("how do I start a return?"), and a comparison ("refund vs exchange — which is faster?").

Then validate the set: no duplicate questions, every question has a gold chunk that exists, every topic has at least two questions, and no question's answer appears in more than one chunk (or the gold chunk is ambiguous). Validation is code, not a feeling — the challenge today implements the validator.

> Why it matters in production: an eval set is the contract your RAG system is graded against. A leaked set — questions written from the test data, or gold answers copied from model output — measures nothing. Build it from the corpus, freeze it, and guard it.`,
      examples: [
        {
          title: "One question per document",
          code: String.raw`docs = ["refund policy", "shipping policy", "account help"]
questions = ["How long is the refund window?",
             "How fast is shipping?",
             "How do I reset my password?"]
print(len(questions), "questions for", len(docs), "documents")`,
          expectedOutput: "3 questions for 3 documents",
        },
      ],
    },
    {
      heading: "Keeping the set honest",
      text: `Three rules keep a golden set honest. First, freeze it: version it like code, and change it only with a recorded reason. Second, never train on it or tune prompts against individual questions — tune on the aggregate score, or you overfit to the set. Third, refresh it on a schedule: as the corpus changes, old questions go stale and new topics need coverage.

A stale golden set is worse than no set: it gives a confident number for a system that no longer matches the corpus.`,
      examples: [
        {
          title: "Version the set like code",
          code: String.raw`eval_set = {"version": "v1", "questions": 30, "built": "2026-11-28"}
print(eval_set["version"], "—", eval_set["questions"], "questions")`,
          expectedOutput: "v1 \u2014 30 questions",
        },
      ],
    },
  ],
  challenge: {
    title: "A 30-question golden set for a corpus",
    prompt: `Implement \`make_question\`, \`build_eval_set\` and \`validate_set\`. \`make_question(doc, qtype)\` returns {"q": ..., "answer": doc["answer"], "gold_chunk": doc["id"], "topic": doc["topic"], "type": qtype} where the question text is f"[{qtype}] {doc['title']}?" — use the doc's title. \`build_eval_set(corpus, per_topic)\` returns questions grouped so every topic present in the corpus gets \`per_topic\` questions, alternating types ["factual", "procedural", "comparison"]. \`validate_set(questions, corpus)\` returns a list of problems: duplicate questions, gold chunks that do not exist, and topics with fewer than 2 questions.`,
    starter: String.raw`TYPES = ["factual", "procedural", "comparison"]


def make_question(doc, qtype):
    """Build one golden question from a doc dict with keys
    id, title, answer, topic."""
    raise NotImplementedError("make_question is not implemented yet")


def build_eval_set(corpus, per_topic=3):
    """Return a list of golden questions: per_topic questions
    for every topic in the corpus, types alternating in order.
    Docs are taken in corpus order, cycling if needed."""
    raise NotImplementedError("build_eval_set is not implemented yet")


def validate_set(questions, corpus):
    """Return a list of problem strings: 'duplicate: <q>' for
    a repeated question, 'missing gold chunk: <id>' for a gold
    chunk not in the corpus, 'thin topic: <topic>' for a topic
    with fewer than 2 questions."""
    raise NotImplementedError("validate_set is not implemented yet")
`,
    solution: String.raw`TYPES = ["factual", "procedural", "comparison"]


def make_question(doc, qtype):
    """Build one golden question from a doc dict with keys
    id, title, answer, topic."""
    return {"q": "[" + qtype + "] " + doc["title"] + "?",
            "answer": doc["answer"], "gold_chunk": doc["id"],
            "topic": doc["topic"], "type": qtype}


def build_eval_set(corpus, per_topic=3):
    """Return a list of golden questions: per_topic questions
    for every topic in the corpus, types alternating in order.
    Docs are taken in corpus order, cycling if needed."""
    topics = []
    for doc in corpus:
        if doc["topic"] not in topics:
            topics.append(doc["topic"])
    questions = []
    for topic in topics:
        docs = [d for d in corpus if d["topic"] == topic]
        for i in range(per_topic):
            doc = docs[i % len(docs)]
            questions.append(make_question(doc, TYPES[i % len(TYPES)]))
    return questions


def validate_set(questions, corpus):
    """Return a list of problem strings: 'duplicate: <q>' for
    a repeated question, 'missing gold chunk: <id>' for a gold
    chunk not in the corpus, 'thin topic: <topic>' for a topic
    with fewer than 2 questions."""
    problems = []
    seen = set()
    for question in questions:
        if question["q"] in seen:
            problems.append("duplicate: " + question["q"])
        seen.add(question["q"])
    ids = {doc["id"] for doc in corpus}
    for question in questions:
        if question["gold_chunk"] not in ids:
            problems.append("missing gold chunk: " + str(question["gold_chunk"]))
    counts = {}
    for question in questions:
        counts[question["topic"]] = counts.get(question["topic"], 0) + 1
    for topic in sorted(counts):
        if counts[topic] < 2:
            problems.append("thin topic: " + topic)
    return problems
`,
    tests: String.raw`CORPUS = [
    {"id": 1, "title": "refund window", "answer": "30 days", "topic": "refunds"},
    {"id": 2, "title": "return process", "answer": "use the portal", "topic": "refunds"},
    {"id": 3, "title": "shipping speed", "answer": "3 days", "topic": "shipping"},
    {"id": 4, "title": "delivery tracking", "answer": "use the link", "topic": "shipping"},
]


def test_make_question():
    q = make_question(CORPUS[0], "factual")
    assert q["q"] == "[factual] refund window?"
    assert q["answer"] == "30 days"
    assert q["gold_chunk"] == 1
    assert q["topic"] == "refunds"


def test_build_eval_set():
    questions = build_eval_set(CORPUS, per_topic=3)
    assert len(questions) == 6
    topics = [q["topic"] for q in questions]
    assert topics.count("refunds") == 3
    assert topics.count("shipping") == 3


def test_validate_clean():
    assert validate_set(build_eval_set(CORPUS, per_topic=3), CORPUS) == []


def test_validate_problems():
    bad = [
        {"q": "same?", "answer": "x", "gold_chunk": 1, "topic": "refunds", "type": "factual"},
        {"q": "same?", "answer": "x", "gold_chunk": 99, "topic": "refunds", "type": "factual"},
        {"q": "only one", "answer": "x", "gold_chunk": 3, "topic": "shipping", "type": "factual"},
    ]
    problems = validate_set(bad, CORPUS)
    assert any(p.startswith("duplicate:") for p in problems)
    assert any(p.startswith("missing gold chunk:") for p in problems)
    assert any(p.startswith("thin topic: shipping") for p in problems)

def _run_tests():
    tests = [
        ("make one golden question", test_make_question),
        ("build the eval set", test_build_eval_set),
        ("a clean set validates", test_validate_clean),
        ("validator catches problems", test_validate_problems),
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
      "make_question formats the question from the doc's title and copies answer, gold chunk and topic across.",
      "build_eval_set groups docs by topic (first-seen order), then takes per_topic docs per topic, cycling and alternating the three types.",
      "Minimal fix: validate_set checks duplicates, then gold-chunk existence, then counts per topic and flags any topic with fewer than 2.",
    ],
  },
  bugHunt: {
    title: "The validator that never complains",
    prompt: `A golden set with duplicate questions and a gold chunk that does not exist passed validation and shipped. The validator below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def validate_set(questions, corpus):
    problems = []
    seen = set()
    for question in questions:
        if question["q"] in seen:
            problems.append("duplicate: " + question["q"])
        seen.add(question["q"])
    return problems
`,
    solution: String.raw`def validate_set(questions, corpus):
    problems = []
    seen = set()
    for question in questions:
        if question["q"] in seen:
            problems.append("duplicate: " + question["q"])
        seen.add(question["q"])
    ids = {doc["id"] for doc in corpus}
    for question in questions:
        if question["gold_chunk"] not in ids:
            problems.append("missing gold chunk: " + str(question["gold_chunk"]))
    counts = {}
    for question in questions:
        counts[question["topic"]] = counts.get(question["topic"], 0) + 1
    for topic in sorted(counts):
        if counts[topic] < 2:
            problems.append("thin topic: " + topic)
    return problems
`,
    tests: String.raw`CORPUS = [{"id": 1, "title": "a", "answer": "x", "topic": "refunds"}]


def test_missing_gold_chunk_flagged():
    bad = [{"q": "q1", "answer": "x", "gold_chunk": 99, "topic": "refunds", "type": "factual"}]
    problems = validate_set(bad, CORPUS)
    assert any("missing gold chunk" in p for p in problems)


def test_thin_topic_flagged():
    bad = [{"q": "q1", "answer": "x", "gold_chunk": 1, "topic": "refunds", "type": "factual"}]
    problems = validate_set(bad, CORPUS)
    assert any("thin topic" in p for p in problems)


def test_duplicates_still_flagged():
    bad = [
        {"q": "same?", "answer": "x", "gold_chunk": 1, "topic": "refunds", "type": "factual"},
        {"q": "same?", "answer": "x", "gold_chunk": 1, "topic": "refunds", "type": "factual"},
    ]
    assert any("duplicate" in p for p in validate_set(bad, CORPUS))

def _run_tests():
    tests = [
        ("missing gold chunk is flagged", test_missing_gold_chunk_flagged),
        ("thin topic is flagged", test_thin_topic_flagged),
        ("duplicates still flagged", test_duplicates_still_flagged),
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
      "The validator only checks duplicates. What other two problems should it catch?",
      "A gold chunk id that is not in the corpus, and a topic with only one question, both pass silently.",
      "Minimal fix: after the duplicate check, verify every gold chunk exists and count questions per topic.",
    ],
  },
  quiz: [
    {
      question: "What makes a golden set 'golden'?",
      options: [
        "It is large",
        "Each question has a known correct answer and a known gold chunk in the corpus",
        "It was written by the model",
        "It covers only easy questions",
      ],
      answer: 1,
      explain: "Known answers and known gold chunks are what make the score meaningful.",
    },
    {
      question: "Why freeze the eval set once it is built?",
      options: [
        "To save disk space",
        "So comparisons stay honest \u2014 changing the questions moves the goalposts",
        "To stop users seeing it",
        "Freezing is required by law",
      ],
      answer: 1,
      explain: "If the questions change with every system change, no comparison is honest.",
    },
    {
      question: "What should the validator check?",
      options: [
        "Only duplicates",
        "Duplicates, missing gold chunks, and thin topics",
        "Only the question count",
        "Only spelling",
      ],
      answer: 1,
      explain: "All three are ways a set can silently stop measuring what you think it measures.",
    },
    {
      question: "Why build golden questions from the corpus, not from imagination?",
      options: [
        "It is faster",
        "Questions only one document can answer make the gold chunk unambiguous",
        "Imagination is banned",
        "The corpus is smaller",
      ],
      answer: 1,
      explain: "If two chunks could answer, the gold chunk \u2014 and the score \u2014 is ambiguous.",
    },
    {
      question: "A stale golden set is worse than no set because\u2026",
      options: [
        "It takes up space",
        "It gives a confident number for a system that no longer matches the corpus",
        "It is hard to delete",
        "It slows down retrieval",
      ],
      answer: 1,
      explain: "Confidence in a wrong number is worse than knowing you have no measurement.",
    },
  ],
};
