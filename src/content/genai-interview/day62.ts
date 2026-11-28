import type { DayContent } from "../types";

/**
 * GenAI Interview Day 62 — Agentic and corrective RAG.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday62: DayContent = {
  day: 62,
  phase: 4,
  kind: "content",
  title: "Agentic and corrective RAG",
  concept: "When retrieval plans and repairs itself",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "What is agentic RAG, and what does corrective RAG add?" The model answer starts with what plain RAG cannot do: decide for itself.

Plain RAG is a fixed pipeline — retrieve, then generate — and it runs the same way whether the retrieval was good or terrible. Agentic RAG puts an agent in charge of retrieval: the agent plans the query, decides which tools to call, checks the results, and retries with a rewritten query when the results are weak. Retrieval becomes a loop the agent controls, not a step in a script.

Corrective RAG is the repair loop made explicit. After retrieval, a grader scores each document for relevance. Relevant documents go to the generator. Irrelevant ones trigger a correction: rewrite the query and retrieve again, or fall back to a web search, or answer from the model's own knowledge with a clear label. The loop is: retrieve, grade, correct, generate — and the grading is what stops bad retrieval from becoming a bad answer.`,
      examples: [
        {
          title: "Retrieve, grade, correct, generate",
          code: String.raw`steps = ["retrieve", "grade", "correct", "generate"]
print(len(steps), "steps in the loop")`,
          expectedOutput: "4 steps in the loop",
        },
        {
          title: "A budget stops the loop",
          code: String.raw`max_rounds = 3
print("at most", max_rounds, "retrieval rounds")`,
          expectedOutput: "at most 3 retrieval rounds",
        },
      ],
    },
    {
      heading: "Follow-ups: loops, budgets, and grading",
      text: `The first follow-up is the loop: "What stops the agent retrieving forever?" The answer is a budget — a maximum number of retrieval rounds, a maximum number of tool calls, a time limit. Every agentic loop needs a budget, because an agent that can retry will retry, and a loop without a budget is an outage waiting for a user to trigger it.

The second follow-up is the grader: "Who grades the retrieved documents?" A small classifier, a relevance score, or the LLM itself as a judge — each with its own failure modes. An LLM grader is accurate and expensive; a score threshold is cheap and blunt. The model answer names the grader and its failure mode, not just the idea of grading.

The third follow-up is the fallback: "What happens when nothing is relevant?" The honest answers are: say so, answer from general knowledge with a label, or escalate to a human. The wrong answer is to generate anyway and hope the user does not notice — that is how a retrieval failure becomes a hallucination.`,
      examples: [
        {
          title: "Grading splits the documents",
          code: String.raw`scores = [0.9, 0.2, 0.8, 0.1]
relevant = [s for s in scores if s >= 0.7]
print(len(relevant), "relevant of", len(scores))`,
          expectedOutput: "2 relevant of 4",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers describe the loop and stop. "Agentic RAG uses an agent" is a definition, not an answer — the interviewer wants the budget, the grader, and the fallback. "More retrieval rounds are always better" is wrong: each round costs time and tokens, and the budget is what makes the system shippable. "The agent will know when to stop" is the most dangerous wrong answer — agents do not know when to stop; budgets do.

Another trap: confusing agentic RAG with corrective RAG. Agentic RAG is the agent planning and controlling retrieval; corrective RAG is the grade-and-repair loop on the retrieved documents. They overlap and they compose, but they are not the same thing, and an interviewer who asks for both wants both named.

> Why it matters in production: retrieval fails in production every day — stale indexes, bad chunks, ambiguous queries. A system that grades its own retrieval and repairs it is a system that degrades gracefully instead of hallucinating quietly.`,
      examples: [
        {
          title: "Nothing relevant means say so",
          code: String.raw`print("no relevant documents: say so, do not invent")`,
          expectedOutput: "no relevant documents: say so, do not invent",
        },
      ],
    },
  ],
  challenge: {
    title: "Corrective RAG: decide the next action",
    prompt: `Implement \`rag_action(faithfulness, threshold=0.7)\`. After retrieval, a faithfulness score grades the result: at or above \`threshold\`, answer ("answer"); from 0.4 up to the threshold, retrieve again with a rewritten query ("retrieve_more"); below 0.4, rewrite the question entirely ("rewrite_query"). Return the action string.

TIMEBOX: 10 minutes. Self-grade: 0.7 is "answer", 0.69 is "retrieve_more", 0.4 is "retrieve_more", 0.39 is "rewrite_query" — the boundaries are the test.`,
    starter: String.raw`def rag_action(faithfulness, threshold=0.7):
    """Return "answer", "retrieve_more" or "rewrite_query"
    from the faithfulness score."""
    raise NotImplementedError("rag_action is not implemented yet")
`,
    solution: String.raw`def rag_action(faithfulness, threshold=0.7):
    """Return "answer", "retrieve_more" or "rewrite_query"
    from the faithfulness score."""
    if faithfulness >= threshold:
        return "answer"
    if faithfulness >= 0.4:
        return "retrieve_more"
    return "rewrite_query"
`,
    tests: String.raw`def test_answer():
    assert rag_action(0.7) == "answer"
    assert rag_action(0.95) == "answer"


def test_retrieve_more():
    assert rag_action(0.69) == "retrieve_more"
    assert rag_action(0.4) == "retrieve_more"


def test_rewrite():
    assert rag_action(0.39) == "rewrite_query"
    assert rag_action(0.0) == "rewrite_query"


def test_custom_threshold():
    assert rag_action(0.8, threshold=0.9) == "retrieve_more"
    assert rag_action(0.9, threshold=0.9) == "answer"


def _run_tests():
    tests = [
        ("answer range", test_answer),
        ("retrieve more range", test_retrieve_more),
        ("rewrite range", test_rewrite),
        ("custom threshold", test_custom_threshold)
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
      "Check the highest threshold first: at or above threshold is 'answer'.",
      "Then 0.4 or above is 'retrieve_more'. Anything lower rewrites the query.",
      "Minimal fix: if faithfulness >= threshold return 'answer'; if faithfulness >= 0.4 return 'retrieve_more'; return 'rewrite_query'.",
    ],
  },
  bugHunt: {
    title: "The corrector that answers on weak retrieval",
    prompt: `This corrective-RAG decider is used in production, but weak retrieval keeps producing answers instead of corrections. The tests below pin down the behaviour. Find the bug and fix it — one threshold is wrong.`,
    starter: String.raw`def rag_action(faithfulness, threshold=0.7):
    if faithfulness >= 0.4:
        return "answer"
    if faithfulness >= 0.4:
        return "retrieve_more"
    return "rewrite_query"
`,
    solution: String.raw`def rag_action(faithfulness, threshold=0.7):
    if faithfulness >= threshold:
        return "answer"
    if faithfulness >= 0.4:
        return "retrieve_more"
    return "rewrite_query"
`,
    tests: String.raw`def test_retrieve_more():
    assert rag_action(0.69) == "retrieve_more"
    assert rag_action(0.4) == "retrieve_more"


def test_answer():
    assert rag_action(0.7) == "answer"
    assert rag_action(0.95) == "answer"


def test_rewrite():
    assert rag_action(0.39) == "rewrite_query"


def _run_tests():
    tests = [
        ("retrieve more range", test_retrieve_more),
        ("answer range", test_answer),
        ("rewrite range", test_rewrite)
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
      "A faithfulness of 0.69 should trigger another retrieval. What does the buggy code return for 0.69?",
      "The first threshold is 0.4 when it should be the threshold parameter — 0.7 by default.",
      "Minimal fix: compare against threshold in the first branch, not 0.4.",
    ],
  },
  quiz: [
    {
      question: "What makes RAG agentic rather than plain?",
      options: [
        "A bigger model",
        "An agent plans retrieval, decides which tools to call, checks results and retries with a rewritten query",
        "More chunks",
        "A longer context window",
      ],
      answer: 1,
      explain: "Retrieval becomes a loop the agent controls — plan, call tools, check, retry — not a fixed step in a script.",
    },
    {
      question: "What does corrective RAG add?",
      options: [
        "A bigger index",
        "A grade-and-repair loop: score retrieved documents, rewrite the query or fall back when they are irrelevant",
        "Faster embeddings",
        "More context",
      ],
      answer: 1,
      explain: "Retrieve, grade, correct, generate. Grading is what stops bad retrieval from becoming a bad answer.",
    },
    {
      question: "What stops an agentic retrieval loop from running forever?",
      options: [
        "The agent knows when to stop",
        "A budget: a maximum number of retrieval rounds, tool calls, or time",
        "A bigger context window",
        "The user's patience",
      ],
      answer: 1,
      explain: "An agent that can retry will retry. A loop without a budget is an outage waiting for a user to trigger it.",
    },
    {
      question: "Who grades the retrieved documents, and what is the trade-off?",
      options: [
        "Only the LLM, always",
        "A small classifier, a relevance score, or the LLM as judge — the LLM grader is accurate and expensive, a score threshold is cheap and blunt",
        "The user, after the answer",
        "Nobody — grading is optional",
      ],
      answer: 1,
      explain: "Name the grader and its failure mode. An answer that says 'we grade it' without saying how is incomplete.",
    },
    {
      question: "What should the system do when nothing retrieved is relevant?",
      options: [
        "Generate anyway and hope",
        "Say so, answer from general knowledge with a label, or escalate to a human",
        "Retrieve more forever",
        "Return an empty answer with no explanation",
      ],
      answer: 1,
      explain: "Generating anyway turns a retrieval failure into a hallucination. Saying so is the honest fallback.",
    },
  ],
};
