import type { DayContent } from "./types";

/**
 * Day 44 — LangGraph: state machines and graphs.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day44: DayContent = {
  day: 44,
  phase: 3,
  kind: "content",
  title: "LangGraph: state machines and graphs",
  concept: "A graph with 3 nodes and conditional edges",
  minutes: 80,
  sections: [
    {
      heading: "An agent as a state machine",
      text: `A ReAct loop is a straight line: think, act, observe, repeat. Real agents branch. Sometimes the retrieved documents are good enough to answer; sometimes the query needs rewriting first; sometimes a step fails and the agent must retry. A loop with \`if\` statements can express that, but the branches pile up until the control flow is unreadable.

LangGraph replaces the loop with a **graph**. Each step is a **node** — a function that takes the shared **state** and returns updates to it. **Edges** say which node runs next. A **conditional edge** is a function that looks at the state and picks the next node. The graph makes the control flow visible: you can draw it, test each node alone, and see exactly where a run went.

The state is the whole story. Every node reads it and writes back only its own updates, and the graph merges those updates into the shared state. If a node returns only its own output, the rest of the state must survive — that is the one rule the whole design depends on.`,
      examples: [
        {
          title: "A 3-node graph: retrieve, then generate",
          code: String.raw`END = "END"


class Graph:
    def __init__(self):
        self.nodes = {}
        self.edges = {}

    def add_node(self, name, fn):
        self.nodes[name] = fn

    def add_edge(self, src, dst):
        self.edges[src] = dst

    def invoke(self, state, entry):
        current = entry
        while current != END:
            state.update(self.nodes[current](state))
            current = self.edges.get(current, END)
        return state


g = Graph()
g.add_node("retrieve", lambda s: {"docs": ["Paris is the capital."]})
g.add_node("generate", lambda s: {"answer": "Paris"})
g.add_edge("retrieve", "generate")
print(g.invoke({"question": "Capital of France?"}, "retrieve"))`,
          expectedOutput: "{'question': 'Capital of France?', 'docs': ['Paris is the capital.'], 'answer': 'Paris'}",
        },
        {
          title: "A conditional edge picks the next node",
          code: String.raw`END = "END"


def route(state):
    if state["docs"]:
        return "generate"
    return "rewrite"


state = {"question": "Capital of France?", "docs": []}
print(route(state))
state["docs"] = ["Paris is the capital."]
print(route(state))`,
          expectedOutput: "rewrite\ngenerate",
        },
      ],
    },
    {
      heading: "Nodes return updates, not new state",
      text: `A node never owns the state. It receives the full state, does one job, and returns a small dict of updates — the keys it changed. The graph merges those updates in. That split is what makes nodes testable: call a node with a fake state, check the updates it returns, and you have tested that step without running the graph.

It is also what makes the graph debuggable. When a run goes wrong, print the state after each node. The first node whose updates look wrong is where the bug lives — and because nodes only communicate through the state, the bug cannot be hiding in a hidden variable somewhere else.

Three nodes are enough to see the pattern: **retrieve** fetches documents, **grade** checks whether they answer the question, **generate** writes the answer — and a conditional edge sends bad documents to a **rewrite** node that fixes the query and tries again.`,
      examples: [
        {
          title: "Grade, then branch: good docs go on, bad docs rewrite",
          code: String.raw`def retrieve(state):
    if "paris" in state["question"].lower():
        return {"docs": ["Paris is the capital of France."]}
    return {"docs": []}


def grade(state):
    return {"docs_ok": len(state["docs"]) > 0}


def route(state):
    return "generate" if state["docs_ok"] else "rewrite"


state = {"question": "Tell me about Paris"}
state.update(retrieve(state))
state.update(grade(state))
print(state)
print("next:", route(state))`,
          expectedOutput: "{'question': 'Tell me about Paris', 'docs': ['Paris is the capital of France.'], 'docs_ok': True}\nnext: generate",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Graphs are how you stop an agent from being a black box. A linear loop either finishes or it does not, and when it does not, the trace is one long transcript. A graph gives you checkpoints: the state after each node, the edge taken at each branch, and a clear answer to "where did it go wrong?".

The graph also gives you the loop that a plain ReAct loop cannot express safely: rewrite and retry, with a counter in the state that stops the retry after N attempts. A retry that cannot count is an infinite loop waiting for a bad retrieval day.

> Why it matters in production: when an agent misbehaves at 2am, you do not want a transcript — you want the node it was in, the state it had, and the edge it took. A graph gives you all three.`,
      examples: [
        {
          title: "A retry counter in the state stops infinite loops",
          code: String.raw`state = {"question": "Capital of France?", "tries": 0}
while state["tries"] < 2:
    state["tries"] += 1
    print("try", state["tries"], "retrieving...")
print("gave up after", state["tries"], "tries")`,
          expectedOutput: "try 1 retrieving...\ntry 2 retrieving...\ngave up after 2 tries",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a graph with 3 nodes and conditional edges",
    prompt: `Implement the \`Graph\` class below. Nodes are functions of state returning update dicts; \`add_edge\` links two nodes; \`add_conditional_edges\` registers a routing function that picks the next node from the state; \`END\` stops the run. \`invoke\` must merge each node's updates into the shared state (never replace it), follow conditional edges, and raise \`RuntimeError\` if the graph does not terminate within \`max_steps\`.`,
    starter: String.raw`END = "END"


class Graph:
    """A tiny state machine: nodes, edges, conditional edges."""

    def __init__(self):
        self.nodes = {}
        self.edges = {}
        self.conditional = {}

    def add_node(self, name, fn):
        raise NotImplementedError("Graph.add_node is not implemented yet")

    def add_edge(self, src, dst):
        raise NotImplementedError("Graph.add_edge is not implemented yet")

    def add_conditional_edges(self, src, route_fn):
        """route_fn(state) -> name of the next node, or END."""
        raise NotImplementedError("Graph.add_conditional_edges is not implemented yet")

    def invoke(self, state, entry, max_steps=50):
        """Run from entry until END. Returns the final state dict."""
        raise NotImplementedError("Graph.invoke is not implemented yet")
`,
    solution: String.raw`END = "END"


class Graph:
    """A tiny state machine: nodes, edges, conditional edges."""

    def __init__(self):
        self.nodes = {}
        self.edges = {}
        self.conditional = {}

    def add_node(self, name, fn):
        self.nodes[name] = fn

    def add_edge(self, src, dst):
        self.edges[src] = dst

    def add_conditional_edges(self, src, route_fn):
        """route_fn(state) -> name of the next node, or END."""
        self.conditional[src] = route_fn

    def invoke(self, state, entry, max_steps=50):
        """Run from entry until END. Returns the final state dict."""
        current = entry
        steps = 0
        while current != END:
            if steps >= max_steps:
                raise RuntimeError("graph did not terminate")
            if current not in self.nodes:
                raise KeyError("unknown node: " + current)
            updates = self.nodes[current](state)
            state.update(updates)
            steps += 1
            if current in self.conditional:
                current = self.conditional[current](state)
            else:
                current = self.edges.get(current, END)
        return state
`,
    tests: String.raw`def build_rag_graph():
    graph = Graph()

    def retrieve(state):
        if "paris" in state["question"].lower():
            return {"docs": ["Paris is the capital of France."]}
        return {"docs": []}

    def grade(state):
        return {"docs_ok": len(state["docs"]) > 0}

    def rewrite(state):
        return {"question": "Paris capital", "tries": state.get("tries", 0) + 1}

    def generate(state):
        return {"answer": "Paris"}

    graph.add_node("retrieve", retrieve)
    graph.add_node("grade", grade)
    graph.add_node("rewrite", rewrite)
    graph.add_node("generate", generate)
    graph.add_edge("retrieve", "grade")
    graph.add_conditional_edges("grade", lambda s: "generate" if s["docs_ok"] else "rewrite")
    graph.add_conditional_edges("rewrite", lambda s: "retrieve" if s["tries"] < 2 else "generate")
    graph.add_edge("generate", END)
    return graph


def test_good_docs_path():
    graph = build_rag_graph()
    final = graph.invoke({"question": "Tell me about Paris"}, "retrieve")
    assert final["answer"] == "Paris"
    assert final["docs_ok"] is True
    assert final["question"] == "Tell me about Paris"


def test_bad_docs_rewrite_path():
    graph = build_rag_graph()
    final = graph.invoke({"question": "capital city?"}, "retrieve")
    # First retrieve finds nothing, rewrite fixes the query, second retrieve finds Paris.
    assert final["tries"] == 1
    assert final["answer"] == "Paris"


def test_state_survives_all_nodes():
    graph = build_rag_graph()
    final = graph.invoke({"question": "What is the capital of France?"}, "retrieve")
    assert "question" in final and "docs" in final and "answer" in final


def test_unknown_node_raises():
    graph = Graph()
    graph.add_node("only", lambda s: {})
    try:
        graph.invoke({}, "missing")
    except KeyError:
        return
    raise AssertionError("unknown entry node should raise KeyError")


def test_non_terminating_graph_raises():
    graph = Graph()
    graph.add_node("loop", lambda s: {})
    graph.add_edge("loop", "loop")
    try:
        graph.invoke({}, "loop", max_steps=5)
    except RuntimeError:
        return
    raise AssertionError("a graph that never reaches END should raise RuntimeError")


def _run_tests():
    tests = [
        ("good docs go straight to generate", test_good_docs_path),
        ("bad docs rewrite and retry", test_bad_docs_rewrite_path),
        ("state survives every node", test_state_survives_all_nodes),
        ("unknown node raises KeyError", test_unknown_node_raises),
        ("non-terminating graph raises RuntimeError", test_non_terminating_graph_raises),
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
      "invoke loops while current != END: run the node, merge its updates into the state, then pick the next node from the conditional map first, the plain edges second.",
      "A node returns only its updates — merge with state.update(updates), never replace the state. Count steps and raise RuntimeError past max_steps.",
      "Minimal fix: in invoke, state.update(self.nodes[current](state)), then current = self.conditional[current](state) if current in self.conditional else self.edges.get(current, END).",
    ],
  },
  bugHunt: {
    title: "The graph that forgets the question",
    prompt: `This graph runs without errors, but the final state is missing keys the earlier nodes set — the question vanishes, the documents vanish, and the answer node cannot see what it needs. The tests below pin down the behaviour. Only the state handling in \`Graph.invoke\` is wrong; the nodes and edges are fine.`,
    starter: String.raw`END = "END"


class Graph:
    def __init__(self):
        self.nodes = {}
        self.edges = {}
        self.conditional = {}

    def add_node(self, name, fn):
        self.nodes[name] = fn

    def add_edge(self, src, dst):
        self.edges[src] = dst

    def add_conditional_edges(self, src, route_fn):
        self.conditional[src] = route_fn

    def invoke(self, state, entry, max_steps=50):
        current = entry
        steps = 0
        while current != END:
            if steps >= max_steps:
                raise RuntimeError("graph did not terminate")
            state = self.nodes[current](state)
            steps += 1
            if current in self.conditional:
                current = self.conditional[current](state)
            else:
                current = self.edges.get(current, END)
        return state
`,
    solution: String.raw`END = "END"


class Graph:
    def __init__(self):
        self.nodes = {}
        self.edges = {}
        self.conditional = {}

    def add_node(self, name, fn):
        self.nodes[name] = fn

    def add_edge(self, src, dst):
        self.edges[src] = dst

    def add_conditional_edges(self, src, route_fn):
        self.conditional[src] = route_fn

    def invoke(self, state, entry, max_steps=50):
        current = entry
        steps = 0
        while current != END:
            if steps >= max_steps:
                raise RuntimeError("graph did not terminate")
            updates = self.nodes[current](state)
            state.update(updates)
            steps += 1
            if current in self.conditional:
                current = self.conditional[current](state)
            else:
                current = self.edges.get(current, END)
        return state
`,
    tests: String.raw`def test_state_keeps_earlier_keys():
    graph = Graph()
    graph.add_node("retrieve", lambda s: {"docs": ["Paris is the capital."]})
    graph.add_node("generate", lambda s: {"answer": "Paris"})
    graph.add_edge("retrieve", "generate")
    final = graph.invoke({"question": "Capital of France?"}, "retrieve")
    assert final["question"] == "Capital of France?"
    assert final["docs"] == ["Paris is the capital."]
    assert final["answer"] == "Paris"


def test_empty_update_keeps_state():
    graph = Graph()
    graph.add_node("noop", lambda s: {})
    graph.add_node("done", lambda s: {"answer": "ok"})
    graph.add_edge("noop", "done")
    final = graph.invoke({"question": "hi"}, "noop")
    assert final["question"] == "hi"
    assert final["answer"] == "ok"


def test_conditional_still_routes():
    graph = Graph()
    graph.add_node("grade", lambda s: {"ok": True})
    graph.add_node("generate", lambda s: {"answer": "yes"})
    graph.add_conditional_edges("grade", lambda s: "generate" if s["ok"] else END)
    final = graph.invoke({}, "grade")
    assert final["answer"] == "yes"


def _run_tests():
    tests = [
        ("state keeps earlier keys", test_state_keeps_earlier_keys),
        ("empty update keeps the state", test_empty_update_keeps_state),
        ("conditional edge still routes", test_conditional_still_routes),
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
      "Trace the state by hand: after retrieve, the state should still contain the question. What does the buggy invoke assign to state?",
      "Nodes return updates, not a new state. Replacing the state with the updates throws away every key the node did not return.",
      "Minimal fix: keep the state and merge — updates = self.nodes[current](state), then state.update(updates).",
    ],
  },
  quiz: [
    {
      question: "What is a node in a LangGraph graph?",
      options: [
        "A database table for storing state",
        "A function that takes the shared state and returns updates to it",
        "A prompt template for the model",
        "A tool the agent can call",
      ],
      answer: 1,
      explain: "A node is one step: it reads the shared state and returns a dict of updates.",
    },
    {
      question: "What does a conditional edge do?",
      options: [
        "It runs two nodes at the same time",
        "It picks the next node by looking at the current state",
        "It retries a node that failed",
        "It ends the graph",
      ],
      answer: 1,
      explain: "A conditional edge is a routing function: given the state, it returns the name of the next node.",
    },
    {
      question: "Why must invoke merge a node's updates instead of replacing the state?",
      options: [
        "Merging is faster",
        "Because a node returns only its own updates — replacing would lose every key it did not return",
        "Because the state is read-only",
        "Because edges need the old state",
      ],
      answer: 1,
      explain: "Nodes return updates, not the full state. Replacing loses the question, the docs, everything earlier nodes set.",
    },
    {
      question: "A graph retries a failed retrieval. What must the state carry for the retry to be safe?",
      options: [
        "Nothing — the graph handles it",
        "A counter of attempts, so the retry stops after N tries",
        "The model's temperature",
        "The full transcript of every attempt",
      ],
      answer: 1,
      explain: "A retry without a counter is an infinite loop waiting for a bad day. The counter lives in the state.",
    },
    {
      question: "The final state is missing the question, but the answer is present. What is the most likely bug?",
      options: [
        "The retrieve node returned the wrong documents",
        "invoke replaced the state with each node's updates instead of merging them",
        "The conditional edge picked the wrong node",
        "The entry node was wrong",
      ],
      answer: 1,
      explain: "Replacing the state with updates keeps only the last node's keys — earlier keys like the question vanish.",
    },
  ],
};
