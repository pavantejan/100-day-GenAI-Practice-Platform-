import type { DayContent } from "../types";

/**
 * GenAI Interview Day 61 — GraphRAG.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday61: DayContent = {
  day: 61,
  phase: 4,
  kind: "content",
  title: "GraphRAG",
  concept: "Graphs over chunks, retrieval over graphs",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "What is GraphRAG, and when does it beat plain RAG?" The model answer starts with the problem plain RAG cannot solve: questions that span many documents.

Plain RAG retrieves chunks by similarity. It is good at "what does this document say?" and bad at "how are these three companies connected?" — because no single chunk holds the answer, and the answer lives in the relationships between chunks. GraphRAG builds a knowledge graph over the chunks: entities become nodes, relationships become edges, and retrieval walks the graph instead of ranking a flat list.

The pipeline has four stages. Extract entities and relationships from each chunk with an LLM. Merge the same entity across chunks into one node. Build communities — clusters of closely connected nodes — and summarise each community. At query time, retrieve the relevant communities and nodes, and generate from the community summaries plus the supporting chunks. The graph is the index; the communities are the retrieval unit.`,
      examples: [
        {
          title: "Nodes and edges",
          code: String.raw`graph = {"Wynn": ["concierge", "menus"], "concierge": ["Wynn"]}
print(sorted(graph["Wynn"]))`,
          expectedOutput: "['concierge', 'menus']",
        },
        {
          title: "A community is a cluster",
          code: String.raw`community = ["hotel", "restaurant", "casino"]
print(len(community), "nodes in one community")`,
          expectedOutput: "3 nodes in one community",
        },
      ],
    },
    {
      heading: "Follow-ups: cost, staleness, and when not to use it",
      text: `The first follow-up is always cost. Graph extraction is an LLM call per chunk, plus a summarisation call per community — indexing a large corpus this way costs far more than embedding it. The model answer names that trade: GraphRAG pays at index time so queries can be smarter, and it only pays off when the questions are genuinely multi-hop.

The second follow-up is staleness. A graph built last month does not know about yesterday's documents, and updating a graph is harder than appending to a vector index: new entities must be merged, communities re-summarised, edges re-checked. The answer is an incremental update path — new chunks extract and merge, communities re-summarise on a schedule — and an honest admission that freshness is GraphRAG's weak point.

The third follow-up is "when would you not use it?" Simple factoid questions, small corpora, and latency-sensitive serving all favour plain RAG. If one chunk usually holds the answer, a graph is overhead. Use GraphRAG where the questions connect things, not where they look things up.`,
      examples: [
        {
          title: "Index cost grows with chunks",
          code: String.raw`chunks = 1000
print(chunks, "extraction calls at index time")`,
          expectedOutput: "1000 extraction calls at index time",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers describe the graph and stop. "GraphRAG uses a knowledge graph" is a definition, not an answer — the interviewer wants the when and the trade. "It is always better than RAG" is wrong on cost alone: extraction calls per chunk make indexing expensive, and for single-fact questions the graph adds nothing. "The graph replaces embeddings" is wrong too: GraphRAG still embeds and retrieves chunks; the graph organises retrieval, it does not replace it.

Another trap: describing the graph without the communities. The community summaries are what make multi-hop questions answerable — a query retrieves a community summary that already synthesises many documents, instead of the model stitching twenty chunks together at query time. Skip the communities and you have described an entity index, not GraphRAG.

> Why it matters in production: GraphRAG is the retrieval upgrade for questions that connect documents. Know its index-time cost, its freshness problem, and the questions it is actually for — and the answer writes itself.`,
      examples: [
        {
          title: "Multi-hop needs the graph",
          code: String.raw`print("one chunk: fact. many chunks: graph.")`,
          expectedOutput: "one chunk: fact. many chunks: graph.",
        },
      ],
    },
  ],
  challenge: {
    title: "Neighbours of a graph node",
    prompt: `Implement \`neighbors(graph, node)\`. \`graph\` maps each node to a list of its neighbours. Return the neighbours of \`node\`, sorted alphabetically. A node that is not in the graph has no neighbours — return an empty list, not an error.

TIMEBOX: 10 minutes. Self-grade: the sort matters — retrieval over a graph must be deterministic, and an unsorted neighbour list is not.`,
    starter: String.raw`def neighbors(graph, node):
    """Return the neighbours of node, sorted alphabetically.
    Unknown nodes have no neighbours."""
    raise NotImplementedError("neighbors is not implemented yet")
`,
    solution: String.raw`def neighbors(graph, node):
    """Return the neighbours of node, sorted alphabetically.
    Unknown nodes have no neighbours."""
    return sorted(graph.get(node, []))
`,
    tests: String.raw`def test_sorted():
    graph = {"wynn": ["menus", "concierge", "rooms"]}
    assert neighbors(graph, "wynn") == ["concierge", "menus", "rooms"]


def test_already_sorted():
    assert neighbors({"a": ["b", "c"]}, "a") == ["b", "c"]


def test_unknown_node():
    assert neighbors({"a": ["b"]}, "zzz") == []


def test_empty_graph():
    assert neighbors({}, "a") == []


def test_single_neighbour():
    assert neighbors({"a": ["b"]}, "a") == ["b"]


def _run_tests():
    tests = [
        ("sorted neighbours", test_sorted),
        ("already sorted", test_already_sorted),
        ("unknown node", test_unknown_node),
        ("empty graph", test_empty_graph),
        ("single neighbour", test_single_neighbour)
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
      "graph.get(node, []) gives an empty list for an unknown node instead of raising.",
      "Retrieval must be deterministic, so sort the neighbours before returning them.",
      "Minimal fix: return sorted(graph.get(node, [])).",
    ],
  },
  bugHunt: {
    title: "The graph walk that is not deterministic",
    prompt: `This neighbour lookup feeds a GraphRAG walk, but the same query returns neighbours in a different order on different runs. The tests below pin down the behaviour. Find the bug and fix it — only the ordering is wrong.`,
    starter: String.raw`def neighbors(graph, node):
    return list(graph.get(node, []))
`,
    solution: String.raw`def neighbors(graph, node):
    return sorted(graph.get(node, []))
`,
    tests: String.raw`def test_sorted():
    graph = {"wynn": ["menus", "concierge", "rooms"]}
    assert neighbors(graph, "wynn") == ["concierge", "menus", "rooms"]


def test_already_sorted():
    assert neighbors({"a": ["b", "c"]}, "a") == ["b", "c"]


def test_unknown_node():
    assert neighbors({"a": ["b"]}, "zzz") == []


def _run_tests():
    tests = [
        ("sorted neighbours", test_sorted),
        ("already sorted", test_already_sorted),
        ("unknown node", test_unknown_node)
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
      "The graph stores neighbours in insertion order, which depends on extraction order.",
      "Retrieval over a graph must be deterministic — the same query, the same order, every run.",
      "Minimal fix: return sorted(graph.get(node, [])) instead of list(...).",
    ],
  },
  quiz: [
    {
      question: "What problem does GraphRAG solve that plain RAG cannot?",
      options: [
        "Faster embeddings",
        "Questions whose answer spans many documents and lives in the relationships between chunks",
        "Cheaper indexing",
        "Longer context windows",
      ],
      answer: 1,
      explain: "Plain RAG retrieves chunks by similarity; multi-hop questions need the relationships between chunks, which a graph holds.",
    },
    {
      question: "What is the retrieval unit in GraphRAG?",
      options: [
        "A single chunk",
        "A community — a cluster of closely connected nodes — plus its summary",
        "An embedding vector",
        "A prompt",
      ],
      answer: 1,
      explain: "Communities and their summaries are what make multi-hop questions answerable without stitching twenty chunks at query time.",
    },
    {
      question: "What is GraphRAG's main cost trade-off?",
      options: [
        "It is cheaper at query time and index time",
        "It pays at index time — an LLM extraction call per chunk plus community summaries — so queries can be smarter",
        "It needs a bigger context window",
        "It needs more GPUs at query time",
      ],
      answer: 1,
      explain: "Graph extraction is an LLM call per chunk. It only pays off when the questions are genuinely multi-hop.",
    },
    {
      question: "What is GraphRAG's weak point on freshness?",
      options: [
        "It cannot handle new documents at all",
        "Updating a graph — merging new entities and re-summarising communities — is harder than appending to a vector index",
        "It forgets old documents",
        "It needs daily retraining",
      ],
      answer: 1,
      explain: "New chunks must extract, merge and re-summarise communities. Freshness is GraphRAG's weak point; admit it.",
    },
    {
      question: "When should you NOT use GraphRAG?",
      options: [
        "Multi-hop questions over many documents",
        "Simple factoid questions, small corpora, and latency-sensitive serving",
        "Questions about relationships",
        "Large corpora with connected documents",
      ],
      answer: 1,
      explain: "If one chunk usually holds the answer, a graph is overhead. Use GraphRAG where questions connect things, not where they look things up.",
    },
  ],
};
