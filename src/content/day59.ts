import type { DayContent } from "./types";

/**
 * Day 59 — Capstone 3, day 2: finish, test, record the demo.
 * Verified with scripts/verify-content.mjs (capstone day: no exercises).
 */
export const day59: DayContent = {
  day: 59,
  phase: 3,
  kind: "capstone",
  title: "Capstone 3 — multi-agent research assistant",
  concept: "Recorded demo",
  minutes: 80,
  brief: `Finish the research assistant: run the 5-question benchmark and report the score, test the guardrails (step budget, token budget, approval gate), write the "when NOT to use agents" decision note, and record the demo — a full run on a real research question showing the plan, the searches, the critique, the human approval, and the delivered answer. Portfolio artifact #3.`,
  sections: [
    {
      heading: "Finish the build, then test it",
      text: `Finish the research assistant: run the 5-question benchmark and report the score, test the guardrails (step budget, token budget, approval gate), write the "when NOT to use agents" decision note, and record the demo — a full run on a real research question showing the plan, the searches, the critique, the human approval, and the delivered answer.

Start with the benchmark. Five questions with known answers, scored the way Day 50 taught: a task passes only when the answer matches, the steps stay in budget, and only allowlisted tools were used. Write the five questions now if you have not already — two factual lookups, two that need two sources combined, and one the assistant should get wrong or refuse (a question with no good sources). The pass bar is 4/5. Record the score, the failures, and what each failure was: a retrieval miss, a critique miss, or a budget stop.

Then attack the guardrails. Send a question that makes the researcher loop on the same search — the loop detector must flag it and the step budget must stop it. Approve nothing and check that nothing is delivered. Reject twice and check the third draft is abandoned, not sent. Run a question with a tiny token budget and check the run degrades to summaries instead of crashing. Each of these is a test you can re-run; write them down as the capstone's test list.`,
      examples: [
        {
          title: "The demo run, end to end, with stubs",
          code: String.raw`def run_demo(question):
    print("Q:", question)
    print("planner: 2 search tasks")
    print("researcher: searched 'blue sky scattering', fetched 2 sources")
    print("critic: every claim has a citation")
    print("writer: draft ready")
    print("approval: human approved")
    print("delivered: answer with 2 citations")


run_demo("Why is the sky blue?")`,
          expectedOutput: "Q: Why is the sky blue?\nplanner: 2 search tasks\nresearcher: searched 'blue sky scattering', fetched 2 sources\ncritic: every claim has a citation\nwriter: draft ready\napproval: human approved\ndelivered: answer with 2 citations",
        },
      ],
    },
    {
      heading: "Record the demo",
      text: `The demo is the artifact: a recording of one full run on a real research question, showing the plan, the searches, the critique, the human approval, and the delivered answer. Keep it short — three minutes, one question, no editing tricks. The viewer should see the graph working: the planner's tasks, the researcher's sources, the critic's check, the approval pause, and the final cited answer.

Record it in one take if you can. If something goes wrong mid-demo, that is useful too — show the loop detector catching it or the approval gate holding the answer. A demo that shows the guardrails working is more convincing than a demo that never needed them.

Narrate as you go: what each agent is doing, and why. The audience is a future interviewer, and the story is "I built a multi-agent system and I can show you it working, including the parts that stop it from going wrong".`,
      examples: [],
    },
    {
      heading: "What to deliver",
      text: `By the end of today the capstone is done and the phase gate is complete. Deliver four things, all in the repo:

1. **The working assistant** — MCP server, LangGraph workflow, approval gate, guardrails — with the benchmark score in the README (score out of 5, plus what failed and why).
2. **The recorded demo** — one full run, plan to approval to delivered answer, three minutes.
3. **The decision note** — "when NOT to use agents": the cases where a plain RAG pipeline or a single model call is the right answer. Be specific: name a question your assistant handled that a single search would have answered faster and cheaper.
4. **The test list** — the guardrail attacks from this morning, written as repeatable checks: loop detection, approval holding, rejection abandoning, token-budget degradation.

Phase 3's gate is the exam at 80% plus this capstone working with its demo. When both are done, the phase is done — and you have the third portfolio artifact: a multi-agent system you can explain, demo, and defend, including the parts you chose not to build.`,
      examples: [],
    },
  ],
};
