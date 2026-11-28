import type { DayContent } from "./types";

export const day93: DayContent = {
  day: 93,
  phase: 5,
  kind: "content",
  title: "Incident response",
  concept: "Diagnose a production incident from logs",
  minutes: 80,
  sections: [
    {
      heading: "First, stop the bleeding",
      text: `An incident has one order of operations: mitigate first, understand second. Roll back the deploy, shed load, flip the feature flag — restore service, then investigate. The investigation that happens while users are still down is an investigation under pressure, and pressure produces bad theories. The timeline comes later, from the logs, with the mitigation already in place.`,
      examples: [
        {
          title: "Count the errors",
          code: String.raw`logs = [
    "10:00 INFO chat ok ms=120",
    "10:01 ERROR llm timeout ms=5000",
    "10:02 ERROR llm timeout ms=5000",
    "10:03 INFO chat ok ms=130",
]

errors = [l for l in logs if "ERROR" in l]
print("errors:", len(errors))
print(errors[0])`,
          expectedOutput: "errors: 2\n10:01 ERROR llm timeout ms=5000",
        },
      ],
    },
    {
      heading: "Group the errors, find the dominant one",
      text: `A thousand error lines are usually three kinds of error, and one of them is 90% of the volume. Group by the error kind and the count tells you where to look: fifty 'llm timeout' lines and two 'db refused' lines means the model service is the problem, not the database. The dominant error is the thread to pull; the rare ones are usually consequences, not causes.`,
      examples: [
        {
          title: "Most common error kind",
          code: String.raw`from collections import Counter

logs = ["ERROR llm timeout", "ERROR llm timeout", "ERROR db refused", "INFO ok"]
kinds = Counter(l.split()[1] for l in logs if l.startswith("ERROR"))
print(kinds.most_common(1))`,
          expectedOutput: "[('llm', 2)]",
        },
      ],
    },
    {
      heading: "Correlate with what changed",
      text: `Incidents rarely start at random. The first error's timestamp, matched against the deploy log, usually names the suspect: errors began two minutes after deploy v2.3. Correlation is not proof — a deploy and an outage can coincide — but it is the first hypothesis to test, and it is testable: roll back, and watch whether the errors stop. A timeline ordered by time, with deploys marked on it, is the single most useful artifact in an incident.`,
      examples: [
        {
          title: "Timeline in order",
          code: String.raw`def timeline(events):
    return sorted(events, key=lambda e: e[0])

events = [(3, "users report errors"), (1, "deploy v2.3"), (2, "error rate climbs")]
for t, e in timeline(events):
    print(t, e)`,
          expectedOutput: "1 deploy v2.3\n2 error rate climbs\n3 users report errors",
        },
      ],
    },
  ],
  challenge: {
    title: "Incident diagnoser from logs",
    prompt: `Implement IncidentDiagnoser on lines like '10:01 ERROR llm timeout ms=5000': error_count counts lines whose second token is 'ERROR' (so the word ERROR inside a message does not count); top_error returns the most common word after 'ERROR'; first_error_time returns the time of the first ERROR line or None; correlate returns the latest deploy time at or before the first error, or None.`,
    starter: String.raw`class IncidentDiagnoser:
    """Diagnose a production incident from logs.
    Log lines look like '10:01 ERROR llm timeout ms=5000'.
    error_count(logs): number of ERROR lines.
    top_error(logs): the most common word after 'ERROR'.
    first_error_time(logs): the time of the first ERROR line,
    or None. correlate(logs, deploys): return the deploy time
    closest to (and before) the first error, or None."""

    def error_count(self, logs):
        raise NotImplementedError("error_count is not implemented yet")

    def top_error(self, logs):
        raise NotImplementedError("top_error is not implemented yet")

    def first_error_time(self, logs):
        raise NotImplementedError("first_error_time is not implemented yet")

    def correlate(self, logs, deploys):
        raise NotImplementedError("correlate is not implemented yet")
`,
    solution: String.raw`class IncidentDiagnoser:
    """Diagnose a production incident from logs.
    Log lines look like '10:01 ERROR llm timeout ms=5000'.
    error_count(logs): number of ERROR lines.
    top_error(logs): the most common word after 'ERROR'.
    first_error_time(logs): the time of the first ERROR line,
    or None. correlate(logs, deploys): return the deploy time
    closest to (and before) the first error, or None."""

    def error_count(self, logs):
        return sum(1 for line in logs if len(line.split()) > 1 and line.split()[1] == "ERROR")

    def top_error(self, logs):
        counts = {}
        for line in logs:
            parts = line.split()
            if len(parts) > 2 and parts[1] == "ERROR":
                kind = parts[2]
                counts[kind] = counts.get(kind, 0) + 1
        if not counts:
            return None
        return max(counts, key=lambda k: counts[k])

    def first_error_time(self, logs):
        for line in logs:
            if len(line.split()) > 1 and line.split()[1] == "ERROR":
                return line.split()[0]
        return None

    def correlate(self, logs, deploys):
        first = self.first_error_time(logs)
        if first is None:
            return None
        before = [d for d in deploys if d <= first]
        if not before:
            return None
        return max(before)
`,
    tests: String.raw`LOGS = [
    "10:00 INFO chat ok ms=120",
    "10:01 ERROR llm timeout ms=5000",
    "10:02 ERROR llm timeout ms=5000",
    "10:03 ERROR db refused ms=10",
    "10:04 INFO chat ok ms=130",
]


def test_error_count():
    d = IncidentDiagnoser()
    assert d.error_count(LOGS) == 3
    assert d.error_count([]) == 0


def test_top_error():
    d = IncidentDiagnoser()
    assert d.top_error(LOGS) == "llm"
    assert d.top_error([]) is None


def test_first_error_time():
    d = IncidentDiagnoser()
    assert d.first_error_time(LOGS) == "10:01"
    assert d.first_error_time([]) is None


def test_correlate_finds_prior_deploy():
    d = IncidentDiagnoser()
    assert d.correlate(LOGS, ["09:55", "10:00", "10:05"]) == "10:00"


def test_correlate_no_prior_deploy():
    d = IncidentDiagnoser()
    assert d.correlate(LOGS, ["10:05"]) is None
    assert d.correlate([], ["09:55"]) is None

def _run_tests():
    tests = [
        ("error count", test_error_count),
        ("top error kind", test_top_error),
        ("first error time", test_first_error_time),
        ("correlate finds prior deploy", test_correlate_finds_prior_deploy),
        ("correlate with no prior deploy", test_correlate_no_prior_deploy),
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
      "Match on the log level token \u2014 line.split()[1] == 'ERROR' \u2014 a bare substring match counts INFO lines that mention the word.",
      "top_error takes the third token (the first word after the level) and counts it.",
      "Minimal fix: count and parse only lines whose second token is 'ERROR'; correlate picks max(deploy <= first error).",
    ],
  },
  bugHunt: {
    title: "The incident blamed on the wrong service",
    prompt: `The dashboard showed 500 errors and the team spent an hour debugging the database — but the database was fine. The error counter had been counting lines that merely mention the word ERROR, including user chat messages logged at INFO level. Find the bug.`,
    starter: String.raw`class IncidentDiagnoser:
    def error_count(self, logs):
        return sum(1 for line in logs if "ERROR" in line)

    def top_error(self, logs):
        counts = {}
        for line in logs:
            if "ERROR" in line:
                kind = line.split("ERROR")[1].split()[0]
                counts[kind] = counts.get(kind, 0) + 1
        if not counts:
            return None
        return max(counts, key=lambda k: counts[k])

    def first_error_time(self, logs):
        for line in logs:
            if "ERROR" in line:
                return line.split()[0]
        return None

    def correlate(self, logs, deploys):
        first = self.first_error_time(logs)
        if first is None:
            return None
        before = [d for d in deploys if d <= first]
        if not before:
            return None
        return max(before)
`,
    solution: String.raw`class IncidentDiagnoser:
    """Diagnose a production incident from logs.
    Log lines look like '10:01 ERROR llm timeout ms=5000'.
    error_count(logs): number of ERROR lines.
    top_error(logs): the most common word after 'ERROR'.
    first_error_time(logs): the time of the first ERROR line,
    or None. correlate(logs, deploys): return the deploy time
    closest to (and before) the first error, or None."""

    def error_count(self, logs):
        return sum(1 for line in logs if len(line.split()) > 1 and line.split()[1] == "ERROR")

    def top_error(self, logs):
        counts = {}
        for line in logs:
            parts = line.split()
            if len(parts) > 2 and parts[1] == "ERROR":
                kind = parts[2]
                counts[kind] = counts.get(kind, 0) + 1
        if not counts:
            return None
        return max(counts, key=lambda k: counts[k])

    def first_error_time(self, logs):
        for line in logs:
            if len(line.split()) > 1 and line.split()[1] == "ERROR":
                return line.split()[0]
        return None

    def correlate(self, logs, deploys):
        first = self.first_error_time(logs)
        if first is None:
            return None
        before = [d for d in deploys if d <= first]
        if not before:
            return None
        return max(before)
`,
    tests: String.raw`def test_error_count_ignores_error_words_in_messages():
    d = IncidentDiagnoser()
    logs = [
        "10:00 INFO user typed ERROR in chat ms=10",
        "10:01 ERROR llm timeout ms=5000",
    ]
    assert d.error_count(logs) == 1, f"counted {d.error_count(logs)}"


def test_top_error_ignores_info_lines():
    d = IncidentDiagnoser()
    logs = [
        "10:00 INFO user typed ERROR in chat ms=10",
        "10:01 ERROR llm timeout ms=5000",
    ]
    assert d.top_error(logs) == "llm"

def _run_tests():
    tests = [
        ("error count ignores ERROR in messages", test_error_count_ignores_error_words_in_messages),
        ("top error ignores info lines", test_top_error_ignores_info_lines),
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
      "The count uses 'ERROR' in line \u2014 a substring. Which lines contain that substring without being errors?",
      "An INFO line logging a user message that contains the word ERROR gets counted as an error.",
      "Minimal fix: match on the level token \u2014 line.split()[1] == 'ERROR' \u2014 so only real error lines count.",
    ],
  },
  quiz: [
    {
      question: "What is the first step in an incident?",
      options: [
        "Write the post-mortem",
        "Mitigate: roll back, shed load, restore service \u2014 understand second",
        "Find who deployed",
        "Restart everything",
      ],
      answer: 1,
      explain: "Users down is the emergency. Investigation under pressure produces bad theories; mitigate first.",
    },
    {
      question: "Why group errors by kind before investigating?",
      options: [
        "It looks organised",
        "A thousand lines are usually a few kinds; the dominant one is the thread to pull, the rare ones are usually consequences",
        "Grouping is faster",
        "Logs require it",
      ],
      answer: 1,
      explain: "Volume points at the cause. Chasing a rare error while the dominant one floods the logs wastes the incident.",
    },
    {
      question: "Errors began two minutes after a deploy. What is the right next step?",
      options: [
        "Assume the deploy caused it and roll back, watching whether errors stop",
        "Ignore it \u2014 correlation is meaningless",
        "Deploy again immediately",
        "Blame the deploy author",
      ],
      answer: 0,
      explain: "Correlation is a testable hypothesis, not proof. The rollback is the test: if errors stop, the deploy was the cause.",
    },
    {
      question: "Why must the error counter check the level token instead of searching for the word ERROR?",
      options: [
        "For speed",
        "A bare substring counts INFO lines whose message merely contains the word ERROR",
        "Spaces look better",
        "Logs require spaces",
      ],
      answer: 1,
      explain: "Substring matching on log levels is a classic false-positive source \u2014 user text can contain any word.",
    },
    {
      question: "What is the single most useful incident artifact?",
      options: [
        "The post-mortem",
        "A timeline ordered by time, with deploys marked on it",
        "The alert email",
        "The chat transcript",
      ],
      answer: 1,
      explain: "A timeline turns 'everything broke' into 'this changed, then this broke' \u2014 the shape every diagnosis starts from.",
    },
  ],
};
