import type { DayContent } from "./types";

/**
 * Day 88 — Postgres and pgvector: hybrid search in one database.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * SQL and vectors are simulated in pure Python — no psycopg or pgvector
 * import anywhere. The schema concepts from the old day 88 live here.
 */
export const day88: DayContent = {
  day: 88,
  phase: 5,
  kind: "content",
  title: "Postgres and pgvector: hybrid search in one database",
  concept: "Schema for conversations, vectors and evals, hybrid search in Postgres",
  minutes: 80,
  sections: [
    {
      heading: "One database for conversations, vectors and evals",
      text: `A GenAI app is four tables in one Postgres database. Conversations: one row per chat, owned by one user. Messages: every turn, linked to its conversation. Chunks: one embedding per document chunk, stored in a pgvector \`vector\` column with the owning user id on the row. Evals: every scored answer, with the question, the score and the model that produced it. If you can draw these four tables and their links, you can build the app; everything else is API surface on top.

pgvector adds the vector column to ordinary Postgres: \`embedding vector(384)\` stores the embedding, and the \`<->\` operator finds nearest neighbours by cosine distance. No second database, no sync job between Postgres and a vector store — the vectors live next to the rows they describe, in the same transaction.

Constraints belong in the database, not just the code: a message must reference an existing conversation, a vector must have exactly the model's dimension, an eval score must be between 0 and 1. Application code can be bypassed by a migration, a script or a second service; the database constraint cannot.`,
      examples: [
        {
          title: "The chunks table, as DDL",
          code: String.raw`DDL = "CREATE TABLE chunks (id TEXT PRIMARY KEY, embedding vector(3));"
print(DDL)
print("vector dim:", 3)`,
          expectedOutput: "CREATE TABLE chunks (id TEXT PRIMARY KEY, embedding vector(3));\nvector dim: 3",
        },
        {
          title: "Vectors must match the model dimension",
          code: String.raw`def check_vector(vec, dim=3):
    if len(vec) != dim:
        raise ValueError(f"expected {dim} dims, got {len(vec)}")
    return True

print(check_vector([0.1, 0.2, 0.3]))
try:
    check_vector([0.1, 0.2])
except ValueError as e:
    print("rejected:", e)`,
          expectedOutput: "True\nrejected: expected 3 dims, got 2",
        },
      ],
    },
    {
      heading: "Hybrid search: keywords plus vectors, fused with RRF",
      text: `Keyword search finds exact terms ("refund policy"); vector search finds meaning ("returns" when the query says "send it back"). Hybrid search runs both and fuses the two rankings with reciprocal rank fusion (RRF): each document scores \`1 / (60 + rank)\` in each ranking, and the scores add up. A document ranked 1st in one list and 2nd in the other beats a document ranked 1st in one list and 50th in the other — RRF rewards agreement across both signals.

In Postgres that is one query: a keyword rank from \`ts_rank\` plus a vector rank from the pgvector distance, fused in SQL. In this lesson the same fusion runs in pure Python over the stub tables, so the ranking logic is visible and testable. The shape is identical — two rankings in, one fused list out.`,
      examples: [
        {
          title: "Cosine similarity, by hand",
          code: String.raw`import math


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return round(dot / (na * nb), 4)


print(cosine([1.0, 0.0], [1.0, 0.0]))
print(cosine([1.0, 0.0], [0.0, 1.0]))
print(cosine([1.0, 1.0], [1.0, 0.0]))`,
          expectedOutput: "1.0\n0.0\n0.7071",
        },
        {
          title: "RRF: rank 1 is worth more than rank 2",
          code: String.raw`def rrf(rank, k=60):
    return round(1.0 / (k + rank), 4)


print("rank 1:", rrf(1))
print("rank 2:", rrf(2))
print("rank 1 + rank 2:", round(rrf(1) + rrf(2), 4))`,
          expectedOutput: "rank 1: 0.0164\nrank 2: 0.0161\nrank 1 + rank 2: 0.0325",
        },
      ],
    },
    {
      heading: "Evals are data, so store them like data",
      text: `Every eval run should land in the evals table with its question, score, model and timestamp. That turns "did the new prompt help?" from an argument into a query: average score by model, by week, by question set. Without the table, each eval is a one-off spreadsheet that nobody can compare with the last one. The evals table is the memory of the system — it is what lets a CI gate (Day 90) block a deploy on a regression it can actually measure.

> Why it matters in production: one database means one backup, one transaction and one place where the rules are enforced. pgvector removes the second system that used to drift out of sync with Postgres — and hybrid search in that one database is the retrieval that powers the whole app.`,
      examples: [
        {
          title: "Eval scores accumulate into an average",
          code: String.raw`evals = []

def record_eval(question, score, model):
    evals.append({"question": question, "score": score, "model": model})

record_eval("q1", 0.9, "cheap")
record_eval("q2", 0.4, "cheap")
avg = sum(e["score"] for e in evals) / len(evals)
print("avg score:", round(avg, 2))`,
          expectedOutput: "avg score: 0.65",
        },
      ],
    },
  ],
  challenge: {
    title: "Postgres + pgvector: schema and hybrid search",
    prompt: `Implement GenAIDB. \`new_conversation\` stores the owner; \`add_message\` raises ValueError for an unknown conversation; \`add_vector(doc_id, user_id, vec, text)\` raises ValueError unless len(vec) == DIM (3) and stores the text for keyword search; \`record_eval\` raises ValueError unless 0 <= score <= 1; \`messages_for\` returns only that conversation's messages; \`avg_eval\` returns the mean eval score (0.0 when empty); \`hybrid_search(query, query_vec, top_k=3)\` ranks chunks by keyword overlap and by cosine similarity, fuses both rankings with RRF (k=60), and returns the top_k doc ids.`,
    starter: String.raw`import math


def cosine(a, b):
    """Cosine similarity between two vectors."""
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb)


class GenAIDB:
    """Tiny in-memory Postgres + pgvector stand-in.
    Tables: conversations (id -> user_id), messages (conv_id,
    role, text), vectors (doc_id, user_id, dims, text), evals.
    Every insert enforces its rules: messages need an existing
    conversation; vectors need the right dimension; eval scores
    must be between 0 and 1."""

    DIM = 3

    def __init__(self):
        self.conversations = {}
        self.messages = []
        self.vectors = {}
        self.evals = []

    def new_conversation(self, user_id, conv_id):
        raise NotImplementedError("new_conversation is not implemented yet")

    def add_message(self, conv_id, role, text):
        raise NotImplementedError("add_message is not implemented yet")

    def add_vector(self, doc_id, user_id, vec, text=""):
        raise NotImplementedError("add_vector is not implemented yet")

    def record_eval(self, question, score, model):
        raise NotImplementedError("record_eval is not implemented yet")

    def messages_for(self, conv_id):
        raise NotImplementedError("messages_for is not implemented yet")

    def avg_eval(self):
        raise NotImplementedError("avg_eval is not implemented yet")

    def hybrid_search(self, query, query_vec, top_k=3):
        raise NotImplementedError("hybrid_search is not implemented yet")
`,
    solution: String.raw`import math


def cosine(a, b):
    """Cosine similarity between two vectors."""
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb)


class GenAIDB:
    """Tiny in-memory Postgres + pgvector stand-in.
    Tables: conversations (id -> user_id), messages (conv_id,
    role, text), vectors (doc_id, user_id, dims, text), evals.
    Every insert enforces its rules: messages need an existing
    conversation; vectors need the right dimension; eval scores
    must be between 0 and 1."""

    DIM = 3

    def __init__(self):
        self.conversations = {}
        self.messages = []
        self.vectors = {}
        self.evals = []

    def new_conversation(self, user_id, conv_id):
        self.conversations[conv_id] = {"user_id": user_id}

    def add_message(self, conv_id, role, text):
        if conv_id not in self.conversations:
            raise ValueError("unknown conversation")
        self.messages.append({"conv_id": conv_id, "role": role, "text": text})

    def add_vector(self, doc_id, user_id, vec, text=""):
        if len(vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(vec)}")
        self.vectors[doc_id] = {"user_id": user_id, "vec": list(vec), "text": text}

    def record_eval(self, question, score, model):
        if not 0 <= score <= 1:
            raise ValueError("score must be between 0 and 1")
        self.evals.append({"question": question, "score": score, "model": model})

    def messages_for(self, conv_id):
        return [m for m in self.messages if m["conv_id"] == conv_id]

    def avg_eval(self):
        if not self.evals:
            return 0.0
        return sum(e["score"] for e in self.evals) / len(self.evals)

    def hybrid_search(self, query, query_vec, top_k=3):
        if len(query_vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(query_vec)}")
        qwords = set(query.lower().split())
        kw = []
        vec = []
        for doc_id, row in self.vectors.items():
            kscore = len(qwords & set(row["text"].lower().split()))
            kw.append((kscore, doc_id))
            vec.append((cosine(query_vec, row["vec"]), doc_id))
        kw.sort(key=lambda s: (-s[0], s[1]))
        vec.sort(key=lambda s: (-s[0], s[1]))
        fused = {}
        for rank, (_, doc_id) in enumerate(kw, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (60 + rank)
        for rank, (_, doc_id) in enumerate(vec, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (60 + rank)
        ranked = sorted(fused.items(), key=lambda kv: (-kv[1], kv[0]))
        return [doc_id for doc_id, _ in ranked[:top_k]]
`,
    tests: String.raw`def make_db():
    db = GenAIDB()
    db.new_conversation("u1", "c1")
    db.add_vector("d1", "u1", [0.0, 1.0, 0.0], "refund within thirty days")
    db.add_vector("d2", "u1", [0.0, 0.0, 1.0], "shipping takes five days")
    db.add_vector("d3", "u1", [1.0, 0.0, 0.0], "refund policy covers all orders")
    return db


def test_message_needs_conversation():
    db = GenAIDB()
    db.new_conversation("u1", "c1")
    db.add_message("c1", "user", "hi")
    assert len(db.messages_for("c1")) == 1
    try:
        db.add_message("nope", "user", "hi")
    except ValueError:
        pass
    else:
        raise AssertionError("orphan message was accepted")


def test_vector_dimension_enforced():
    db = GenAIDB()
    db.add_vector("d1", "u1", [0.1, 0.2, 0.3], "hello")
    try:
        db.add_vector("d2", "u1", [0.1, 0.2])
    except ValueError:
        pass
    else:
        raise AssertionError("wrong-dimension vector was accepted")


def test_eval_score_range_and_avg():
    db = GenAIDB()
    assert db.avg_eval() == 0.0
    db.record_eval("q1", 0.9, "cheap")
    db.record_eval("q2", 0.4, "cheap")
    assert abs(db.avg_eval() - 0.65) < 1e-9
    try:
        db.record_eval("q3", 1.5, "cheap")
    except ValueError:
        pass
    else:
        raise AssertionError("score above 1 was accepted")


def test_hybrid_search_fuses_both_signals():
    db = make_db()
    assert db.hybrid_search("refund policy", [1.0, 0.0, 0.0], top_k=2) == ["d3", "d1"]
    assert db.hybrid_search("refund policy", [1.0, 0.0, 0.0], top_k=1) == ["d3"]


def test_hybrid_search_vector_only():
    db = make_db()
    assert db.hybrid_search("warranty", [0.0, 1.0, 0.0], top_k=1) == ["d1"]


def test_hybrid_search_rejects_bad_dimension():
    db = make_db()
    try:
        db.hybrid_search("refund", [1.0, 0.0])
    except ValueError:
        return
    raise AssertionError("wrong-dimension query vector was accepted")


def _run_tests():
    tests = [
        ("message needs a conversation", test_message_needs_conversation),
        ("vector dimension enforced", test_vector_dimension_enforced),
        ("eval score range and average", test_eval_score_range_and_avg),
        ("hybrid search fuses both signals", test_hybrid_search_fuses_both_signals),
        ("hybrid search works on vector alone", test_hybrid_search_vector_only),
        ("hybrid search rejects a bad dimension", test_hybrid_search_rejects_bad_dimension),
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
      "hybrid_search builds two rankings — keyword overlap and cosine similarity — then fuses them with RRF: each document adds 1/(60 + rank) from each ranking.",
      "Both rankings sort best first, ties by doc id. The fused list sorts by fused score descending, doc id ascending.",
      "Minimal fix: add_message checks the conversation exists; add_vector checks len(vec) == DIM; record_eval checks 0 <= score <= 1; hybrid_search fuses the two sorted rankings with RRF.",
    ],
  },
  bugHunt: {
    title: "The hybrid search that ranked vectors backwards",
    prompt: `Hybrid search returns the least similar documents first: a query about refunds returns the shipping document at the top. Keyword ranking is fine — the vector ranking is the suspect. Only \`hybrid_search\` is wrong.`,
    starter: String.raw`import math


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb)


class GenAIDB:
    DIM = 3

    def __init__(self):
        self.vectors = {}

    def add_vector(self, doc_id, user_id, vec, text=""):
        if len(vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(vec)}")
        self.vectors[doc_id] = {"user_id": user_id, "vec": list(vec), "text": text}

    def hybrid_search(self, query, query_vec, top_k=3):
        if len(query_vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(query_vec)}")
        qwords = set(query.lower().split())
        kw = []
        vec = []
        for doc_id, row in self.vectors.items():
            kscore = len(qwords & set(row["text"].lower().split()))
            kw.append((kscore, doc_id))
            vec.append((cosine(query_vec, row["vec"]), doc_id))
        kw.sort(key=lambda s: (-s[0], s[1]))
        vec.sort(key=lambda s: (s[0], s[1]))
        fused = {}
        for rank, (_, doc_id) in enumerate(kw, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (60 + rank)
        for rank, (_, doc_id) in enumerate(vec, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (60 + rank)
        ranked = sorted(fused.items(), key=lambda kv: (-kv[1], kv[0]))
        return [doc_id for doc_id, _ in ranked[:top_k]]
`,
    solution: String.raw`import math


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb)


class GenAIDB:
    DIM = 3

    def __init__(self):
        self.vectors = {}

    def add_vector(self, doc_id, user_id, vec, text=""):
        if len(vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(vec)}")
        self.vectors[doc_id] = {"user_id": user_id, "vec": list(vec), "text": text}

    def hybrid_search(self, query, query_vec, top_k=3):
        if len(query_vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(query_vec)}")
        qwords = set(query.lower().split())
        kw = []
        vec = []
        for doc_id, row in self.vectors.items():
            kscore = len(qwords & set(row["text"].lower().split()))
            kw.append((kscore, doc_id))
            vec.append((cosine(query_vec, row["vec"]), doc_id))
        kw.sort(key=lambda s: (-s[0], s[1]))
        vec.sort(key=lambda s: (-s[0], s[1]))
        fused = {}
        for rank, (_, doc_id) in enumerate(kw, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (60 + rank)
        for rank, (_, doc_id) in enumerate(vec, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (60 + rank)
        ranked = sorted(fused.items(), key=lambda kv: (-kv[1], kv[0]))
        return [doc_id for doc_id, _ in ranked[:top_k]]
`,
    tests: String.raw`def make_db():
    db = GenAIDB()
    db.add_vector("d1", "u1", [0.0, 1.0, 0.0], "refund within thirty days")
    db.add_vector("d2", "u1", [0.0, 0.0, 1.0], "shipping takes five days")
    db.add_vector("d3", "u1", [1.0, 0.0, 0.0], "refund policy covers all orders")
    return db


def test_most_similar_first():
    db = make_db()
    assert db.hybrid_search("refund policy", [1.0, 0.0, 0.0], top_k=1) == ["d3"]


def test_vector_only_query():
    db = make_db()
    assert db.hybrid_search("warranty", [0.0, 1.0, 0.0], top_k=1) == ["d1"]


def _run_tests():
    tests = [
        ("most similar document first", test_most_similar_first),
        ("vector-only query finds its match", test_vector_only_query),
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
      "The keyword ranking is fine and the fusion is fine — so which ranking puts the worst documents first?",
      "The vector ranking sorts cosine ascending: the least similar document gets rank 1 and the most RRF weight.",
      "Minimal fix: sort the vector ranking by -cosine (descending), like the keyword ranking.",
    ],
  },
  quiz: [
    {
      question: "What does pgvector add to Postgres?",
      options: [
        "A second database for vectors",
        "A vector column type and nearest-neighbour search, in the same database and transaction as the other tables",
        "A faster SQL parser",
        "Automatic embeddings",
      ],
      answer: 1,
      explain: "pgvector stores embeddings next to the rows they describe — one backup, one transaction, no sync job to a separate vector store.",
    },
    {
      question: "What is RRF fusion?",
      options: [
        "Averaging the raw scores of two rankers",
        "Each document scores 1/(60 + rank) in each ranking, and the scores add up — agreement across rankers wins",
        "Taking the top result of each ranker",
        "Re-embedding the query",
      ],
      answer: 1,
      explain: "RRF fuses rankings, not scores. A document ranked 1st and 2nd beats one ranked 1st and 50th, because it is good on both signals.",
    },
    {
      question: "Why put the user id on every vector row?",
      options: [
        "For sorting",
        "So retrieval can filter to the caller's own documents — without it, one user can retrieve another's data",
        "For faster search",
        "Vectors need an owner for the index",
      ],
      answer: 1,
      explain: "The owner column is the security boundary. Retrieval without it leaks across users.",
    },
    {
      question: "Why enforce a vector's dimension in the database?",
      options: [
        "Dimensions change often",
        "A wrong-dimension vector corrupts similarity search silently; the constraint rejects it at write time",
        "It saves space",
        "It makes queries faster",
      ],
      answer: 1,
      explain: "A 1536-dim model writing into a 768-dim column is a silent corruption. The constraint turns it into a loud error.",
    },
    {
      question: "Hybrid search returns the least similar documents first. What is the most likely bug?",
      options: [
        "The keyword ranking is wrong",
        "The vector ranking sorts cosine ascending instead of descending",
        "The RRF constant is too large",
        "top_k is too small",
      ],
      answer: 1,
      explain: "Ascending cosine gives rank 1 — and the most RRF weight — to the least similar document. Both rankings must sort best first.",
    },
  ],
};
