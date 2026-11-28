import type { DayContent } from "./types";

/** Day 23 — Vector DBs and HNSW intuition. Verified with scripts/verify-content.mjs. */
export const day23: DayContent = {
  day: 23,
  phase: 2,
  kind: "content",
  title: "Vector DBs and HNSW intuition",
  concept: "Brute-force ANN, then a minimal HNSW-lite",
  minutes: 80,
  sections: [
    {
      heading: "Brute force works \u2014 until it does not",
      text: `The simplest vector search is brute force: compare the query against every vector and keep the best k. It is exact, easy to test, and fast enough for a few thousand vectors.

At a million vectors it falls apart. Each query is a million dot products, and latency grows linearly with the corpus. That is why vector databases exist: they trade a little accuracy for a lot of speed, returning approximate nearest neighbours (ANN) instead of exact ones.

The standard ANN structure is HNSW — a navigable small-world graph. Vectors become nodes, each node links to its nearest neighbours, and search walks the graph greedily toward the query instead of scanning everything.`,
      examples: [
        {
          title: "Brute-force search",
          code: String.raw`import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)

vecs = {"a": [1, 0], "b": [0, 1], "c": [0.7, 0.7]}
q = [1, 0]
ranked = sorted(vecs, key=lambda k: -cosine(q, vecs[k]))
print(ranked)`,
          expectedOutput: "['a', 'c', 'b']",
        },
        {
          title: "Scanning cost grows linearly",
          code: String.raw`sizes = [1000, 10000, 100000]
for n in sizes:
    print(n, "vectors ->", n, "comparisons per query")`,
          expectedOutput: "1000 vectors -> 1000 comparisons per query\n10000 vectors -> 10000 comparisons per query\n100000 vectors -> 100000 comparisons per query",
        },
      ],
    },
    {
      heading: "How HNSW-lite walks the graph",
      text: `HNSW-lite, the toy version in this lesson, has one layer and a simple idea:

1. Build: every vector links to its k nearest neighbours. Those links are the graph's edges.
2. Search: start at an entry node, look at its neighbours, and move to the neighbour closest to the query. Repeat until no neighbour is closer — you have reached a local peak.
3. Return the best node found.

Greedy walking visits a handful of nodes instead of the whole corpus, so it is fast. It can get stuck at a local peak that is not the global nearest neighbour — that is the accuracy you trade away. Real HNSW fixes much of this with multiple layers (a coarse top layer for long jumps, a dense bottom layer for precision) and a candidate list that keeps several best nodes instead of one.

> Why it matters in production: choosing a vector index is choosing a latency/accuracy curve. Measure recall against brute force on your own data at the latency you can afford; the default settings are rarely the right ones.`,
      examples: [
        {
          title: "Greedy walk on a tiny graph",
          code: String.raw`graph = {"a": ["b", "c"], "b": ["a", "c"], "c": ["a", "b"]}
vecs = {"a": [1, 0], "b": [0, 1], "c": [0.7, 0.7]}
print("a links to:", graph["a"])
print("entry a, neighbours b and c")`,
          expectedOutput: "a links to: ['b', 'c']\nentry a, neighbours b and c",
        },
        {
          title: "A local peak is not the global best",
          code: String.raw`scores = {"a": 0.5, "b": 0.9, "c": 0.7}
print("best neighbour of a:", max(scores, key=scores.get))
print("greedy stops when no neighbour beats the current node")`,
          expectedOutput: "best neighbour of a: b\ngreedy stops when no neighbour beats the current node",
        },
      ],
    },
    {
      heading: "When to use a vector DB at all",
      text: `Use a managed vector store when the corpus is large, when vectors need to be updated without rebuilding an index, or when you need metadata filtering alongside search. For a small, static corpus, brute force in memory is simpler, cheaper and exact — do not add infrastructure to solve a problem you do not have.

Whatever you choose, keep the brute-force implementation around. It is the ground truth your approximate index is measured against: recall@k of the ANN index, with brute force as the reference, is the number that tells you whether the index is good enough.`,
      examples: [
        {
          title: "ANN recall against brute force",
          code: String.raw`brute = ["a", "c", "b"]
ann = ["a", "b", "c"]
hits = len(set(brute[:2]) & set(ann[:2]))
print("recall@2 vs brute force:", hits / 2)`,
          expectedOutput: "recall@2 vs brute force: 0.5",
        },
      ],
    },
  ],
  challenge: {
    title: "Brute-force ANN, then a minimal HNSW-lite",
    prompt: `Implement \`cosine_similarity\`, \`brute_force_search\` and the HNSW-lite pair \`build_graph\` / \`greedy_search\`. \`build_graph\` links each vector id to its \`degree\` nearest neighbours by cosine similarity. \`greedy_search\` starts at \`entry\`, repeatedly moves to the neighbour closest to the query, and stops when no neighbour beats the current node. Return the best id found.`,
    starter: String.raw`import math


def cosine_similarity(a, b):
    """Cosine similarity; 0.0 if either vector is zero."""
    raise NotImplementedError("cosine_similarity is not implemented yet")


def brute_force_search(query, vectors, k=3):
    """vectors is a dict id -> vector. Return the top-k ids by
    cosine similarity to the query, best first."""
    raise NotImplementedError("brute_force_search is not implemented yet")


def build_graph(vectors, degree=2):
    """Return a dict id -> list of the 'degree' nearest neighbour
    ids by cosine similarity (never linking a node to itself)."""
    raise NotImplementedError("build_graph is not implemented yet")


def greedy_search(query, vectors, graph, entry):
    """Greedy graph walk from entry. Return the id with the
    highest cosine similarity to the query found on the walk."""
    raise NotImplementedError("greedy_search is not implemented yet")
`,
    solution: String.raw`import math


def cosine_similarity(a, b):
    """Cosine similarity; 0.0 if either vector is zero."""
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def brute_force_search(query, vectors, k=3):
    """vectors is a dict id -> vector. Return the top-k ids by
    cosine similarity to the query, best first."""
    scored = [(cosine_similarity(query, vec), vid) for vid, vec in vectors.items()]
    scored.sort(key=lambda item: (-item[0], item[1]))
    return [vid for _, vid in scored[:k]]


def build_graph(vectors, degree=2):
    """Return a dict id -> list of the 'degree' nearest neighbour
    ids by cosine similarity (never linking a node to itself)."""
    graph = {}
    for vid, vec in vectors.items():
        others = [(cosine_similarity(vec, other), oid)
                  for oid, other in vectors.items() if oid != vid]
        others.sort(key=lambda item: (-item[0], item[1]))
        graph[vid] = [oid for _, oid in others[:degree]]
    return graph


def greedy_search(query, vectors, graph, entry):
    """Greedy graph walk from entry. Return the id with the
    highest cosine similarity to the query found on the walk."""
    current = entry
    best_score = cosine_similarity(query, vectors[current])
    visited = {current}
    while True:
        nxt = None
        nxt_score = best_score
        for nb in graph.get(current, []):
            if nb in visited:
                continue
            score = cosine_similarity(query, vectors[nb])
            if score > nxt_score:
                nxt = nb
                nxt_score = score
        if nxt is None:
            return current
        visited.add(nxt)
        current = nxt
        best_score = nxt_score
`,
    tests: String.raw`VECTORS = {
    "a": [1.0, 0.0],
    "b": [0.0, 1.0],
    "c": [0.9, 0.1],
    "d": [0.1, 0.9],
}


def test_brute_force():
    assert brute_force_search([1.0, 0.0], VECTORS, k=2) == ["a", "c"]
    assert brute_force_search([0.0, 1.0], VECTORS, k=1) == ["b"]


def test_build_graph():
    graph = build_graph(VECTORS, degree=2)
    assert set(graph["a"]) == {"c", "d"} or "c" in graph["a"]
    assert "a" not in graph["a"]
    assert len(graph["a"]) == 2
    assert "c" in graph["a"]


def test_greedy_finds_best():
    graph = build_graph(VECTORS, degree=2)
    assert greedy_search([1.0, 0.0], VECTORS, graph, "b") == "a"
    assert greedy_search([0.0, 1.0], VECTORS, graph, "a") == "b"


def test_cosine_zero():
    assert cosine_similarity([1, 0], [0, 0]) == 0.0

def _run_tests():
    tests = [
        ("brute force returns the nearest", test_brute_force),
        ("graph links nearest neighbours", test_build_graph),
        ("greedy walk finds the best", test_greedy_finds_best),
        ("cosine with a zero vector", test_cosine_zero),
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
      "Brute force is a score-then-sort: cosine against every vector, sort descending, take the top k.",
      "build_graph scores each node against every other node, excludes itself, and keeps the best `degree` ids.",
      "Minimal fix: greedy search keeps the current best score and only moves to a neighbour that beats it; it returns the current node when none does.",
    ],
  },
  bugHunt: {
    title: "The graph that links strangers",
    prompt: `Greedy search on the HNSW-lite index keeps returning distant vectors, even though brute force finds the right one. The graph builder below is the suspect. Find the bug and fix it.`,
    starter: String.raw`import math


def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)


def build_graph(vectors, degree=2):
    graph = {}
    for vid, vec in vectors.items():
        others = [(cosine_similarity(vec, other), oid)
                  for oid, other in vectors.items() if oid != vid]
        others.sort(key=lambda item: (item[0], item[1]))
        graph[vid] = [oid for _, oid in others[:degree]]
    return graph
`,
    solution: String.raw`import math


def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)


def build_graph(vectors, degree=2):
    graph = {}
    for vid, vec in vectors.items():
        others = [(cosine_similarity(vec, other), oid)
                  for oid, other in vectors.items() if oid != vid]
        others.sort(key=lambda item: (-item[0], item[1]))
        graph[vid] = [oid for _, oid in others[:degree]]
    return graph
`,
    tests: String.raw`VECTORS = {
    "a": [1.0, 0.0],
    "b": [0.0, 1.0],
    "c": [0.9, 0.1],
    "d": [0.1, 0.9],
}


def test_links_nearest_not_farthest():
    graph = build_graph(VECTORS, degree=1)
    assert graph["a"] == ["c"]
    assert graph["b"] == ["d"]


def test_no_self_link():
    graph = build_graph(VECTORS, degree=2)
    for vid, neighbours in graph.items():
        assert vid not in neighbours

def _run_tests():
    tests = [
        ("links the nearest, not the farthest", test_links_nearest_not_farthest),
        ("no self links", test_no_self_link),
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
      "Each node should link to the vectors most similar to it. Check the sort direction in the graph builder.",
      "Sorting by similarity ascending keeps the smallest scores first \u2014 the farthest vectors, not the nearest.",
      "Minimal fix: sort by -similarity (descending), with the id ascending as the tie-break.",
    ],
  },
  quiz: [
    {
      question: "Why does brute-force search stop being practical at a million vectors?",
      options: [
        "It uses too much disk",
        "Each query compares against every vector, so latency grows linearly with the corpus",
        "It needs a GPU",
        "It cannot handle cosine similarity",
      ],
      answer: 1,
      explain: "A million dot products per query is too slow for interactive search.",
    },
    {
      question: "What does HNSW trade for speed?",
      options: [
        "Storage",
        "A little accuracy \u2014 it returns approximate neighbours, not exact ones",
        "The ability to add vectors",
        "Metadata filtering",
      ],
      answer: 1,
      explain: "ANN search can miss the true nearest neighbour; greedy walking can stop at a local peak.",
    },
    {
      question: "In HNSW-lite, what does greedy search do?",
      options: [
        "Scans every vector",
        "Starts at an entry node and repeatedly moves to the neighbour closest to the query",
        "Picks a random neighbour",
        "Sorts all vectors",
      ],
      answer: 1,
      explain: "It walks the graph toward the query, visiting a handful of nodes instead of the whole corpus.",
    },
    {
      question: "How do you know whether your ANN index is good enough?",
      options: [
        "Compare its recall@k against brute force on your own data",
        "Count the nodes in the graph",
        "Measure the index size",
        "Check the latency only",
      ],
      answer: 0,
      explain: "Brute force is the ground truth; recall against it is the number that matters.",
    },
    {
      question: "A graph builder links each node to its farthest vectors. What breaks?",
      options: [
        "Nothing \u2014 any links work",
        "Greedy search walks away from the query instead of toward it",
        "Search becomes slower only",
        "The index uses more memory",
      ],
      answer: 1,
      explain: "Edges must connect similar vectors, or the walk has no path toward the query's neighbourhood.",
    },
  ],
};
