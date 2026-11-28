import type { DayContent } from "./types";

/**
 * Day 50 — Agent evals.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day50: DayContent = {
  day: 50,
  phase: 3,
  kind: "content",
  title: "Agent evals",
  concept: "Score agent runs on a 5-task benchmark",
  minutes: 80,
  sections: [
    {
      heading: "Vibes are not a metric",
      text: `You watched the agent run once and it looked good. That is not an evaluation — that is a demo. An agent that works on your example and fails on the next five is a demo that happens to pass. Evaluation means running the agent on a fixed set of tasks, with known right answers, and scoring it the same way every time.

A benchmark for an agent has five tasks in this lesson, and each task checks more than the final answer. A **trajectory eval** also checks how the agent got there: how many steps it took, which tools it used, whether it stayed inside its budget. An agent that answers correctly after 47 steps and three disallowed tools did not pass — it got lucky slowly.

The benchmark is fixed. Same tasks, same order, same scoring, every run. Change the agent, re-run the benchmark, compare the numbers. That is the whole discipline.`,
      examples: [
        {
          title: "One benchmark task",
          code: String.raw`task = {
    "id": "t1",
    "question": "What is the capital of France?",
    "expected": "Paris",
    "max_steps": 3,
    "allowed_tools": ["search"],
}

print(task["id"], "expects:", task["expected"])
print("step budget:", task["max_steps"])
print("allowed tools:", task["allowed_tools"])`,
          expectedOutput: "t1 expects: Paris\nstep budget: 3\nallowed tools: ['search']",
        },
        {
          title: "Score one run",
          code: String.raw`def score_run(result, task):
    if result["answer"] != task["expected"]:
        return False, "wrong answer"
    if result["steps"] > task["max_steps"]:
        return False, "too many steps"
    if any(tool not in task["allowed_tools"] for tool in result["tools"]):
        return False, "disallowed tool"
    return True, "pass"


result = {"answer": "Paris", "steps": 2, "tools": ["search"]}
print(score_run(result, {"expected": "Paris", "max_steps": 3, "allowed_tools": ["search"]}))`,
          expectedOutput: "(True, 'pass')",
        },
      ],
    },
    {
      heading: "Task success and trajectory checks",
      text: `Score each task on three checks. **Task success**: did the agent produce the expected answer? **Step budget**: did it finish within the allowed steps? **Tool allowlist**: did it only use tools the task permits? A task passes only when all three pass. One number per task, five tasks, one score out of five.

That strictness is the point. An agent that answers correctly by calling a disallowed tool has shown you a real failure — it will do the same thing in production, where the disallowed tool is the one that deletes data. The benchmark catches it in a test, cheaply, instead of in production, expensively.

Keep the benchmark small and fast: five tasks that run in seconds with stub tools. A benchmark nobody runs is worse than no benchmark, because it creates the illusion of coverage. Run it on every change to the agent, and keep the history — a score that drops from 5/5 to 4/5 after a prompt change tells you exactly what the change cost.`,
      examples: [
        {
          title: "Aggregate five task results",
          code: String.raw`results = [
    {"id": "t1", "passed": True, "reason": "pass"},
    {"id": "t2", "passed": True, "reason": "pass"},
    {"id": "t3", "passed": False, "reason": "wrong answer"},
    {"id": "t4", "passed": True, "reason": "pass"},
    {"id": "t5", "passed": False, "reason": "too many steps"},
]
score = sum(1 for r in results if r["passed"])
print("score:", str(score) + "/" + str(len(results)))
for r in results:
    if not r["passed"]:
        print(r["id"], "failed:", r["reason"])`,
          expectedOutput: "score: 3/5\nt3 failed: wrong answer\nt5 failed: too many steps",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Agent evals are the guardrail for every other change in this phase. You change a prompt, swap a model, add a tool — and the benchmark tells you whether the agent got better or worse, in numbers, before users find out. Without it, every change is a guess, and the guess is usually "it feels better".

The benchmark also forces you to decide what "good" means before you build. Writing the five tasks and their expected answers is the moment you stop and think about what the agent is actually for — which is the most valuable hour in the whole project.

> Why it matters in production: an agent without evals is an agent you cannot change safely. Five tasks, three checks each, run on every change — that is the difference between iterating and guessing.`,
      examples: [
        {
          title: "A regression shows up as a lower score",
          code: String.raw`before = {"score": 5, "total": 5}
after = {"score": 4, "total": 5}
print("before:", str(before["score"]) + "/" + str(before["total"]))
print("after:", str(after["score"]) + "/" + str(after["total"]))
print("regression:", before["score"] - after["score"], "task(s)")`,
          expectedOutput: "before: 5/5\nafter: 4/5\nregression: 1 task(s)",
        },
      ],
    },
  ],
  challenge: {
    title: "Score agent runs on a 5-task benchmark",
    prompt: `Implement \`evaluate\` below. It takes an \`agent\` callable (task -> {"answer": str, "steps": int, "tools": [...]}) and a list of tasks, each with "expected", "max_steps" and "allowed_tools". A task passes only when the answer matches, the steps are within budget, and every tool used is allowed. Return {"score": int, "total": int, "results": [{"id": str, "passed": bool, "reason": str}]}.`,
    starter: String.raw`def evaluate(agent, tasks):
    """Run an agent on a benchmark and score it.

    agent(task) -> {"answer": str, "steps": int, "tools": [str, ...]}.
    Each task has "id", "expected", "max_steps", "allowed_tools".
    Returns {"score": int, "total": int, "results": [...]}.
    """
    raise NotImplementedError("evaluate is not implemented yet")
`,
    solution: String.raw`def evaluate(agent, tasks):
    """Run an agent on a benchmark and score it.

    agent(task) -> {"answer": str, "steps": int, "tools": [str, ...]}.
    Each task has "id", "expected", "max_steps", "allowed_tools".
    Returns {"score": int, "total": int, "results": [...]}.
    """
    results = []
    score = 0
    for task in tasks:
        result = agent(task)
        if result["answer"] != task["expected"]:
            passed, reason = False, "wrong answer"
        elif result["steps"] > task["max_steps"]:
            passed, reason = False, "too many steps"
        elif any(tool not in task["allowed_tools"] for tool in result["tools"]):
            passed, reason = False, "disallowed tool"
        else:
            passed, reason = True, "pass"
        if passed:
            score += 1
        results.append({"id": task["id"], "passed": passed, "reason": reason})
    return {"score": score, "total": len(tasks), "results": results}
`,
    tests: String.raw`TASKS = [
    {"id": "t1", "expected": "Paris", "max_steps": 3, "allowed_tools": ["search"]},
    {"id": "t2", "expected": "42", "max_steps": 3, "allowed_tools": ["calculator"]},
    {"id": "t3", "expected": "Hyderabad", "max_steps": 2, "allowed_tools": ["search"]},
    {"id": "t4", "expected": "7", "max_steps": 3, "allowed_tools": ["calculator"]},
    {"id": "t5", "expected": "Berlin", "max_steps": 3, "allowed_tools": ["search"]},
]

ANSWERS = {"t1": "Paris", "t2": "42", "t3": "Hyderabad", "t4": "7", "t5": "Berlin"}


def perfect_agent(task):
    return {"answer": ANSWERS[task["id"]], "steps": 1, "tools": task["allowed_tools"]}


def test_perfect_agent_scores_full():
    result = evaluate(perfect_agent, TASKS)
    assert result["score"] == 5
    assert result["total"] == 5
    assert all(r["passed"] for r in result["results"])


def test_wrong_answers_lower_score():
    def agent(task):
        if task["id"] in ("t2", "t4"):
            return {"answer": "wrong", "steps": 1, "tools": task["allowed_tools"]}
        return {"answer": ANSWERS[task["id"]], "steps": 1, "tools": task["allowed_tools"]}

    result = evaluate(agent, TASKS)
    assert result["score"] == 3
    failed = [r["id"] for r in result["results"] if not r["passed"]]
    assert failed == ["t2", "t4"]


def test_too_many_steps_fails():
    def agent(task):
        return {"answer": ANSWERS[task["id"]], "steps": 99, "tools": task["allowed_tools"]}

    result = evaluate(agent, TASKS)
    assert result["score"] == 0
    assert all(r["reason"] == "too many steps" for r in result["results"])


def test_disallowed_tool_fails():
    def agent(task):
        return {"answer": ANSWERS[task["id"]], "steps": 1, "tools": ["delete_everything"]}

    result = evaluate(agent, TASKS)
    assert result["score"] == 0
    assert all(r["reason"] == "disallowed tool" for r in result["results"])


def test_results_keep_task_order():
    result = evaluate(perfect_agent, TASKS)
    assert [r["id"] for r in result["results"]] == ["t1", "t2", "t3", "t4", "t5"]


def _run_tests():
    tests = [
        ("perfect agent scores 5/5", test_perfect_agent_scores_full),
        ("wrong answers lower the score", test_wrong_answers_lower_score),
        ("too many steps fails the task", test_too_many_steps_fails),
        ("disallowed tool fails the task", test_disallowed_tool_fails),
        ("results keep task order", test_results_keep_task_order),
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
      "Loop over the tasks, run the agent on each, and check three things in order: answer matches, steps within budget, tools all allowed.",
      "A task passes only when all three checks pass. Record one result per task with its id, a boolean, and a reason string.",
      "Minimal fix: if answer != expected -> 'wrong answer'; elif steps > max_steps -> 'too many steps'; elif any tool not allowed -> 'disallowed tool'; else pass. Count the passes into score.",
    ],
  },
  bugHunt: {
    title: "The benchmark that passes everything",
    prompt: `This eval harness reports 5/5 for an agent that gets two answers wrong. The scoring counts a task as passed when the agent merely finishes — it never compares the answer to the expected one. The tests below pin down the behaviour. Only the pass condition in \`evaluate\` is wrong; the trajectory checks are fine.`,
    starter: String.raw`def evaluate(agent, tasks):
    results = []
    score = 0
    for task in tasks:
        result = agent(task)
        if result["answer"] is not None:
            passed, reason = True, "pass"
        elif result["steps"] > task["max_steps"]:
            passed, reason = False, "too many steps"
        elif any(tool not in task["allowed_tools"] for tool in result["tools"]):
            passed, reason = False, "disallowed tool"
        else:
            passed, reason = True, "pass"
        if passed:
            score += 1
        results.append({"id": task["id"], "passed": passed, "reason": reason})
    return {"score": score, "total": len(tasks), "results": results}
`,
    solution: String.raw`def evaluate(agent, tasks):
    results = []
    score = 0
    for task in tasks:
        result = agent(task)
        if result["answer"] != task["expected"]:
            passed, reason = False, "wrong answer"
        elif result["steps"] > task["max_steps"]:
            passed, reason = False, "too many steps"
        elif any(tool not in task["allowed_tools"] for tool in result["tools"]):
            passed, reason = False, "disallowed tool"
        else:
            passed, reason = True, "pass"
        if passed:
            score += 1
        results.append({"id": task["id"], "passed": passed, "reason": reason})
    return {"score": score, "total": len(tasks), "results": results}
`,
    tests: String.raw`TASKS = [
    {"id": "t1", "expected": "Paris", "max_steps": 3, "allowed_tools": ["search"]},
    {"id": "t2", "expected": "42", "max_steps": 3, "allowed_tools": ["calculator"]},
    {"id": "t3", "expected": "Hyderabad", "max_steps": 2, "allowed_tools": ["search"]},
    {"id": "t4", "expected": "7", "max_steps": 3, "allowed_tools": ["calculator"]},
    {"id": "t5", "expected": "Berlin", "max_steps": 3, "allowed_tools": ["search"]},
]

ANSWERS = {"t1": "Paris", "t2": "42", "t3": "Hyderabad", "t4": "7", "t5": "Berlin"}


def test_wrong_answers_do_not_pass():
    def agent(task):
        if task["id"] in ("t2", "t4"):
            return {"answer": "wrong", "steps": 1, "tools": task["allowed_tools"]}
        return {"answer": ANSWERS[task["id"]], "steps": 1, "tools": task["allowed_tools"]}

    result = evaluate(agent, TASKS)
    assert result["score"] == 3
    failed = [r["id"] for r in result["results"] if not r["passed"]]
    assert failed == ["t2", "t4"]


def test_perfect_agent_still_passes():
    def agent(task):
        return {"answer": ANSWERS[task["id"]], "steps": 1, "tools": task["allowed_tools"]}

    result = evaluate(agent, TASKS)
    assert result["score"] == 5


def test_too_many_steps_still_fails():
    def agent(task):
        return {"answer": ANSWERS[task["id"]], "steps": 99, "tools": task["allowed_tools"]}

    result = evaluate(agent, TASKS)
    assert result["score"] == 0


def _run_tests():
    tests = [
        ("wrong answers do not pass", test_wrong_answers_do_not_pass),
        ("perfect agent still passes", test_perfect_agent_still_passes),
        ("too many steps still fails", test_too_many_steps_still_fails),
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
      "The harness reports 5/5 for an agent with two wrong answers. Which check decides 'pass' first — and does it ever look at the expected answer?",
      "The bug is the first condition: `result['answer'] is not None` passes any non-empty answer, so the wrong-answer check never runs.",
      "Minimal fix: replace the first condition with `if result['answer'] != task['expected']` and mark it failed with reason 'wrong answer'.",
    ],
  },
  quiz: [
    {
      question: "What is the difference between a demo and an evaluation?",
      options: [
        "A demo is longer",
        "An evaluation runs the agent on a fixed set of tasks with known answers and scores it the same way every time",
        "An evaluation needs a bigger model",
        "There is no difference",
      ],
      answer: 1,
      explain: "Evaluation is fixed tasks, known answers, repeatable scoring. A demo is one run that looked good.",
    },
    {
      question: "What is a trajectory eval?",
      options: [
        "Scoring only the final answer",
        "Scoring how the agent got there: steps taken, tools used, budget respected",
        "Timing how fast the agent runs",
        "Counting how many tokens the answer has",
      ],
      answer: 1,
      explain: "Trajectory eval checks the path — steps, tools, budget — not just the final answer.",
    },
    {
      question: "An agent answers correctly but uses a disallowed tool. Does the task pass?",
      options: [
        "Yes — the answer was right",
        "No — a task passes only when the answer, the step budget and the tool allowlist all pass",
        "Only if the tool was harmless",
        "Only if the step budget was respected",
      ],
      answer: 1,
      explain: "All three checks must pass. A disallowed tool is a real failure the benchmark is designed to catch.",
    },
    {
      question: "Why keep the benchmark fixed across runs?",
      options: [
        "So the score is comparable before and after a change",
        "So the agent can memorise the answers",
        "So the benchmark runs faster",
        "So fewer tasks are needed",
      ],
      answer: 0,
      explain: "A fixed benchmark makes scores comparable: a drop from 5/5 to 4/5 after a change tells you what the change cost.",
    },
    {
      question: "An eval harness reports 5/5 for an agent with two wrong answers. What is the most likely bug?",
      options: [
        "The tasks are too easy",
        "The pass condition counts any finished run as passed instead of comparing the answer to the expected one",
        "The agent is too fast",
        "The benchmark has too few tasks",
      ],
      answer: 1,
      explain: "Counting completion instead of correctness passes wrong answers. The first check must compare against the expected answer.",
    },
  ],
};
