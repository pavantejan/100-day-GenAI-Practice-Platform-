import type { DayContent } from "./types";

/**
 * Day 34 — GraphRAG: graphs over chunks.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * The graph is pure Python dicts — no graph database or library is used.
 */
export const day34: DayContent = {
  day: 34,
  phase: 2,
  kind: "content",
  title: "GraphRAG: graphs over chunks",
  concept: "Build a knowledge graph over chunks, retrieve over it",
  minutes: 80,
  sections: [
    {
      heading: "Chunks forget how facts connect",
      text: `Chunk retrieval answers "what does this chunk say?" — but many questions are about connections. "Which policy covers the refund for a damaged laptop?" needs two facts from two different chunks: the refund policy, and the fact that a laptop is a covered device. A chunk retriever can return both chunks and hope the model connects them, or it can connect them first.

GraphRAG connects them first. It reads the chunks, extracts entities (people, products, policies) and relations ("laptop — covered by — refund policy"), and stores them as a graph: nodes are entities, edges are relations. Retrieval then walks the graph from the entities in the question, instead of ranking isolated chunks. The answer comes from a connected subgraph, not from a pile of similar text.`,
      examples: [
        {
          title: "Entities and relations, as data",
          code: String.raw`graph = {"nodes": ["laptop", "refund policy"], "edges": []}

graph["edges"].append(("laptop", "covered by", "refund policy"))
print(graph["nodes"])
print(graph["edges"])`,
          expectedOutput: "['laptop', 'refund policy']\n[('laptop', 'covered by', 'refund policy')]",
        },
        {
          title: "Extract the entities you already know",
          code: String.raw`KNOWN = ["laptop", "refund policy", "warranty"]


def extract_entities(text):
    lowered = text.lower()
    return [e for e in KNOWN if e in lowered]


print(extract_entities("The laptop warranty covers repairs."))
print(extract_entities("Shipping is fast."))`,
          expectedOutput: "['laptop', 'warranty']\n[]",
        },
      ],
    },
    {
      heading: "Retrieve by walking the graph",
      text: `Graph retrieval starts from the entities in the question and walks outward. One hop finds directly related entities; two hops find the neighbours of the neighbours — the policy that covers the device that the question names. Each hop adds context, and each hop also adds noise, so two hops is the usual depth: far enough to connect facts, close enough to stay relevant.

The retrieved subgraph is then turned back into text for the model: one line per edge — "laptop — covered by — refund policy" — plus the source chunk each edge came from. The model reads connected facts with their provenance attached, which is exactly what a chunk list cannot give it.`,
      examples: [
        {
          title: "Neighbours, one hop out",
          code: String.raw`edges = [
    ("laptop", "covered by", "refund policy"),
    ("laptop", "has", "warranty"),
    ("phone", "covered by", "refund policy"),
]


def neighbours(node, edges):
    return [b for a, rel, b in edges if a == node]


print(neighbours("laptop", edges))`,
          expectedOutput: "['refund policy', 'warranty']",
        },
        {
          title: "Two hops reach the policy's neighbours",
          code: String.raw`edges = [
    ("laptop", "covered by", "refund policy"),
    ("refund policy", "allows", "30-day returns"),
    ("phone", "covered by", "refund policy"),
]


def walk(start, edges, depth=2):
    seen = [start]
    frontier = [start]
    for _ in range(depth):
        nxt = []
        for node in frontier:
            for a, rel, b in edges:
                if a == node and b not in seen:
                    seen.append(b)
                    nxt.append(b)
        frontier = nxt
    return seen


print(walk("laptop", edges))`,
          expectedOutput: "['laptop', 'refund policy', '30-day returns']",
        },
      ],
    },
    {
      heading: "When a graph helps, and when it does not",
      text: `A graph helps when the question is relational: "which policy covers X?", "who approved Y?", "what depends on Z?" — questions where the answer is a path between entities. It helps less for "what does the document say about refunds?", where a plain chunk retriever is simpler and just as good.

The cost is real: extraction is an LLM call per chunk, the graph needs updating when documents change, and a stale edge is worse than a missing chunk because it looks authoritative. Build the graph where the questions are relational, keep plain chunk retrieval for everything else, and let the two retrievers feed the same generator.

> Why it matters in production: GraphRAG is not a replacement for RAG — it is a second retriever for the questions chunk retrieval answers badly. The skill is knowing which questions those are, and wiring the graph in only for them.`,
      examples: [
        {
          title: "Edges become answer context",
          code: String.raw`edges = [("laptop", "covered by", "refund policy")]
lines = [a + " — " + rel + " — " + b for a, rel, b in edges]
print(lines[0])`,
          expectedOutput: "laptop — covered by — refund policy",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a knowledge graph and retrieve over it",
    prompt: `Implement \`extract_entities\`, \`add_edge\`, \`neighbours\` and \`retrieve_subgraph\`. \`extract_entities(text, known)\` returns the known entities that appear in the text (lowercase match, in the order given by \`known\`). \`add_edge(graph, a, rel, b)\` appends the triple to graph["edges"] and adds both entities to graph["nodes"] if missing. \`neighbours(graph, node)\` returns the entities one hop out from \`node\`. \`retrieve_subgraph(graph, start, depth=2)\` returns the entities reached within \`depth\` hops, starting with \`start\` itself, in first-seen order.`,
    starter: String.raw`def extract_entities(text, known):
    """Known entities that appear in text (case-insensitive),
    in the order they appear in known."""
    raise NotImplementedError("extract_entities is not implemented yet")


def add_edge(graph, a, rel, b):
    """Add the triple (a, rel, b) to graph["edges"], adding
    a and b to graph["nodes"] when missing."""
    raise NotImplementedError("add_edge is not implemented yet")


def neighbours(graph, node):
    """Entities one hop out from node (the b side of edges
    that start at node), in edge order."""
    raise NotImplementedError("neighbours is not implemented yet")


def retrieve_subgraph(graph, start, depth=2):
    """Breadth-first walk from start, up to depth hops.
    Returns entities in first-seen order, start first."""
    raise NotImplementedError("retrieve_subgraph is not implemented yet")
`,
    solution: String.raw`def extract_entities(text, known):
    """Known entities that appear in text (case-insensitive),
    in the order they appear in known."""
    lowered = text.lower()
    return [e for e in known if e.lower() in lowered]


def add_edge(graph, a, rel, b):
    """Add the triple (a, rel, b) to graph["edges"], adding
    a and b to graph["nodes"] if missing."""
    if a not in graph["nodes"]:
        graph["nodes"].append(a)
    if b not in graph["nodes"]:
        graph["nodes"].append(b)
    graph["edges"].append((a, rel, b))


def neighbours(graph, node):
    """Entities one hop out from node (the b side of edges
    that start at node), in edge order."""
    return [b for a, rel, b in graph["edges"] if a == node]


def retrieve_subgraph(graph, start, depth=2):
    """Breadth-first walk from start, up to depth hops.
    Returns entities in first-seen order, start first."""
    seen = [start]
    frontier = [start]
    for _ in range(depth):
        nxt = []
        for node in frontier:
            for nb in neighbours(graph, node):
                if nb not in seen:
                    seen.append(nb)
                    nxt.append(nb)
        frontier = nxt
    return seen
`,
    tests: String.raw`def make_graph():
    graph = {"nodes": [], "edges": []}
    add_edge(graph, "laptop", "covered by", "refund policy")
    add_edge(graph, "laptop", "has", "warranty")
    add_edge(graph, "refund policy", "allows", "30-day returns")
    add_edge(graph, "phone", "covered by", "refund policy")
    return graph


def test_extract_entities():
    known = ["laptop", "refund policy", "warranty"]
    assert extract_entities("The laptop warranty covers repairs.", known) == ["laptop", "warranty"]
    assert extract_entities("Shipping is fast.", known) == []
    assert extract_entities("REFUND POLICY applies here.", known) == ["refund policy"]


def test_add_edge_registers_nodes():
    graph = {"nodes": [], "edges": []}
    add_edge(graph, "laptop", "covered by", "refund policy")
    add_edge(graph, "laptop", "has", "warranty")
    assert graph["nodes"] == ["laptop", "refund policy", "warranty"]
    assert graph["edges"][0] == ("laptop", "covered by", "refund policy")


def test_neighbours():
    graph = make_graph()
    assert neighbours(graph, "laptop") == ["refund policy", "warranty"]
    assert neighbours(graph, "phone") == ["refund policy"]
    assert neighbours(graph, "warranty") == []


def test_retrieve_subgraph():
    graph = make_graph()
    assert retrieve_subgraph(graph, "laptop", depth=1) == ["laptop", "refund policy", "warranty"]
    assert retrieve_subgraph(graph, "laptop", depth=2) == ["laptop", "refund policy", "warranty", "30-day returns"]
    assert retrieve_subgraph(graph, "phone", depth=2) == ["phone", "refund policy", "30-day returns"]


def _run_tests():
    tests = [
        ("extract finds known entities", test_extract_entities),
        ("add_edge registers nodes", test_add_edge_registers_nodes),
        ("neighbours one hop out", test_neighbours),
        ("subgraph walk reaches two hops", test_retrieve_subgraph),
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
      "extract_entities is a lowercase substring check per known entity, keeping known's order.",
      "retrieve_subgraph is a breadth-first walk: keep a frontier per depth level and a seen list in first-seen order.",
      "Minimal fix: neighbours returns the b side of edges starting at the node; the walk expands the frontier one level at a time and never revisits a seen entity.",
    ],
  },
  bugHunt: {
    title: "The graph that walked backwards",
    prompt: `Graph retrieval returns the wrong neighbours: asking about "laptop" returns entities that point AT the laptop instead of the ones the laptop points to. The edges are stored correctly — the walk reads them the wrong way round. Only \`neighbours\` is wrong.`,
    starter: String.raw`def neighbours(graph, node):
    return [a for a, rel, b in graph["edges"] if b == node]
`,
    solution: String.raw`def neighbours(graph, node):
    return [b for a, rel, b in graph["edges"] if a == node]
`,
    tests: String.raw`GRAPH = {
    "nodes": ["laptop", "refund policy", "warranty", "phone"],
    "edges": [
        ("laptop", "covered by", "refund policy"),
        ("laptop", "has", "warranty"),
        ("phone", "covered by", "refund policy"),
    ],
}


def test_neighbours_follow_edges_out():
    assert neighbours(GRAPH, "laptop") == ["refund policy", "warranty"]


def test_neighbours_do_not_walk_backwards():
    assert neighbours(GRAPH, "refund policy") == []


def test_leaf_has_no_neighbours():
    assert neighbours(GRAPH, "warranty") == []


def _run_tests():
    tests = [
        ("neighbours follow edges out", test_neighbours_follow_edges_out),
        ("neighbours do not walk backwards", test_neighbours_do_not_walk_backwards),
        ("leaf has no neighbours", test_leaf_has_no_neighbours),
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
      "An edge (a, rel, b) points from a to b. Which side of the edge should neighbours return for the node you start from?",
      "The buggy code returns the a side of edges that end at the node — it walks the graph backwards.",
      "Minimal fix: return b for edges where a == node, not a for edges where b == node.",
    ],
  },
  quiz: [
    {
      question: "What does GraphRAG store that chunk retrieval does not?",
      options: [
        "More chunks",
        "Entities and the relations between them, as a graph",
        "Longer embeddings",
        "The model weights",
      ],
      answer: 1,
      explain: "Nodes are entities and edges are relations, so the system knows how facts connect — not just that similar text exists.",
    },
    {
      question: "Which question is a graph best at answering?",
      options: [
        "What does the document say about refunds?",
        "Which policy covers the refund for a damaged laptop?",
        "Summarise this paragraph.",
        "Translate this sentence.",
      ],
      answer: 1,
      explain: "That question is a path between entities — laptop to refund policy. Chunk retrieval can find both facts but cannot connect them.",
    },
    {
      question: "Why is two hops the usual retrieval depth?",
      options: [
        "Graphs only have two hops",
        "One hop is too narrow and three hops add more noise than signal",
        "Two is the maximum the database allows",
        "Depth does not matter",
      ],
      answer: 1,
      explain: "Each hop adds context and noise. Two hops connect facts across chunks while staying close enough to be relevant.",
    },
    {
      question: "How is the retrieved subgraph given to the model?",
      options: [
        "As raw edge tuples in binary",
        "As one text line per edge, plus the source chunk each edge came from",
        "As a picture of the graph",
        "It is not given to the model at all",
      ],
      answer: 1,
      explain: "Edges become readable lines — 'laptop — covered by — refund policy' — with provenance, so the model reads connected facts.",
    },
    {
      question: "Asking about 'laptop' returns entities that point at the laptop, not the ones it points to. What is the bug?",
      options: [
        "The edges are stored backwards",
        "neighbours returns the a side of edges ending at the node instead of the b side of edges starting at it",
        "The graph has too many nodes",
        "The walk depth is too shallow",
      ],
      answer: 1,
      explain: "An edge (a, rel, b) points from a to b. Neighbours must follow edges out of the node, not into it.",
    },
  ],
};
