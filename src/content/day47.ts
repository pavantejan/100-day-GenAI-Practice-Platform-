import type { DayContent } from "./types";

/**
 * Day 47 — Planning: decomposition and self-reflection.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day47: DayContent = {
  day: 47,
  phase: 3,
  kind: "content",
  title: "Planning: decomposition and self-reflection",
  concept: "Self-critique loop that improves its own answer",
  minutes: 80,
  sections: [
    {
      heading: "Break the task down first",
      text: `A model asked to "research the best laptop" in one shot will give you one shot's worth of work: a shallow answer that misses the budget, the use case, or the comparison. Planning means decomposing the task before executing it: list the sub-tasks, order them, then work through them one at a time.

Decomposition is a skill, not a prompt trick. A good plan names concrete steps with visible outputs — "list three candidates with prices", "compare battery life", "pick one and justify it" — instead of vague ones like "research laptops". Each step's output feeds the next, and the final answer is assembled from the steps, not improvised at the end.

In code, a plan is a list of steps and an executor that runs them in order, keeping each step's result. If a step fails, the plan says what happens next: retry it, skip it, or stop. A plan without failure handling is a wish list.`,
      examples: [
        {
          title: "A plan is a list of steps",
          code: String.raw`plan = [
    "list three candidate laptops with prices",
    "compare battery life",
    "pick one and justify the choice",
]

for i, step in enumerate(plan, 1):
    print(str(i) + ". " + step)`,
          expectedOutput: "1. list three candidate laptops with prices\n2. compare battery life\n3. pick one and justify the choice",
        },
        {
          title: "Each step's output feeds the next",
          code: String.raw`def step_list_candidates(task):
    return ["Laptop A: 60000", "Laptop B: 75000"]


def step_compare(candidates):
    return "A is cheaper; B has a bigger battery"


def step_pick(comparison):
    return "Pick A: " + comparison


candidates = step_list_candidates("best laptop")
comparison = step_compare(candidates)
print(step_pick(comparison))`,
          expectedOutput: "Pick A: A is cheaper; B has a bigger battery",
        },
      ],
    },
    {
      heading: "Self-critique: the answer reviews itself",
      text: `A first draft is rarely the best answer. Self-reflection — the Reflexion pattern — adds a second pass: the model critiques its own draft against explicit criteria, then revises the draft using the critique. Draft, critique, revise, repeat until the critique finds nothing or the round budget runs out.

The critique must be concrete to be useful. "This is bad" revises nothing; "the answer has no example and no reason" tells the revision exactly what to add. That is why the critique step gets the same criteria the final answer will be judged by: completeness, correctness, and evidence.

The loop needs a round budget, like every other agent loop. A critique that always finds something is a loop that never ends — so after N rounds, the best draft so far is the answer, even if the critique still has notes.`,
      examples: [
        {
          title: "Critique, then revise with the critique",
          code: String.raw`def critique(answer):
    issues = []
    if "because" not in answer:
        issues.append("no reason given")
    if "example" not in answer:
        issues.append("no example given")
    return issues


def revise(answer, issues):
    for issue in issues:
        if issue == "no reason given":
            answer += " because it has the best battery."
        if issue == "no example given":
            answer += " For example, it lasts 12 hours."
    return answer


draft = "Pick Laptop A."
print("draft:", draft)
issues = critique(draft)
print("issues:", issues)
print("revised:", revise(draft, issues))`,
          expectedOutput: "draft: Pick Laptop A.\nissues: ['no reason given', 'no example given']\nrevised: Pick Laptop A. because it has the best battery. For example, it lasts 12 hours.",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Self-reflection is the cheapest quality improvement in an agent system. One extra model call — a critique against a checklist — catches the missing citation, the unanswered half of the question, the number with no source. It is far cheaper than a second agent, and it works on any draft, from any model.

But the critique is only as good as the criteria. A vague critique produces vague revisions, and a loop that ignores its own critique is just burning tokens on the same draft. The discipline is: write the criteria down, check the critique against them, and verify the revision actually addresses the issues — in tests, not by reading one example.

> Why it matters in production: a first draft is a guess. A draft plus a concrete critique plus a revision is a reviewed answer. The cost is one extra call; the return is answers that survive a second reading.`,
      examples: [
        {
          title: "A round budget stops endless revision",
          code: String.raw`draft = "Pick Laptop A."
rounds = 0
while rounds < 2:
    rounds += 1
    draft = draft + " (round " + str(rounds) + ")"
print(draft)
print("rounds used:", rounds)`,
          expectedOutput: "Pick Laptop A. (round 1) (round 2)\nrounds used: 2",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a self-critique loop that improves its own answer",
    prompt: `Implement \`solve\` below. It takes a task and three callables — \`draft(task)\` produces the first answer, \`critique(answer)\` returns a list of issues (empty means good), and \`revise(answer, issues)\` produces an improved answer. Loop: draft, critique, and if there are issues and rounds remain, revise and critique again. Stop when the critique is empty or \`max_rounds\` revisions are used. Return {"answer": str, "rounds": int, "issues": [str, ...]} where rounds counts revisions and issues is the final critique.`,
    starter: String.raw`def solve(task, draft, critique, revise, max_rounds=3):
    """Self-critique loop: draft -> critique -> revise until clean or out of rounds.

    Returns {"answer": str, "rounds": int, "issues": [str, ...]}.
    rounds counts revisions made; issues is the final critique.
    """
    raise NotImplementedError("solve is not implemented yet")
`,
    solution: String.raw`def solve(task, draft, critique, revise, max_rounds=3):
    """Self-critique loop: draft -> critique -> revise until clean or out of rounds.

    Returns {"answer": str, "rounds": int, "issues": [str, ...]}.
    rounds counts revisions made; issues is the final critique.
    """
    answer = draft(task)
    issues = critique(answer)
    rounds = 0
    while issues and rounds < max_rounds:
        answer = revise(answer, issues)
        rounds += 1
        issues = critique(answer)
    return {"answer": answer, "rounds": rounds, "issues": issues}
`,
    tests: String.raw`def test_clean_first_draft():
    result = solve(
        "capital of France",
        draft=lambda task: "Paris is the capital of France.",
        critique=lambda answer: [],
        revise=lambda answer, issues: answer,
    )
    assert result["answer"] == "Paris is the capital of France."
    assert result["rounds"] == 0
    assert result["issues"] == []


def test_critique_improves_answer():
    def draft(task):
        return "Paris."

    def critique(answer):
        issues = []
        if "capital" not in answer:
            issues.append("missing word: capital")
        if "France" not in answer:
            issues.append("missing word: France")
        return issues

    def revise(answer, issues):
        if "missing word: capital" in issues:
            answer = answer.replace(".", " is the capital.")
        if "missing word: France" in issues:
            answer = answer + " of France."
        return answer

    result = solve("capital of France", draft, critique, revise)
    assert "capital" in result["answer"]
    assert "France" in result["answer"]
    assert result["issues"] == []
    assert result["rounds"] == 1


def test_two_rounds_of_revision():
    state = {"n": 0}

    def draft(task):
        return "answer"

    def critique(answer):
        # Each critique finds one new issue until the answer is long enough.
        if len(answer) < 20:
            return ["too short"]
        return []

    def revise(answer, issues):
        return answer + " more detail."

    result = solve("task", draft, critique, revise, max_rounds=3)
    assert result["issues"] == []
    assert result["rounds"] == 2
    assert len(result["answer"]) >= 20


def test_max_rounds_stops_loop():
    def draft(task):
        return "answer"

    def critique(answer):
        return ["always an issue"]

    def revise(answer, issues):
        return answer + "!"

    result = solve("task", draft, critique, revise, max_rounds=2)
    assert result["rounds"] == 2
    assert result["issues"] == ["always an issue"]
    assert result["answer"] == "answer!!"


def test_revision_uses_the_critique():
    seen = []

    def draft(task):
        return "draft"

    def critique(answer):
        return ["needs a reason"] if "because" not in answer else []

    def revise(answer, issues):
        seen.extend(issues)
        return answer + " because it is correct."

    result = solve("task", draft, critique, revise)
    assert seen == ["needs a reason"]
    assert "because" in result["answer"]


def _run_tests():
    tests = [
        ("clean first draft needs no revision", test_clean_first_draft),
        ("critique improves the answer", test_critique_improves_answer),
        ("two rounds of revision", test_two_rounds_of_revision),
        ("max rounds stops the loop", test_max_rounds_stops_loop),
        ("revision receives the critique", test_revision_uses_the_critique),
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
      "Draft once, critique, then loop while there are issues and rounds remain: revise with the issues, count the round, critique again.",
      "The revision must receive the actual issues list — revising with an empty list or the old draft cannot fix anything.",
      "Minimal fix: answer = draft(task); issues = critique(answer); while issues and rounds < max_rounds: answer = revise(answer, issues); rounds += 1; issues = critique(answer).",
    ],
  },
  bugHunt: {
    title: "The loop that revises nothing",
    prompt: `This self-critique loop runs the right number of rounds and reports no issues at the end — but the final answer is identical to the first draft. The critique is being computed and then ignored. The tests below pin down the behaviour. Only the revise call in \`solve\` is wrong; drafting and critiquing are fine.`,
    starter: String.raw`def solve(task, draft, critique, revise, max_rounds=3):
    answer = draft(task)
    issues = critique(answer)
    rounds = 0
    while issues and rounds < max_rounds:
        answer = revise(answer, [])
        rounds += 1
        issues = critique(answer)
    return {"answer": answer, "rounds": rounds, "issues": issues}
`,
    solution: String.raw`def solve(task, draft, critique, revise, max_rounds=3):
    answer = draft(task)
    issues = critique(answer)
    rounds = 0
    while issues and rounds < max_rounds:
        answer = revise(answer, issues)
        rounds += 1
        issues = critique(answer)
    return {"answer": answer, "rounds": rounds, "issues": issues}
`,
    tests: String.raw`def test_revision_fixes_the_draft():
    def draft(task):
        return "Paris."

    def critique(answer):
        issues = []
        if "capital" not in answer:
            issues.append("missing word: capital")
        return issues

    def revise(answer, issues):
        if "missing word: capital" in issues:
            return answer.replace(".", " is the capital.")
        return answer

    result = solve("capital of France", draft, critique, revise)
    assert "capital" in result["answer"]
    assert result["issues"] == []


def test_revision_receives_issues():
    seen = []

    def draft(task):
        return "draft"

    def critique(answer):
        return ["needs a reason"] if "because" not in answer else []

    def revise(answer, issues):
        seen.extend(issues)
        return answer + " because it is correct."

    result = solve("task", draft, critique, revise)
    assert seen == ["needs a reason"]
    assert "because" in result["answer"]


def test_clean_draft_untouched():
    result = solve(
        "task",
        draft=lambda task: "done.",
        critique=lambda answer: [],
        revise=lambda answer, issues: answer + " changed",
    )
    assert result["answer"] == "done."
    assert result["rounds"] == 0


def _run_tests():
    tests = [
        ("revision fixes the draft", test_revision_fixes_the_draft),
        ("revision receives the issues", test_revision_receives_issues),
        ("clean draft stays untouched", test_clean_draft_untouched),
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
      "The final answer equals the first draft, yet the loop ran. What does revise receive on each round?",
      "The bug is in the revise call: it passes an empty list instead of the issues the critique just found — so the revision has nothing to fix.",
      "Minimal fix: change revise(answer, []) to revise(answer, issues).",
    ],
  },
  quiz: [
    {
      question: "What is decomposition in agent planning?",
      options: [
        "Splitting the model into smaller models",
        "Breaking a task into concrete steps with visible outputs, run in order",
        "Running the same task twice and comparing",
        "Deleting steps that look hard",
      ],
      answer: 1,
      explain: "Decomposition turns one vague task into ordered, concrete steps whose outputs feed each other.",
    },
    {
      question: "What makes a critique useful for revision?",
      options: [
        "It is short",
        "It names concrete issues against explicit criteria, so the revision knows what to fix",
        "It praises the draft",
        "It is written by a bigger model",
      ],
      answer: 1,
      explain: "A concrete critique — 'no example', 'no reason' — tells the revision exactly what to add.",
    },
    {
      question: "Why does the self-critique loop need a round budget?",
      options: [
        "To save tokens",
        "Because a critique that always finds something would loop forever",
        "To make the answer shorter",
        "To limit the model's temperature",
      ],
      answer: 1,
      explain: "Without a budget, a never-satisfied critique revises forever. The budget returns the best draft so far.",
    },
    {
      question: "A self-critique loop runs three rounds but the final answer equals the first draft. What is the most likely bug?",
      options: [
        "The draft function is broken",
        "The revise call receives an empty issue list instead of the critique's issues",
        "The round budget is too high",
        "The critique is too strict",
      ],
      answer: 1,
      explain: "If revise gets no issues, it has nothing to fix — the loop spins while the answer never changes.",
    },
    {
      question: "When should an agent plan instead of acting immediately?",
      options: [
        "Always — planning is free",
        "When the task has several dependent steps and a wrong first move wastes the rest",
        "Never — planning slows the agent down",
        "Only when the model is small",
      ],
      answer: 1,
      explain: "Planning pays when steps depend on each other; for a single lookup, acting directly is cheaper and faster.",
    },
  ],
};
