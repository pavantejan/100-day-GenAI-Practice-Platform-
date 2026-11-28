import type { DayContent } from "../types";

/**
 * GenAI Interview Day 30 — Coding: BM25 from scratch.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday30: DayContent = {
  day: 30,
  phase: 2,
  kind: "content",
  title: "Coding: BM25 from scratch",
  concept: "Rank by term statistics",
  minutes: 80,
  sections: [
    {
      heading: "The drill: BM25 from scratch",
      text: `The interviewer asks you to rank documents by term statistics — BM25, the keyword ranker that still powers the keyword half of every hybrid search. The formula has three ideas, and the interview is won by saying all three before writing code.

**Term frequency saturates.** A term appearing twice matters more than appearing once, but twenty times is barely more than twice. BM25 divides the count by itself plus a constant, so the gain flattens out — stuffing a keyword does not win.

**Rare terms matter more.** A term in one document of a thousand is strong evidence; a term in every document is none. The inverse document frequency (IDF) weights each term by how rare it is across the corpus.

**Length is normalised.** A long document contains more words by accident, so its term counts are divided by its length relative to the average. Without that, the longest document wins every query.`,
      examples: [
        {
          title: "IDF: rare terms weigh more",
          code: String.raw`import math

def idf(n_docs, docs_with_term):
    return math.log(1 + (n_docs - docs_with_term + 0.5) / (docs_with_term + 0.5))

print("term in 1 of 1000 docs:", round(idf(1000, 1), 2))
print("term in 500 of 1000 docs:", round(idf(1000, 500), 2))
print("term in all 1000 docs:", round(idf(1000, 1000), 2))`,
          expectedOutput: "term in 1 of 1000 docs: 6.5\nterm in 500 of 1000 docs: 0.69\nterm in all 1000 docs: 0.0",
        }
      ],
    },
    {
      heading: "The formula, one piece at a time",
      text: `For one query term in one document, the BM25 contribution is: \`idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * doc_len / avg_len))\`, with k1 = 1.5 and b = 0.75 as the usual constants. The document's score is the sum over the query terms.

Read it as three multiplications: IDF says how much the term is worth, the TF fraction says how much of that worth the document earns (saturating), and the length term says how much to discount a long document. A term the document does not contain contributes zero — there is no partial credit for almost matching.

The follow-up is usually "when would you use BM25 instead of vectors?" The answer is exactness: product codes, names, numbers, error strings. And "why both?" Because real questions mix meaning and exact tokens, and hybrid search fuses the two rankings (day 9).`,
      examples: [
        {
          title: "Saturation: twenty is barely more than two",
          code: String.raw`def tf_part(tf, k1=1.5):
    return tf * (k1 + 1) / (tf + k1)

for tf in [1, 2, 5, 20]:
    print("tf =", tf, "->", round(tf_part(tf), 2))`,
          expectedOutput: "tf = 1 -> 1.0\ntf = 2 -> 1.43\ntf = 5 -> 1.92\ntf = 20 -> 2.33",
        }
      ],
    },
    {
      heading: "The common wrong answers",
      text: `Three mistakes that fail the drill:

- **Raw term counts.** Scoring by raw counts lets a document win by repeating a word twenty times. Saturation is the point of BM25 — without it, you have built TF, not BM25.
- **No IDF.** Without IDF, a word in every document counts as much as a word in one. The ranking becomes a word-count contest, and the common words win.
- **No length normalisation.** Without it, the longest document wins every query, because it contains the most words of every kind. Length normalisation is what makes the comparison fair.

> Why it matters in production: BM25 is the keyword half of hybrid search. A broken BM25 means the exact-token questions — order numbers, names, codes — return the wrong documents.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "BM25 ranking from scratch",
    prompt: `Implement \`bm25_idf(n_docs, docs_with_term)\`, \`bm25_term(tf, doc_len, avg_len, idf, k1=1.5, b=0.75)\` and \`rank(query, docs)\`. idf = ln(1 + (N - df + 0.5) / (df + 0.5)). A term's contribution is idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * doc_len / avg_len)). \`docs\` is a list of strings; \`rank\` returns document indices best first, scoring each doc by the sum over query terms (lowercased, split on whitespace). Ties go to the lower index.`,
    starter: String.raw`import math


def bm25_idf(n_docs, docs_with_term):
    """Inverse document frequency for a term."""
    raise NotImplementedError("bm25_idf is not implemented yet")


def bm25_term(tf, doc_len, avg_len, idf, k1=1.5, b=0.75):
    """BM25 contribution of one term in one document."""
    raise NotImplementedError("bm25_term is not implemented yet")


def rank(query, docs):
    """Document indices ranked by BM25 score, best first."""
    raise NotImplementedError("rank is not implemented yet")
`,
    solution: String.raw`import math


def bm25_idf(n_docs, docs_with_term):
    """Inverse document frequency for a term."""
    return math.log(1 + (n_docs - docs_with_term + 0.5) / (docs_with_term + 0.5))


def bm25_term(tf, doc_len, avg_len, idf, k1=1.5, b=0.75):
    """BM25 contribution of one term in one document."""
    if tf == 0:
        return 0.0
    return idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * doc_len / avg_len))


def rank(query, docs):
    """Document indices ranked by BM25 score, best first."""
    terms = query.lower().split()
    doc_terms = [doc.lower().split() for doc in docs]
    avg_len = sum(len(d) for d in doc_terms) / len(doc_terms) if doc_terms else 0
    scores = []
    for i, words in enumerate(doc_terms):
        total = 0.0
        for term in terms:
            df = sum(1 for d in doc_terms if term in d)
            total += bm25_term(words.count(term), len(words), avg_len, bm25_idf(len(docs), df))
        scores.append((total, i))
    scores.sort(key=lambda s: (-s[0], s[1]))
    return [i for _, i in scores]
`,
    tests: String.raw`def test_idf():
    assert bm25_idf(1000, 1) > bm25_idf(1000, 500) > bm25_idf(1000, 1000)
    assert bm25_idf(1000, 1000) > 0
def test_saturation():
    one = bm25_term(1, 10, 10, 1.0)
    two = bm25_term(2, 10, 10, 1.0)
    twenty = bm25_term(20, 10, 10, 1.0)
    assert one < two < twenty
    assert twenty < 2 * two
def test_absent():
    assert bm25_term(0, 10, 10, 2.0) == 0.0
def test_rank():
    docs = ["refund policy for returns", "shipping times and costs", "return and refund policy"]
    assert rank("refund", docs)[0] in (0, 2)
    assert rank("shipping", docs)[0] == 1
def test_length():
    docs = ["refund", "refund " + "filler " * 100]
    assert rank("refund", docs)[0] == 0
def _run_tests():
    tests = [
        ("idf rewards rare terms", test_idf),
        ("tf saturates", test_saturation),
        ("absent term scores zero", test_absent),
        ("rank puts the matching doc first", test_rank),
        ("long documents are discounted", test_length),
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
      "IDF is ln(1 + (N - df + 0.5) / (df + 0.5)); the term score is idf times the saturating TF fraction.",
      "Length normalisation divides by (1 - b + b * doc_len / avg_len) inside the TF fraction.",
      "Minimal fix: idf as specified; term score idf * tf*(k1+1)/(tf + k1*(1-b+b*len/avg)); rank sums over query terms and sorts by (-score, index).",
    ],
  },
  bugHunt:   {
    title: "The BM25 that rewards keyword stuffing",
    prompt: `This ranker lets a document win by repeating a word twenty times — the saturation is missing, so it is TF, not BM25. The IDF is right and the ranking is right — only the term-frequency part is wrong. Find the bug and fix it.`,
    starter: String.raw`import math


def bm25_idf(n_docs, docs_with_term):
    return math.log(1 + (n_docs - docs_with_term + 0.5) / (docs_with_term + 0.5))


def bm25_term(tf, doc_len, avg_len, idf, k1=1.5, b=0.75):
    if tf == 0:
        return 0.0
    return idf * tf / (1 - b + b * doc_len / avg_len)


def rank(query, docs):
    terms = query.lower().split()
    doc_terms = [doc.lower().split() for doc in docs]
    avg_len = sum(len(d) for d in doc_terms) / len(doc_terms) if doc_terms else 0
    scores = []
    for i, words in enumerate(doc_terms):
        total = 0.0
        for term in terms:
            df = sum(1 for d in doc_terms if term in d)
            total += bm25_term(words.count(term), len(words), avg_len, bm25_idf(len(docs), df))
        scores.append((total, i))
    scores.sort(key=lambda s: (-s[0], s[1]))
    return [i for _, i in scores]
`,
    solution: String.raw`import math


def bm25_idf(n_docs, docs_with_term):
    return math.log(1 + (n_docs - docs_with_term + 0.5) / (docs_with_term + 0.5))


def bm25_term(tf, doc_len, avg_len, idf, k1=1.5, b=0.75):
    if tf == 0:
        return 0.0
    return idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * doc_len / avg_len))


def rank(query, docs):
    terms = query.lower().split()
    doc_terms = [doc.lower().split() for doc in docs]
    avg_len = sum(len(d) for d in doc_terms) / len(doc_terms) if doc_terms else 0
    scores = []
    for i, words in enumerate(doc_terms):
        total = 0.0
        for term in terms:
            df = sum(1 for d in doc_terms if term in d)
            total += bm25_term(words.count(term), len(words), avg_len, bm25_idf(len(docs), df))
        scores.append((total, i))
    scores.sort(key=lambda s: (-s[0], s[1]))
    return [i for _, i in scores]
`,
    tests: String.raw`def test_saturation():
    two = bm25_term(2, 10, 10, 1.0)
    twenty = bm25_term(20, 10, 10, 1.0)
    assert twenty < 2 * two
def test_one():
    assert bm25_term(1, 10, 10, 1.0) > 0
def test_absent():
    assert bm25_term(0, 10, 10, 2.0) == 0.0
def _run_tests():
    tests = [
        ("term frequency saturates", test_saturation),
        ("single occurrence still scores", test_one),
        ("absent term is zero", test_absent),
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
      "Twenty occurrences score ten times one occurrence — should they?",
      "The TF part must saturate: tf*(k1+1)/(tf+k1*...), not raw tf.",
      "Minimal fix: multiply by (k1 + 1) and add tf + k1 * length-norm to the denominator.",
    ],
  },
  quiz: [
    {
      question: "What does BM25's term-frequency saturation do?",
      options: [
        "It ignores repeated terms",
        "It flattens the gain, so twenty occurrences are barely more than two",
        "It doubles the score per occurrence",
        "It removes stop words",
      ],
      answer: 1,
      explain: "TF saturates through tf*(k1+1)/(tf+k1*...). Stuffing a keyword cannot win — that is the point of BM25 over raw TF.",
    },
    {
      question: "Why does IDF weight rare terms more heavily?",
      options: [
        "Rare terms are longer",
        "A term in one document of a thousand is strong evidence; a term in every document is none",
        "Rare terms are harder to spell",
        "IDF is random",
      ],
      answer: 1,
      explain: "IDF measures how much a term discriminates. A term everywhere tells you nothing about which document matches.",
    },
    {
      question: "What happens without length normalisation?",
      options: [
        "Short documents win",
        "The longest document wins every query, because it contains the most words of every kind",
        "Nothing changes",
        "Scores become negative",
      ],
      answer: 1,
      explain: "Long documents contain more words by accident. Length normalisation divides by relative length so the comparison is fair.",
    },
    {
      question: "When is BM25 the right tool instead of vectors?",
      options: [
        "For synonyms",
        "For exact tokens: product codes, names, numbers, error strings",
        "For paraphrases",
        "For long documents",
      ],
      answer: 1,
      explain: "Exact tokens are keyword problems. A vector system returns a similar-looking wrong document; BM25 matches the exact token.",
    },
    {
      question: "A term the document does not contain contributes what to its BM25 score?",
      options: [
        "A small amount",
        "Zero — there is no partial credit for almost matching",
        "The IDF value",
        "A negative amount",
      ],
      answer: 1,
      explain: "TF is zero, so the term contributes zero. BM25 is exact about terms; meaning-similarity is the vector side's job.",
    }
  ],
};
