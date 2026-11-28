import type { DayContent } from "./types";

/**
 * Day 11 — Python: testing with pytest (a full test suite for a text chunker).
 * Verified: see scripts/verify-content.mjs.
 */
export const day11: DayContent = {
  day: 11,
  phase: 1,
  kind: "content",
  title: "Python: testing with pytest",
  concept: "A full test suite for a text chunker",
  minutes: 80,
  sections: [
    {
      heading: "Tests are a contract, not a chore",
      text: `A chunker splits text into pieces of a fixed size, with an optional overlap so a sentence is never cut clean in half. It is ten lines of code — and it is exactly the kind of ten lines that breaks silently in production, returning fewer chunks than the document had, or dropping the last paragraph.

A test suite is the contract for that function: it says, in code, what the function must do. When someone changes the chunker later, the tests say whether the contract still holds. The pattern is always the same — arrange, act, assert: set up the inputs, call the function, check the result.

Pytest is the standard Python test runner. You write plain functions whose names start with \`test_\`, use plain \`assert\` statements, and run \`pytest\` — it finds the functions, runs them, and reports which passed. The browser runner here has no pytest installed, so this day builds the same shape with plain asserts and a tiny runner: the discipline is identical, only the runner differs.`,
      examples: [
        {
          title: "Chunk a sentence",
          code: String.raw`def chunk_text(text, size, overlap=0):
    if size <= 0:
        raise ValueError("size must be positive")
    if overlap < 0 or overlap >= size:
        raise ValueError("overlap must be in [0, size)")
    if not text:
        return []
    chunks = []
    step = size - overlap
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks

print(chunk_text("The quick brown fox jumps", 10, 0))
print(chunk_text("The quick brown fox jumps", 10, 3))`,
          expectedOutput: "['The quick ', 'brown fox ', 'jumps']\n['The quick ', 'ck brown f', 'n fox jump', 'umps']",
        },
        {
          title: "Arrange, act, assert",
          code: String.raw`def chunk_text(text, size, overlap=0):
    if size <= 0:
        raise ValueError("size must be positive")
    if overlap < 0 or overlap >= size:
        raise ValueError("overlap must be in [0, size)")
    if not text:
        return []
    chunks = []
    step = size - overlap
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks

# Arrange: the inputs. Act: call the function. Assert: check the result.
result = chunk_text("abcdefghij", 4, 0)
assert result == ["abcd", "efgh", "ij"], result
print("PASS: basic split")`,
          expectedOutput: "PASS: basic split",
        },
      ],
    },
    {
      heading: "Edge cases are where chunkers break",
      text: `The happy path is easy. The bugs live at the edges, and a good suite tests the edges first:

- Empty text should return an empty list, not crash and not return one empty chunk.
- Text shorter than the chunk size should return one chunk, the whole text.
- Text exactly a multiple of the chunk size should not produce a trailing empty chunk.
- Overlap must be smaller than the chunk size — an overlap equal to the size would never advance, an infinite loop.
- Bad inputs (size zero, negative overlap) should fail loudly with a clear error, not silently return nonsense.

> Why it matters in production: a chunker that drops the last partial chunk silently loses the end of every document. A retrieval system built on it answers "I don't know" for anything in the final paragraph, and nobody notices for weeks, because the system still returns answers for everything else.`,
      examples: [
        {
          title: "The edges, one by one",
          code: String.raw`def chunk_text(text, size, overlap=0):
    if size <= 0:
        raise ValueError("size must be positive")
    if overlap < 0 or overlap >= size:
        raise ValueError("overlap must be in [0, size)")
    if not text:
        return []
    chunks = []
    step = size - overlap
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks

print(chunk_text("", 4, 0))
print(chunk_text("abc", 10, 0))
print(chunk_text("abcdefgh", 4, 0))
print(chunk_text("abcdefgh", 4, 2))`,
          expectedOutput: "[]\n['abc']\n['abcd', 'efgh']\n['abcd', 'cdef', 'efgh', 'gh']",
        },
      ],
    },
    {
      heading: "Structure the suite like pytest",
      text: `A pytest file has three habits worth copying even without pytest:

1. One test function per behaviour, named after what it checks: \`test_empty_text\`, \`test_overlap\`, not \`test_1\` and \`test_2\`. When one fails, the name tells you what broke.
2. Parametrize the repetitive cases: instead of five near-identical functions, loop over a table of (input, expected) pairs. Pytest calls this \`@pytest.mark.parametrize\`; a plain loop over the same table is the same idea.
3. Fixtures for shared setup: a helper that builds the same sample document for every test, so each test starts from identical input. If the sample changes, it changes in one place.

A test that never fails is useless, and a test that fails for the wrong reason is worse than useless. Run the suite against a deliberately broken chunker — the bug hunt below — and check that the right tests go red. That is how you know the suite actually guards the contract.`,
      examples: [
        {
          title: "A tiny test runner",
          code: String.raw`def chunk_text(text, size, overlap=0):
    if size <= 0:
        raise ValueError("size must be positive")
    if overlap < 0 or overlap >= size:
        raise ValueError("overlap must be in [0, size)")
    if not text:
        return []
    chunks = []
    step = size - overlap
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks

def test_basic():
    assert chunk_text("abcdefghij", 4, 0) == ["abcd", "efgh", "ij"]

def test_empty():
    assert chunk_text("", 4, 0) == []

# A table of cases, like pytest parametrize.
cases = [
    ("abcdefgh", 4, 0, ["abcd", "efgh"]),
    ("abcdefgh", 4, 2, ["abcd", "cdef", "efgh", "gh"]),
    ("abc", 10, 0, ["abc"]),
]

passed = 0
for name, fn in [("basic split", test_basic), ("empty text", test_empty)]:
    try:
        fn()
        print("PASS:", name)
        passed += 1
    except Exception as e:
        print("FAIL:", name, "-", e)
for text, size, overlap, expected in cases:
    try:
        assert chunk_text(text, size, overlap) == expected
        print("PASS: case", repr(text), size, overlap)
        passed += 1
    except Exception as e:
        print("FAIL: case", repr(text), "-", e)
print("RESULT:", passed, "/", 5, "passed")`,
          expectedOutput: "PASS: basic split\nPASS: empty text\nPASS: case 'abcdefgh' 4 0\nPASS: case 'abcdefgh' 4 2\nPASS: case 'abc' 10 0\nRESULT: 5 / 5 passed",
        },
      ],
    },
  ],
  challenge: {
    title: "A full test suite for a text chunker",
    prompt: `Implement \`chunk_text(text, size, overlap=0)\` so the whole suite below passes. Rules: \`size\` must be positive and \`overlap\` must satisfy \`0 <= overlap < size\`, or raise \`ValueError\`. Empty text returns \`[]\`. Chunks advance by \`size - overlap\` characters, and the final chunk may be shorter than \`size\` — it must still be returned.`,
    starter: String.raw`def chunk_text(text, size, overlap=0):
    """Split text into chunks of at most size characters.
    Consecutive chunks overlap by overlap characters.
    Raises ValueError for size <= 0 or overlap outside [0, size).
    Empty text returns []."""
    raise NotImplementedError("chunk_text is not implemented yet")
`,
    solution: String.raw`def chunk_text(text, size, overlap=0):
    """Split text into chunks of at most size characters.
    Consecutive chunks overlap by overlap characters.
    Raises ValueError for size <= 0 or overlap outside [0, size).
    Empty text returns []."""
    if size <= 0:
        raise ValueError("size must be positive")
    if overlap < 0 or overlap >= size:
        raise ValueError("overlap must be in [0, size)")
    if not text:
        return []
    chunks = []
    step = size - overlap
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks
`,
    tests: String.raw`def test_basic():
    assert chunk_text("abcdefghij", 4, 0) == ["abcd", "efgh", "ij"]


def test_overlap():
    assert chunk_text("abcdefgh", 4, 2) == ["abcd", "cdef", "efgh", "gh"]


def test_short_text():
    assert chunk_text("abc", 10, 0) == ["abc"]


def test_empty():
    assert chunk_text("", 4, 0) == []


def test_exact_multiple():
    assert chunk_text("abcdefgh", 4, 0) == ["abcd", "efgh"]


def test_overlap_one():
    assert chunk_text("aaaaaa", 3, 1) == ["aaa", "aaa", "aa"]


def test_bad_size():
    try:
        chunk_text("abc", 0, 0)
    except ValueError:
        return
    raise AssertionError("size 0 should raise ValueError")


def test_bad_overlap():
    try:
        chunk_text("abc", 4, 4)
    except ValueError:
        return
    raise AssertionError("overlap == size should raise ValueError")


def _run_tests():
    tests = [
        ("basic split", test_basic),
        ("overlap keeps context", test_overlap),
        ("short text is one chunk", test_short_text),
        ("empty text", test_empty),
        ("exact multiple has no empty tail", test_exact_multiple),
        ("overlap of one", test_overlap_one),
        ("size zero raises", test_bad_size),
        ("overlap equal to size raises", test_bad_overlap),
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
      "The step between chunk starts is size - overlap, not size — and the loop must run while start is still inside the text.",
      "Validate the arguments first: size <= 0 and overlap outside [0, size) both raise ValueError, and empty text returns [] before any looping.",
      "Minimal fix: check the arguments, then walk start from 0 while start < len(text), appending text[start:start + size] and advancing start by size - overlap.",
    ],
  },
  bugHunt: {
    title: "The chunker that drops the last paragraph",
    prompt: `This chunker passed the demo and broke in production: documents lost their final paragraph. The tests below pin down the behaviour. Find the bug and fix it — only the loop condition is wrong; everything else is fine.`,
    starter: String.raw`def chunk_text(text, size, overlap=0):
    if size <= 0:
        raise ValueError("size must be positive")
    if overlap < 0 or overlap >= size:
        raise ValueError("overlap must be in [0, size)")
    if not text:
        return []
    chunks = []
    step = size - overlap
    start = 0
    while start + size <= len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks
`,
    solution: String.raw`def chunk_text(text, size, overlap=0):
    if size <= 0:
        raise ValueError("size must be positive")
    if overlap < 0 or overlap >= size:
        raise ValueError("overlap must be in [0, size)")
    if not text:
        return []
    chunks = []
    step = size - overlap
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += step
    return chunks
`,
    tests: String.raw`def test_final_partial_chunk():
    assert chunk_text("abcdefghij", 4, 0) == ["abcd", "efgh", "ij"]


def test_short_text():
    assert chunk_text("abc", 10, 0) == ["abc"]


def test_exact_multiple():
    assert chunk_text("abcdefgh", 4, 0) == ["abcd", "efgh"]


def _run_tests():
    tests = [
        ("final partial chunk is kept", test_final_partial_chunk),
        ("short text is one chunk", test_short_text),
        ("exact multiple has no empty tail", test_exact_multiple),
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
      "Trace it on 'abcdefghij' with size 4: which start values does the loop reach, and which chunk never gets appended?",
      "The condition asks whether a full chunk fits. The last chunk is allowed to be short — the loop should ask whether any text remains.",
      "Minimal fix: change the loop condition to start < len(text).",
    ],
  },
  quiz: [
    {
      question: "What does arrange-act-assert mean in a test?",
      options: [
        "Arrange the imports, act on the module, assert the file exists",
        "Set up inputs, call the function, check the result",
        "Arrange test files alphabetically, act in order, assert coverage is 100%",
        "Assert first, then arrange the fix, then act on the bug",
      ],
      answer: 1,
      explain: "Arrange sets up the inputs, act calls the function under test, assert checks the result matches what the contract promises.",
    },
    {
      question: "Why should a chunker test include text shorter than the chunk size?",
      options: [
        "Short texts are the most common input in production",
        "The final partial chunk is the classic place a chunker silently drops content",
        "Pytest requires a short-text test in every suite",
        "Short texts run faster, so the suite stays quick",
      ],
      answer: 1,
      explain: "Edge cases are where chunkers break: a loop that only emits full chunks drops the last partial chunk, losing the end of the document.",
    },
    {
      question: "What is the point of running the test suite against a deliberately broken chunker?",
      options: [
        "To measure how fast the tests run",
        "To prove the tests actually catch the bug — a suite that never fails guards nothing",
        "To find out which test is the slowest",
        "To check that pytest is installed correctly",
      ],
      answer: 1,
      explain: "A test that never fails is useless. Mutating the code and watching the right tests go red proves the suite guards the contract.",
    },
    {
      question: "In pytest, what does @pytest.mark.parametrize do?",
      options: [
        "It runs the same test body over a table of inputs and expected outputs",
        "It measures how long each test takes",
        "It skips tests that need network access",
        "It generates random inputs for the test",
      ],
      answer: 0,
      explain: "Parametrize runs one test function once per row of a table, so five near-identical cases become one function and a list of cases.",
    },
    {
      question: "chunk_text('abcdefgh', 4, 2) should return which list?",
      options: [
        "['abcd', 'efgh']",
        "['abcd', 'cdef', 'efgh']",
        "['abcd', 'cdef', 'efgh', 'gh']",
        "['ab', 'cd', 'ef', 'gh']",
      ],
      answer: 2,
      explain: "With size 4 and overlap 2 the step is 2, so starts are 0, 2, 4, 6 — and the final short chunk 'gh' is still returned.",
    },
  ],
};
