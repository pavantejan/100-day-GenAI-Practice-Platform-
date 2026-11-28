import type { DayContent } from "./types";

/**
 * Day 57 — Review and phase exam.
 * Verified with scripts/verify-content.mjs (quiz-only exam day).
 */
export const day57: DayContent = {
  day: 57,
  phase: 3,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 3 recap: what matters most",
      text: `Sixteen days of agents, distilled to the ideas that will still matter in a year.

**Composition beats frameworks.** A chain is prompt, model, parser joined with \`|\`; a ReAct loop is Thought, Action, Observation; a LangGraph graph is nodes, edges and a shared state. You built all three from scratch — so when a framework misbehaves, you know what it is doing underneath.

**Validation is the wall between the model and the world.** Tool arguments are validated before execution, JSON actions are validated against an allowlist, and destructive actions wait for a human. The model suggests; your code decides.

**Every loop needs an exit.** Step budgets, round budgets, revision limits, token budgets — the same rule everywhere: a loop that cannot end will end your run, your context window, or your bill.

**Memory is a layer, not a list.** A sliding window forgets, a summary keeps the meaning, and a fact store keeps what must never be lost. Test memory by overflowing it and checking the facts survive.

**Evals decide what "better" means.** Five tasks, three checks each, run on every change. Without the benchmark, every prompt change is a guess.`,
      examples: [],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam, and it is taken **without AI help** — no model, no notes from the lessons, no searching. That is the point: the phase gate measures what you can do on your own, because that is what an interview and a production incident both measure.

The quiz below has five questions, one per major theme of the phase: LCEL chains, tool validation, ReAct and graphs, memory, and guardrails with cost control. The pass bar is 4 out of 5 — 80%, the same bar as every phase gate. If you score below it, the remediation is a review day, not a restart: re-read the days you missed, rebuild the failing pattern from scratch, and retake.

After the exam, the capstone days (58–59) are the other half of the gate: a working multi-agent research assistant, a recorded demo, and the written "when NOT to use agents" note. The exam proves you know the patterns; the capstone proves you can ship them.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "In a prompt | model | parser chain, what happens if the parser step is placed before the model step?",
      options: [
        "Nothing — the steps are independent",
        "The parser receives the prompt text instead of a model reply, and the model receives a parsed dict",
        "The chain runs twice as fast",
        "The prompt template stops formatting",
      ],
      answer: 1,
      explain: "Steps run left to right, so order is the contract: prompt formats, model replies, parser parses.",
    },
    {
      question: "A model calls a tool with days=True where the schema says int. What should the framework do?",
      options: [
        "Accept it — True equals 1",
        "Reject it: bool is a subclass of int, so the validator must explicitly refuse bools for int arguments",
        "Convert it to 1 silently",
        "Ask the model to retry with a different tool",
      ],
      answer: 1,
      explain: "isinstance(True, int) is True, so an int check needs an explicit bool rejection.",
    },
    {
      question: "A ReAct agent repeats the same tool call with the same argument until the step budget stops it. What is the most likely bug?",
      options: [
        "The step budget is too low",
        "The observation is never appended to the scratchpad, so the model sees the same transcript every step",
        "The tool is too slow",
        "The model is too small",
      ],
      answer: 1,
      explain: "Without the observation in the scratchpad, nothing changes between steps, so the model repeats the same action.",
    },
    {
      question: "After a long conversation, an agent forgets the user's name although it was the first message. What failed?",
      options: [
        "The fact store was never written",
        "The summariser kept only the newest folded message and dropped the earliest facts",
        "The window was too large",
        "The model was retrained",
      ],
      answer: 1,
      explain: "A summary that replaces itself with only the last folded message loses the earliest facts, including the name.",
    },
    {
      question: "An agent's bill is double its token budget, although no step exceeded the budget. What is the most likely bug?",
      options: [
        "The model is overcharging",
        "The budget charges only output tokens and never counts the input tokens",
        "The step budget is too high",
        "The run has too many tools",
      ],
      answer: 1,
      explain: "Input tokens — prompt, scratchpad, tool results — are usually the larger half of a run's cost. A budget that ignores them is not a budget.",
    },
  ],
};
