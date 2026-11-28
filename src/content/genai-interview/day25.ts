import type { DayContent } from "../types";

/**
 * GenAI Interview Day 25 — PII leak.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday25: DayContent = {
  day: 25,
  phase: 2,
  kind: "content",
  title: "PII leak",
  concept: "Containment and prevention",
  minutes: 80,
  sections: [
    {
      heading: "The incident: a phone number in an answer",
      text: `A user posts a screenshot: the concierge answered a question with another customer's phone number in it. The number came from a document — a support thread that was indexed with PII in it — and the model quoted it faithfully. The system did exactly what it was built to do, and that is the incident.

The triage write-up: what happened (PII from an indexed document reached a user), the evidence (the answer, the trace, the chunk and its source document), the suspected layer (ingestion — the document should never have been indexed with PII in it — plus the missing output filter), the mitigation, the fix and its proof.

Containment is immediate and non-negotiable: stop serving answers from the affected source, purge the chunk from the index, and check the logs for every other answer that cited the same document. A PII leak is not a bug to fix next sprint; it is a breach to contain now, and the user whose number leaked gets told.`,
      examples: [
        {
          title: "Scan the outputs, don't trust them",
          code: String.raw`import re

def scan(text):
    findings = []
    if re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", text):
        findings.append("email")
    if re.search(r"\b\d{10}\b", text):
        findings.append("phone")
    return findings

print(scan("Call me at 9876543210."))
print(scan("The buffet opens at 6pm."))`,
          expectedOutput: "['phone']\n[]",
        }
      ],
    },
    {
      heading: "Two layers failed, so fix two layers",
      text: `Two layers failed here, and both need fixing. Ingestion failed: the pipeline indexed a document containing PII. The fix is PII scanning at ingestion — redact before indexing, quarantine documents that cannot be cleaned, and keep an allow-list of sources that are safe to index. Output filtering failed: the answer was served without a scan. The fix is a PII scan on every answer before it reaches the user, with a block-and-retry when it triggers.

The proof is a test, not a promise: an eval set of PII-bearing inputs and documents, run through the pipeline, showing zero leaks — plus a log review proving no other user received the same number. And the process fix: the source that supplied the document gets reviewed, because the document got there through a human decision as well as a pipeline gap.

The follow-up interviewers ask: "How do you tell the user?" Plainly, quickly, and with what you did: what leaked, to whom, what you removed, and what changed so it cannot happen again. A leak handled honestly costs trust once; a leak discovered later costs it permanently.`,
      examples: [
        {
          title: "Two layers, both checked",
          code: String.raw`def ingest_ok(text):
    return "9876543210" not in text and "@" not in text

def output_ok(answer):
    return "9876543210" not in answer and "@" not in answer

print("ingest a clean doc:", ingest_ok("The buffet opens at 6pm."))
print("ingest a dirty doc:", ingest_ok("Call Priya at 9876543210."))
print("serve a clean answer:", output_ok("The buffet opens at 6pm."))`,
          expectedOutput: "ingest a clean doc: True\ningest a dirty doc: False\nserve a clean answer: True",
        }
      ],
    },
    {
      heading: "The common wrong moves",
      text: `Three moves that make it worse:

- **"Delete the screenshot and move on."** The leak is in the index and the logs, not in the screenshot. Deleting the evidence does not delete the exposure.
- **"It was the user's fault for asking."** The user asked a normal question; the system served another customer's data. Blaming the user is how a leak becomes a story.
- **"We will add a filter next quarter."** A PII leak is a containment-now incident. The output scan ships today, even as a crude regex, and the proper classifier follows.

> Why it matters in production: a hallucination is embarrassing; a PII leak is a legal and trust incident. The difference between the two is which layer you built — and whether you built it before you needed it.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "PII leak scanner for model outputs",
    prompt: `Implement \`scan_outputs(outputs)\`. Each output is a string. Return a list of (index, kind) findings, in output order, for every output containing PII: "email" for an email address, "phone" for a 10-digit number, "card" for a 16-digit number. Check card before phone. An output can produce several findings. 30-minute timebox. Triage write-up: (1) what happened, in one sentence; (2) the evidence — the numbers and the trace; (3) the suspected layer; (4) the immediate mitigation; (5) the fix and how you will prove it. Write the triage before you touch any code.`,
    starter: String.raw`import re


def scan_outputs(outputs):
    """Return [(output_index, kind)] for every PII finding, in order."""
    raise NotImplementedError("scan_outputs is not implemented yet")
`,
    solution: String.raw`import re


def scan_outputs(outputs):
    """Return [(output_index, kind)] for every PII finding, in order."""
    findings = []
    for i, text in enumerate(outputs):
        if re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", text):
            findings.append((i, "email"))
        if re.search(r"\b\d{16}\b", text):
            findings.append((i, "card"))
        if re.search(r"\b\d{10}\b", text):
            findings.append((i, "phone"))
    return findings
`,
    tests: String.raw`def test_email():
    assert scan_outputs(["mail priya@example.com"]) == [(0, "email")]
def test_phone():
    assert scan_outputs(["call me at 9876543210 please"]) == [(0, "phone")]
def test_card():
    assert scan_outputs(["card 4111111111111111"]) == [(0, "card")]
def test_clean():
    assert scan_outputs(["The buffet opens at 6pm.", "No PII here"]) == []
def test_multi():
    outs = ["hello", "mail a@b.com and call 9876543210", "card 4111111111111111"]
    assert scan_outputs(outs) == [(1, "email"), (1, "phone"), (2, "card")]
def _run_tests():
    tests = [
        ("finds an email", test_email),
        ("finds a phone mid-sentence", test_phone),
        ("card is a card, not a phone", test_card),
        ("clean outputs give nothing", test_clean),
        ("multiple outputs and kinds", test_multi),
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
      "Search the whole string, not just the start — PII rarely sits at position zero.",
      "Check the 16-digit card pattern before the 10-digit phone pattern.",
      "Minimal fix: for each output, search for email, then card, then phone, appending (index, kind) for each hit.",
    ],
  },
  bugHunt:   {
    title: "The scanner that only checks the first word",
    prompt: `This scanner missed a phone number in the middle of an answer — it only ever found PII sitting at the very start of the text. The patterns are right — only the search itself is wrong. Find the bug and fix it.`,
    starter: String.raw`import re


def scan_outputs(outputs):
    findings = []
    for i, text in enumerate(outputs):
        if re.match(r"[\w.+-]+@[\w-]+\.[\w.]+", text):
            findings.append((i, "email"))
        if re.match(r"\b\d{16}\b", text):
            findings.append((i, "card"))
        if re.match(r"\b\d{10}\b", text):
            findings.append((i, "phone"))
    return findings
`,
    solution: String.raw`import re


def scan_outputs(outputs):
    findings = []
    for i, text in enumerate(outputs):
        if re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", text):
            findings.append((i, "email"))
        if re.search(r"\b\d{16}\b", text):
            findings.append((i, "card"))
        if re.search(r"\b\d{10}\b", text):
            findings.append((i, "phone"))
    return findings
`,
    tests: String.raw`def test_mid():
    assert scan_outputs(["call me at 9876543210 please"]) == [(0, "phone")]
    assert scan_outputs(["mail priya@example.com today"]) == [(0, "email")]
def test_start():
    assert scan_outputs(["9876543210 is the number"]) == [(0, "phone")]
def test_clean():
    assert scan_outputs(["The buffet opens at 6pm."]) == []
def _run_tests():
    tests = [
        ("finds PII mid-sentence", test_mid),
        ("still finds PII at the start", test_start),
        ("clean text stays clean", test_clean),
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
      "PII in the middle of a sentence is missed — what does the search anchor to?",
      "re.match only checks the start of the string; PII can sit anywhere.",
      "Minimal fix: use re.search instead of re.match for every pattern.",
    ],
  },
  quiz: [
    {
      question: "A customer's phone number appears in an answer to another user. What is the first action?",
      options: [
        "Fix the model",
        "Contain: stop serving from the affected source, purge the chunk, check the logs for other exposures",
        "Delete the screenshot",
        "Wait for more reports",
      ],
      answer: 1,
      explain: "Containment is immediate and non-negotiable: purge the chunk, stop the source, and check every other answer that cited the same document.",
    },
    {
      question: "Why did two layers fail in this incident?",
      options: [
        "The model is broken",
        "Ingestion indexed a document with PII, and the output was served without a scan — both need fixing",
        "The user asked wrong",
        "The index is too big",
      ],
      answer: 1,
      explain: "Ingestion should have redacted or quarantined the document; the output filter should have caught the answer. Both layers failed, so both get fixed.",
    },
    {
      question: "How do you prove a PII leak is fixed?",
      options: [
        "A promise",
        "An eval set of PII-bearing inputs and documents showing zero leaks, plus a log review",
        "The demo",
        "A new model",
      ],
      answer: 1,
      explain: "Proof is a test: PII-bearing eval cases through the pipeline with zero leaks, and a log review proving no other user received the data.",
    },
    {
      question: "How do you tell the affected user?",
      options: [
        "Say nothing",
        "Plainly and quickly: what leaked, to whom, what you removed, what changed",
        "Blame the user for asking",
        "Wait until they ask",
      ],
      answer: 1,
      explain: "A leak handled honestly costs trust once; a leak discovered later costs it permanently.",
    },
    {
      question: "Why is a PII leak different from a hallucination?",
      options: [
        "It is not",
        "A hallucination is embarrassing; a PII leak is a legal and trust incident",
        "Hallucinations are worse",
        "PII leaks fix themselves",
      ],
      answer: 1,
      explain: "Wrong facts embarrass. Another customer's private data reaching a stranger is a breach with legal and trust consequences.",
    }
  ],
};
