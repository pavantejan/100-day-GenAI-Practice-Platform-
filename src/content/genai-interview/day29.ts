import type { DayContent } from "../types";

/**
 * GenAI Interview Day 29 — Coding: chunker.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday29: DayContent = {
  day: 29,
  phase: 2,
  kind: "content",
  title: "Coding: chunker",
  concept: "Overlap, boundaries, metadata",
  minutes: 80,
  sections: [
    {
      heading: "The drill: chunk text without losing a sentence",
      text: `The interviewer asks you to write a chunker — the most common coding drill in GenAI interviews, because every RAG system has one and most of them have a bug in it. The spec is small: split text into chunks of at most \`size\` characters, with \`overlap\` characters shared between consecutive chunks, and keep metadata saying where each chunk came from.

The metadata is the part candidates forget: each chunk records its document id, its index, and its character offsets (start, end) in the original text. Without offsets, a retrieved chunk cannot say which page it came from, and a citation cannot point at the source. With them, the whole pipeline — retrieval, citation, eval — can trace every answer back to the document.

The invariants the tests will check: the chunks cover the whole text with no gaps, no chunk is longer than \`size\`, consecutive chunks share exactly \`overlap\` characters, and the last chunk is short rather than dropped.`,
      examples: [
        {
          title: "Chunks with metadata",
          code: String.raw`def chunk_document(text, doc_id, size=100, overlap=20):
    chunks = []
    start = 0
    index = 0
    while start < len(text):
        end = min(start + size, len(text))
        chunks.append({"doc": doc_id, "index": index, "start": start, "end": end, "text": text[start:end]})
        if end >= len(text):
            break
        start += size - overlap
        index += 1
    return chunks

for c in chunk_document("abcdefghij" * 3, "doc1", size=10, overlap=2):
    print(c["index"], c["start"], c["end"], repr(c["text"]))`,
          expectedOutput: "0 0 10 'abcdefghij'\n1 8 18 'ijabcdefgh'\n2 16 26 'ghijabcdef'\n3 24 30 'efghij'",
        }
      ],
    },
    {
      heading: "Boundaries are the whole drill",
      text: `Three boundary decisions, and the interviewer will probe each one. **Overlap**: a sentence split across a boundary must appear whole in some chunk — that is what the overlap is for, and the test is a needle placed exactly on a boundary. **The tail**: a text whose length is not a multiple of the chunk size must keep its final partial chunk; dropping it is the classic chunker bug. **Empty and tiny inputs**: empty text gives no chunks, and text shorter than the chunk size gives exactly one.

The follow-up is usually "how would you chunk on sentences instead of characters?" The answer: split into sentences first, then greedily pack sentences into chunks up to the size limit, carrying the last sentence of each chunk into the next as the overlap. Character chunking is the baseline; sentence-aware chunking is the improvement, and naming it shows you know the baseline is not the end of the story.`,
      examples: [
        {
          title: "The needle on a boundary",
          code: String.raw`text = "aaaa" + "NEEDLE" + "bbbb"
chunks = []
start = 0
while start < len(text):
    end = min(start + 8, len(text))
    chunks.append(text[start:end])
    if end >= len(text):
        break
    start += 8 - 2
print(chunks)
print("needle found in chunks:", [i for i, c in enumerate(chunks) if "NEEDLE" in c])`,
          expectedOutput: "['aaaaNEED', 'EDLEbbbb']\nneedle found in chunks: []",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three mistakes that fail the drill:

- **Dropping the tail.** A loop that stops when the next chunk would be partial loses the end of every document. The loop runs while there is text left, not while a full chunk remains.
- **Stepping by the full size.** Advancing by \`size\` instead of \`size - overlap\` leaves gaps — text that appears in no chunk at all. The step is size minus overlap, always.
- **No metadata.** A chunker that returns bare strings cannot support citations, evals or debugging. The offsets are part of the contract, not a nice-to-have.

> Why it matters in production: the chunker is the first stage of the pipeline, and its bugs are silent — a dropped tail or a gap shows up months later as an answer the system "should have known".`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Chunker with overlap and metadata",
    prompt: `Implement \`chunk_document(text, doc_id, size, overlap)\`. Return a list of dicts, each with "doc" (the doc_id), "index" (0-based), "start", "end" and "text". Chunks are at most \`size\` characters; consecutive chunks share \`overlap\` characters; the step between chunk starts is size - overlap; the final chunk may be shorter and is never dropped. Empty text returns []. Clamp overlap to size - 1 when overlap >= size.`,
    starter: String.raw`def chunk_document(text, doc_id, size, overlap):
    """Split text into overlapping chunks with metadata."""
    raise NotImplementedError("chunk_document is not implemented yet")
`,
    solution: String.raw`def chunk_document(text, doc_id, size, overlap):
    """Split text into overlapping chunks with metadata."""
    if not text:
        return []
    if overlap >= size:
        overlap = size - 1
    chunks = []
    start = 0
    index = 0
    while start < len(text):
        end = min(start + size, len(text))
        chunks.append({"doc": doc_id, "index": index, "start": start, "end": end, "text": text[start:end]})
        if end >= len(text):
            break
        start += size - overlap
        index += 1
    return chunks
`,
    tests: String.raw`def test_meta():
    chunks = chunk_document("abcdefghij", "doc1", 4, 1)
    assert chunks[0] == {"doc": "doc1", "index": 0, "start": 0, "end": 4, "text": "abcd"}
    assert chunks[1]["index"] == 1 and chunks[1]["start"] == 3
def test_cover():
    text = "abcdefghijklmnop"
    chunks = chunk_document(text, "d", 5, 2)
    assert chunks[-1]["end"] == len(text)
    assert all(len(c["text"]) <= 5 for c in chunks)
    for prev, nxt in zip(chunks, chunks[1:]):
        assert nxt["start"] == prev["start"] + 3
        assert prev["text"][-2:] == nxt["text"][:2]
def test_tail():
    chunks = chunk_document("abcdefg", "d", 4, 1)
    assert [c["text"] for c in chunks] == ["abcd", "defg"]
def test_edge():
    assert chunk_document("", "d", 4, 1) == []
    assert chunk_document("abc", "d", 10, 2) == [{"doc": "d", "index": 0, "start": 0, "end": 3, "text": "abc"}]
def test_overlap():
    chunks = chunk_document("abcdefghij", "d", 4, 2)
    assert chunks[0]["text"][-2:] == chunks[1]["text"][:2]
def _run_tests():
    tests = [
        ("chunks carry metadata", test_meta),
        ("no gaps and no drops", test_cover),
        ("tail is kept", test_tail),
        ("empty and tiny inputs", test_edge),
        ("overlap is exact", test_overlap),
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
      "Advance the start by size minus overlap, and record start/end for every chunk.",
      "The loop runs while there is text left — a short final chunk is kept, not dropped.",
      "Minimal fix: while start < len(text), take text[start:start+size], store doc/index/start/end, break at the end, else advance by size - overlap.",
    ],
  },
  bugHunt:   {
    title: "The chunker with gaps between chunks",
    prompt: `This chunker loses text: a needle placed between two chunks is never found, because no chunk contains it. The metadata is right and the tail is right — only the step between chunks is wrong. Find the bug and fix it.`,
    starter: String.raw`def chunk_document(text, doc_id, size, overlap):
    if not text:
        return []
    if overlap >= size:
        overlap = size - 1
    chunks = []
    start = 0
    index = 0
    while start < len(text):
        end = min(start + size, len(text))
        chunks.append({"doc": doc_id, "index": index, "start": start, "end": end, "text": text[start:end]})
        if end >= len(text):
            break
        start += size
        index += 1
    return chunks
`,
    solution: String.raw`def chunk_document(text, doc_id, size, overlap):
    if not text:
        return []
    if overlap >= size:
        overlap = size - 1
    chunks = []
    start = 0
    index = 0
    while start < len(text):
        end = min(start + size, len(text))
        chunks.append({"doc": doc_id, "index": index, "start": start, "end": end, "text": text[start:end]})
        if end >= len(text):
            break
        start += size - overlap
        index += 1
    return chunks
`,
    tests: String.raw`def test_overlap():
    chunks = chunk_document("abcdefghij", "d", 4, 2)
    assert chunks[0]["text"][-2:] == chunks[1]["text"][:2]
    assert chunks[1]["start"] == 2
def test_no_gap():
    text = "abcdefghijklmnop"
    chunks = chunk_document(text, "d", 5, 2)
    assert chunks[0]["end"] > chunks[1]["start"]
def test_tail():
    assert [c["text"] for c in chunk_document("abcdefg", "d", 4, 1)] == ["abcd", "defg"]
def _run_tests():
    tests = [
        ("consecutive chunks overlap", test_overlap),
        ("no text is lost", test_no_gap),
        ("tail still kept", test_tail),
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
      "Chunk 0 ends at 4 and chunk 1 starts at 4 — where is the overlap?",
      "The step between chunk starts must be size minus overlap, not size.",
      "Minimal fix: start += size - overlap.",
    ],
  },
  quiz: [
    {
      question: "Why does each chunk need start/end offsets and a document id?",
      options: [
        "For sorting",
        "So a retrieved chunk can cite its source and the pipeline can trace every answer back to the document",
        "To make chunks smaller",
        "Offsets are required by law",
      ],
      answer: 1,
      explain: "Without offsets and a doc id, a chunk cannot support citations, evals or debugging. Metadata is part of the chunker contract.",
    },
    {
      question: "What is the step between consecutive chunk starts?",
      options: [
        "size",
        "size - overlap",
        "overlap",
        "size + overlap",
      ],
      answer: 1,
      explain: "Each chunk starts size - overlap characters after the previous one, so consecutive chunks share exactly overlap characters.",
    },
    {
      question: "A text's length is not a multiple of the chunk size. What must happen?",
      options: [
        "Drop the remainder",
        "Keep the final partial chunk",
        "Pad it with spaces",
        "Raise an error",
      ],
      answer: 1,
      explain: "The tail is real content. A loop that stops when the next chunk would be partial drops the end of every document.",
    },
    {
      question: "How would you improve on character chunking?",
      options: [
        "Bigger chunks",
        "Split into sentences first, then pack sentences into chunks, carrying the last sentence over as overlap",
        "No overlap",
        "Chunk by words only",
      ],
      answer: 1,
      explain: "Sentence-aware chunking avoids splitting sentences mid-thought. Character chunking is the baseline; sentence packing is the improvement.",
    },
    {
      question: "Where do you place a test needle to check the overlap works?",
      options: [
        "At the start of the text",
        "Exactly on a chunk boundary",
        "At the end",
        "Anywhere — position does not matter",
      ],
      answer: 1,
      explain: "A needle on a boundary is only found if the overlap carries it into the next chunk. That is the test the overlap exists for.",
    }
  ],
};
