import type { DayContent } from "../types";

/**
 * Day 13 — Search systems.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday13: DayContent = {
  day: 13,
  phase: 1,
  kind: "content",
  title: "Search systems",
  concept: "Inverted index, ranking basics",
  minutes: 80,
  sections: [
    {
      heading: "The inverted index",
      text: `A search engine does not scan documents. It builds an inverted index: a map from each word to the list of documents containing it. "cat" points to documents 1, 4 and 9; "dog" points to 2 and 4. A query for "cat dog" intersects the two lists and returns document 4.

Building the index costs time once; every query after that is a lookup plus an intersection. That is the whole trick, and it is the same trick behind database indexes and the vector search you built in the GenAI track.`,
      examples: [
        {
          title: "Word to documents",
          code: String.raw`index = {"cat": [1, 4, 9], "dog": [2, 4], "bird": [9]}
print("cat ->", index["cat"])
print("cat AND dog ->", sorted(set(index["cat"]) & set(index["dog"])))`,
          expectedOutput: "cat -> [1, 4, 9]\ncat AND dog -> [4]",
        },
      ],
    },
    {
      heading: "Ranking: TF-IDF in one paragraph",
      text: `Matching is not ranking. Ten documents can contain "cat"; the user wants the best one first. TF-IDF scores a document by term frequency — how often the word appears in the document — times inverse document frequency — how rare the word is across all documents. A word that appears in every document tells you nothing; a rare word tells you a lot.

Modern search adds more signals — popularity, freshness, clicks — but the shape is the same: retrieve candidates with the index, score them, return the top few.`,
      examples: [
        {
          title: "Rare words count more",
          code: String.raw`import math
docs = 1000
print("idf of a word in 500 docs:", round(math.log(docs / 500), 2))
print("idf of a word in 2 docs:", round(math.log(docs / 2), 2))`,
          expectedOutput: "idf of a word in 500 docs: 0.69\nidf of a word in 2 docs: 6.21",
        },
      ],
    },
    {
      heading: "Tokenization, stemming and stop words",
      text: `Before indexing, text is normalized: lowercased, split into tokens, stop words like "the" and "is" dropped, and words stemmed so "running" and "run" match. Each step trades precision for recall, and each one can be wrong: stemming merges words that mean different things, and dropping stop words breaks the query "to be or not to be".

> Why it matters in production: search quality is a product decision dressed as an algorithm. The index, the ranking and the normalization each encode a judgement about what "relevant" means, and the judgement is what users feel.`,
      examples: [
        {
          title: "Normalize before indexing",
          code: String.raw`text = "The Cats are Running"
tokens = text.lower().split()
stop = {"the", "are"}
print([t for t in tokens if t not in stop])`,
          expectedOutput: "['cats', 'running']",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`build_index\` — turn a list of documents into an inverted index.
- \`search\` — intersect the posting lists for a query's words.
- \`tf_idf\` — score one document for one term.`,
      examples: [
        {
          title: "Posting lists intersect",
          code: String.raw`a = {1, 4, 9}
b = {2, 4}
print("documents with both words:", sorted(a & b))`,
          expectedOutput: "documents with both words: [4]",
        },
      ],
    },
  ],
  challenge: {
    title: "Build an inverted index and rank results",
    prompt: `Implement \`build_index\`, \`search\` and \`tf_idf\`. \`build_index(docs)\` takes a list of (doc_id, text) pairs and returns a dict from lowercased word to a sorted list of doc ids containing it; split on whitespace and strip basic punctuation (.,!?). \`search(index, query)\` returns the sorted list of doc ids containing ALL query words. \`tf_idf(term_count, doc_length, docs_with_term, total_docs)\` returns (term_count / doc_length) * log(total_docs / docs_with_term), using math.log; return 0.0 when docs_with_term is 0.`,
    starter: String.raw`import math


def build_index(docs):
    """Word -> sorted list of doc ids containing it."""
    raise NotImplementedError("build_index is not implemented yet")


def search(index, query):
    """Doc ids containing every word in the query."""
    raise NotImplementedError("search is not implemented yet")


def tf_idf(term_count, doc_length, docs_with_term, total_docs):
    """TF-IDF score for one term in one document."""
    raise NotImplementedError("tf_idf is not implemented yet")
`,
    solution: String.raw`import math


def build_index(docs):
    """Word -> sorted list of doc ids containing it."""
    index = {}
    for doc_id, text in docs:
        words = set()
        for raw in text.lower().split():
            word = raw.strip(".,!?")
            if word:
                words.add(word)
        for word in words:
            index.setdefault(word, []).append(doc_id)
    for word in index:
        index[word] = sorted(index[word])
    return index


def search(index, query):
    """Doc ids containing every word in the query."""
    words = [w.strip(".,!?") for w in query.lower().split()]
    words = [w for w in words if w]
    if not words:
        return []
    result = set(index.get(words[0], []))
    for word in words[1:]:
        result &= set(index.get(word, []))
    return sorted(result)


def tf_idf(term_count, doc_length, docs_with_term, total_docs):
    """TF-IDF score for one term in one document."""
    if docs_with_term == 0 or doc_length == 0:
        return 0.0
    return (term_count / doc_length) * math.log(total_docs / docs_with_term)
`,
    tests: String.raw`def test_build_index():
    docs = [(1, "the cat sat"), (2, "the dog ran"), (3, "cat and dog")]
    index = build_index(docs)
    assert index["cat"] == [1, 3]
    assert index["dog"] == [2, 3]
    assert index["the"] == [1, 2]


def test_search():
    index = {"cat": [1, 3], "dog": [2, 3], "the": [1, 2]}
    assert search(index, "cat dog") == [3]
    assert search(index, "cat") == [1, 3]
    assert search(index, "bird") == []
    assert search(index, "CAT") == [1, 3]


def test_tf_idf():
    import math as _m
    assert abs(tf_idf(2, 10, 5, 100) - 0.2 * _m.log(20)) < 1e-9
    assert tf_idf(1, 10, 0, 100) == 0.0

def _run_tests():
    tests = [
        ("build index", test_build_index),
        ("search", test_search),
        ("tf idf", test_tf_idf)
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
      "Lowercase, split, strip punctuation, and record each word once per document.",
      "Search intersects the posting lists; a missing word gives an empty set, so the answer is empty.",
      "Minimal fix: TF is count over length, IDF is log(total / docs with term), multiplied together.",
    ],
  },
  bugHunt: {
    title: "The index that counts a word twice",
    prompt: `A document that repeats "cat" five times ranks far above one that says it once — but the index is supposed to record presence, not frequency. The \`build_index\` below is the suspect. Only \`build_index\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def build_index(docs):
    index = {}
    for doc_id, text in docs:
        for raw in text.lower().split():
            word = raw.strip(".,!?")
            if word:
                index.setdefault(word, []).append(doc_id)
    for word in index:
        index[word] = sorted(index[word])
    return index
`,
    solution: String.raw`def build_index(docs):
    index = {}
    for doc_id, text in docs:
        words = set()
        for raw in text.lower().split():
            word = raw.strip(".,!?")
            if word:
                words.add(word)
        for word in words:
            index.setdefault(word, []).append(doc_id)
    for word in index:
        index[word] = sorted(index[word])
    return index
`,
    tests: String.raw`def test_each_doc_once():
    index = build_index([(1, "cat cat cat"), (2, "cat")])
    assert index["cat"] == [1, 2]


def test_still_indexes():
    index = build_index([(1, "cat dog"), (2, "dog")])
    assert index["dog"] == [1, 2]

def _run_tests():
    tests = [
        ("each doc once", test_each_doc_once),
        ("still indexes", test_still_indexes)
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
      "The same doc id is appended once per occurrence of the word. How many times should a document appear in a posting list?",
      "A posting list records which documents contain the word \u2014 once each. Frequency belongs in the ranking, not the index.",
      "Minimal fix: collect the words of each document into a set first, then append each word once.",
    ],
  },
  quiz: [
    {
      question: "What is an inverted index?",
      options: [
        "A list of documents in order",
        "A map from each word to the documents containing it",
        "A sorted copy of the documents",
        "A cache of queries",
      ],
      answer: 1,
      explain: "The index inverts the document-to-words mapping into word-to-documents, so a query is a lookup, not a scan.",
    },
    {
      question: "A query for 'cat dog' returns which documents?",
      options: [
        "Documents with cat or dog",
        "Documents with both cat and dog",
        "All documents",
        "The first document",
      ],
      answer: 1,
      explain: "An AND query intersects the posting lists; only documents in both lists match.",
    },
    {
      question: "Why does a rare word score higher in TF-IDF?",
      options: [
        "It appears more often",
        "Inverse document frequency: a word in few documents is more discriminating",
        "Rare words are longer",
        "It is a bug",
      ],
      answer: 1,
      explain: "IDF is log(total / docs with term): the rarer the word, the higher the score, because it tells you more.",
    },
    {
      question: "What do stop words do to search?",
      options: [
        "They speed it up",
        "Dropping words like 'the' saves index space but can break queries that need them",
        "They improve ranking",
        "Nothing",
      ],
      answer: 1,
      explain: "Stop-word removal is a trade-off: smaller indexes, but queries built from stop words stop matching.",
    },
    {
      question: "Why does search build the index once instead of scanning per query?",
      options: [
        "Scanning is illegal",
        "One build turns every query into a lookup plus an intersection",
        "Indexes are free",
        "Scanning uses too much memory",
      ],
      answer: 1,
      explain: "The index is built once and reused; each query then costs a few list lookups instead of a full scan.",
    },
  ],
};
