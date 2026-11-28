import type { DayContent } from "./types";

/** Day 21 — Chunking strategies. Verified with scripts/verify-content.mjs. */
export const day21: DayContent = {
  day: 21,
  phase: 2,
  kind: "content",
  title: "Chunking strategies",
  concept: "Fixed, recursive and semantic chunkers",
  minutes: 80,
  sections: [
    {
      heading: "Why chunking decides retrieval quality",
      text: `A retriever never sees your document. It sees chunks — short slices of it. If a chunk cuts a sentence in half, the embedding of that chunk is nonsense. If a chunk is too big, the one relevant sentence drowns in irrelevant text and the embedding is a blur.

Chunking is the first retrieval decision, and it is made at index time, long before any query arrives. A bad chunker cannot be fixed by a better embedding model or a reranker: the information is already split or diluted.

Three chunkers cover most real systems: fixed-size chunks with overlap, recursive splitting on natural boundaries, and semantic chunking that splits where the meaning changes.`,
      examples: [
        {
          title: "Fixed chunks, no overlap",
          code: String.raw`text = "abcdefghij"
size = 4
chunks = [text[i:i + size] for i in range(0, len(text), size)]
print(chunks)`,
          expectedOutput: "['abcd', 'efgh', 'ij']",
        },
        {
          title: "Fixed chunks with overlap",
          code: String.raw`text = "abcdefghij"
size = 4
overlap = 2
step = size - overlap
chunks = []
i = 0
while i < len(text):
    chunks.append(text[i:i + size])
    i += step
print(chunks)`,
          expectedOutput: "['abcd', 'cdef', 'efgh', 'ghij', 'ij']",
        },
      ],
    },
    {
      heading: "Recursive chunking respects boundaries",
      text: `Recursive chunking tries separators in order, from the coarsest to the finest: first blank lines (paragraphs), then single newlines, then spaces, and only as a last resort, characters.

A paragraph that already fits is kept whole. A paragraph that is too big is split on newlines; a line that is still too big is split on spaces. The result keeps sentences intact far more often than fixed-size slicing, which is why recursive chunking is the default in most RAG pipelines.

The trade-off is uneven chunk sizes: some chunks are one short sentence, others are a full paragraph. That is fine — retrieval cares about meaning, not equal length.

> Why it matters in production: chunk boundaries are where answers get lost. A price in one chunk and the product name in the next means neither chunk answers "what is the price of X?" — overlap and boundary-aware splitting are the cheap fix.`,
      examples: [
        {
          title: "Split on paragraphs first",
          code: String.raw`text = "First para here.\n\nSecond para here."
parts = text.split("\n\n")
print(parts)
print([len(p) for p in parts])`,
          expectedOutput: "['First para here.', 'Second para here.']\n[16, 17]",
        },
        {
          title: "A sentence cut in half loses meaning",
          code: String.raw`text = "The refund window is thirty days."
print(text[:12])
print(text[12:])`,
          expectedOutput: "The refund w\nindow is thirty days.",
        },
      ],
    },
    {
      heading: "Semantic chunking and overlap",
      text: `Semantic chunking splits where the topic changes, not where a counter hits a limit. Embed each sentence, compare neighbours, and cut where similarity drops. It produces the cleanest chunks — one idea per chunk — but it costs an embedding call per sentence at index time.

Overlap is the safety net for every chunker: repeating the last few words of one chunk at the start of the next means a sentence that straddles a boundary still appears whole somewhere. A common choice is 10-20% overlap.

Measure a chunker, do not guess: count the chunks, check the average and maximum size, and check that joining the chunks (minus overlap) reconstructs the original text.`,
      examples: [
        {
          title: "Chunk statistics",
          code: String.raw`chunks = ["The cat sat.", "The dog ran fast.", "Birds fly south."]
sizes = [len(c) for c in chunks]
print("chunks:", len(chunks))
print("avg size:", sum(sizes) / len(sizes))
print("max size:", max(sizes))`,
          expectedOutput: "chunks: 3\navg size: 15.0\nmax size: 17",
        },
        {
          title: "Joining chunks rebuilds the text",
          code: String.raw`chunks = ["abcd", "efgh", "ij"]
print("".join(chunks))`,
          expectedOutput: "abcdefghij",
        },
      ],
    },
  ],
  challenge: {
    title: "Implement three chunkers",
    prompt: `Implement \`fixed_chunks\`, \`recursive_chunks\` and \`chunk_stats\`. Fixed chunks use a step of \`size - overlap\` and must include the final partial chunk. Recursive chunks split on paragraph breaks, then newlines, then spaces, and only fall back to character slicing when a single word is still too long. \`chunk_stats\` returns a dict with the chunk count, average length and maximum length.`,
    starter: String.raw`def fixed_chunks(text, size, overlap=0):
    """Split text into chunks of 'size' characters, stepping by
    size - overlap. Include the final partial chunk."""
    raise NotImplementedError("fixed_chunks is not implemented yet")


def recursive_chunks(text, size, separators=None):
    """Split on separators in order (paragraph, newline, space),
    recursing into pieces that are still too long. A single word
    longer than size is sliced by characters."""
    raise NotImplementedError("recursive_chunks is not implemented yet")


def chunk_stats(chunks):
    """Return {"count": n, "avg_len": float, "max_len": int}.
    Empty input gives count 0, avg_len 0.0, max_len 0."""
    raise NotImplementedError("chunk_stats is not implemented yet")
`,
    solution: String.raw`def fixed_chunks(text, size, overlap=0):
    """Split text into chunks of 'size' characters, stepping by
    size - overlap. Include the final partial chunk."""
    if not text:
        return []
    step = size - overlap
    if step <= 0:
        raise ValueError("overlap must be smaller than size")
    chunks = []
    i = 0
    while i < len(text):
        chunks.append(text[i:i + size])
        i += step
    return chunks


def _split_piece(piece, size, separators):
    if len(piece) <= size:
        return [piece]
    if not separators:
        return [piece[i:i + size] for i in range(0, len(piece), size)]
    sep = separators[0]
    rest = separators[1:]
    if sep == "":
        return [piece[i:i + size] for i in range(0, len(piece), size)]
    parts = piece.split(sep)
    if len(parts) == 1:
        return _split_piece(piece, size, rest)
    out = []
    for part in parts:
        if part == "":
            continue
        out.extend(_split_piece(part, size, rest))
    return out


def recursive_chunks(text, size, separators=None):
    """Split on separators in order (paragraph, newline, space),
    recursing into pieces that are still too long. A single word
    longer than size is sliced by characters."""
    if not text:
        return []
    if separators is None:
        separators = ["\n\n", "\n", " ", ""]
    return _split_piece(text, size, separators)


def chunk_stats(chunks):
    """Return {"count": n, "avg_len": float, "max_len": int}.
    Empty input gives count 0, avg_len 0.0, max_len 0."""
    if not chunks:
        return {"count": 0, "avg_len": 0.0, "max_len": 0}
    sizes = [len(c) for c in chunks]
    return {"count": len(chunks), "avg_len": sum(sizes) / len(sizes),
            "max_len": max(sizes)}
`,
    tests: String.raw`def test_fixed_no_overlap():
    assert fixed_chunks("abcdefghij", 4) == ["abcd", "efgh", "ij"]


def test_fixed_overlap():
    assert fixed_chunks("abcdefghij", 4, 2) == ["abcd", "cdef", "efgh", "ghij", "ij"]


def test_fixed_empty():
    assert fixed_chunks("", 4) == []


def test_recursive_keeps_paragraphs():
    text = "short one.\n\nshort two."
    assert recursive_chunks(text, 20) == ["short one.", "short two."]


def test_recursive_splits_long_word():
    assert recursive_chunks("abcdefghij", 4) == ["abcd", "efgh", "ij"]


def test_stats():
    stats = chunk_stats(["ab", "abcd", "a"])
    assert stats["count"] == 3
    assert stats["max_len"] == 4
    assert abs(stats["avg_len"] - 7 / 3) < 0.001
    assert chunk_stats([]) == {"count": 0, "avg_len": 0.0, "max_len": 0}

def _run_tests():
    tests = [
        ("fixed chunks, no overlap", test_fixed_no_overlap),
        ("fixed chunks with overlap", test_fixed_overlap),
        ("fixed chunks on empty text", test_fixed_empty),
        ("recursive chunking keeps paragraphs", test_recursive_keeps_paragraphs),
        ("recursive chunking slices a long word", test_recursive_splits_long_word),
        ("chunk statistics", test_stats),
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
      "Fixed chunks are a while loop: append text[i:i+size], then advance i by size-overlap, not by size.",
      "Recursive chunking is a helper that tries one separator at a time: if a piece fits, keep it; if it has no separator, try the next one.",
      "Minimal fix: fixed_chunks steps by size-overlap and keeps the last partial chunk; chunk_stats averages the lengths.",
    ],
  },
  bugHunt: {
    title: "The chunker that drops the ending",
    prompt: `A document search misses answers that live near the end of documents. The chunker below is the suspect: it works on evenly-sized documents and silently loses text on the rest. Find the bug and fix it — only \`fixed_chunks\` is wrong.`,
    starter: String.raw`def fixed_chunks(text, size, overlap=0):
    step = size - overlap
    chunks = []
    i = 0
    while i + size <= len(text):
        chunks.append(text[i:i + size])
        i += step
    return chunks
`,
    solution: String.raw`def fixed_chunks(text, size, overlap=0):
    step = size - overlap
    chunks = []
    i = 0
    while i < len(text):
        chunks.append(text[i:i + size])
        i += step
    return chunks
`,
    tests: String.raw`def test_keeps_final_partial_chunk():
    assert fixed_chunks("abcdefghij", 4) == ["abcd", "efgh", "ij"]


def test_exact_multiple_unchanged():
    assert fixed_chunks("abcdefgh", 4) == ["abcd", "efgh"]


def test_overlap_keeps_tail():
    assert fixed_chunks("abcdefghij", 4, 2)[-1] == "ij"

def _run_tests():
    tests = [
        ("keeps the final partial chunk", test_keeps_final_partial_chunk),
        ("exact multiple unchanged", test_exact_multiple_unchanged),
        ("overlap keeps the tail", test_overlap_keeps_tail),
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
      "Join the chunks and compare with the original text \u2014 which characters never appear?",
      "The loop condition stops when a full chunk no longer fits. What happens to the leftover?",
      "Minimal fix: loop while i < len(text), not while i + size <= len(text).",
    ],
  },
  quiz: [
    {
      question: "Why is a fixed-size chunker risky for retrieval?",
      options: [
        "It is too slow",
        "It can cut a sentence in half, so the chunk's embedding is meaningless",
        "It produces too few chunks",
        "It needs a GPU",
      ],
      answer: 1,
      explain: "A chunk that starts mid-sentence has no context; its embedding represents a fragment, not an idea.",
    },
    {
      question: "What does overlap between chunks protect against?",
      options: [
        "Duplicate search results",
        "Answers that straddle a chunk boundary being split across two chunks",
        "Too many chunks",
        "Slow indexing",
      ],
      answer: 1,
      explain: "With overlap, a sentence near a boundary still appears whole in at least one chunk.",
    },
    {
      question: "Recursive chunking tries separators in which order?",
      options: [
        "Spaces, then newlines, then paragraphs",
        "Characters first",
        "Paragraphs, then newlines, then spaces, then characters",
        "Randomly",
      ],
      answer: 2,
      explain: "Coarsest boundary first: keep paragraphs whole, split lines next, words next, characters only as a last resort.",
    },
    {
      question: "Semantic chunking splits where\u2026?",
      options: [
        "The character count hits a limit",
        "The topic changes, measured by sentence-embedding similarity",
        "A paragraph ends",
        "The document has a heading",
      ],
      answer: 1,
      explain: "It cuts where neighbouring sentences stop being similar, so each chunk holds one idea.",
    },
    {
      question: "A chunker drops the last 3 characters of a 103-character document with size 10. What is the most likely bug?",
      options: [
        "Overlap is too large",
        "The loop stops when a full chunk no longer fits, dropping the partial tail",
        "The separator list is wrong",
        "The text was truncated at index time",
      ],
      answer: 1,
      explain: "Looping while i + size <= len(text) never emits the final partial chunk.",
    },
  ],
};
