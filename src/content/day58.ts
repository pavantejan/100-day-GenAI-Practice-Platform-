import type { DayContent } from "./types";

/**
 * Day 58 — Capstone 3, day 1: multi-agent research assistant.
 * Verified with scripts/verify-content.mjs (capstone day: no exercises).
 */
export const day58: DayContent = {
  day: 58,
  phase: 3,
  kind: "capstone",
  title: "Capstone 3 — multi-agent research assistant",
  concept: "LangGraph, MCP tools, human-in-the-loop approval",
  minutes: 80,
  brief: `Build a multi-agent research assistant: given a research question, it plans the research, searches and fetches sources through MCP tools, drafts a cited answer, and asks a human to approve the answer before delivery. LangGraph for the workflow, MCP tools for search and fetch, a human-in-the-loop approval gate on the final answer, a 5-question benchmark scored like Day 50, and a recorded demo. Portfolio artifact #3.`,
  sections: [
    {
      heading: "What to build",
      text: `Build a multi-agent research assistant: given a research question, it plans the research, searches and fetches sources through MCP tools, drafts a cited answer, and asks a human to approve the answer before delivery. LangGraph runs the workflow, MCP tools do the searching and fetching, and a human-in-the-loop approval gate sits on the final answer.

The graph has five nodes. The **planner** decomposes the question into search tasks. The **researcher** runs the searches and fetches the sources through the MCP server. The **critic** checks the draft against the sources — every claim needs a citation, and a failed check loops back to the researcher. The **writer** assembles the final answer. The **approval gate** pauses the graph and waits for a human: approve and the answer is delivered, reject and the writer revises, up to two revisions.

The MCP server exposes two tools: **search** (finds sources for a query) and **fetch** (returns the text of a source). Both are validated the way Day 48 taught: unknown tools and missing arguments return structured errors, never crashes. The researcher also gets a step budget (5 steps) and a token budget for the run, with degradation to summaries when the budget gets tight.`,
      examples: [
        {
          title: "The capstone graph skeleton",
          code: String.raw`END = "END"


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

    def invoke(self, state, entry):
        current = entry
        while current != END:
            state.update(self.nodes[current](state))
            if current in self.conditional:
                current = self.conditional[current](state)
            else:
                current = self.edges.get(current, END)
        return state


graph = Graph()
for node in ["planner", "researcher", "critic", "writer", "approval_gate"]:
    graph.add_node(node, lambda s, n=node: {"last_node": n})
graph.add_edge("planner", "researcher")
graph.add_edge("researcher", "critic")
graph.add_conditional_edges("critic", lambda s: "researcher" if not s.get("cited") else "writer")
graph.add_edge("writer", "approval_gate")
graph.add_edge("approval_gate", END)
final = graph.invoke({"question": "Why is the sky blue?", "cited": True}, "planner")
print("ran through:", final["last_node"])`,
          expectedOutput: "ran through: approval_gate",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Today is the build day; tomorrow is the test and demo day. Get the whole loop running end to end before you polish any single part — a working assistant with stub tools beats a perfect planner with no researcher.

1. **MCP server.** Two tools, search and fetch, with validation and structured errors. Start with an in-memory source list (five short documents on your chosen topic) so the whole system runs offline.
2. **The graph.** Five nodes and the conditional edge from critic back to researcher. The critic's check is simple for now: every sentence in the draft must name a source the researcher actually fetched.
3. **The approval gate.** The graph pauses after the writer with status "waiting_approval". A resume function takes the human's decision: approve delivers, reject revises (max two revisions, then abandoned).
4. **Guardrails.** Step budget of 5 for the researcher, token budget for the run, and a loop detector on the trace that flags the same search three times in a row.
5. **First end-to-end run.** One research question, all the way from planner to approval, with the trace printed. If the trace shows a loop or a lost piece of state, fix it now — tomorrow is for the benchmark and the demo, not for debugging the graph.`,
      examples: [],
    },
    {
      heading: "What to deliver",
      text: `By the end of today you should have a working assistant in your repo: the MCP server, the LangGraph workflow, the approval gate, and one clean end-to-end run on a real question, with its trace saved. Commit it with a message that says what runs and what does not yet — the benchmark and the demo come tomorrow, so today ends with a working loop, not a finished product.

Keep the "when NOT to use agents" note in mind as you build: write down every moment the multi-agent machinery feels heavier than the job — a question that needed one search, a critique round that changed nothing. Those notes become tomorrow's decision note, and they are worth more than the code when an interviewer asks why you built it this way.`,
      examples: [],
    },
  ],
};
