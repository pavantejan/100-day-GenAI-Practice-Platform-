import type { DayContent } from "../types";

/**
 * Day 31 — Distributed scheduling and workflows.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday31: DayContent = {
  day: 31,
  phase: 2,
  kind: "content",
  title: "Distributed scheduling and workflows",
  concept: "Cron at scale, job queues",
  minutes: 80,
  sections: [
    {
      heading: "Cron does not scale by itself",
      text: `Cron runs a job on a schedule, on one machine. That is fine until the machine dies mid-job, or two machines both run it, or the job takes longer than the interval and overlaps itself. Distributed scheduling is cron with those three failures handled: one leader runs the schedule, the job is claimed with a lock, and a run that is still going blocks the next one.

The pattern is a schedule table, a lock per job, and a worker pool that picks up claimed jobs. The scheduler decides when; the workers decide how.`,
      examples: [
        {
          title: "One runner, or two?",
          code: String.raw`print("two machines, one cron line: the job runs twice")
print("the fix: a lock, so only one runner claims the job")`,
          expectedOutput: "two machines, one cron line: the job runs twice\nthe fix: a lock, so only one runner claims the job",
        },
      ],
    },
    {
      heading: "Workflows: jobs with dependencies",
      text: `A workflow is a graph of jobs: extract, then transform, then load; the report waits for the load. A job queue runs jobs; a workflow engine runs the graph — it knows the dependencies, retries a failed step without rerunning the ones that succeeded, and shows the state of the whole run.

The design questions are the same as everywhere: what is the unit of work, what happens when a step fails, and how does a step know its inputs are ready? The answers are the DAG, the retry policy, and the state store.`,
      examples: [
        {
          title: "A DAG is a dependency graph",
          code: String.raw`deps = {"load": ["transform"], "transform": ["extract"], "extract": []}
print("load waits for transform, transform waits for extract")`,
          expectedOutput: "load waits for transform, transform waits for extract",
        },
      ],
    },
    {
      heading: "Idempotency, again",
      text: `Scheduled jobs are retried jobs, and retried jobs must be idempotent. A billing job that runs twice must not charge twice; a report job that runs twice must not send the report twice. The claim lock prevents the double run, and the idempotency key makes the double run harmless when the lock fails.

> Why it matters in production: the 3am page is usually a scheduled job that ran twice or not at all. The design names the lock, the retry, and the idempotency — and the alert that fires when a job misses its schedule.`,
      examples: [
        {
          title: "Missed schedules need alerts",
          code: String.raw`print("a job that never runs is silent — alert on the miss, not just the failure")`,
          expectedOutput: "a job that never runs is silent \u2014 alert on the miss, not just the failure",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`next_runs\` — the next N run times for a job with a fixed interval.
- \`claim\` — claim a job with a lock, so only one runner gets it.
- \`ready_jobs\` — which jobs in a DAG can run, given the finished ones.`,
      examples: [
        {
          title: "Ready means dependencies done",
          code: String.raw`deps = {"load": ["transform"], "transform": ["extract"]}
done = {"extract"}
print("ready:", [j for j, d in deps.items() if set(d) <= done])`,
          expectedOutput: "ready: ['transform']",
        },
      ],
    },
  ],
  challenge: {
    title: "Schedules, claims and DAG readiness",
    prompt: `Implement \`next_runs\`, \`claim_job\` and \`ready_jobs\`. \`next_runs(start, interval, n)\` returns the next n run times starting at start, stepping by interval. \`claim_job(claimed, job, owner)\` returns True and records the owner when the job is unclaimed, otherwise False. \`ready_jobs(deps, done)\` takes deps as {job: [prerequisites]} and a set of finished jobs, and returns the sorted list of jobs whose prerequisites are all done and which are not themselves done.`,
    starter: String.raw`def next_runs(start, interval, n):
    """Next n run times from start, stepping by interval."""
    raise NotImplementedError("next_runs is not implemented yet")


def claim_job(claimed, job, owner):
    """Claim a job; True when this owner got it."""
    raise NotImplementedError("claim_job is not implemented yet")


def ready_jobs(deps, done):
    """Jobs whose prerequisites are done, sorted."""
    raise NotImplementedError("ready_jobs is not implemented yet")
`,
    solution: String.raw`def next_runs(start, interval, n):
    """Next n run times from start, stepping by interval."""
    return [start + i * interval for i in range(n)]


def claim_job(claimed, job, owner):
    """Claim a job; True when this owner got it."""
    if job in claimed:
        return False
    claimed[job] = owner
    return True


def ready_jobs(deps, done):
    """Jobs whose prerequisites are done, sorted."""
    return sorted(job for job, prereqs in deps.items()
                  if job not in done and set(prereqs) <= set(done))
`,
    tests: String.raw`def test_next_runs():
    assert next_runs(100, 60, 3) == [100, 160, 220]
    assert next_runs(0, 10, 0) == []


def test_claim_job():
    claimed = {}
    assert claim_job(claimed, "billing", "worker-1") is True
    assert claim_job(claimed, "billing", "worker-2") is False
    assert claimed["billing"] == "worker-1"


def test_ready_jobs():
    deps = {"extract": [], "transform": ["extract"], "load": ["transform"], "report": ["load"]}
    assert ready_jobs(deps, set()) == ["extract"]
    assert ready_jobs(deps, {"extract"}) == ["transform"]
    assert ready_jobs(deps, {"extract", "transform", "load", "report"}) == []

def _run_tests():
    tests = [
        ("next runs", test_next_runs),
        ("claim job", test_claim_job),
        ("ready jobs", test_ready_jobs)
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
      "Run times are start plus multiples of the interval.",
      "A claim succeeds only when the job is unclaimed; record the owner so the second claimer sees it.",
      "Minimal fix: a job is ready when all its prerequisites are in the done set and it is not done itself.",
    ],
  },
  bugHunt: {
    title: "The lock that lets two runners in",
    prompt: `The billing job ran twice and charged customers twice. The claim function below is the suspect. Only \`claim_job\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def claim_job(claimed, job, owner):
    claimed[job] = owner
    return True
`,
    solution: String.raw`def claim_job(claimed, job, owner):
    if job in claimed:
        return False
    claimed[job] = owner
    return True
`,
    tests: String.raw`def test_second_claim_fails():
    claimed = {}
    assert claim_job(claimed, "billing", "w1") is True
    assert claim_job(claimed, "billing", "w2") is False


def test_first_claim_wins():
    claimed = {}
    claim_job(claimed, "billing", "w1")
    claim_job(claimed, "billing", "w2")
    assert claimed["billing"] == "w1"

def _run_tests():
    tests = [
        ("second claim fails", test_second_claim_fails),
        ("first claim wins", test_first_claim_wins)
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
      "The function always returns True and always overwrites. What should it check first?",
      "It never checks whether the job is already claimed, so every runner 'wins' the lock.",
      "Minimal fix: return False when the job is already in the claimed map, without overwriting the owner.",
    ],
  },
  quiz: [
    {
      question: "Why does plain cron not scale?",
      options: [
        "It is too slow",
        "One machine dying, two machines both running it, or a run overlapping itself all break it",
        "It needs a database",
        "It cannot run at night",
      ],
      answer: 1,
      explain: "Cron on one machine has no leader election, no claim lock, and no overlap protection.",
    },
    {
      question: "What does a claim lock do for a scheduled job?",
      options: [
        "It makes the job faster",
        "Only one runner can claim the job, so it runs once",
        "It schedules the job",
        "It retries the job",
      ],
      answer: 1,
      explain: "The lock is the mutual exclusion that stops two runners from executing the same scheduled job.",
    },
    {
      question: "What is a workflow DAG for?",
      options: [
        "To run jobs faster",
        "To express dependencies \u2014 a step runs only when its prerequisites finished",
        "To store logs",
        "To scale workers",
      ],
      answer: 1,
      explain: "The graph says which steps depend on which, so the engine can run them in order and retry only the failed step.",
    },
    {
      question: "A scheduled billing job runs twice. What two defences should exist?",
      options: [
        "A faster server and a bigger queue",
        "A claim lock to prevent the double run, and an idempotency key to make it harmless if it happens",
        "Two crons",
        "A manual check",
      ],
      answer: 1,
      explain: "Defence in depth: the lock prevents the duplicate, the idempotency key makes a duplicate execution safe anyway.",
    },
    {
      question: "A job that never runs is dangerous because\u2026",
      options: [
        "It wastes CPU",
        "It is silent \u2014 nobody notices until the missing report or charge surfaces",
        "It fills the queue",
        "It locks the scheduler",
      ],
      answer: 1,
      explain: "Missed schedules fail quietly, so the design must alert on the miss, not only on failures.",
    },
  ],
};
