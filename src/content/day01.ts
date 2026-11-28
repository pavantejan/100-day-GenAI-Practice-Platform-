import type { DayContent } from "./types";

/**
 * Day 1 — How tokenization works (BPE).
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of three bug-hunt tests (see scripts/verify-content.mjs).
 */
export const day01: DayContent = {
  day: 1,
  phase: 1,
  kind: "content",
  title: "How tokenization works",
  concept: "BPE tokenizer from scratch",
  minutes: 80,
  sections: [
    {
      heading: "Models read numbers, not text",
      text: `A language model never sees text. It sees a list of integers — token ids — and it predicts the next one. Everything you pay for and everything that fits in the context window is counted in those ids, not in characters or words.

So the first thing a model does to your text, the tokenizer, decides your bill and your context budget. Before any of that, text is just bytes: every character becomes its byte values.`,
      examples: [
        {
          title: "Text to bytes",
          code: String.raw`word = "hi"
print(list(word.encode()))
print(list("token".encode()))`,
          expectedOutput: "[104, 105]\n[116, 111, 107, 101, 110]",
        },
        {
          title: "A leading space changes the bytes",
          code: String.raw`print(list("token".encode()))
print(list(" token".encode()))
print(" token".encode() == "token".encode())`,
          expectedOutput: "[116, 111, 107, 101, 110]\n[32, 116, 111, 107, 101, 110]\nFalse",
        },
      ],
    },
    {
      heading: "Byte pair encoding",
      text: `BPE is the tokenizer behind GPT models, and the idea is small enough to build in one sitting:

1. Start with bytes. Every character becomes its byte values, so the starting vocabulary is 256 ids.
2. Count adjacent pairs. Find the pair that occurs most often.
3. Merge it. Give the pair a new id and replace every occurrence.
4. Repeat. Each merge adds one id to the vocabulary.

After \`num_merges\` merges, the vocabulary is \`256 + num_merges\` ids. Frequent words and word parts — " the", "ing", "tion" — become single tokens, because they kept winning the merge. Rare strings stay split into bytes.`,
      examples: [
        {
          title: "Count the pairs",
          code: String.raw`ids = [97, 97, 98, 97, 97]
counts = {}
for i in range(len(ids) - 1):
    pair = (ids[i], ids[i + 1])
    counts[pair] = counts.get(pair, 0) + 1
print(counts)
print("most frequent:", max(counts, key=counts.get))`,
          expectedOutput: "{(97, 97): 2, (97, 98): 1, (98, 97): 1}\nmost frequent: (97, 97)",
        },
        {
          title: "Merge one pair",
          code: String.raw`def merge_pair(ids, pair, new_id):
    out = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and (ids[i], ids[i + 1]) == pair:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out

print(merge_pair([97, 97, 98, 97, 97], (97, 97), 256))`,
          expectedOutput: "[256, 98, 256]",
        },
      ],
    },
    {
      heading: "Why the merges matter",
      text: `The merges are learned from training text, so they carry the training data's language with them. English text compresses well: roughly 4 characters per token. A language that was rare in training splits into many more tokens per word, which means the same idea costs more and fills the context window faster. Two prompts with the same word count can cost very different amounts.

Tokenizers also split in places that surprise people. "unhappiness" is not one token; it is pieces like "un", "happ" and "iness".`,
      examples: [
        {
          title: "Encode with two merges",
          code: String.raw`def merge_pair(ids, pair, new_id):
    out = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and (ids[i], ids[i + 1]) == pair:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out

merges = {(97, 97): 256, (97, 98): 257}
ids = list("aaab".encode())
for pair, new_id in merges.items():
    ids = merge_pair(ids, pair, new_id)
print(ids)
print("4 characters became", len(ids), "tokens")`,
          expectedOutput: "[256, 257]\n4 characters became 2 tokens",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Five small functions, each one doing one job:

- \`most_frequent_pair\` — scan the ids, count adjacent pairs, return the most frequent one. Ties break by first occurrence, so training is deterministic.
- \`merge_pair\` — walk the list once, replacing every occurrence of the pair with the new id.
- \`train_bpe\` — repeat: find the pair, assign the next id, merge.
- \`encode\` — start from bytes and apply the learned merges in order.
- \`decode\` — rebuild the bytes from the ids and decode to text.

> Why it matters in production: before any LLM call, count the tokens. A cost estimator, a context budget and a truncation rule all need token counts, not character counts. Cutting a document at 16,000 characters to fit a 4,000-token window is wrong in both directions — you can cut mid-token and still overflow the window.`,
      examples: [
        {
          title: "Find the most frequent pair",
          code: String.raw`def most_frequent_pair(ids):
    if len(ids) < 2:
        return None
    counts = {}
    order = []
    for i in range(len(ids) - 1):
        pair = (ids[i], ids[i + 1])
        if pair not in counts:
            counts[pair] = 0
            order.append(pair)
        counts[pair] += 1
    best = order[0]
    for pair in order[1:]:
        if counts[pair] > counts[best]:
            best = pair
    return best

print(most_frequent_pair([97, 97, 98, 97, 97]))
print(most_frequent_pair([65]))`,
          expectedOutput: "(97, 97)\nNone",
        },
      ],
    },
  ],
  challenge: {
    title: "Implement a toy BPE tokenizer",
    prompt: `Implement the five functions below. The tests check each one against a fixed corpus, so tie-breaking matters: when two pairs are equally frequent, \`most_frequent_pair\` returns the one that appears first.`,
    starter: String.raw`def most_frequent_pair(ids):
    """Return the most frequent adjacent pair in ids.
    Ties break by first occurrence. Return None if there is no pair."""
    raise NotImplementedError("most_frequent_pair is not implemented yet")


def merge_pair(ids, pair, new_id):
    """Return a new list with every occurrence of pair replaced by new_id.
    Matches never overlap: after a merge, continue after the new id."""
    raise NotImplementedError("merge_pair is not implemented yet")


def train_bpe(text, num_merges):
    """Learn merges from text. Returns a dict mapping pair -> new id.
    Starts from the UTF-8 bytes of text; new ids start at 256.
    Stops early when the ids contain no pair."""
    raise NotImplementedError("train_bpe is not implemented yet")


def encode(text, merges):
    """Encode text with learned merges. Applies merges in the order
    they were learned (dict insertion order)."""
    raise NotImplementedError("encode is not implemented yet")


def decode(ids, merges):
    """Decode ids back to text using the learned merges."""
    raise NotImplementedError("decode is not implemented yet")
`,
    solution: String.raw`def most_frequent_pair(ids):
    """Return the most frequent adjacent pair in ids.
    Ties break by first occurrence. Return None if there is no pair."""
    if len(ids) < 2:
        return None
    counts = {}
    order = []
    for i in range(len(ids) - 1):
        pair = (ids[i], ids[i + 1])
        if pair not in counts:
            counts[pair] = 0
            order.append(pair)
        counts[pair] += 1
    best = order[0]
    for pair in order[1:]:
        if counts[pair] > counts[best]:
            best = pair
    return best


def merge_pair(ids, pair, new_id):
    """Return a new list with every occurrence of pair replaced by new_id.
    Matches never overlap: after a merge, continue after the new id."""
    out = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and (ids[i], ids[i + 1]) == pair:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out


def train_bpe(text, num_merges):
    """Learn merges from text. Returns a dict mapping pair -> new id.
    Starts from the UTF-8 bytes of text; new ids start at 256.
    Stops early when the ids contain no pair."""
    ids = list(text.encode())
    merges = {}
    next_id = 256
    for _ in range(num_merges):
        pair = most_frequent_pair(ids)
        if pair is None:
            break
        merges[pair] = next_id
        ids = merge_pair(ids, pair, next_id)
        next_id += 1
    return merges


def encode(text, merges):
    """Encode text with learned merges. Applies merges in the order
    they were learned (dict insertion order)."""
    ids = list(text.encode())
    for pair, new_id in merges.items():
        ids = merge_pair(ids, pair, new_id)
    return ids


def decode(ids, merges):
    """Decode ids back to text using the learned merges."""
    vocab = {i: bytes([i]) for i in range(256)}
    for (a, b), new_id in merges.items():
        vocab[new_id] = vocab[a] + vocab[b]
    return b"".join(vocab[i] for i in ids).decode()
`,
    tests: String.raw`def test_most_frequent_pair():
    assert most_frequent_pair([97, 97, 98, 97, 97]) == (97, 97)
    assert most_frequent_pair([65]) is None
    assert most_frequent_pair([]) is None
    # Tie: (1, 2) and (2, 3) both appear twice; first occurrence wins.
    assert most_frequent_pair([1, 2, 3, 1, 2, 3]) == (1, 2)


def test_merge_pair():
    assert merge_pair([97, 97, 98, 97, 97], (97, 97), 256) == [256, 98, 256]
    assert merge_pair([1, 2, 3], (9, 9), 256) == [1, 2, 3]
    # Overlapping matches never overlap: [97, 97, 97] -> [256, 97].
    assert merge_pair([97, 97, 97], (97, 97), 256) == [256, 97]


def test_train():
    merges = train_bpe("aaabdaaabac", 2)
    assert merges == {(97, 97): 256, (256, 97): 257}


def test_encode():
    merges = {(97, 97): 256, (97, 98): 257}
    assert encode("aaabdaaabac", merges) == [256, 257, 100, 256, 257, 97, 99]


def test_decode():
    merges = train_bpe("aaabdaaabac", 3)
    assert decode(encode("aaabdaaabac", merges), merges) == "aaabdaaabac"
    assert decode(encode("hello world", merges), merges) == "hello world"


def test_train_exhausted():
    # "ab" has one pair; after merging it there is nothing left to merge.
    assert len(train_bpe("ab", 10)) == 1


def _run_tests():
    tests = [
        ("most frequent pair", test_most_frequent_pair),
        ("merge replaces every occurrence", test_merge_pair),
        ("train finds the first two merges", test_train),
        ("encode applies merges in order", test_encode),
        ("decode round-trips", test_decode),
        ("train stops when the text is exhausted", test_train_exhausted),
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
      "Count adjacent pairs first — the merge step only needs the most frequent one.",
      "Work on integer ids, not characters: start from list(text.encode()), merge pairs of ids, and keep a dict from pair to new id.",
      "Minimal fix: most_frequent_pair scans all adjacent pairs and keeps the one with the highest count; merge_pair walks the list once, replacing each match and advancing by 2, otherwise advancing by 1.",
    ],
  },
  bugHunt: {
    title: "The tokenizer that drops letters",
    prompt: `This merge step worked in a demo and broke in production: encoding sometimes drops letters. The tests below pin down the behaviour. Find the bug and fix it — only \`merge_pair\` is wrong; the rest of the tokenizer is fine.`,
    starter: String.raw`def merge_pair(ids, pair, new_id):
    out = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and (ids[i], ids[i + 1]) == pair:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 2
    return out
`,
    solution: String.raw`def merge_pair(ids, pair, new_id):
    out = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and (ids[i], ids[i + 1]) == pair:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out
`,
    tests: String.raw`def test_merge_keeps_everything():
    assert merge_pair([98, 97, 98, 97, 98], (97, 98), 256) == [98, 256, 256]


def test_merge_at_the_start():
    assert merge_pair([97, 98, 99], (97, 98), 256) == [256, 99]


def test_no_match_keeps_the_list():
    assert merge_pair([1, 2, 3, 4], (9, 9), 256) == [1, 2, 3, 4]


def _run_tests():
    tests = [
        ("merge keeps every element", test_merge_keeps_everything),
        ("merge at the start", test_merge_at_the_start),
        ("no match keeps the list", test_no_match_keeps_the_list),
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
      "Run the failing test by hand on paper: trace merge_pair on [98, 97, 98] and watch which elements reach the output.",
      "The loop advances by 2 in both branches. One of them should advance by 1.",
      "Minimal fix: in the else branch, advance i by 1, not 2.",
    ],
  },
  quiz: [
    {
      question: "What does BPE start from before any merges happen?",
      options: [
        "Whole words from a dictionary",
        "Single bytes, a vocabulary of 256 ids",
        "Word pieces chosen by a linguist",
        "Characters of the alphabet",
      ],
      answer: 1,
      explain: "BPE starts from the UTF-8 bytes of the text, so the starting vocabulary is the 256 byte values.",
    },
    {
      question: "What decides which pair merges next during training?",
      options: [
        "The pair that appears first in the text",
        "The pair with the longest byte length",
        "The most frequent adjacent pair",
        "A random pair, for robustness",
      ],
      answer: 2,
      explain: "Each merge takes the most frequent adjacent pair in the current ids.",
    },
    {
      question: "After 500 merges, how big is the vocabulary?",
      options: ["500", "256", "756", "It depends on the text length"],
      answer: 2,
      explain: "256 byte values plus one new id per merge: 256 + 500 = 756.",
    },
    {
      question:
        "Two prompts have the same word count, but one costs twice as much in tokens. What is the most likely reason?",
      options: [
        "The model charges per word in some languages",
        "One language splits into more tokens per word, because its merges were rarer in training",
        "Token counts are random per request",
        "Longer words always cost more, whatever the language",
      ],
      answer: 1,
      explain:
        "Token counts depend on the merges learned in training. Text in a language that was rare in training splits into many more tokens per word.",
    },
    {
      question:
        "You need a long document to fit a 4,000-token context window, so you cut it at 16,000 characters. What breaks?",
      options: [
        "Nothing — 4 characters are always 1 token",
        "You may cut mid-token and still overflow the window, because characters are not tokens",
        "The model refuses text cut by characters",
        "The document becomes cheaper but less accurate",
      ],
      answer: 1,
      explain:
        "Characters are not tokens. Count tokens with the tokenizer, and truncate by token ids, not by character length.",
    },
  ],
};
