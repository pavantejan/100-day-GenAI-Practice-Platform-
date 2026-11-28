import type { DayContent } from "./types";

/**
 * Day 45 — LangGraph: branching, loops, human-in-the-loop.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day45: DayContent = {
  day: 45,
  phase: 3,
  kind: "content",
  title: "LangGraph: branching, loops, human-in-the-loop",
  concept: "Approval-gated agent workflow",
  minutes: 80,
  sections: [
    {
      heading: "Some actions need a human",
      text: `Most agent steps are safe to run alone: search, summarise, draft. A few are not: sending an email, deleting a record, spending money, publishing a post. Those steps need a human in the loop — the agent prepares the action, pauses, and waits for a person to approve or reject it.

In a graph, an approval gate is a node that does not run the action. It records what the agent wants to do, sets the state to "waiting_approval", and stops. A separate step — the human, or a function standing in for one — resumes the graph with a decision. Approve, and the graph continues to the send node. Reject, and it loops back to revise the draft.

The pause is the point. While the graph is paused, its state is saved — checkpointed — so the human can take an hour, a day, or a weekend to decide, and the agent resumes exactly where it stopped.`,
      examples: [
        {
          title: "A workflow that pauses for approval",
          code: String.raw`def run_until_approval(task):
    return {"status": "waiting_approval", "draft": "Email about " + task, "step": "send"}


def resume(state, approved):
    if approved:
        return {"status": "sent", "draft": state["draft"]}
    return {"status": "rejected", "draft": state["draft"]}


state = run_until_approval("the Q3 report")
print(state["status"])
print(resume(state, True))
print(resume(state, False))`,
          expectedOutput: "waiting_approval\n{'status': 'sent', 'draft': 'Email about the Q3 report'}\n{'status': 'rejected', 'draft': 'Email about the Q3 report'}",
        },
        {
          title: "Approve on the first try",
          code: String.raw`def run(task, approve):
    draft = "Draft: " + task
    if approve(draft):
        return {"status": "sent", "draft": draft, "revisions": 0}
    return {"status": "rejected", "draft": draft, "revisions": 0}


result = run("launch email", lambda draft: True)
print(result["status"])
print(result["revisions"])`,
          expectedOutput: "sent\n0",
        },
      ],
    },
    {
      heading: "Reject, revise, retry — with a limit",
      text: `A rejection is not the end of the workflow; it is a loop back to the draft node with feedback. The agent revises the draft and asks again. But the loop needs a limit, exactly like the retry loop in Day 44: a human who rejects three times in a row is telling you the task itself is wrong, not the wording.

So the state carries a revision counter. Each rejection increments it; past the limit, the workflow ends with status "abandoned" and the draft is kept for a human to pick up later. The agent never sends anything unapproved, and never asks forever.

Branching works the same way. A conditional edge after the draft node can route "sensitive" drafts to approval and "routine" drafts straight to send — the graph encodes the policy, so the rule is in one place and every run follows it.`,
      examples: [
        {
          title: "Revise once, then approved",
          code: String.raw`def run(task, approve):
    draft = "Draft: " + task
    revisions = 0
    while True:
        if approve(draft):
            return {"status": "sent", "draft": draft, "revisions": revisions}
        revisions += 1
        if revisions > 2:
            return {"status": "abandoned", "draft": draft, "revisions": revisions}
        draft = draft + " (revised)"


answers = [False, True]


def approve(draft):
    return answers.pop(0)


result = run("launch email", approve)
print(result["status"])
print(result["revisions"])
print(result["draft"])`,
          expectedOutput: "sent\n1\nDraft: launch email (revised)",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `Human-in-the-loop is the difference between an agent you can ship and a demo you cannot. Nobody deploys an agent that can send customer emails, refund orders or change production data without a person signing off — the first hallucinated action would be the last deployment.

The approval gate is also an audit trail. Every sent action has a record: the draft, who approved it, and when. When something goes wrong, you can show exactly what was approved and by whom — which is what compliance, and your own incident review, will ask for.

> Why it matters in production: an agent without an approval gate is a loaded tool with no safety. Put the gate on every irreversible action, keep the state checkpointed while paused, and cap the revise loop so a bad task ends instead of asking forever.`,
      examples: [
        {
          title: "A gate that never sends without approval",
          code: String.raw`sent = []


def send(draft):
    sent.append(draft)


def run(approved):
    draft = "Refund email"
    if approved:
        send(draft)
        return "sent"
    return "held for review"


print(run(False))
print(run(True))
print("sent log:", sent)`,
          expectedOutput: "held for review\nsent\nsent log: ['Refund email']",
        },
      ],
    },
  ],
  challenge: {
    title: "Build an approval-gated agent workflow",
    prompt: `Implement \`ApprovalWorkflow\` below. \`run(task, approve)\` drafts the action, asks the \`approve\` callable (it receives the draft and returns True or False), and sends only when approved. A rejection revises the draft and asks again, up to \`max_revisions\` revisions — after that the run ends as "abandoned". Return a dict with "status" ("sent", "rejected" is never a final status — the final states are "sent" or "abandoned"), the final "draft", and the "revisions" count.`,
    starter: String.raw`class ApprovalWorkflow:
    """Draft -> approval gate -> send, with a bounded revise loop."""

    def __init__(self, max_revisions=2):
        self.max_revisions = max_revisions

    def draft(self, task):
        """Produce the first draft for a task."""
        raise NotImplementedError("ApprovalWorkflow.draft is not implemented yet")

    def revise(self, draft):
        """Produce a revised draft from the previous one."""
        raise NotImplementedError("ApprovalWorkflow.revise is not implemented yet")

    def run(self, task, approve):
        """Run the workflow. approve(draft) -> bool.
        Returns {"status": "sent" | "abandoned", "draft": str, "revisions": int}."""
        raise NotImplementedError("ApprovalWorkflow.run is not implemented yet")
`,
    solution: String.raw`class ApprovalWorkflow:
    """Draft -> approval gate -> send, with a bounded revise loop."""

    def __init__(self, max_revisions=2):
        self.max_revisions = max_revisions

    def draft(self, task):
        """Produce the first draft for a task."""
        return "Draft: " + task

    def revise(self, draft):
        """Produce a revised draft from the previous one."""
        return draft + " (revised)"

    def run(self, task, approve):
        """Run the workflow. approve(draft) -> bool.
        Returns {"status": "sent" | "abandoned", "draft": str, "revisions": int}."""
        draft = self.draft(task)
        revisions = 0
        while True:
            if approve(draft):
                return {"status": "sent", "draft": draft, "revisions": revisions}
            revisions += 1
            if revisions > self.max_revisions:
                return {"status": "abandoned", "draft": draft, "revisions": revisions}
            draft = self.revise(draft)
`,
    tests: String.raw`def test_approved_first_try():
    flow = ApprovalWorkflow()
    result = flow.run("launch email", lambda draft: True)
    assert result["status"] == "sent"
    assert result["revisions"] == 0
    assert result["draft"] == "Draft: launch email"


def test_rejected_once_then_approved():
    flow = ApprovalWorkflow()
    answers = [False, True]

    def approve(draft):
        return answers.pop(0)

    result = flow.run("launch email", approve)
    assert result["status"] == "sent"
    assert result["revisions"] == 1
    assert result["draft"] == "Draft: launch email (revised)"


def test_always_rejected_is_abandoned():
    flow = ApprovalWorkflow(max_revisions=2)
    result = flow.run("launch email", lambda draft: False)
    assert result["status"] == "abandoned"
    assert result["revisions"] == 3
    assert result["draft"].count("(revised)") == 2


def test_draft_and_revise():
    flow = ApprovalWorkflow()
    assert flow.draft("report") == "Draft: report"
    assert flow.revise("Draft: report") == "Draft: report (revised)"


def test_zero_revisions_allowed():
    flow = ApprovalWorkflow(max_revisions=0)
    result = flow.run("launch email", lambda draft: False)
    assert result["status"] == "abandoned"
    assert result["revisions"] == 1


def _run_tests():
    tests = [
        ("approved on the first try", test_approved_first_try),
        ("rejected once, then approved", test_rejected_once_then_approved),
        ("always rejected ends abandoned", test_always_rejected_is_abandoned),
        ("draft and revise build text", test_draft_and_revise),
        ("zero revisions allowed", test_zero_revisions_allowed),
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
      "run loops: ask approve(draft); if True, return sent. Otherwise count a revision, abandon past max_revisions, else revise and ask again.",
      "Watch the counter: revisions counts rejections. With max_revisions=2, three rejections end the run as abandoned.",
      "Minimal fix: draft returns 'Draft: ' + task; revise appends ' (revised)'; run returns sent on approval and abandoned once revisions exceeds max_revisions.",
    ],
  },
  bugHunt: {
    title: "The gate that sends what humans rejected",
    prompt: `This approval workflow passed its demo — and then sent an email a human had just rejected. The gate is backwards: approval and rejection do the opposite of what they should. The tests below pin down the behaviour. Only the approval check in \`run\` is wrong; drafting and revising are fine.`,
    starter: String.raw`class ApprovalWorkflow:
    def __init__(self, max_revisions=2):
        self.max_revisions = max_revisions

    def draft(self, task):
        return "Draft: " + task

    def revise(self, draft):
        return draft + " (revised)"

    def run(self, task, approve):
        draft = self.draft(task)
        revisions = 0
        while True:
            if not approve(draft):
                return {"status": "sent", "draft": draft, "revisions": revisions}
            revisions += 1
            if revisions > self.max_revisions:
                return {"status": "abandoned", "draft": draft, "revisions": revisions}
            draft = self.revise(draft)
`,
    solution: String.raw`class ApprovalWorkflow:
    def __init__(self, max_revisions=2):
        self.max_revisions = max_revisions

    def draft(self, task):
        return "Draft: " + task

    def revise(self, draft):
        return draft + " (revised)"

    def run(self, task, approve):
        draft = self.draft(task)
        revisions = 0
        while True:
            if approve(draft):
                return {"status": "sent", "draft": draft, "revisions": revisions}
            revisions += 1
            if revisions > self.max_revisions:
                return {"status": "abandoned", "draft": draft, "revisions": revisions}
            draft = self.revise(draft)
`,
    tests: String.raw`def test_rejection_never_sends():
    flow = ApprovalWorkflow()
    result = flow.run("launch email", lambda draft: False)
    assert result["status"] == "abandoned"


def test_approval_sends():
    flow = ApprovalWorkflow()
    result = flow.run("launch email", lambda draft: True)
    assert result["status"] == "sent"
    assert result["revisions"] == 0


def test_reject_then_approve_sends_revised():
    flow = ApprovalWorkflow()
    answers = [False, True]

    def approve(draft):
        return answers.pop(0)

    result = flow.run("launch email", approve)
    assert result["status"] == "sent"
    assert result["revisions"] == 1


def _run_tests():
    tests = [
        ("rejection never sends", test_rejection_never_sends),
        ("approval sends", test_approval_sends),
        ("reject then approve sends the revision", test_reject_then_approve_sends_revised),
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
      "Read the condition in run: which branch returns 'sent' — the one where approve returned True, or False?",
      "The check is inverted: `if not approve(draft)` sends on a rejection. A human-in-the-loop gate must never send on a rejection.",
      "Minimal fix: change `if not approve(draft)` to `if approve(draft)`.",
    ],
  },
  quiz: [
    {
      question: "What does an approval gate node do?",
      options: [
        "It sends the action immediately",
        "It records what the agent wants to do, pauses, and waits for a human decision",
        "It rewrites the draft automatically",
        "It deletes the draft if it looks risky",
      ],
      answer: 1,
      explain: "The gate pauses the graph with the proposed action and waits for approve or reject.",
    },
    {
      question: "Why must the graph's state be checkpointed while it waits for approval?",
      options: [
        "So the model can be retrained",
        "So the human can take as long as needed and the agent resumes exactly where it stopped",
        "So the draft is encrypted",
        "So other agents can edit the state",
      ],
      answer: 1,
      explain: "A checkpoint saves the state at the pause, so resuming later continues from the same point.",
    },
    {
      question: "A human rejects a draft three times in a row. What should the workflow do?",
      options: [
        "Keep asking forever until approval",
        "Send the draft anyway — the human is too slow",
        "End as abandoned after the revision limit, keeping the draft for a human to pick up",
        "Delete the task",
      ],
      answer: 2,
      explain: "The revise loop is bounded: past the limit the run ends as abandoned instead of asking forever.",
    },
    {
      question: "Which actions belong behind an approval gate?",
      options: [
        "Searching the web and summarising results",
        "Sending an email, deleting a record, spending money",
        "Reading a document",
        "Formatting a draft",
      ],
      answer: 1,
      explain: "Irreversible actions — sending, deleting, spending — need a human sign-off; reads and drafts do not.",
    },
    {
      question: "A workflow sent an email the human had rejected. What is the most likely bug?",
      options: [
        "The draft was too long",
        "The approval check was inverted, so a rejection triggered the send branch",
        "The revision limit was too high",
        "The checkpoint was lost",
      ],
      answer: 1,
      explain: "An inverted condition sends on rejection. Approval gates must be tested with both approve and reject paths.",
    },
  ],
};
