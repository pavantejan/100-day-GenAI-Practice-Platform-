import type { DayContent } from "../types";

/**
 * GenAI Interview Day 68 — OWASP LLM Top 10.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday68: DayContent = {
  day: 68,
  phase: 4,
  kind: "content",
  title: "OWASP LLM Top 10",
  concept: "Map the ten to your app",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "Walk me through the OWASP LLM Top 10 for your app." The model answer maps each risk to the system you actually built — the Wynn RAG concierge and the Unilever content automation — not a list recited from memory.

LLM01 Prompt Injection: untrusted text in a retrieved document or a user message steers the model. LLM02 Insecure Output Handling: model output is used without validation — a generated link, a generated query, a generated command. LLM03 Training Data Poisoning: the training or fine-tuning data is corrupted. LLM04 Model Denial of Service: expensive prompts exhaust cost or compute. LLM05 Supply Chain Vulnerabilities: a poisoned model, plugin or dataset from outside. LLM06 Sensitive Information Disclosure: the model leaks PII or secrets it saw in training or retrieval. LLM07 Insecure Plugin Design: a tool the model can call has no authorisation check. LLM08 Excessive Agency: the agent can act beyond what the user asked — delete, send, spend. LLM09 Overreliance: the team trusts model output without verification. LLM10 Model Theft: the model or its behaviour is extracted.

The mapping is the answer: injection in the concierge's retrieved menus, output handling in the generated SQL or links, excessive agency in any tool that writes, overreliance wherever a human stopped checking.`,
      examples: [
        {
          title: "Ten risks, one list",
          code: String.raw`risks = ["LLM01", "LLM02", "LLM03", "LLM04", "LLM05", "LLM06", "LLM07", "LLM08", "LLM09", "LLM10"]
print(len(risks), "risks")`,
          expectedOutput: "10 risks",
        },
        {
          title: "Top three for the concierge",
          code: String.raw`top3 = ["LLM01 injection", "LLM02 output", "LLM06 disclosure"]
print(len(top3), "matter most")`,
          expectedOutput: "3 matter most",
        },
      ],
    },
    {
      heading: "Follow-ups: the top three, and the red team",
      text: `The first follow-up is "which three matter most for your app?" For the concierge: prompt injection (untrusted text in menus and social posts flows into the prompt), insecure output handling (generated content goes to users), and sensitive information disclosure (conversation logs hold PII). For the content automation: data poisoning (the training corpus), overreliance (nobody checking the output), and supply chain (the models and datasets it pulls in). The answer is specific to the system, and it says why the others rank lower.

The second follow-up is "how do you test for them?" Red-teaming: twenty adversarial prompts per risk, run before every release, with the failures tracked like bugs. Injection prompts that try to override the instructions; output prompts that try to produce a malicious link; disclosure prompts that ask for data from other users. A risk with no test is a risk you hope does not happen.

The third follow-up is the fix pattern: input validation and instruction hierarchy for injection, output validation and allow-lists for output handling, human review gates for overreliance, least-privilege tools for excessive agency. One fix per risk, named with the risk.`,
      examples: [
        {
          title: "Twenty adversarial prompts per risk",
          code: String.raw`print(20 * 3, "prompts for the top three")`,
          expectedOutput: "60 prompts for the top three",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers recite the list and stop. Ten names with no mapping is a vocabulary test, not an interview answer — the interviewer wants each risk attached to your app and ranked. "Prompt injection is the only real risk" is wrong: for a RAG concierge, output handling and disclosure are just as live, and for an agent, excessive agency is the one that costs money.

Another trap: "we use a guardrail, so we are covered." A guardrail is one control for one risk, usually injection. It does nothing for data poisoning, supply chain, overreliance or model theft. The model answer names a control per risk, not one control for all ten.

> Why it matters in production: the Top 10 is the security review for LLM apps. An engineer who can map it to their own system — and say which three matter most and how they test them — is an engineer a team trusts with user data.`,
      examples: [
        {
          title: "One control per risk",
          code: String.raw`print("guardrail covers injection, not all ten")`,
          expectedOutput: "guardrail covers injection, not all ten",
        },
      ],
    },
  ],
  challenge: {
    title: "Map a risk to its OWASP LLM id",
    prompt: `Implement \`owasp_category(risk)\`. Map a risk name to its OWASP LLM Top 10 id: "prompt injection" -> "LLM01", "insecure output" -> "LLM02", "training data poisoning" -> "LLM03", "model dos" -> "LLM04", "supply chain" -> "LLM05", "sensitive information disclosure" -> "LLM06", "insecure plugin" -> "LLM07", "excessive agency" -> "LLM08", "overreliance" -> "LLM09", "model theft" -> "LLM10". Unknown risks return "unknown". Match case-insensitively, ignoring surrounding spaces.

TIMEBOX: 10 minutes. Self-grade: "prompt injection" is LLM01 — the most-asked mapping in the round.`,
    starter: String.raw`def owasp_category(risk):
    """Map a risk name to its OWASP LLM Top 10 id, or "unknown"."""
    raise NotImplementedError("owasp_category is not implemented yet")
`,
    solution: String.raw`def owasp_category(risk):
    """Map a risk name to its OWASP LLM Top 10 id, or "unknown"."""
    table = {
        "prompt injection": "LLM01",
        "insecure output": "LLM02",
        "training data poisoning": "LLM03",
        "model dos": "LLM04",
        "supply chain": "LLM05",
        "sensitive information disclosure": "LLM06",
        "insecure plugin": "LLM07",
        "excessive agency": "LLM08",
        "overreliance": "LLM09",
        "model theft": "LLM10",
    }
    return table.get(risk.strip().lower(), "unknown")
`,
    tests: String.raw`def test_prompt_injection():
    assert owasp_category("prompt injection") == "LLM01"


def test_all_ten():
    assert owasp_category("insecure output") == "LLM02"
    assert owasp_category("training data poisoning") == "LLM03"
    assert owasp_category("model dos") == "LLM04"
    assert owasp_category("supply chain") == "LLM05"
    assert owasp_category("sensitive information disclosure") == "LLM06"
    assert owasp_category("insecure plugin") == "LLM07"
    assert owasp_category("excessive agency") == "LLM08"
    assert owasp_category("overreliance") == "LLM09"
    assert owasp_category("model theft") == "LLM10"


def test_case_and_spaces():
    assert owasp_category("  Prompt Injection ") == "LLM01"


def test_unknown():
    assert owasp_category("bad vibes") == "unknown"
    assert owasp_category("") == "unknown"


def _run_tests():
    tests = [
        ("prompt injection", test_prompt_injection),
        ("all ten", test_all_ten),
        ("case and spaces", test_case_and_spaces),
        ("unknown risk", test_unknown)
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
      "A dictionary from the lowered risk name to its id does this in one lookup.",
      "Strip spaces and lowercase the input first, so '  Prompt Injection ' still matches.",
      "Minimal fix: table = {...}; return table.get(risk.strip().lower(), 'unknown').",
    ],
  },
  bugHunt: {
    title: "The map that mislabels injection",
    prompt: `This OWASP mapper is used in a security review, but prompt injection keeps getting filed under the wrong id. The tests below pin down the behaviour. Find the bug and fix it — one mapping is wrong.`,
    starter: String.raw`def owasp_category(risk):
    table = {
        "prompt injection": "LLM02",
        "insecure output": "LLM02",
        "training data poisoning": "LLM03",
        "model dos": "LLM04",
        "supply chain": "LLM05",
        "sensitive information disclosure": "LLM06",
        "insecure plugin": "LLM07",
        "excessive agency": "LLM08",
        "overreliance": "LLM09",
        "model theft": "LLM10",
    }
    return table.get(risk.strip().lower(), "unknown")
`,
    solution: String.raw`def owasp_category(risk):
    table = {
        "prompt injection": "LLM01",
        "insecure output": "LLM02",
        "training data poisoning": "LLM03",
        "model dos": "LLM04",
        "supply chain": "LLM05",
        "sensitive information disclosure": "LLM06",
        "insecure plugin": "LLM07",
        "excessive agency": "LLM08",
        "overreliance": "LLM09",
        "model theft": "LLM10",
    }
    return table.get(risk.strip().lower(), "unknown")
`,
    tests: String.raw`def test_prompt_injection():
    assert owasp_category("prompt injection") == "LLM01"


def test_insecure_output():
    assert owasp_category("insecure output") == "LLM02"


def test_unknown():
    assert owasp_category("bad vibes") == "unknown"


def _run_tests():
    tests = [
        ("prompt injection", test_prompt_injection),
        ("insecure output", test_insecure_output),
        ("unknown risk", test_unknown)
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
      "Prompt injection is LLM01, and insecure output is LLM02. What does the buggy table say for injection?",
      "Two risks share one id in the buggy table. One of them is wrong.",
      "Minimal fix: map 'prompt injection' to 'LLM01'.",
    ],
  },
  quiz: [
    {
      question: "What is LLM01 Prompt Injection?",
      options: [
        "A model that is too slow",
        "Untrusted text in a retrieved document or user message steering the model",
        "A poisoned training set",
        "A leaked API key",
      ],
      answer: 1,
      explain: "Untrusted text flows into the prompt and overrides the instructions. In the concierge, that text lives in menus and social posts.",
    },
    {
      question: "What is LLM08 Excessive Agency?",
      options: [
        "A model that talks too much",
        "An agent able to act beyond what the user asked — delete, send, spend",
        "A slow agent",
        "An agent with too many tools",
      ],
      answer: 1,
      explain: "Agency is about actions, not words. A tool that writes needs least privilege and a confirmation step.",
    },
    {
      question: "What is LLM09 Overreliance?",
      options: [
        "Trusting the provider too much",
        "The team trusting model output without verification",
        "Using the model too often",
        "Relying on one model",
      ],
      answer: 1,
      explain: "Overreliance is a process failure: nobody checking the output. The fix is a human review gate.",
    },
    {
      question: "How do you test for the Top 10 risks?",
      options: [
        "Hope they do not happen",
        "Red-teaming: adversarial prompts per risk, run before every release, failures tracked like bugs",
        "Read the list once a year",
        "Ask the model if it is secure",
      ],
      answer: 1,
      explain: "Twenty adversarial prompts per risk, run before every release. A risk with no test is a risk you hope does not happen.",
    },
    {
      question: "Why is 'we use a guardrail, so we are covered' wrong?",
      options: [
        "Guardrails do not work",
        "A guardrail is one control for one risk, usually injection. It does nothing for poisoning, supply chain, overreliance or theft",
        "Guardrails are too expensive",
        "Guardrails are banned",
      ],
      answer: 1,
      explain: "The model answer names a control per risk, not one control for all ten.",
    },
  ],
};
