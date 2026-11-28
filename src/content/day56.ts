import type { DayContent } from "./types";

/**
 * Day 56 — Capstone prep.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day56: DayContent = {
  day: 56,
  phase: 3,
  kind: "content",
  title: "Capstone prep",
  concept: "Design doc for the research assistant",
  minutes: 80,
  sections: [
    {
      heading: "What you are building",
      text: `Capstone 3 is a **multi-agent research assistant**: you give it a research question, and it plans the research, searches and fetches sources through MCP tools, drafts an answer, and asks a human to approve the answer before it is delivered. Three ideas from this phase come together in one system: a LangGraph graph for the workflow, MCP tools for search and fetch, and a human-in-the-loop approval gate for the final answer.

The assistant has four agents in a graph. The **planner** decomposes the question into search tasks. The **researcher** runs the searches and fetches the sources. The **critic** checks the draft against the sources — every claim needs a citation. The **writer** assembles the final answer. A conditional edge sends a failed critique back to the researcher for another round, and the approval gate sits between the writer and the user.

Before you write code, write the design doc. A design doc is a contract with yourself: what the system does, what it does not do, what the graph looks like, which tools exist, where the human sits, and how you will know it works. The rest of today is that doc — and a validator that checks a doc is complete.`,
      examples: [
        {
          title: "The research assistant's graph, as a list of nodes",
          code: String.raw`nodes = ["planner", "researcher", "critic", "writer", "approval_gate"]
edges = [
    ("planner", "researcher"),
    ("researcher", "critic"),
    ("critic", "researcher"),
    ("critic", "writer"),
    ("writer", "approval_gate"),
]
print("nodes:", len(nodes))
for src, dst in edges:
    print(src, "->", dst)`,
          expectedOutput: "nodes: 5\nplanner -> researcher\nresearcher -> critic\ncritic -> researcher\ncritic -> writer\nwriter -> approval_gate",
        },
        {
          title: "The approval gate sits last, before the user",
          code: String.raw`pipeline = ["plan", "research", "critique", "write", "approve", "deliver"]
print("human approval at step", pipeline.index("approve") + 1, "of", len(pipeline))
print("nothing is delivered before:", pipeline[pipeline.index("approve")])`,
          expectedOutput: "human approval at step 5 of 6\nnothing is delivered before: approve",
        },
      ],
    },
    {
      heading: "The design doc's sections",
      text: `A complete design doc for this capstone has seven sections. **Goal**: one sentence — what question does the assistant answer, for whom? **Users**: who uses it and what they expect. **Tools**: the MCP tools it exposes, with their contracts. **Graph nodes**: the nodes and the edges between them, including the retry loop and the approval gate. **Approval gates**: exactly which actions need a human, and what happens on rejection. **Eval criteria**: the benchmark — five questions, the expected answers, and the pass bar. **Risks**: what could go wrong, and the guardrail for each risk.

An empty section is a missing section. A doc that lists "tools" and then says nothing about them is not a design — it is a heading. That is why today's coding challenge is a validator: it checks that every required section exists **and** is non-empty, and reports exactly which ones are missing. Use it on your own doc before you start building tomorrow.`,
      examples: [
        {
          title: "A design doc is a dict of sections",
          code: String.raw`REQUIRED = ["goal", "users", "tools", "graph_nodes", "approval_gates", "eval_criteria", "risks"]
doc = {
    "goal": "Answer research questions with cited sources.",
    "users": "Analysts who need sourced briefs.",
    "tools": ["search", "fetch"],
    "graph_nodes": ["planner", "researcher", "critic", "writer"],
    "approval_gates": ["final answer"],
    "eval_criteria": "5-question benchmark, 4/5 to pass.",
    "risks": "Hallucinated citations; guardrail: every claim needs a source.",
}
print("sections:", len(doc))
print("complete:", all(section in doc for section in REQUIRED))`,
          expectedOutput: "sections: 7\ncomplete: True",
        },
      ],
    },
    {
      heading: "How you will know it works",
      text: `The capstone has three acceptance tests, and you should decide them now, in the doc, before the build starts. First, the **demo**: a recorded run on a real research question, showing the plan, the searches, the critique, the approval, and the delivered answer. Second, the **benchmark**: five questions with known answers, scored like Day 50 — the assistant must score at least 4/5. Third, the **decision note**: a written "when NOT to use agents" — the cases where a plain RAG pipeline or a single model call is the right answer, and this multi-agent system is overkill.

Write the note honestly. The strongest engineers in this program are the ones who can say "this does not need an agent" — and mean it. A research assistant that searches three sources and summarises them probably does not need four agents; yours earns them by planning, critiquing against sources, and getting human approval on the result.

> Why it matters in production: the design doc is the cheapest place to find a bad idea. An hour on the doc today saves a week rebuilding the graph tomorrow — and the eval criteria you write now are the tests you will run on Day 59.`,
      examples: [
        {
          title: "The phase gate, as a checklist",
          code: String.raw`gate = [
    ("exam score", ">= 80%"),
    ("capstone demo", "recorded and working"),
    ("decision note", "'when NOT to use agents' written"),
]
for item, bar in gate:
    print(item + ":", bar)`,
          expectedOutput: "exam score: >= 80%\ncapstone demo: recorded and working\ndecision note: 'when NOT to use agents' written",
        },
      ],
    },
  ],
  challenge: {
    title: "Validate a capstone design doc",
    prompt: `Implement \`validate_design_doc\` below. A design doc is a dict of sections. The required sections are "goal", "users", "tools", "graph_nodes", "approval_gates", "eval_criteria" and "risks". A section is a problem when it is missing OR empty (an empty string, or an empty list). Return the list of problem section names, in the required order. A complete doc returns [].`,
    starter: String.raw`REQUIRED_SECTIONS = [
    "goal",
    "users",
    "tools",
    "graph_nodes",
    "approval_gates",
    "eval_criteria",
    "risks",
]


def validate_design_doc(doc):
    """Return the list of required sections that are missing or empty,
    in REQUIRED_SECTIONS order. A complete doc returns []."""
    raise NotImplementedError("validate_design_doc is not implemented yet")
`,
    solution: String.raw`REQUIRED_SECTIONS = [
    "goal",
    "users",
    "tools",
    "graph_nodes",
    "approval_gates",
    "eval_criteria",
    "risks",
]


def validate_design_doc(doc):
    """Return the list of required sections that are missing or empty,
    in REQUIRED_SECTIONS order. A complete doc returns []."""
    problems = []
    for section in REQUIRED_SECTIONS:
        if section not in doc:
            problems.append(section)
        elif not doc[section]:
            problems.append(section)
    return problems
`,
    tests: String.raw`def complete_doc():
    return {
        "goal": "Answer research questions with cited sources.",
        "users": "Analysts who need sourced briefs.",
        "tools": ["search", "fetch"],
        "graph_nodes": ["planner", "researcher", "critic", "writer"],
        "approval_gates": ["final answer"],
        "eval_criteria": "5-question benchmark, 4/5 to pass.",
        "risks": "Hallucinated citations; guardrail: every claim needs a source.",
    }


def test_complete_doc_passes():
    assert validate_design_doc(complete_doc()) == []


def test_missing_section_reported():
    doc = complete_doc()
    del doc["risks"]
    assert validate_design_doc(doc) == ["risks"]


def test_empty_string_section_reported():
    doc = complete_doc()
    doc["goal"] = ""
    assert validate_design_doc(doc) == ["goal"]


def test_empty_list_section_reported():
    doc = complete_doc()
    doc["tools"] = []
    doc["graph_nodes"] = []
    assert validate_design_doc(doc) == ["tools", "graph_nodes"]


def test_multiple_problems_in_required_order():
    doc = complete_doc()
    doc["risks"] = ""
    del doc["goal"]
    doc["users"] = ""
    assert validate_design_doc(doc) == ["goal", "users", "risks"]


def test_extra_sections_ignored():
    doc = complete_doc()
    doc["timeline"] = "two days"
    assert validate_design_doc(doc) == []


def _run_tests():
    tests = [
        ("complete doc passes", test_complete_doc_passes),
        ("missing section reported", test_missing_section_reported),
        ("empty string section reported", test_empty_string_section_reported),
        ("empty list section reported", test_empty_list_section_reported),
        ("multiple problems in required order", test_multiple_problems_in_required_order),
        ("extra sections ignored", test_extra_sections_ignored),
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
      "Walk REQUIRED_SECTIONS in order and check each one: missing from the doc, or present but empty.",
      "An empty string and an empty list are both falsy in Python — `not doc[section]` catches both, but only after you have checked the section exists.",
      "Minimal fix: for each section, append it when it is not in doc, or when not doc[section]; return the problems list.",
    ],
  },
  bugHunt: {
    title: "The validator that approves empty sections",
    prompt: `This design-doc validator approves docs with empty sections: a doc whose "tools" section is an empty list and whose "goal" is an empty string passes as complete. It checks presence but never checks content. The tests below pin down the behaviour. Only the emptiness check in \`validate_design_doc\` is missing; the missing-section check is fine.`,
    starter: String.raw`REQUIRED_SECTIONS = [
    "goal",
    "users",
    "tools",
    "graph_nodes",
    "approval_gates",
    "eval_criteria",
    "risks",
]


def validate_design_doc(doc):
    problems = []
    for section in REQUIRED_SECTIONS:
        if section not in doc:
            problems.append(section)
    return problems
`,
    solution: String.raw`REQUIRED_SECTIONS = [
    "goal",
    "users",
    "tools",
    "graph_nodes",
    "approval_gates",
    "eval_criteria",
    "risks",
]


def validate_design_doc(doc):
    problems = []
    for section in REQUIRED_SECTIONS:
        if section not in doc:
            problems.append(section)
        elif not doc[section]:
            problems.append(section)
    return problems
`,
    tests: String.raw`def complete_doc():
    return {
        "goal": "Answer research questions with cited sources.",
        "users": "Analysts.",
        "tools": ["search", "fetch"],
        "graph_nodes": ["planner", "researcher"],
        "approval_gates": ["final answer"],
        "eval_criteria": "4/5 to pass.",
        "risks": "Hallucinated citations.",
    }


def test_empty_string_reported():
    doc = complete_doc()
    doc["goal"] = ""
    assert validate_design_doc(doc) == ["goal"]


def test_empty_list_reported():
    doc = complete_doc()
    doc["tools"] = []
    assert validate_design_doc(doc) == ["tools"]


def test_missing_still_reported():
    doc = complete_doc()
    del doc["risks"]
    assert validate_design_doc(doc) == ["risks"]


def test_complete_doc_still_passes():
    assert validate_design_doc(complete_doc()) == []


def _run_tests():
    tests = [
        ("empty string section reported", test_empty_string_reported),
        ("empty list section reported", test_empty_list_reported),
        ("missing section still reported", test_missing_still_reported),
        ("complete doc still passes", test_complete_doc_still_passes),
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
      "The validator reports missing sections correctly, but an empty string and an empty list are both present as keys. What does `section not in doc` say about them?",
      "The bug is a missing check: presence is tested, but emptiness is not — an empty string or list passes as complete.",
      "Minimal fix: after the missing check, add `elif not doc[section]: problems.append(section)` — empty strings and empty lists are both falsy.",
    ],
  },
  quiz: [
    {
      question: "What are the four agents in the capstone research assistant?",
      options: [
        "Planner, researcher, critic, writer",
        "Searcher, fetcher, summariser, sender",
        "Coder, reviewer, tester, deployer",
        "Reader, writer, editor, publisher",
      ],
      answer: 0,
      explain: "Planner decomposes the question, researcher gathers sources, critic checks claims against sources, writer assembles the answer.",
    },
    {
      question: "Where does the human approval gate sit in the graph?",
      options: [
        "Before the planner",
        "Between the writer and the user — nothing is delivered before approval",
        "After the researcher",
        "There is no gate; the writer delivers directly",
      ],
      answer: 1,
      explain: "The gate sits last: the writer's draft goes to a human, and only an approved answer is delivered.",
    },
    {
      question: "What does the critic check?",
      options: [
        "The spelling of the draft",
        "Every claim in the draft against the sources — each claim needs a citation",
        "The speed of the researcher",
        "The planner's task list",
      ],
      answer: 1,
      explain: "The critic verifies claims against fetched sources; a claim without a source goes back for another research round.",
    },
    {
      question: "A design doc has a 'tools' section that is an empty list. Is the doc complete?",
      options: [
        "Yes — the section exists",
        "No — an empty section is a missing section; the doc must say which tools exist",
        "Only if the graph nodes are filled in",
        "Yes, if the goal is written",
      ],
      answer: 1,
      explain: "Presence is not completeness. An empty tools section says nothing about the tools — the validator must flag it.",
    },
    {
      question: "What is the point of the 'when NOT to use agents' decision note?",
      options: [
        "To argue against the capstone",
        "To show judgment: the cases where a plain pipeline or a single call is the right answer and the multi-agent system is overkill",
        "To list the tools not used",
        "To document the exam score",
      ],
      answer: 1,
      explain: "Knowing when not to use agents is the senior skill the capstone proves — the note is part of the phase gate.",
    },
  ],
};
