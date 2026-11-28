import type { DayContent } from "../types";

/**
 * Interview Day 32 — Tries: implement and autocomplete.
 * Verified: the reference solution passes all tests, the buggy version
 * fails two of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday32: DayContent = {
  day: 32,
  phase: 2,
  kind: "content",
  title: "Tries: implement and autocomplete",
  concept: "Implement a trie with prefix search",
  minutes: 80,
  sections: [
    {
      heading: "A trie shares prefixes",
      text: `A trie (pronounced "try") is a tree where each edge is labelled with a character and each node represents the prefix formed by the path from the root. Insert "apple" and "app": they share the nodes for a-p-p, then "apple" continues to l-e while "app" stops. Common prefixes are stored once, which is the whole point.

Each node holds a dictionary of children (character → node) and a flag, \`is_end\`, marking that a word ends here. The root represents the empty string. Insert walks down creating nodes as needed and sets \`is_end\` at the last character. Search walks down and checks two things: the path exists AND the final node has \`is_end\` set. Starts-with walks down and checks only that the path exists.

The cost of insert, search and prefix search is O(L), the length of the word — independent of how many words the trie holds. That is the advantage over a hash set, which is also O(L) per lookup but cannot answer "what words start with this prefix?" at all.`,
      examples: [
        {
          title: "Insert and search",
          code: String.raw`class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def search(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.is_end

trie = Trie()
trie.insert("apple")
trie.insert("app")
print(trie.search("apple"))
print(trie.search("app"))
print(trie.search("apples"))`,
          expectedOutput: "True\nTrue\nFalse",
        },
      ],
    },
    {
      heading: "Prefix search is a walk plus a DFS",
      text: `\`starts_with(prefix)\` is the same walk as search, minus the \`is_end\` check: if the path exists, some word in the trie has that prefix. Autocomplete goes one step further: walk to the prefix node, then DFS from there, collecting every word that ends at or below it.

The DFS collects words by carrying the current prefix along: at each node, if \`is_end\` is set, the accumulated string is a word; then recurse into each child with the character appended. Sorting the results (or iterating children in sorted order) gives deterministic output — a trie that returns completions in dictionary order one run and hash order the next is a bug waiting for a test.

Autocomplete is the interview payoff for the whole data structure: it is the feature a hash set cannot do, and the reason tries exist in search boxes, spell checkers and IP routing tables.`,
      examples: [
        {
          title: "Autocomplete from a prefix",
          code: String.raw`class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True

    def words_with_prefix(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return []
            node = node.children[ch]
        results = []
        def dfs(n, word):
            if n.is_end:
                results.append(word)
            for ch in sorted(n.children):
                dfs(n.children[ch], word + ch)
        dfs(node, prefix)
        return results

trie = Trie()
for w in ["apple", "app", "application", "banana", "band"]:
    trie.insert(w)
print(trie.starts_with("app"))
print(trie.words_with_prefix("app"))
print(trie.words_with_prefix("ban"))
print(trie.words_with_prefix("z"))`,
          expectedOutput: "True\n['app', 'apple', 'application']\n['banana', 'band']\n[]",
        },
      ],
    },
    {
      heading: "The bug is always is_end",
      text: `Nearly every trie bug is about the \`is_end\` flag. Forgetting to set it on insert makes search return False for words that are present. Forgetting to check it in search makes every prefix look like a word — insert "apple" and \`search("app")\` wrongly returns True. That second one is the bug hunt for this day, and it has a name: a trie that leaks prefixes.

The other details: an empty string is a valid word if you insert it (the root itself gets \`is_end\`), and deleting a word means unsetting \`is_end\` — only removing nodes when they have no children left and are not the end of another word. Deletion is rarely asked; know that it exists and move on.

> Why it matters in production: tries back autocomplete, spell correction, prefix routing and dictionary lookups where the query is a prefix. The space cost is one node per distinct prefix, which is why compressed variants (radix trees) exist for large dictionaries — same idea, fewer nodes.`,
      examples: [
        {
          title: "The prefix leak, shown",
          code: String.raw`class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def search_leaky(self, word):
        # Bug: checks only that the path exists, not is_end.
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True

trie = Trie()
trie.insert("apple")
print(trie.search_leaky("app"))  # True — but "app" was never inserted
print(trie.search_leaky("apple"))`,
          expectedOutput: "True\nTrue",
        },
      ],
    },
  ],
  challenge: {
    title: "Implement a trie with prefix search",
    prompt: `Implement the \`Trie\` class with four methods: \`insert(word)\`, \`search(word)\` (True only if the exact word was inserted), \`starts_with(prefix)\` (True if any inserted word has this prefix), and \`words_with_prefix(prefix)\` (a sorted list of all inserted words starting with the prefix). \`search\` must return False for a prefix that was never inserted as a whole word. The tests define \`TrieNode\` for you — use it, and do not redefine it.`,
    starter: String.raw`class Trie:
    """A prefix tree. insert/search/starts_with/words_with_prefix."""

    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        raise NotImplementedError("insert is not implemented yet")

    def search(self, word):
        raise NotImplementedError("search is not implemented yet")

    def starts_with(self, prefix):
        raise NotImplementedError("starts_with is not implemented yet")

    def words_with_prefix(self, prefix):
        raise NotImplementedError("words_with_prefix is not implemented yet")
`,
    solution: String.raw`class Trie:
    """A prefix tree. insert/search/starts_with/words_with_prefix."""

    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def search(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.is_end

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True

    def words_with_prefix(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return []
            node = node.children[ch]
        results = []

        def dfs(n, word):
            if n.is_end:
                results.append(word)
            for ch in sorted(n.children):
                dfs(n.children[ch], word + ch)

        dfs(node, prefix)
        return results
`,
    tests: String.raw`class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False


def _make_trie(words):
    trie = Trie()
    for w in words:
        trie.insert(w)
    return trie


def test_search_present():
    trie = _make_trie(["apple", "app"])
    assert trie.search("apple") is True
    assert trie.search("app") is True


def test_search_prefix_not_word():
    trie = _make_trie(["apple"])
    assert trie.search("app") is False


def test_search_absent():
    trie = _make_trie(["apple"])
    assert trie.search("apples") is False
    assert trie.search("banana") is False


def test_starts_with():
    trie = _make_trie(["apple", "banana"])
    assert trie.starts_with("app") is True
    assert trie.starts_with("ban") is True
    assert trie.starts_with("ora") is False
    assert trie.starts_with("apple") is True


def test_autocomplete():
    trie = _make_trie(["apple", "app", "application", "banana", "band"])
    assert trie.words_with_prefix("app") == ["app", "apple", "application"]
    assert trie.words_with_prefix("ban") == ["banana", "band"]


def test_autocomplete_missing():
    trie = _make_trie(["apple"])
    assert trie.words_with_prefix("z") == []


def test_empty_trie():
    trie = Trie()
    assert trie.search("a") is False
    assert trie.starts_with("a") is False
    assert trie.words_with_prefix("a") == []


def _run_tests():
    tests = [
        ("search finds inserted words", test_search_present),
        ("prefix is not a word", test_search_prefix_not_word),
        ("search misses absent words", test_search_absent),
        ("starts_with", test_starts_with),
        ("autocomplete", test_autocomplete),
        ("autocomplete with no match", test_autocomplete_missing),
        ("empty trie", test_empty_trie),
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
      "Each node needs a children dict and an is_end flag; insert walks down creating nodes and sets is_end at the last character.",
      "search and starts_with share the same walk — search checks is_end at the end, starts_with does not.",
      "Minimal fix: words_with_prefix walks to the prefix node, then DFSes below it collecting words where is_end is set, in sorted order.",
    ],
  },
  bugHunt: {
    title: "The trie that leaks prefixes",
    prompt: `This trie's \`search\` returns True for any prefix of an inserted word, not just for words that were actually inserted. Insert "apple" and it claims "app" is a word. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`class Trie:
    """A prefix tree. insert/search/starts_with/words_with_prefix."""

    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def search(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True

    def words_with_prefix(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return []
            node = node.children[ch]
        results = []

        def dfs(n, word):
            if n.is_end:
                results.append(word)
            for ch in sorted(n.children):
                dfs(n.children[ch], word + ch)

        dfs(node, prefix)
        return results
`,
    solution: String.raw`class Trie:
    """A prefix tree. insert/search/starts_with/words_with_prefix."""

    def __init__(self):
        self.root = TrieNode()

    def search(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.is_end

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True

    def words_with_prefix(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return []
            node = node.children[ch]
        results = []

        def dfs(n, word):
            if n.is_end:
                results.append(word)
            for ch in sorted(n.children):
                dfs(n.children[ch], word + ch)

        dfs(node, prefix)
        return results

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True
`,
    tests: String.raw`class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False


def _make_trie(words):
    trie = Trie()
    for w in words:
        trie.insert(w)
    return trie


def test_search_present():
    trie = _make_trie(["apple", "app"])
    assert trie.search("apple") is True
    assert trie.search("app") is True


def test_search_prefix_not_word():
    trie = _make_trie(["apple"])
    assert trie.search("app") is False


def test_search_longer():
    trie = _make_trie(["apple"])
    assert trie.search("apples") is False


def test_starts_with():
    trie = _make_trie(["apple"])
    assert trie.starts_with("app") is True
    assert trie.starts_with("ora") is False


def test_autocomplete():
    trie = _make_trie(["apple", "app", "application"])
    assert trie.words_with_prefix("app") == ["app", "apple", "application"]


def _run_tests():
    tests = [
        ("search finds inserted words", test_search_present),
        ("prefix is not a word", test_search_prefix_not_word),
        ("search misses longer words", test_search_longer),
        ("starts_with", test_starts_with),
        ("autocomplete", test_autocomplete),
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
      "Trace search('app') after inserting only 'apple': the walk succeeds — so what is the final line actually checking?",
      "Walking to the end of a word proves the word is a prefix of something inserted, not that it was inserted itself.",
      "Minimal fix: return node.is_end instead of True at the end of search.",
    ],
  },
  quiz: [
    {
      question: "What does a trie node's is_end flag mean?",
      options: [
        "The node has no children",
        "A word ends at this node",
        "The node is the root",
        "The word is the longest in the trie",
      ],
      answer: 1,
      explain: "is_end marks that the path from the root to this node spells a complete inserted word, as opposed to merely a prefix of one.",
    },
    {
      question: "What is the time complexity of search in a trie holding n words?",
      options: [
        "O(n)",
        "O(log n)",
        "O(L), where L is the length of the word",
        "O(L log n)",
      ],
      answer: 2,
      explain: "Search walks one node per character of the word. The number of words in the trie does not affect it — only the word length does.",
    },
    {
      question: "Why can a hash set not replace a trie for autocomplete?",
      options: [
        "A hash set is slower",
        "A hash set cannot list words sharing a prefix",
        "A hash set uses more memory",
        "A hash set cannot store strings",
      ],
      answer: 1,
      explain: "A hash set answers exact membership only. A trie organises words by prefix, so all completions of a prefix sit in one subtree.",
    },
    {
      question: "What is the bug in a search that returns True whenever the path exists?",
      options: [
        "It is too slow",
        "It leaks prefixes: it reports prefixes as words even when they were never inserted",
        "It fails on empty strings",
        "It cannot find long words",
      ],
      answer: 1,
      explain: "Path existence only proves the string is a prefix of an inserted word. Without the is_end check, 'app' passes after inserting only 'apple'.",
    },
    {
      question: "How does autocomplete work in a trie?",
      options: [
        "It searches every word in the trie",
        "It walks to the prefix node, then DFSes below it collecting words where is_end is set",
        "It sorts the trie and binary-searches it",
        "It checks each word's first character",
      ],
      answer: 1,
      explain: "All words with a given prefix live in the subtree under the prefix node, so a DFS from there collects exactly the completions.",
    },
  ],
};
