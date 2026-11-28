import type { DayContent } from "./types";

export const day88: DayContent = {
  day: 88,
  phase: 5,
  kind: "content",
  title: "Database design for GenAI apps",
  concept: "Schema for conversations, vectors and evals",
  minutes: 80,
  sections: [
    {
      heading: "Four tables carry the whole app",
      text: `A GenAI app is four tables. Conversations: one row per chat, owned by one user. Messages: every turn, linked to its conversation. Vectors: one embedding per document chunk, with the owning user id on the row. Evals: every scored answer, with the question, the score and the model that produced it. If you can draw these four tables and their links, you can build the app; everything else is API surface on top.`,
      examples: [
        {
          title: "Conversations and messages",
          code: String.raw`conversations = {}
messages = []

def new_conversation(user_id, conv_id):
    conversations[conv_id] = {"user_id": user_id}

def add_message(conv_id, role, text):
    if conv_id not in conversations:
        raise ValueError("unknown conversation")
    messages.append({"conv_id": conv_id, "role": role, "text": text})

new_conversation("u1", "c1")
add_message("c1", "user", "hello")
print(messages)`,
          expectedOutput: "[{'conv_id': 'c1', 'role': 'user', 'text': 'hello'}]",
        },
      ],
    },
    {
      heading: "Constraints belong in the database, not just the code",
      text: `A foreign key that the application forgets to check is a bug waiting for a bad deploy. Enforce the rules where the data lives: a message must reference an existing conversation, a vector must have exactly the model's dimension, an eval score must be between 0 and 1. Application code can be bypassed by a migration, a script or a second service; the database constraint cannot. When a rule matters, write it twice — once in code for a good error message, once in the schema for a guarantee.`,
      examples: [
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
      heading: "Evals are data, so store them like data",
      text: `Every eval run should land in the evals table with its question, score, model and timestamp. That turns 'did the new prompt help?' from an argument into a query: average score by model, by week, by question set. Without the table, each eval is a one-off spreadsheet that nobody can compare with the last one. The evals table is the memory of the system — it is what lets a CI gate (Day 90) block a deploy on a regression it can actually measure.`,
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
    title: "Schema for conversations, vectors and evals",
    prompt: `Implement GenAIDB: new_conversation stores the owner; add_message raises ValueError for an unknown conversation; add_vector raises ValueError unless len(vec) == DIM (3); record_eval raises ValueError unless 0 <= score <= 1; messages_for returns only that conversation's messages.`,
    starter: String.raw`class GenAIDB:
    """Tiny in-memory schema for a GenAI app.
    Tables: conversations (id -> user_id), messages (conv_id,
    role, text), vectors (doc_id, user_id, dims), evals.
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

    def add_vector(self, doc_id, user_id, vec):
        raise NotImplementedError("add_vector is not implemented yet")

    def record_eval(self, question, score, model):
        raise NotImplementedError("record_eval is not implemented yet")

    def messages_for(self, conv_id):
        raise NotImplementedError("messages_for is not implemented yet")
`,
    solution: String.raw`class GenAIDB:
    """Tiny in-memory schema for a GenAI app.
    Tables: conversations (id -> user_id), messages (conv_id,
    role, text), vectors (doc_id, user_id, dims), evals.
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

    def add_vector(self, doc_id, user_id, vec):
        if len(vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(vec)}")
        self.vectors[doc_id] = {"user_id": user_id, "vec": list(vec)}

    def record_eval(self, question, score, model):
        if not 0 <= score <= 1:
            raise ValueError("score must be between 0 and 1")
        self.evals.append({"question": question, "score": score, "model": model})

    def messages_for(self, conv_id):
        return [m for m in self.messages if m["conv_id"] == conv_id]
`,
    tests: String.raw`def test_message_needs_conversation():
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
    db.add_vector("d1", "u1", [0.1, 0.2, 0.3])
    try:
        db.add_vector("d2", "u1", [0.1, 0.2])
    except ValueError:
        pass
    else:
        raise AssertionError("wrong-dimension vector was accepted")


def test_eval_score_range():
    db = GenAIDB()
    db.record_eval("q1", 0.9, "cheap")
    try:
        db.record_eval("q2", 1.5, "cheap")
    except ValueError:
        pass
    else:
        raise AssertionError("score above 1 was accepted")
    try:
        db.record_eval("q3", -0.1, "cheap")
    except ValueError:
        pass
    else:
        raise AssertionError("negative score was accepted")


def test_messages_scoped_to_conversation():
    db = GenAIDB()
    db.new_conversation("u1", "c1")
    db.new_conversation("u1", "c2")
    db.add_message("c1", "user", "one")
    db.add_message("c2", "user", "two")
    assert [m["text"] for m in db.messages_for("c1")] == ["one"]

def _run_tests():
    tests = [
        ("message needs a conversation", test_message_needs_conversation),
        ("vector dimension enforced", test_vector_dimension_enforced),
        ("eval score range enforced", test_eval_score_range),
        ("messages scoped to conversation", test_messages_scoped_to_conversation),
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
      "Each method is a guard plus an append \u2014 check first, store second.",
      "The vector check is len(vec) != self.DIM; the score check is not 0 <= score <= 1.",
      "Minimal fix: add_message checks conv_id in self.conversations; add_vector checks the dimension; record_eval checks the score range.",
    ],
  },
  bugHunt: {
    title: "Orphan messages in the database",
    prompt: `Support found messages that belong to no conversation — users see other people's half-finished chats in their history. The schema has a conversations table, but orphan rows keep appearing. Find the bug.`,
    starter: String.raw`class GenAIDB:
    DIM = 3

    def __init__(self):
        self.conversations = {}
        self.messages = []
        self.vectors = {}
        self.evals = []

    def new_conversation(self, user_id, conv_id):
        self.conversations[conv_id] = {"user_id": user_id}

    def add_message(self, conv_id, role, text):
        self.messages.append({"conv_id": conv_id, "role": role, "text": text})

    def add_vector(self, doc_id, user_id, vec):
        if len(vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(vec)}")
        self.vectors[doc_id] = {"user_id": user_id, "vec": list(vec)}

    def record_eval(self, question, score, model):
        if not 0 <= score <= 1:
            raise ValueError("score must be between 0 and 1")
        self.evals.append({"question": question, "score": score, "model": model})

    def messages_for(self, conv_id):
        return [m for m in self.messages if m["conv_id"] == conv_id]
`,
    solution: String.raw`class GenAIDB:
    """Tiny in-memory schema for a GenAI app.
    Tables: conversations (id -> user_id), messages (conv_id,
    role, text), vectors (doc_id, user_id, dims), evals.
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

    def add_vector(self, doc_id, user_id, vec):
        if len(vec) != self.DIM:
            raise ValueError(f"expected {self.DIM} dims, got {len(vec)}")
        self.vectors[doc_id] = {"user_id": user_id, "vec": list(vec)}

    def record_eval(self, question, score, model):
        if not 0 <= score <= 1:
            raise ValueError("score must be between 0 and 1")
        self.evals.append({"question": question, "score": score, "model": model})

    def messages_for(self, conv_id):
        return [m for m in self.messages if m["conv_id"] == conv_id]
`,
    tests: String.raw`def test_orphan_message_rejected():
    db = GenAIDB()
    try:
        db.add_message("ghost", "user", "hi")
    except ValueError:
        return
    raise AssertionError("message for a missing conversation was accepted")


def test_valid_message_still_works():
    db = GenAIDB()
    db.new_conversation("u1", "c1")
    db.add_message("c1", "user", "hi")
    assert len(db.messages_for("c1")) == 1

def _run_tests():
    tests = [
        ("orphan message rejected", test_orphan_message_rejected),
        ("valid message still works", test_valid_message_still_works),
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
      "A message references its conversation by id. What happens when that id does not exist?",
      "add_message appends without checking the conversations table \u2014 the foreign-key rule exists nowhere.",
      "Minimal fix: in add_message, raise ValueError unless conv_id is in self.conversations.",
    ],
  },
  quiz: [
    {
      question: "Why put the user id on every vector row?",
      options: [
        "For sorting",
        "So retrieval can filter to the caller's own documents \u2014 without it, one user can retrieve another's data",
        "For faster search",
        "Vectors need an owner for the index",
      ],
      answer: 1,
      explain: "The owner column is the security boundary. Retrieval without it leaks across users (Day 89).",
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
      question: "What belongs in the evals table?",
      options: [
        "Only the final score",
        "Question, score, model and timestamp \u2014 so regressions can be queried, not argued about",
        "Only failing questions",
        "The model weights",
      ],
      answer: 1,
      explain: "Evals as rows make 'did it get worse?' a query. Evals as spreadsheets make it a debate.",
    },
    {
      question: "Why write a rule in both the application code and the schema?",
      options: [
        "Redundancy is fashionable",
        "Code gives a good error message; the schema guarantees the rule when code, scripts or other services bypass it",
        "Schemas are faster",
        "Code cannot check anything",
      ],
      answer: 1,
      explain: "Application checks are convenient; schema constraints are the guarantee that survives every other writer.",
    },
    {
      question: "A message references a deleted conversation. What should the database do?",
      options: [
        "Keep it",
        "Reject it or cascade-delete it \u2014 orphan rows must never exist",
        "Hide it from the API only",
        "Move it to another conversation",
      ],
      answer: 1,
      explain: "Orphan rows are data corruption. The foreign key either blocks the write or cleans up the children.",
    },
  ],
};
