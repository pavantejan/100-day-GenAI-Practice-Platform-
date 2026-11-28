import type { DayContent } from "./types";

export const day94: DayContent = {
  day: 94,
  phase: 5,
  kind: "content",
  title: "System design: RAG platform end-to-end",
  concept: "Full design doc and diagram",
  minutes: 80,
  sections: [
    {
      heading: "The design doc: requirements before boxes",
      text: `A system design starts with requirements, not architecture. Who uses it, how many documents, how fresh must answers be, what latency is acceptable, what happens when the model is down. A RAG platform for 10 users and 1,000 documents is a different system from one for 10,000 users and 10 million documents — same boxes, different scale, different bottlenecks. Write the numbers first; the diagram follows from them.`,
      examples: [
        {
          title: "Validate the config before the deploy",
          code: String.raw`config = {"chunk_size": 500, "chunk_overlap": 50, "top_k": 5, "model": "cheap"}

def validate(cfg):
    errors = []
    if cfg["chunk_size"] <= cfg["chunk_overlap"]:
        errors.append("chunk_size must exceed overlap")
    if cfg["top_k"] < 1:
        errors.append("top_k must be >= 1")
    return errors

print(validate(config))
print(validate({"chunk_size": 50, "chunk_overlap": 50, "top_k": 0, "model": "cheap"}))`,
          expectedOutput: "[]\n['chunk_size must exceed overlap', 'top_k must be >= 1']",
        },
      ],
    },
    {
      heading: "The pipeline: ingest, index, retrieve, generate",
      text: `Five stages, each independently scalable. Ingest splits documents into chunks and runs as background jobs (Day 87). Embed turns chunks into vectors. Index stores them with the owning user id (Day 88). Retrieve runs hybrid search and filters per user before ranking (Day 89). Generate calls the model through the router (Day 86) and streams the answer back (Day 82). Each stage has its own failure mode, its own cache, and its own metrics — a failure in ingest must never take down retrieval.`,
      examples: [
        {
          title: "The five stages in order",
          code: String.raw`components = ["ingest", "embed", "index", "retrieve", "generate"]
print(" -> ".join(components))`,
          expectedOutput: "ingest -> embed -> index -> retrieve -> generate",
        },
      ],
    },
    {
      heading: "Capacity: do the arithmetic",
      text: `Interviewers love a back-of-envelope estimate, and production needs one too. Ten thousand documents at 500 tokens each is 5 million tokens; at the cheap model's price that is a few dollars of embedding, once. The recurring cost is queries: a thousand queries a day at 2,000 tokens each is 2 million tokens a day. Do the arithmetic before the design review, and the design review becomes a discussion of trade-offs instead of a guessing game.`,
      examples: [
        {
          title: "Embedding cost for 10,000 documents",
          code: String.raw`def estimate_cost(docs, tokens_per_doc, price_per_1k):
    return docs * tokens_per_doc / 1000 * price_per_1k

print("$", round(estimate_cost(10000, 500, 0.001), 2))`,
          expectedOutput: "$ 5.0",
        },
      ],
    },
  ],
  challenge: {
    title: "RAG platform config validator",
    prompt: `Implement RAGConfigValidator.validate(config) returning a list of error strings: chunk_overlap must be > 0; chunk_size must exceed chunk_overlap; top_k must be between 1 and 20; model must be one of 'cheap', 'mid', 'big'; embedding_dim must equal index_dim. A valid config returns [].`,
    starter: String.raw`class RAGConfigValidator:
    """Validate a RAG platform config before deploy.
    Rules: chunk_size > chunk_overlap > 0; 1 <= top_k <= 20;
    model must be one of 'cheap', 'mid', 'big'; embedding
    dimension must match the index dimension. validate(config)
    returns a list of error strings (empty when valid)."""

    MODELS = ("cheap", "mid", "big")

    def validate(self, config):
        raise NotImplementedError("validate is not implemented yet")
`,
    solution: String.raw`class RAGConfigValidator:
    """Validate a RAG platform config before deploy.
    Rules: chunk_size > chunk_overlap > 0; 1 <= top_k <= 20;
    model must be one of 'cheap', 'mid', 'big'; embedding
    dimension must match the index dimension. validate(config)
    returns a list of error strings (empty when valid)."""

    MODELS = ("cheap", "mid", "big")

    def validate(self, config):
        errors = []
        if config.get("chunk_overlap", 0) <= 0:
            errors.append("chunk_overlap must be > 0")
        if config.get("chunk_size", 0) <= config.get("chunk_overlap", 0):
            errors.append("chunk_size must exceed chunk_overlap")
        top_k = config.get("top_k", 0)
        if not 1 <= top_k <= 20:
            errors.append("top_k must be between 1 and 20")
        if config.get("model") not in self.MODELS:
            errors.append("model must be one of cheap, mid, big")
        if config.get("embedding_dim") != config.get("index_dim"):
            errors.append("embedding_dim must match index_dim")
        return errors
`,
    tests: String.raw`def test_valid_config():
    v = RAGConfigValidator()
    cfg = {"chunk_size": 500, "chunk_overlap": 50, "top_k": 5,
           "model": "cheap", "embedding_dim": 768, "index_dim": 768}
    assert v.validate(cfg) == []


def test_chunk_size_must_exceed_overlap():
    v = RAGConfigValidator()
    cfg = {"chunk_size": 50, "chunk_overlap": 50, "top_k": 5,
           "model": "cheap", "embedding_dim": 768, "index_dim": 768}
    errors = v.validate(cfg)
    assert any("chunk_size" in e for e in errors), errors


def test_top_k_range():
    v = RAGConfigValidator()
    base = {"chunk_size": 500, "chunk_overlap": 50, "model": "cheap",
            "embedding_dim": 768, "index_dim": 768}
    assert any("top_k" in e for e in v.validate({**base, "top_k": 0}))
    assert any("top_k" in e for e in v.validate({**base, "top_k": 25}))
    assert v.validate({**base, "top_k": 20}) == []


def test_model_must_be_known():
    v = RAGConfigValidator()
    cfg = {"chunk_size": 500, "chunk_overlap": 50, "top_k": 5,
           "model": "huge", "embedding_dim": 768, "index_dim": 768}
    assert any("model" in e for e in v.validate(cfg))


def test_dimension_mismatch():
    v = RAGConfigValidator()
    cfg = {"chunk_size": 500, "chunk_overlap": 50, "top_k": 5,
           "model": "cheap", "embedding_dim": 768, "index_dim": 1536}
    assert any("dim" in e for e in v.validate(cfg))

def _run_tests():
    tests = [
        ("valid config passes", test_valid_config),
        ("chunk size must exceed overlap", test_chunk_size_must_exceed_overlap),
        ("top_k range enforced", test_top_k_range),
        ("model must be known", test_model_must_be_known),
        ("dimension mismatch caught", test_dimension_mismatch),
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
      "Check each rule independently and append a message per failure \u2014 collect all errors, don't stop at the first.",
      "The dimension rule compares two fields of the config against each other, not against a constant.",
      "Minimal fix: five checks \u2014 overlap > 0, size > overlap, 1 <= top_k <= 20, model in MODELS, embedding_dim == index_dim.",
    ],
  },
  bugHunt: {
    title: "The index that silently broke after a model swap",
    prompt: `The team swapped to a new embedding model and retrieval quality collapsed overnight. The config validator passed the new config. The new model emits 1536-dim vectors; the index was built for 768. Find the bug.`,
    starter: String.raw`class RAGConfigValidator:
    MODELS = ("cheap", "mid", "big")

    def validate(self, config):
        errors = []
        if config.get("chunk_overlap", 0) <= 0:
            errors.append("chunk_overlap must be > 0")
        if config.get("chunk_size", 0) <= config.get("chunk_overlap", 0):
            errors.append("chunk_size must exceed chunk_overlap")
        top_k = config.get("top_k", 0)
        if not 1 <= top_k <= 20:
            errors.append("top_k must be between 1 and 20")
        if config.get("model") not in self.MODELS:
            errors.append("model must be one of cheap, mid, big")
        return errors
`,
    solution: String.raw`class RAGConfigValidator:
    """Validate a RAG platform config before deploy.
    Rules: chunk_size > chunk_overlap > 0; 1 <= top_k <= 20;
    model must be one of 'cheap', 'mid', 'big'; embedding
    dimension must match the index dimension. validate(config)
    returns a list of error strings (empty when valid)."""

    MODELS = ("cheap", "mid", "big")

    def validate(self, config):
        errors = []
        if config.get("chunk_overlap", 0) <= 0:
            errors.append("chunk_overlap must be > 0")
        if config.get("chunk_size", 0) <= config.get("chunk_overlap", 0):
            errors.append("chunk_size must exceed chunk_overlap")
        top_k = config.get("top_k", 0)
        if not 1 <= top_k <= 20:
            errors.append("top_k must be between 1 and 20")
        if config.get("model") not in self.MODELS:
            errors.append("model must be one of cheap, mid, big")
        if config.get("embedding_dim") != config.get("index_dim"):
            errors.append("embedding_dim must match index_dim")
        return errors
`,
    tests: String.raw`def test_dimension_mismatch_is_caught():
    v = RAGConfigValidator()
    cfg = {"chunk_size": 500, "chunk_overlap": 50, "top_k": 5,
           "model": "cheap", "embedding_dim": 768, "index_dim": 1536}
    errors = v.validate(cfg)
    assert errors, "dimension mismatch was not flagged"


def test_matching_dimensions_pass():
    v = RAGConfigValidator()
    cfg = {"chunk_size": 500, "chunk_overlap": 50, "top_k": 5,
           "model": "cheap", "embedding_dim": 768, "index_dim": 768}
    assert v.validate(cfg) == []

def _run_tests():
    tests = [
        ("dimension mismatch is caught", test_dimension_mismatch_is_caught),
        ("matching dimensions pass", test_matching_dimensions_pass),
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
      "The validator checks chunking, top_k and the model name. What does it never compare?",
      "embedding_dim and index_dim are both in the config, but nothing checks they are equal.",
      "Minimal fix: add a check that embedding_dim == index_dim, with an error when they differ.",
    ],
  },
  quiz: [
    {
      question: "What comes first in a system design, and why?",
      options: [
        "The diagram",
        "Requirements and numbers \u2014 scale and latency decide the architecture, not the other way round",
        "The database choice",
        "The model choice",
      ],
      answer: 1,
      explain: "A design for 10 users is a different system from one for 10,000. Numbers first, boxes second.",
    },
    {
      question: "Why run ingest as background jobs instead of inside the request?",
      options: [
        "It is cheaper",
        "Indexing takes minutes; a request that waits minutes times out, and the pipeline stages must fail independently",
        "Jobs are faster",
        "HTTP cannot index",
      ],
      answer: 1,
      explain: "Long work belongs in a queue, and a failure in ingest must never take down retrieval.",
    },
    {
      question: "A new embedding model emits different-dimension vectors. What breaks?",
      options: [
        "Nothing",
        "The index: vectors that don't match its dimension corrupt or fail similarity search",
        "The router",
        "The cache TTL",
      ],
      answer: 1,
      explain: "Dimension is a schema-level contract between the model and the index. A swap must rebuild the index or be rejected.",
    },
    {
      question: "Why does the design put per-user filtering in the retrieval stage?",
      options: [
        "For speed",
        "It is the security boundary \u2014 filtering after ranking leaks or crowds out the caller's documents",
        "For caching",
        "For logging",
      ],
      answer: 1,
      explain: "Retrieval is where other users' data is one missing filter away. The boundary belongs in the query itself.",
    },
    {
      question: "What is a back-of-envelope capacity estimate for?",
      options: [
        "Impressing the interviewer",
        "Turning the design review into a discussion of measured trade-offs instead of guesses",
        "Filling the doc",
        "Choosing the logo",
      ],
      answer: 1,
      explain: "Rough arithmetic on documents, tokens and queries per day grounds every later decision in real numbers.",
    },
  ],
};
