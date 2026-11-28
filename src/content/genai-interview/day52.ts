import type { DayContent } from "../types";

/**
 * GenAI Interview Day 52 — Whiteboard communication drills.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday52: DayContent = {
  day: 52,
  phase: 3,
  kind: "content",
  title: "Whiteboard communication drills",
  concept: "Talk while you build",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the board",
      text: `The interviewer says: "Talk me through it while you build it." The board is blank, the marker is in your hand, and the first thirty seconds decide the round.

Start with the plan, not the drawing. Say the steps before you draw them: "First the requirements, then the components, then the data flow, then the failure modes." Then draw in that order, narrating each box as it appears: "This box is the API gateway — it owns auth and rate limits." A box drawn in silence is a box the interviewer has to interpret; a box drawn with its reason attached is a design decision.

Write the numbers on the board too. 1,000 queries a second, 500 tokens per query, 30 million tokens a minute — the estimation lives where the interviewer can see it, and it stays visible while the design grows around it.`,
      examples: [
        {
          title: "Plan before drawing",
          code: String.raw`steps = ["requirements", "components", "data flow", "failure modes"]
print(len(steps), "steps, in order")`,
          expectedOutput: "4 steps, in order",
        },
        {
          title: "Numbers stay visible",
          code: String.raw`print(1000, "queries a second, on the board")`,
          expectedOutput: "1000 queries a second, on the board",
        },
      ],
    },
    {
      heading: "The follow-ups while you draw",
      text: `The interviewer will interrupt while you draw, and that is the point of the drill. "Why is that box separate?" — the answer is the reason it exists, not its name: "The gateway is separate because auth and rate limits are one policy for every model, not one per service." "What happens when that box dies?" — the answer is the failure mode, drawn as an arrow to the fallback: "Traffic goes to the smaller model, and the gateway logs the failover."

Practise the interruption. Have someone ask "why" after every box you draw, and answer in one sentence before drawing the next. If a "why" has no answer, the box does not belong on the board — erase it, and say why you erased it. Erasing a box with a reason scores more than defending a box without one.

End by stepping back and reading the board as the interviewer would: requirements at the top, flow left to right, numbers visible, failure modes in a corner. If you cannot read it back in thirty seconds, it is not finished.`,
      examples: [
        {
          title: "Every box needs a why",
          code: String.raw`print("gateway: one policy for auth and rate limits")`,
          expectedOutput: "gateway: one policy for auth and rate limits",
        },
      ],
    },
    {
      heading: "The wrong ways to whiteboard",
      text: `The common wrong answers are about silence and clutter. "I will draw the whole thing, then explain it" — the interviewer grades the building, not the finished picture, and a silent five minutes is five ungraded minutes. "I will draw every component I can think of" — a crowded board is unreadable, and each extra box is another "why" you cannot answer. "I will apologise for my handwriting" — nobody grades handwriting; apologising spends time and confidence on nothing.

Another trap: the board as a script. If you have memorised a diagram and reproduce it regardless of the question, the first follow-up breaks it — "what if the budget were halved?" needs the diagram to change, and a memorised diagram cannot. Draw the answer to this question, not the diagram you practised.

> Why it matters in production: whiteboarding is design review. The engineers who can draw a system, name each box's reason, and erase the box that has none are the engineers whose designs survive review.`,
      examples: [
        {
          title: "Read it back in thirty seconds",
          code: String.raw`print(30, "seconds to read the board back")`,
          expectedOutput: "30 seconds to read the board back",
        },
      ],
    },
  ],
  challenge: {
    title: "Number the whiteboard plan",
    prompt: `Implement \`format_plan(steps)\`. Return the plan as numbered lines starting at 1: "1. requirements", one step per line, joined with newlines. An empty plan returns an empty string.

TIMEBOX: 10 minutes. Self-grade: the plan starts at 1, not 0 — the interviewer reads it, and "0. requirements" is a bug they can see.`,
    starter: String.raw`def format_plan(steps):
    """Return steps as numbered lines starting at 1,
    one per line. Empty steps gives ""."""
    raise NotImplementedError("format_plan is not implemented yet")
`,
    solution: String.raw`def format_plan(steps):
    """Return steps as numbered lines starting at 1,
    one per line. Empty steps gives ""."""
    return "\n".join(f"{i + 1}. {step}" for i, step in enumerate(steps))
`,
    tests: String.raw`def test_three_steps():
    assert format_plan(["requirements", "components", "flow"]) == (
        "1. requirements\n2. components\n3. flow")


def test_one_step():
    assert format_plan(["requirements"]) == "1. requirements"


def test_empty():
    assert format_plan([]) == ""


def _run_tests():
    tests = [
        ("three steps", test_three_steps),
        ("one step", test_one_step),
        ("empty plan", test_empty)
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
      "Number the steps with enumerate, but start the numbering at 1.",
      "Join the numbered lines with newlines; an empty list joins to an empty string.",
      "Minimal fix: return '\n'.join(f'{i + 1}. {step}' for i, step in enumerate(steps)).",
    ],
  },
  bugHunt: {
    title: "The plan that starts at zero",
    prompt: `This plan formatter is used on the whiteboard, but every plan starts at 0 and confuses the interviewer. The tests below pin down the behaviour. Find the bug and fix it — only the numbering is wrong.`,
    starter: String.raw`def format_plan(steps):
    return "\n".join(f"{i}. {step}" for i, step in enumerate(steps))
`,
    solution: String.raw`def format_plan(steps):
    return "\n".join(f"{i + 1}. {step}" for i, step in enumerate(steps))
`,
    tests: String.raw`def test_starts_at_one():
    assert format_plan(["requirements", "components"]) == (
        "1. requirements\n2. components")


def test_one_step():
    assert format_plan(["requirements"]) == "1. requirements"


def test_empty():
    assert format_plan([]) == ""


def _run_tests():
    tests = [
        ("starts at one", test_starts_at_one),
        ("one step", test_one_step),
        ("empty plan", test_empty)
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
      "enumerate starts at 0 by default. What number should the first step show?",
      "The first step must be '1. requirements', not '0. requirements'.",
      "Minimal fix: number with i + 1, or pass start=1 to enumerate.",
    ],
  },
  quiz: [
    {
      question: "What do you do first on a whiteboard?",
      options: [
        "Draw all the boxes",
        "Say the plan — the steps in order — before drawing anything",
        "Write your name",
        "Apologise for your handwriting",
      ],
      answer: 1,
      explain: "Plan first, then draw in that order, narrating each box as it appears.",
    },
    {
      question: "The interviewer interrupts with 'why is that box separate?'. What is the right answer?",
      options: [
        "Its name",
        "The reason it exists — for example, one policy for auth and rate limits",
        "'Because the diagram needs it'",
        "Silence, then keep drawing",
      ],
      answer: 1,
      explain: "Every box needs a reason, not just a name. A 'why' with no answer means the box does not belong.",
    },
    {
      question: "What should you do when a box has no good 'why'?",
      options: [
        "Defend it anyway",
        "Erase it, and say why you erased it",
        "Draw it bigger",
        "Ignore the question",
      ],
      answer: 1,
      explain: "Erasing a box with a reason scores more than defending a box without one.",
    },
    {
      question: "Where do the numbers go on the board?",
      options: [
        "Nowhere — numbers are spoken, not written",
        "On the board, visible, while the design grows around them",
        "On a separate page",
        "At the end, if time remains",
      ],
      answer: 1,
      explain: "The estimation lives where the interviewer can see it — 1,000 queries a second, tokens per minute — and stays visible.",
    },
    {
      question: "How do you finish a whiteboard design?",
      options: [
        "Stop drawing and wait",
        "Step back and read the board as the interviewer would, in thirty seconds",
        "Add more boxes",
        "Erase everything",
      ],
      answer: 1,
      explain: "Read it back: requirements at the top, flow left to right, numbers visible, failure modes in a corner. If you cannot read it in thirty seconds, it is not finished.",
    },
  ],
};
