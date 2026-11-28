import type { DayContent } from "../types";

/**
 * GenAI Interview Day 43 — Timed mock 3: coding drill.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday43: DayContent = {
  day: 43,
  phase: 3,
  kind: "content",
  title: "Timed mock 3: coding drill",
  concept: "45 minutes, rubric",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the editor",
      text: `The interviewer asks: "Write a chunker with overlap, then tell me what breaks when the document is shorter than the chunk." That is mock 3: a coding drill, 45 minutes, one problem, runnable code.

The 45 minutes split three ways: clarify and plan out loud (10 minutes), write the code (25), test it and talk through the edge cases (10). The rubric scores four things: a working solution (40 percent), thinking aloud while you build (25), edge cases handled (20), and clean, readable code (15). Silent correct code scores at most 75. Loud code with a missed edge case can still pass; silent perfect code often does not.

Start by saying the plan before you type: the inputs, the outputs, the edge cases you already see. "Text in, list of chunks out, overlap of 20, and the last chunk is kept even when it is short." That sentence is worth rubric points before a single line runs.`,
      examples: [
        {
          title: "Chunk count for 1000 chars, size 200, overlap 20",
          code: String.raw`import math
text_len = 1000
size = 200
overlap = 20
print(math.ceil((text_len - overlap) / (size - overlap)))`,
          expectedOutput: "6",
        },
        {
          title: "A short document is one chunk",
          code: String.raw`text = "hello"
print([text] if len(text) <= 200 else "more")`,
          expectedOutput: "['hello']",
        },
      ],
    },
    {
      heading: "The follow-ups that test the code",
      text: `The follow-ups in a coding drill are about the edges. "What if the text is empty?" — an empty list, not a crash. "What if the overlap is as big as the chunk?" — a guard, or the loop never advances and the drill hangs. "What if the text is exactly a multiple of the chunk size?" — no empty trailing chunk, and no dropped characters.

Say the edge case before the interviewer asks. After the code runs, walk the tests yourself: "Empty text gives an empty list. A short document gives one chunk. A long document's chunks overlap by exactly 20 characters, and nothing is dropped at the end." That walk-through is the 20 percent for edge cases, and it is also how you catch your own bugs while there is still time to fix them.

If you get stuck, say so and narrow the problem: "The overlap step is wrong; let me trace it on a 10-character string." A stuck candidate who narrows the bug out loud scores better than a stuck candidate who goes quiet.`,
      examples: [
        {
          title: "Overlap means shared characters",
          code: String.raw`chunk1 = "abcdefghij"
chunk2 = "hijklmnop"
print("shared:", chunk1[-3:] == chunk2[:3])`,
          expectedOutput: "shared: True",
        },
      ],
    },
    {
      heading: "The wrong ways to code on the clock",
      text: `The common wrong answers are about silence and speed. "I will code first and explain after" — the interviewer cannot grade thinking they cannot hear, and the 25 percent for thinking aloud is gone. "I will write the clever version" — clever code under time pressure is where the one-subtle-bug lives; the plain loop that you can trace is the right code in a mock. "I will skip the tests to save time" — the last ten minutes are the edge-case points, and skipping them trades 20 percent for nothing.

Another trap: debugging by rewriting. When a test fails, change one thing, rerun, and say what you changed and why. Rewriting the whole function from scratch resets the clock and usually reintroduces the bug somewhere new.

> Why it matters in production: this is the same chunker from the GenAI track's day 11, and the same discipline — plan out loud, handle the last chunk, test the edges — that production code review expects.`,
      examples: [
        {
          title: "The last chunk is kept",
          code: String.raw`text = "abcde"
chunks = [text[i:i + 3] for i in range(0, len(text), 3)]
print(chunks)`,
          expectedOutput: "['abc', 'de']",
        },
      ],
    },
  ],
  challenge: {
    title: "Chunker with overlap",
    prompt: `Implement \`chunk_text(text, size, overlap)\`. Split \`text\` into chunks of at most \`size\` characters, each starting \`size - overlap\` characters after the previous one, so consecutive chunks overlap by \`overlap\` characters. Keep the last partial chunk. Empty text gives an empty list. \`overlap\` must be smaller than \`size\`.

TIMEBOX: 45 minutes for the whole mock; this drill is 25 minutes of it. Self-grade: working code plus the edge cases named out loud is a pass; a chunker that drops the last chunk is a fail.`,
    starter: String.raw`def chunk_text(text, size, overlap):
    """Split text into chunks of at most size characters with the
    given overlap. Keeps the last partial chunk."""
    raise NotImplementedError("chunk_text is not implemented yet")
`,
    solution: String.raw`def chunk_text(text, size, overlap):
    """Split text into chunks of at most size characters with the
    given overlap. Keeps the last partial chunk."""
    if not text:
        return []
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    step = size - overlap
    chunks = []
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks
`,
    tests: String.raw`def test_basic():
    assert chunk_text("abcdefghij", 4, 1) == ["abcd", "defg", "ghij", "j"]


def test_no_overlap():
    assert chunk_text("abcdef", 2, 0) == ["ab", "cd", "ef"]


def test_short_text_is_one_chunk():
    assert chunk_text("hi", 10, 2) == ["hi"]


def test_empty_text():
    assert chunk_text("", 10, 2) == []


def test_exact_multiple_has_no_empty_chunk():
    assert chunk_text("abcd", 2, 0) == ["ab", "cd"]


def test_overlap_too_big():
    try:
        chunk_text("abcdef", 4, 4)
    except ValueError:
        return
    raise AssertionError("should have raised ValueError")


def _run_tests():
    tests = [
        ("basic chunking with overlap", test_basic),
        ("no overlap", test_no_overlap),
        ("short text is one chunk", test_short_text_is_one_chunk),
        ("empty text", test_empty_text),
        ("exact multiple, no empty chunk", test_exact_multiple_has_no_empty_chunk),
        ("overlap too big raises", test_overlap_too_big)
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
      "Each chunk starts step = size - overlap characters after the previous one.",
      "Walk start from 0 while start is less than the text length, appending text[start:start + size].",
      "Minimal fix: guard empty text and overlap >= size, then loop with step = size - overlap, appending each slice.",
    ],
  },
  bugHunt: {
    title: "The chunker that drops the overlap",
    prompt: `This chunker passes the basic tests but its chunks never overlap, so retrieval misses answers that straddle a boundary. The tests below pin down the behaviour. Find the bug and fix it — only the step size is wrong.`,
    starter: String.raw`def chunk_text(text, size, overlap):
    if not text:
        return []
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    chunks = []
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += size
    return chunks
`,
    solution: String.raw`def chunk_text(text, size, overlap):
    if not text:
        return []
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    step = size - overlap
    chunks = []
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks
`,
    tests: String.raw`def test_overlap_is_kept():
    assert chunk_text("abcdefghij", 4, 1) == ["abcd", "defg", "ghij", "j"]


def test_no_overlap_still_works():
    assert chunk_text("abcdef", 2, 0) == ["ab", "cd", "ef"]


def test_short_text():
    assert chunk_text("hi", 10, 2) == ["hi"]


def _run_tests():
    tests = [
        ("overlap is kept", test_overlap_is_kept),
        ("no overlap still works", test_no_overlap_still_works),
        ("short text", test_short_text)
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
      "With size 4 and overlap 1, where should the second chunk start — at 4, or at 3?",
      "The step between chunk starts is size minus overlap, not size.",
      "Minimal fix: step = size - overlap, and advance start by step.",
    ],
  },
  quiz: [
    {
      question: "How does the 45 minutes of mock 3 split?",
      options: [
        "Clarify and plan 10, code 25, test and edge cases 10",
        "Code 45, no planning",
        "Plan 30, code 15",
        "Test 30, code 15",
      ],
      answer: 0,
      explain: "Clarify and plan out loud 10 minutes, write the code 25, test it and talk through edge cases 10.",
    },
    {
      question: "Silent, correct code scores at most what on the rubric?",
      options: [
        "100",
        "75 — thinking aloud is 25 percent",
        "40",
        "90",
      ],
      answer: 1,
      explain: "Thinking aloud is 25 percent. Silent correct code caps at 75, however clean it is.",
    },
    {
      question: "What should you say before you type a single line?",
      options: [
        "The plan: inputs, outputs, and the edge cases you already see",
        "Your salary expectations",
        "The name of the algorithm",
        "Nothing — typing first is faster",
      ],
      answer: 0,
      explain: "Saying the plan out loud earns rubric points before any code runs, and it keeps you from coding the wrong thing.",
    },
    {
      question: "The text is exactly a multiple of the chunk size. What must the chunker NOT do?",
      options: [
        "Return the chunks",
        "Emit an empty trailing chunk, or drop characters",
        "Use overlap",
        "Handle empty text",
      ],
      answer: 1,
      explain: "An exact multiple must give exactly the full chunks — no empty trailing chunk and nothing dropped.",
    },
    {
      question: "A test fails mid-drill. What is the right move?",
      options: [
        "Rewrite the whole function from scratch",
        "Change one thing, rerun, and say what you changed and why",
        "Delete the test",
        "Go silent until it works",
      ],
      answer: 1,
      explain: "One change at a time, said out loud. Rewriting resets the clock and usually reintroduces the bug elsewhere.",
    },
  ],
};
