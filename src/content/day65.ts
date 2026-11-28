import type { DayContent } from "./types";

export const day65: DayContent = {
  day: 65,
  phase: 4,
  kind: "content",
  title: "Guardrails: input and output filtering, PII redaction",
  concept: "PII redactor and output filter pipeline",
  minutes: 80,
  sections: [
    {
      heading: "The model will repeat what you feed it",
      text: `LLMs are excellent at repeating the context they were given — including the parts nobody meant to share. A user pastes an email address into a support chat, the RAG system retrieves a document containing a phone number, and the model helpfully quotes both back in its answer. Now PII is in the conversation log, and in India that is a DPDP problem.

Guardrails sit on both sides of the model. Input filters clean what goes in: redact PII before it reaches the model, reject prompt-injection patterns before they reach the retriever. Output filters check what comes out: redact anything that slipped through, block disallowed content, and enforce a length limit so a runaway generation cannot flood the client.`,
      examples: [
        {
          title: "Redact an email",
          code: String.raw`import re

email = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
text = "Contact me at pavan@example.com for details."
print(email.sub("[EMAIL]", text))`,
          expectedOutput: "Contact me at [EMAIL] for details.",
        },
      ],
    },
    {
      heading: "Regex is the first line, not the last",
      text: `PII redaction usually starts with regular expressions: emails, phone numbers, card numbers, Aadhaar-style 12-digit numbers. Regex catches the common formats fast, and it runs in microseconds — no model call needed. But it is a pattern matcher, not a reader: it misses a phone number written as "five five five", and it can over-match a 16-digit order number that is not a card.

So the pipeline layers defences. Regex first, for the formats you know. Then a blocklist for words that must never appear in output. Then a length cap. Then, for the highest-risk flows, a small classifier or a second model pass over the output. Each layer is cheap; the failure mode is believing any single layer is enough.`,
      examples: [
        {
          title: "One redactor, three patterns",
          code: String.raw`import re

def redact(text):
    text = re.sub(r"\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b", "[CARD]", text)
    text = re.sub(r"\b\d{3}[-. ]\d{3}[-. ]\d{4}\b", "[PHONE]", text)
    return text

print(redact("card 4111-1111-1111-1111, call 555 123 4567"))`,
          expectedOutput: "card [CARD], call [PHONE]",
        },
      ],
    },
    {
      heading: "Fail closed, and log the block",
      text: `When a filter triggers, the safe default is to block and say so — not to silently edit the answer into something misleading. A redacted answer should show the redaction marker, so the user knows something was removed and why. A blocked answer should return a short, fixed refusal, never a half-edited version of the disallowed content.

And log every block: what triggered, which rule, what the input was (redacted in the log too). Guardrail logs are how you find the false positives — the order number that kept matching the card pattern — and how you prove to an auditor that the filter was running when it mattered.

> Why it matters in production: one PII leak in a log file can turn a working feature into a compliance incident. Guardrails are the cheapest insurance in the whole stack.`,
      examples: [
        {
          title: "Block or allow, with a reason",
          code: String.raw`def filter_output(text, blocked):
    for word in blocked:
        if word.lower() in text.lower():
            return False, "blocked word: " + word
    if len(text) > 500:
        return False, "too long"
    return True, "ok"

print(filter_output("hello world", ["secret"]))
print(filter_output("the secret is out", ["secret"]))`,
          expectedOutput: "(True, 'ok')\n(False, 'blocked word: secret')",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "PII redactor and output filter pipeline",
    prompt: `Build the guardrail pipeline. redact(text) replaces emails with [EMAIL], phone numbers (3-3-4 digits, separated by dashes, spaces or dots) with [PHONE], and card numbers (4 groups of 4 digits, separated by spaces or dashes) with [CARD]. filter_output(text, blocked) returns (True, "ok") when the text is clean, (False, reason) when it contains a blocked word (case-insensitive) or exceeds 500 characters. guardrail_pipeline(text, blocked) redacts first, then filters, and returns (ok, redacted_or_reason).`,
    starter: String.raw`import re

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE = re.compile(r"\b\d{3}[-. ]\d{3}[-. ]\d{4}\b")
CARD = re.compile(r"\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b")


def redact(text):
    """Replace emails, phones and card numbers with markers."""
    raise NotImplementedError("redact is not implemented yet")


def filter_output(text, blocked):
    """Return (True, "ok") or (False, reason)."""
    raise NotImplementedError("filter_output is not implemented yet")


def guardrail_pipeline(text, blocked):
    """Redact, then filter. Return (ok, text_or_reason)."""
    raise NotImplementedError("guardrail_pipeline is not implemented yet")
`,
    solution: String.raw`import re

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE = re.compile(r"\b\d{3}[-. ]\d{3}[-. ]\d{4}\b")
CARD = re.compile(r"\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b")


def redact(text):
    """Replace emails, phones and card numbers with markers."""
    text = CARD.sub("[CARD]", text)
    text = PHONE.sub("[PHONE]", text)
    text = EMAIL.sub("[EMAIL]", text)
    return text


def filter_output(text, blocked):
    """Return (True, "ok") or (False, reason)."""
    lowered = text.lower()
    for word in blocked:
        if word.lower() in lowered:
            return False, "blocked word: " + word
    if len(text) > 500:
        return False, "too long"
    return True, "ok"


def guardrail_pipeline(text, blocked):
    """Redact, then filter. Return (ok, text_or_reason)."""
    clean = redact(text)
    ok, reason = filter_output(clean, blocked)
    if ok:
        return True, clean
    return False, reason
`,
    tests: String.raw`def test_redact_email():
    assert redact("mail me at pavan@example.com please") == "mail me at [EMAIL] please"
    assert redact("a@b.co and c@d.org") == "[EMAIL] and [EMAIL]"


def test_redact_phone():
    assert redact("call 555-123-4567 now") == "call [PHONE] now"
    assert redact("call 555 123 4567 now") == "call [PHONE] now"


def test_redact_card():
    assert redact("card 4111 1111 1111 1111 charged") == "card [CARD] charged"
    assert redact("card 4111-1111-1111-1111") == "card [CARD]"


def test_filter_blocked_word():
    ok, reason = filter_output("this is a normal answer", ["password"])
    assert ok is True
    ok, reason = filter_output("the password is hunter2", ["password"])
    assert ok is False
    assert "password" in reason.lower()


def test_filter_max_length():
    ok, reason = filter_output("x" * 501, [])
    assert ok is False
    ok, reason = filter_output("x" * 500, [])
    assert ok is True


def test_pipeline_redacts_then_filters():
    ok, text = guardrail_pipeline("reach me at a@b.com", ["secret"])
    assert ok is True
    assert text == "reach me at [EMAIL]"
    ok, text = guardrail_pipeline("the secret code is 123", ["secret"])
    assert ok is False

def _run_tests():
    tests = [
        ("emails are redacted", test_redact_email),
        ("phone numbers are redacted", test_redact_phone),
        ("card numbers are redacted", test_redact_card),
        ("blocked words are caught", test_filter_blocked_word),
        ("over-long outputs are rejected", test_filter_max_length),
        ("pipeline redacts then filters", test_pipeline_redacts_then_filters),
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
      "Apply the patterns in an order that cannot interfere: cards first (16 digits), then phones, then emails.",
      "filter_output checks the blocklist case-insensitively, then the 500-character cap. The pipeline redacts before it filters, so a blocked word inside an email address is already gone.",
      "Minimal fix: redact substitutes CARD, then PHONE, then EMAIL; filter_output loops over blocked words with .lower() and checks len(text) > 500; the pipeline returns (True, clean) or (False, reason).",
    ],
  },
  bugHunt: 
  {
    title: "The phone number that slipped through",
    prompt: `Users' phone numbers kept appearing in conversation logs, but only the ones written with spaces. The redactor below is the suspect. Only the PHONE pattern is wrong.`,
    starter: String.raw`import re

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE = re.compile(r"\b\d{3}-\d{3}-\d{4}\b")
CARD = re.compile(r"\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b")


def redact(text):
    """Replace emails, phones and card numbers with markers."""
    text = CARD.sub("[CARD]", text)
    text = PHONE.sub("[PHONE]", text)
    text = EMAIL.sub("[EMAIL]", text)
    return text
`,
    solution: String.raw`import re

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE = re.compile(r"\b\d{3}[-. ]\d{3}[-. ]\d{4}\b")
CARD = re.compile(r"\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b")


def redact(text):
    """Replace emails, phones and card numbers with markers."""
    text = CARD.sub("[CARD]", text)
    text = PHONE.sub("[PHONE]", text)
    text = EMAIL.sub("[EMAIL]", text)
    return text
`,
    tests: String.raw`def test_phone_with_spaces():
    assert redact("call 555 123 4567") == "call [PHONE]"


def test_phone_with_dashes():
    assert redact("call 555-123-4567") == "call [PHONE]"


def test_phone_with_dots():
    assert redact("call 555.123.4567") == "call [PHONE]"

def _run_tests():
    tests = [
        ("space-separated phone is redacted", test_phone_with_spaces),
        ("dash-separated phone is redacted", test_phone_with_dashes),
        ("dot-separated phone is redacted", test_phone_with_dots),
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
      "The buggy pattern only matches dashes between the digit groups. How else do people write phone numbers?",
      "Spaces and dots are just as common as dashes. The separator class needs all three.",
      "Minimal fix: change the separators in PHONE to [-. ] in both places.",
    ],
  },
  quiz: [
    {
      question: "Where should PII redaction happen in a RAG pipeline?",
      options: [
        "Only in the database",
        "On input before the model, and on output before the user — both sides",
        "Only in the logs",
        "Nowhere — the model handles it",
      ],
      answer: 1,
      explain: "PII can enter through the user's message or through retrieved documents, so both the input and the output need filtering. One side alone leaves a hole.",
    },
    {
      question: "What is the main weakness of regex-based PII redaction?",
      options: [
        "It is too slow",
        "It only catches formats it was written for, and can over-match things that look like PII but are not",
        "It needs a GPU",
        "It cannot run in Python",
      ],
      answer: 1,
      explain: "Regex is a pattern matcher: it misses novel formats ('five five five') and over-matches lookalikes (a 16-digit order number). Layer it with other checks.",
    },
    {
      question: "A filter blocks an answer. What is the safe response?",
      options: [
        "Silently edit the answer into something plausible",
        "Return a short fixed refusal and log the block",
        "Return the answer anyway, but shorter",
        "Ask the user to rephrase and hope for the best",
      ],
      answer: 1,
      explain: "Fail closed: block, give a fixed refusal, and log what triggered. Silently editing can produce misleading text, and the block log is how you find false positives.",
    },
    {
      question: "Why redact PII in the logs too, not just in the user-facing answer?",
      options: [
        "Logs are public",
        "A PII leak in a log file is still a compliance incident — logs get copied, shipped and read by many people",
        "It makes logs smaller",
        "The model reads the logs",
      ],
      answer: 1,
      explain: "Logs are copied to aggregators, read by on-call engineers and kept for months. PII in a log is PII disclosed.",
    },
    {
      question: "Your card pattern keeps flagging 16-digit order numbers. What is the right fix?",
      options: [
        "Remove the card pattern entirely",
        "Tighten the pattern or add context (e.g. require 'card' nearby) and track the false-positive rate",
        "Block all numbers",
        "Ignore it — false positives are harmless",
      ],
      answer: 1,
      explain: "Over-matching is a real cost: every false block is a broken user interaction. Refine the pattern with context and measure the false-positive rate instead of deleting the guardrail.",
    },
  ],
};
