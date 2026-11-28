import type { DayContent } from "./types";

/**
 * Day 13 — Azure OpenAI in production: Foundry, AI Search, Document Intelligence.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * All Azure calls are stub clients — no Azure SDK is imported anywhere.
 */
export const day13: DayContent = {
  day: 13,
  phase: 1,
  kind: "content",
  title: "Azure OpenAI in production: Foundry, AI Search, Document Intelligence",
  concept: "Ship a resilient client on Azure: Foundry models, AI Search retrieval, Document Intelligence ingestion",
  minutes: 80,
  sections: [
    {
      heading: "The Azure stack, in one picture",
      text: `A production GenAI app on Azure is three services working together, not one model call:

- **Azure AI Foundry** (the model layer) hosts the model — GPT-4.1 in this course — behind a deployment name. You never call "GPT-4.1" directly; you call your deployment, and Foundry routes it to the model.
- **Azure AI Search** (the retrieval layer) holds your indexed chunks. The RAG pattern from Phase 2 lives here: embed, index, retrieve top-k, then generate.
- **Azure Document Intelligence** (the ingestion layer) reads PDFs, forms and scanned pages and returns structured text — tables, headings, page boundaries — so your chunker starts from clean text instead of a raw PDF dump.

The client your code talks to wraps all three. In this lesson every call is a stub — a small fake with the same shape — because the pattern is what you are learning, and the real SDK lives in the bridge lab.`,
      examples: [
        {
          title: "The three services, as config",
          code: String.raw`SERVICES = {
    "model": "gpt-4.1",
    "deployment": "chat-prod",
    "search": "ai-search-index",
    "doc_intel": "prebuilt-layout",
}

print("model:", SERVICES["model"])
print("deployment:", SERVICES["deployment"])
print("search index:", SERVICES["search"])
print("ingestion:", SERVICES["doc_intel"])`,
          expectedOutput: "model: gpt-4.1\ndeployment: chat-prod\nsearch index: ai-search-index\ningestion: prebuilt-layout",
        },
        {
          title: "A stub model call has the same shape as the real one",
          code: String.raw`def call_llm(prompt, model="gpt-4.1"):
    replies = {"hello": "Hello! How can I help?"}
    return replies.get(prompt, "I do not know that yet.")

print(call_llm("hello"))
print(call_llm("what is the refund policy?"))`,
          expectedOutput: "Hello! How can I help?\nI do not know that yet.",
        },
      ],
    },
    {
      heading: "The resilient client: timeouts, retries, fallback model",
      text: `Every API call can fail: the model times out, Foundry returns a 429, the network drops. A resilient client treats failure as a normal path, with three knobs:

- **Timeout** — stop waiting after N seconds. A call with no timeout can hang your whole request forever.
- **Retry with backoff** — try again, waiting longer each time. Day 7 built the decorator; here it wraps the model call.
- **Fallback model** — when the primary deployment keeps failing, answer from a cheaper, smaller deployment instead of failing the user. A slightly worse answer beats no answer.

The rule that matters: the fallback only runs when the primary actually fails, and the attempt budget is bounded. "Retry forever" is just a slower outage. Three attempts total — primary, retry, fallback — is a sane default.`,
      examples: [
        {
          title: "Primary fails, fallback answers",
          code: String.raw`class ModelDown(Exception):
    pass


def primary(prompt):
    raise ModelDown("primary timed out")


def fallback(prompt):
    return "fallback answer: " + prompt


def complete(prompt):
    try:
        return primary(prompt)
    except ModelDown:
        return fallback(prompt)


print(complete("What is RAG?"))`,
          expectedOutput: "fallback answer: What is RAG?",
        },
        {
          title: "A bounded attempt budget",
          code: String.raw`attempts = 0
budget = 3
for attempt in range(1, budget + 1):
    attempts += 1
    if attempt == 3:
        print("attempt", attempt, "succeeded")
        break
    print("attempt", attempt, "timed out")
print("total attempts:", attempts)`,
          expectedOutput: "attempt 1 timed out\nattempt 2 timed out\nattempt 3 succeeded\ntotal attempts: 3",
        },
      ],
    },
    {
      heading: "Ingestion: Document Intelligence to AI Search",
      text: `Before any retrieval happens, documents have to get into the index. The ingestion pipeline is four steps:

1. **Extract** — Document Intelligence reads the file and returns pages of text, with tables and headings preserved.
2. **Chunk** — split each page into overlapping chunks, the same chunker from Day 21's family of strategies.
3. **Embed** — one embedding per chunk, from the Foundry embedding deployment.
4. **Index** — upsert the chunks into AI Search, with metadata (source file, page number) so answers can cite them.

Keep the page number on every chunk. When a user asks "where did that come from?", the citation is the page, not the whole document.

> Why it matters in production: the resilient client is the difference between a demo and a service. Foundry gives you the model, AI Search gives you the retrieval, Document Intelligence gives you the ingestion — but none of them retries for you. The timeout, the fallback model and the bounded budget are your code, and they are what keep the app answering when Azure has a bad five minutes.`,
      examples: [
        {
          title: "Extract pages, then chunk page one",
          code: String.raw`def extract_pages(document):
    return document.split("\n---\n")


def chunk(text, size=9):
    return [text[i:i + size] for i in range(0, len(text), size)]


doc = "Policy A: refunds in 30 days.\n---\nPolicy B: free returns."
pages = extract_pages(doc)
print("pages:", len(pages))
chunks = chunk(pages[0])
print("chunks on page 1:", len(chunks))
print(chunks[0])`,
          expectedOutput: "pages: 2\nchunks on page 1: 4\nPolicy A:",
        },
        {
          title: "Search the stub index",
          code: String.raw`INDEX = [
    {"id": "doc1", "text": "refunds within 30 days", "score": 0.9},
    {"id": "doc2", "text": "shipping takes 5 days", "score": 0.4},
]


def search(query):
    hits = [d for d in INDEX if query in d["text"]]
    hits.sort(key=lambda d: d["score"], reverse=True)
    return [d["id"] for d in hits]


print(search("refunds"))
print(search("days"))`,
          expectedOutput: "['doc1']\n['doc1', 'doc2']",
        },
      ],
    },
  ],
  challenge: {
    title: "Resilient Azure client with ingestion and retrieval",
    prompt: `Implement the three functions below. \`complete\` calls the primary model and falls back to the fallback model when the primary raises \`ModelTimeout\` — any other exception must propagate. \`chunk_text\` slides a window of \`size\` with \`overlap\` across the text. \`retrieve\` ranks index documents by keyword overlap with the query (ties break by document id) and returns the top-k ids with a positive score.`,
    starter: String.raw`class ModelTimeout(Exception):
    pass


def complete(prompt, primary, fallback):
    """Call primary(prompt). If it raises ModelTimeout, call
    fallback(prompt) and return its answer. Other exceptions
    must propagate unchanged."""
    raise NotImplementedError("complete is not implemented yet")


def chunk_text(text, size, overlap=0):
    """Split text into chunks of length size, stepping by
    size - overlap. The last chunk may be shorter. overlap
    must be smaller than size."""
    raise NotImplementedError("chunk_text is not implemented yet")


def retrieve(query, index, top_k=3):
    """Rank documents by the number of shared words with the
    query (case-insensitive). Ties break by document id.
    Return the top_k ids with a score above zero."""
    raise NotImplementedError("retrieve is not implemented yet")
`,
    solution: String.raw`class ModelTimeout(Exception):
    pass


def complete(prompt, primary, fallback):
    """Call primary(prompt). If it raises ModelTimeout, call
    fallback(prompt) and return its answer. Other exceptions
    must propagate unchanged."""
    try:
        return primary(prompt)
    except ModelTimeout:
        return fallback(prompt)


def chunk_text(text, size, overlap=0):
    """Split text into chunks of length size, stepping by
    size - overlap. The last chunk may be shorter. overlap
    must be smaller than size."""
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    if not text:
        return []
    step = size - overlap
    chunks = []
    i = 0
    while i < len(text):
        chunks.append(text[i:i + size])
        if i + size >= len(text):
            break
        i += step
    return chunks


def retrieve(query, index, top_k=3):
    """Rank documents by the number of shared words with the
    query (case-insensitive). Ties break by document id.
    Return the top_k ids with a score above zero."""
    words = set(query.lower().split())
    scored = []
    for doc in index:
        doc_words = set(doc["text"].lower().split())
        score = len(words & doc_words)
        scored.append((score, doc["id"]))
    scored.sort(key=lambda s: (-s[0], s[1]))
    return [doc_id for score, doc_id in scored if score > 0][:top_k]
`,
    tests: String.raw`def test_complete_uses_primary():
    calls = {"primary": 0, "fallback": 0}

    def primary(prompt):
        calls["primary"] += 1
        return "primary answer"

    def fallback(prompt):
        calls["fallback"] += 1
        return "fallback answer"

    assert complete("hi", primary, fallback) == "primary answer"
    assert calls == {"primary": 1, "fallback": 0}


def test_complete_falls_back_on_timeout():
    def primary(prompt):
        raise ModelTimeout("timed out")

    def fallback(prompt):
        return "fallback answer"

    assert complete("hi", primary, fallback) == "fallback answer"


def test_complete_propagates_other_errors():
    def primary(prompt):
        raise ValueError("bad key")

    def fallback(prompt):
        return "fallback answer"

    try:
        complete("hi", primary, fallback)
    except ValueError:
        return
    raise AssertionError("ValueError should have propagated")


def test_chunk_text():
    assert chunk_text("abcdefghij", 4) == ["abcd", "efgh", "ij"]
    assert chunk_text("abcdefghij", 4, overlap=2) == ["abcd", "cdef", "efgh", "ghij"]
    assert chunk_text("", 4) == []
    assert chunk_text("abc", 10) == ["abc"]


def test_retrieve_ranks_and_limits():
    index = [
        {"id": "d1", "text": "refunds within thirty days"},
        {"id": "d2", "text": "refunds and returns policy"},
        {"id": "d3", "text": "shipping is fast"},
    ]
    assert retrieve("refunds policy", index, top_k=2) == ["d2", "d1"]
    assert retrieve("shipping", index) == ["d3"]
    assert retrieve("warranty", index) == []


def _run_tests():
    tests = [
        ("complete uses the primary model", test_complete_uses_primary),
        ("complete falls back on timeout", test_complete_falls_back_on_timeout),
        ("complete propagates other errors", test_complete_propagates_other_errors),
        ("chunk_text windows and overlap", test_chunk_text),
        ("retrieve ranks and limits", test_retrieve_ranks_and_limits),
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
      "complete is a try/except around the primary call — but catch only ModelTimeout, not every exception.",
      "chunk_text steps by size minus overlap, and stops once a chunk reaches the end of the text.",
      "Minimal fix: complete tries primary(prompt) and returns fallback(prompt) on ModelTimeout; chunk_text walks with step = size - overlap; retrieve scores by shared lowercase words, sorts by (-score, id), and keeps the top_k with score above zero.",
    ],
  },
  bugHunt: {
    title: "The fallback that never ran",
    prompt: `The primary deployment times out every few minutes, and instead of a fallback answer users get a raw error page. The resilient client below is the suspect. Only \`complete\` is wrong; the chunker and retriever are fine. Find the bug and fix it.`,
    starter: String.raw`class ModelTimeout(Exception):
    pass


def complete(prompt, primary, fallback):
    try:
        return primary(prompt)
    except TimeoutError:
        return fallback(prompt)
`,
    solution: String.raw`class ModelTimeout(Exception):
    pass


def complete(prompt, primary, fallback):
    try:
        return primary(prompt)
    except ModelTimeout:
        return fallback(prompt)
`,
    tests: String.raw`def test_fallback_runs_on_timeout():
    def primary(prompt):
        raise ModelTimeout("timed out")

    def fallback(prompt):
        return "fallback answer"

    assert complete("hi", primary, fallback) == "fallback answer"


def test_primary_success_still_works():
    def primary(prompt):
        return "primary answer"

    def fallback(prompt):
        return "fallback answer"

    assert complete("hi", primary, fallback) == "primary answer"


def _run_tests():
    tests = [
        ("fallback runs on timeout", test_fallback_runs_on_timeout),
        ("primary success still works", test_primary_success_still_works),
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
      "The fallback exists and the primary raises — so why does the except block never run? Read the exception name in the except line.",
      "The stub raises ModelTimeout, but the handler catches a different exception class. A handler only catches what it names.",
      "Minimal fix: catch ModelTimeout, not TimeoutError.",
    ],
  },
  quiz: [
    {
      question: "In the Azure stack, which service holds the indexed chunks that RAG retrieves from?",
      options: [
        "Azure AI Foundry",
        "Azure AI Search",
        "Azure Document Intelligence",
        "The fallback model deployment",
      ],
      answer: 1,
      explain: "Azure AI Search holds the indexed chunks. Foundry hosts the models; Document Intelligence extracts text from files.",
    },
    {
      question: "What does Azure Document Intelligence do in the ingestion pipeline?",
      options: [
        "It embeds the chunks",
        "It reads PDFs and scanned pages and returns structured text with tables and headings",
        "It reranks the search results",
        "It hosts the fallback model",
      ],
      answer: 1,
      explain: "Document Intelligence extracts structured text from documents, so the chunker starts from clean text instead of a raw PDF dump.",
    },
    {
      question: "The primary model times out. What should the resilient client do first?",
      options: [
        "Return an empty answer immediately",
        "Retry forever until it succeeds",
        "Retry with backoff, then answer from the fallback model",
        "Switch the user to a different app",
      ],
      answer: 2,
      explain: "A bounded retry with backoff, then the fallback model. A slightly worse answer beats no answer, and unbounded retries are a slower outage.",
    },
    {
      question: "Why must a model call have a timeout?",
      options: [
        "To make the model answer faster",
        "Because a call with no timeout can hang the whole request forever",
        "To save tokens",
        "Because Foundry requires one on every call",
      ],
      answer: 1,
      explain: "Without a timeout, one stuck call blocks the request indefinitely. The timeout is what lets the retry and fallback logic ever run.",
    },
    {
      question: "Why keep the page number on every chunk in the search index?",
      options: [
        "AI Search requires it",
        "So answers can cite the exact page the fact came from",
        "To make the chunks smaller",
        "To speed up embedding",
      ],
      answer: 1,
      explain: "Citations point at a page, not a whole document. Page metadata on the chunk is what makes a verifiable answer possible.",
    },
  ],
};
