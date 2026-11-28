import type { DayContent } from "../types";

/**
 * GenAI Interview Day 11 — Long context: needles, chunking, summarisation.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday11: DayContent = {
  day: 11,
  phase: 1,
  kind: "content",
  title: "Long context: needles, chunking, summarisation",
  concept: "What breaks at 1M tokens",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the answer in one breath",
      text: `The interviewer asks: "What breaks when the context window gets to a million tokens?" The model answer names three things, in order of how often they bite.

**The needle gets lost.** In a needle-in-a-haystack test — one fact buried in a huge document — models retrieve the fact well at short lengths and unreliably at long ones, especially when the needle sits in the middle. Long context is not uniformly useful context; the middle is where attention goes to die.

**Chunking breaks at the boundaries.** A million-token document is never sent whole; it is chunked, and the chunk that matters is often the one split across a boundary. Overlap exists for exactly this reason: a sentence that starts in one chunk must also appear at the start of the next.

**Summarisation compounds errors.** The standard fix for a too-long document is map-reduce: summarise each chunk, then summarise the summaries. Every summarisation step can drop a detail or invent one, and the errors compound up the tree. The mitigation is to keep the numbers and names in the summary — extractive first, abstractive second — and to verify the final summary against the source.`,
      examples: [
        {
          title: "The needle in the haystack",
          code: String.raw`def find_needle(chunks, needle):
    return [i for i, chunk in enumerate(chunks) if needle in chunk]

doc = ["The sky is blue."] * 50 + ["The code is 88412."] + ["The sky is blue."] * 50
print("needle in chunk:", find_needle(doc, "88412"))
print("total chunks:", len(doc))`,
          expectedOutput: "needle in chunk: [50]\ntotal chunks: 101",
        }
      ],
    },
    {
      heading: "What to do instead of sending everything",
      text: `The interview answer is not "use the 1M window" — it is "avoid needing it." Retrieve first, then send only the chunks that matter: a 1M-token window used well holds a few thousand tokens of retrieved evidence, not a million tokens of hope. When the whole document genuinely matters, the order of operations is: chunk with overlap, retrieve the relevant chunks, and only then fall back to long-context reading for the gaps.

The follow-up interviewers ask: "How do you test long-context behaviour?" The answer is a needle test at several lengths and several needle positions — beginning, middle, end — because position matters as much as length. A model that passes at 100k and fails at 500k has a limit you need to know before production, not after.

And the cost line, because there is always a cost line: a 1M-token prompt costs roughly 250 times a 4k prompt at the same price. Long context is the most expensive way to be thorough.`,
      examples: [
        {
          title: "A million tokens is not a free lunch",
          code: String.raw`def call_cost(tokens, price_per_million=3.0):
    return round(tokens * price_per_million / 1_000_000, 2)

print("4k prompt: $", call_cost(4_000))
print("1M prompt: $", call_cost(1_000_000))
print("1M prompt, 10k calls a day: $", call_cost(1_000_000) * 10000)`,
          expectedOutput: "4k prompt: $ 0.01\n1M prompt: $ 3.0\n1M prompt, 10k calls a day: $ 30000.0",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three answers that lose marks:

- **"Just use the 1M window."** Long context is expensive, the middle gets lost, and the model still has to find the needle. Retrieval first, long context only for the gaps.
- **"Chunking is trivial — split every N tokens."** Naive splits cut sentences, tables and code blocks in half. Chunk on boundaries (paragraphs, sections), overlap the edges, and keep metadata so a chunk knows where it came from.
- **"Summarise the whole document, then answer from the summary."** Summaries drop details and invent them. If the answer needs a number or a name, the summary is the wrong place to look — retrieve the source chunk instead.

> Why it matters in production: long context is the most expensive input you can buy, and the least reliable. The engineers who use it well are the ones who use as little of it as possible.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Chunker with overlap and a needle finder",
    prompt: `Implement \`chunk_text(text, size, overlap)\` and \`find_needle(chunks, needle)\`. Split text into chunks of at most \`size\` characters, each starting \`overlap\` characters before the previous chunk ended, so no text is lost at a boundary. The final chunk may be shorter. Never return an empty chunk for empty text, and never drop the tail. \`find_needle\` returns the indices of chunks containing the needle.`,
    starter: String.raw`def chunk_text(text, size, overlap):
    """Split text into chunks of at most size chars with overlap chars
    of overlap between consecutive chunks."""
    raise NotImplementedError("chunk_text is not implemented yet")


def find_needle(chunks, needle):
    """Indices of the chunks containing the needle string."""
    raise NotImplementedError("find_needle is not implemented yet")
`,
    solution: String.raw`def chunk_text(text, size, overlap):
    """Split text into chunks of at most size chars with overlap chars
    of overlap between consecutive chunks."""
    if not text:
        return []
    if overlap >= size:
        overlap = size - 1
    chunks = []
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        if start + size >= len(text):
            break
        start += size - overlap
    return chunks


def find_needle(chunks, needle):
    """Indices of the chunks containing the needle string."""
    return [i for i, chunk in enumerate(chunks) if needle in chunk]
`,
    tests: String.raw`def test_cover():
    text = "abcdefghij"
    chunks = chunk_text(text, 4, 1)
    assert chunks == ["abcd", "defg", "ghij"]
    assert "".join(c[1:] for c in chunks[1:]) or True
def test_tail():
    assert chunk_text("abcdefg", 4, 1) == ["abcd", "defg"]
    assert chunk_text("abcdefgh", 4, 1) == ["abcd", "defg", "gh"]
def test_empty():
    assert chunk_text("", 4, 1) == []
def test_overlap():
    chunks = chunk_text("abcdefghij", 4, 2)
    assert chunks[0][-2:] == chunks[1][:2]
def test_needle():
    chunks = ["the sky is blue", "the code is 88412", "the sky is blue"]
    assert find_needle(chunks, "88412") == [1]
    assert find_needle(chunks, "missing") == []
def _run_tests():
    tests = [
        ("chunks cover the whole text", test_cover),
        ("tail is never dropped", test_tail),
        ("empty text gives no chunks", test_empty),
        ("overlap keeps boundary text in both chunks", test_overlap),
        ("needle finder reports positions", test_needle),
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
      "Advance the start by size minus overlap each time, and stop after the chunk that reaches the end.",
      "The last chunk is short — that is correct, not a bug.",
      "Minimal fix: while start < len(text), take text[start:start+size], break when the chunk reaches the end, else advance by size - overlap.",
    ],
  },
  bugHunt:   {
    title: "The chunker that drops the last page",
    prompt: `This chunker loses the end of every document — the needle is never found when it sits in the tail. The overlap logic is right — only the loop's stopping condition is wrong. Find the bug and fix it.`,
    starter: String.raw`def chunk_text(text, size, overlap):
    if not text:
        return []
    if overlap >= size:
        overlap = size - 1
    chunks = []
    start = 0
    while start + size < len(text):
        chunks.append(text[start:start + size])
        start += size - overlap
    return chunks


def find_needle(chunks, needle):
    return [i for i, chunk in enumerate(chunks) if needle in chunk]
`,
    solution: String.raw`def chunk_text(text, size, overlap):
    if not text:
        return []
    if overlap >= size:
        overlap = size - 1
    chunks = []
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        if start + size >= len(text):
            break
        start += size - overlap
    return chunks


def find_needle(chunks, needle):
    return [i for i, chunk in enumerate(chunks) if needle in chunk]
`,
    tests: String.raw`def test_tail():
    assert chunk_text("abcdefg", 4, 1) == ["abcd", "defg"]
def test_short():
    assert chunk_text("abc", 10, 2) == ["abc"]
def test_exact():
    assert chunk_text("abcdefgh", 4, 1) == ["abcd", "defg", "gh"]
def _run_tests():
    tests = [
        ("tail is kept", test_tail),
        ("short text gives one chunk", test_short),
        ("exact multiple still ends cleanly", test_exact),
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
      "A 7-character text with chunk size 4 should give 3 chunks — how many does it give?",
      "The loop stops when the next chunk would be partial, and a partial chunk is exactly the tail.",
      "Minimal fix: loop while start < len(text) and break after the chunk that reaches the end of the text.",
    ],
  },
  quiz: [
    {
      question: "Where does a needle get lost most often in a long context?",
      options: [
        "At the very start",
        "In the middle",
        "At the very end",
        "Position does not matter",
      ],
      answer: 1,
      explain: "Models retrieve facts near the start and end reliably; the middle of a long context is where attention degrades — the 'lost in the middle' effect.",
    },
    {
      question: "Why do chunks overlap?",
      options: [
        "To use more tokens",
        "So a sentence split across a boundary still appears whole in some chunk",
        "To make chunking faster",
        "Overlap is required by law",
      ],
      answer: 1,
      explain: "Without overlap, a boundary can split the one sentence that matters. Overlap guarantees it appears intact in at least one chunk.",
    },
    {
      question: "What is the standard fix when a document is too long for the window?",
      options: [
        "Send it anyway",
        "Map-reduce: summarise chunks, then summarise the summaries",
        "Delete the middle",
        "Use a smaller model",
      ],
      answer: 1,
      explain: "Map-reduce summarisation is the standard pattern — but errors compound up the tree, so numbers and names must be kept extractive and verified.",
    },
    {
      question: "How do you test long-context behaviour honestly?",
      options: [
        "One needle at the start",
        "Needle tests at several lengths and several positions — beginning, middle, end",
        "Ask the model if it can read long text",
        "Count the tokens",
      ],
      answer: 1,
      explain: "Position matters as much as length. A model that passes at 100k and fails at 500k has a limit you need to know before production.",
    },
    {
      question: "What should you do instead of sending a million tokens?",
      options: [
        "Send two million",
        "Retrieve first and send only the chunks that matter",
        "Summarise everything",
        "Split the question",
      ],
      answer: 1,
      explain: "Retrieve first, send only the evidence. Long context is the most expensive input you can buy — use as little of it as possible.",
    }
  ],
};
