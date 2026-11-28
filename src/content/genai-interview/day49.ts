import type { DayContent } from "../types";

/**
 * GenAI Interview Day 49 — Salary, scope and role-fit questions.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday49: DayContent = {
  day: 49,
  phase: 3,
  kind: "content",
  title: "Salary, scope and role-fit questions",
  concept: "Answering without underselling",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the number",
      text: `The interviewer asks: "What are your salary expectations?" That is the question most candidates answer worst, and the mistake is answering it as if it were a test with one right number.

It is a negotiation, and the first rule is: never name a number before you know the scope. "That depends on the scope — the level, the on-call load, the equity and the location. Can you share the band for this level?" A band is a range the company already has; asking for it is normal, and it tells you whether the conversation is worth having.

If you must name a number, name a range anchored on evidence: your current total compensation, the market for the role, and what the scope adds. The range's bottom is the lowest you would accept, not the lowest you would mention. And never apologise for the number — an apology tells the interviewer you do not believe it.`,
      examples: [
        {
          title: "A range, not a number",
          code: String.raw`low = 2500000
high = 3200000
print("range:", low, "to", high)`,
          expectedOutput: "range: 2500000 to 3200000",
        },
        {
          title: "Total compensation has parts",
          code: String.raw`base = 2000000
bonus = 200000
equity = 400000
print(base + bonus + equity)`,
          expectedOutput: "2600000",
        },
      ],
    },
    {
      heading: "Scope questions are salary questions",
      text: `"What is the scope of this role?" is a salary question in disguise, and it is the one to ask before any number. A role that owns one service and a role that owns the whole GenAI platform are not the same job, and they should not pay the same. Ask: what systems would I own, who decides the roadmap, what does success look like in six months, and what is the on-call load?

Role-fit questions work the same way. "What does the team need most in the first 90 days?" tells you whether they need a builder, a firefighter, or a designer — and whether that is the job you want. "How is the GenAI work reviewed — evals, human review, both?" tells you whether the team is serious about quality or shipping demos.

Answer fit questions with the real resume. "I have shipped two production LLM systems, one RAG concierge and one content automation pipeline" is a fit answer for a production GenAI role. It is not a fit answer for a research role, and saying so honestly saves both sides a bad hire.`,
      examples: [
        {
          title: "Scope first, number second",
          code: String.raw`print("scope, band, then range")`,
          expectedOutput: "scope, band, then range",
        },
      ],
    },
    {
      heading: "The wrong ways to answer",
      text: `The common wrong answers are about underselling and over-sharing. "I will take whatever you offer" — the interviewer hears a candidate who does not know their value, and the offer reflects it. "My current salary is X" — in many places you do not have to share it, and sharing it anchors the negotiation on your past pay instead of the role's value. "I need Y because of my expenses" — the company pays for the role, not for your expenses; the argument is market and scope, never personal need.

Another trap: negotiating against yourself. Name a range, then immediately lower it before anyone objects. Silence after your number is not rejection; it is the interviewer thinking. Let them think.

> Why it matters in production: the same discipline as a design trade-off — name the scope, name the evidence, name the number, and stop. A candidate who can do that in an interview is a candidate who can do it in a roadmap meeting.`,
      examples: [
        {
          title: "Never apologise for the number",
          code: String.raw`print("the number is anchored on market and scope")`,
          expectedOutput: "the number is anchored on market and scope",
        },
      ],
    },
  ],
  challenge: {
    title: "Total compensation from its parts",
    prompt: `Implement \`total_comp(base, bonus_pct, equity_total, years=4)\`. Total yearly compensation is base plus the bonus (a percentage of base) plus the equity spread evenly over \`years\`. Return it as a float.

TIMEBOX: 10 minutes. Self-grade: the bonus is a percentage of base only — equity does not earn a bonus.`,
    starter: String.raw`def total_comp(base, bonus_pct, equity_total, years=4):
    """Return yearly total comp: base + bonus_pct% of base
    + equity_total spread over years."""
    raise NotImplementedError("total_comp is not implemented yet")
`,
    solution: String.raw`def total_comp(base, bonus_pct, equity_total, years=4):
    """Return yearly total comp: base + bonus_pct% of base
    + equity_total spread over years."""
    return base + base * bonus_pct / 100 + equity_total / years
`,
    tests: String.raw`def test_basic():
    assert total_comp(2000000, 10, 400000) == 2300000.0


def test_no_bonus_no_equity():
    assert total_comp(2000000, 0, 0) == 2000000.0


def test_equity_spread():
    assert total_comp(1000000, 0, 800000, years=4) == 1200000.0
    assert total_comp(1000000, 0, 800000, years=2) == 1400000.0


def test_bonus_is_on_base_only():
    # Bonus 10% of a 1,000,000 base is 100,000 — not 10% of base + equity.
    assert total_comp(1000000, 10, 400000) == 1200000.0


def _run_tests():
    tests = [
        ("basic", test_basic),
        ("no bonus, no equity", test_no_bonus_no_equity),
        ("equity spread over years", test_equity_spread),
        ("bonus is on base only", test_bonus_is_on_base_only)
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
      "Three parts: base, a percentage of base, and equity divided by the years.",
      "The bonus is bonus_pct percent of base — equity does not earn a bonus.",
      "Minimal fix: return base + base * bonus_pct / 100 + equity_total / years.",
    ],
  },
  bugHunt: {
    title: "The offer that overstates itself",
    prompt: `This compensation calculator is used to compare offers, but every offer looks better than it is. The tests below pin down the behaviour. Find the bug and fix it — the bonus is computed on the wrong amount.`,
    starter: String.raw`def total_comp(base, bonus_pct, equity_total, years=4):
    return base + (base + equity_total) * bonus_pct / 100 + equity_total / years
`,
    solution: String.raw`def total_comp(base, bonus_pct, equity_total, years=4):
    return base + base * bonus_pct / 100 + equity_total / years
`,
    tests: String.raw`def test_bonus_is_on_base_only():
    assert total_comp(1000000, 10, 400000) == 1200000.0


def test_basic():
    assert total_comp(2000000, 10, 400000) == 2300000.0


def test_no_equity():
    assert total_comp(1000000, 10, 0) == 1100000.0


def _run_tests():
    tests = [
        ("bonus is on base only", test_bonus_is_on_base_only),
        ("basic", test_basic),
        ("no equity", test_no_equity)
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
      "With base 1,000,000, bonus 10% and equity 400,000, what should the bonus be — and what does the buggy code pay?",
      "The bonus is a percentage of base. The buggy code adds the equity to the bonus base.",
      "Minimal fix: compute the bonus from base alone, not base + equity_total.",
    ],
  },
  quiz: [
    {
      question: "The interviewer asks your salary expectations. What do you do first?",
      options: [
        "Name your lowest acceptable number",
        "Ask about the scope and the band for the level, before naming a number",
        "Share your current salary",
        "Say you will take whatever is offered",
      ],
      answer: 1,
      explain: "Never name a number before you know the scope. The band is a range the company already has, and asking for it is normal.",
    },
    {
      question: "What is the bottom of the range you name?",
      options: [
        "The lowest you would mention",
        "The lowest you would accept",
        "Your current salary",
        "The market average minus 10 percent",
      ],
      answer: 1,
      explain: "The range's bottom is the lowest you would accept, not the lowest you would mention. Below it, you walk away.",
    },
    {
      question: "Why is 'what is the scope of this role?' a salary question?",
      options: [
        "It is not — scope and salary are unrelated",
        "A role owning one service and a role owning the whole platform are not the same job and should not pay the same",
        "Interviewers only ask it to test you",
        "Scope determines the interview length",
      ],
      answer: 1,
      explain: "Scope decides value. Ownership, roadmap authority, success criteria and on-call load all change what the role is worth.",
    },
    {
      question: "Why should you not share your current salary when asked?",
      options: [
        "It is illegal everywhere",
        "It anchors the negotiation on your past pay instead of the role's value",
        "Interviewers do not care",
        "It is too personal to mention",
      ],
      answer: 1,
      explain: "The negotiation should anchor on the role's market value and scope, not on what a previous employer paid.",
    },
    {
      question: "You name a range and the interviewer goes silent. What do you do?",
      options: [
        "Lower the range immediately",
        "Wait — silence is the interviewer thinking, not rejection",
        "Apologise for the number",
        "Change the subject",
      ],
      answer: 1,
      explain: "Negotiating against yourself loses money. Name the number, then let them think.",
    },
  ],
};
