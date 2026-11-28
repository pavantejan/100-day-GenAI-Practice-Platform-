import type { DayContent } from "../types";

export const iday96: DayContent = {
  day: 96,
  phase: 5,
  kind: "content",
  title: "Capstone prep",
  concept: "Final loop plan: order, timing, recovery",
  minutes: 80,
  sections: [
    {
      heading: "The final loop plan: order matters",
      text: `Capstone 5 is four rounds in one day: two coding, one design, one behavioural. Today you plan it the way a project manager plans a launch — order, timing, and recovery — because a loop is won or lost on logistics as much as on code.

Order: start with your strongest coding round, not your weakest. An early win settles the nerves and buys confidence for the harder round. Put the design round third, when you are warmed up but not yet tired, and the behavioural round last — talking is easier than coding when you are tired, and a strong finish is what the interviewer remembers.

Write the order down now, with the problems you will use for each round. Deciding the order on the day itself is a decision made under pressure, and pressure makes it worse. Decide it today, when you are calm.`,
      examples: [
        {
          title: "The order for the final loop",
          code: String.raw`print("Round 1: coding — your strongest pattern")
print("Round 2: coding — the harder pattern")
print("Round 3: design — warmed up, not yet tired")
print("Round 4: behavioural — talking is easier tired")
print("A strong finish is what the interviewer remembers.")`,
          expectedOutput: "Round 1: coding \u2014 your strongest pattern\nRound 2: coding \u2014 the harder pattern\nRound 3: design \u2014 warmed up, not yet tired\nRound 4: behavioural \u2014 talking is easier tired\nA strong finish is what the interviewer remembers.",
        },
      ],
    },
    {
      heading: "Timing: budget the day, not just the rounds",
      text: `Four rounds at 45 minutes is three hours of interviewing, and the day around it matters as much as the rounds. Budget the whole day: 180 minutes of rounds, 10 minutes of reset between rounds, 30 minutes before the first round to set up and breathe, and 15 minutes of buffer at the end for overruns.

The challenge today encodes that budget as a function: allocate_time(total, coding, design, behavioural) returns the plan with a recovery buffer. The buffer is the point — a plan with no buffer is a plan that breaks at the first overrun. Ten minutes of buffer is the minimum; fifteen is comfortable.

Do the arithmetic now, on paper, for your real loop day. If the total does not fit in the day you have, something has to move — and it is better to find that out today than on the morning of the loop.`,
      examples: [
        {
          title: "Budget the whole day",
          code: String.raw`def allocate_time(total, coding, design, behavioural):
    spent = coding + design + behavioural
    return {
        "coding": coding,
        "design": design,
        "behavioural": behavioural,
        "buffer": total - spent,
        "total": total,
    }

print(allocate_time(210, 90, 45, 60))`,
          expectedOutput: "{'coding': 90, 'design': 45, 'behavioural': 60, 'buffer': 15, 'total': 210}",
        },
      ],
    },
    {
      heading: "Recovery: the plan for when a round goes wrong",
      text: `One round will go wrong. That is not pessimism, it is statistics — four rounds, and even strong candidates have one bad one. The recovery plan is written today, while you are calm, so you can follow it tomorrow without thinking.

The plan has three steps. First, the reset: when a round ends, it is over — stand up, drink water, and do not replay it. Second, the reframe: the next round is graded on its own; interviewers score rounds independently, and a bad round one does not cap round two. Third, the fallback: if you freeze in a coding round, write the brute force, say its cost, and improve it — the script from Day 85 works in every round.

Write your recovery plan on one page, next to the loop order and the timing. Three pages total: order, timing, recovery. That is your capstone prep, and it is the whole of today's deliverable.`,
      examples: [
        {
          title: "The recovery plan, in three steps",
          code: String.raw`print("1. Reset: round over means over — stand up, water, no replay.")
print("2. Reframe: rounds are scored independently.")
print("3. Fallback: brute force, state its cost, improve it.")`,
          expectedOutput: "1. Reset: round over means over \u2014 stand up, water, no replay.\n2. Reframe: rounds are scored independently.\n3. Fallback: brute force, state its cost, improve it.",
        },
      ],
    },
  ],
  challenge: {
    title: "Final loop plan: allocate the day",
    prompt: `Implement allocate_time(total, coding, design, behavioural) returning a dictionary with keys coding, design, behavioural, buffer, and total, where buffer is total minus the three round times and total echoes the input. The buffer must be at least 10 minutes in a valid plan — the tests check the arithmetic, and the lesson is that a plan with no buffer breaks at the first overrun.`,
    starter: String.raw`def allocate_time(total, coding, design, behavioural):
    """Return the loop plan with a recovery buffer."""
    raise NotImplementedError("allocate_time is not implemented yet")
`,
    solution: String.raw`def allocate_time(total, coding, design, behavioural):
    """Return the loop plan with a recovery buffer."""
    return {
        "coding": coding,
        "design": design,
        "behavioural": behavioural,
        "buffer": total - coding - design - behavioural,
        "total": total,
    }
`,
    tests: String.raw`def test_buffer_fifteen():
    plan = allocate_time(210, 90, 45, 60)
    assert plan["buffer"] == 15
    assert plan["total"] == 210

def test_buffer_ten():
    plan = allocate_time(180, 90, 45, 35)
    assert plan["buffer"] == 10

def test_parts_sum_to_total():
    plan = allocate_time(200, 90, 45, 45)
    assert plan["coding"] + plan["design"] + plan["behavioural"] + plan["buffer"] == plan["total"]

def test_keys_present():
    plan = allocate_time(180, 90, 45, 30)
    assert set(plan) == {"coding", "design", "behavioural", "buffer", "total"}


def _run_tests():
    tests = [
        ("buffer fifteen", test_buffer_fifteen),
        ("buffer ten", test_buffer_ten),
        ("parts sum to total", test_parts_sum_to_total),
        ("keys present", test_keys_present),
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
      "Buffer is what is left: total minus coding minus design minus behavioural.",
      "Return all five keys: coding, design, behavioural, buffer, total.",
      "A valid plan keeps at least 10 minutes of buffer — check the arithmetic, not just the code.",
    ],
  },
  bugHunt: {
    title: "The loop plan with no recovery buffer",
    prompt: `This allocate_time returns the round times but always reports a buffer of zero, so a plan that overruns has nowhere to go. The tests below pin down the behaviour. Find the bug and fix it — the buffer is never computed.`,
    starter: String.raw`def allocate_time(total, coding, design, behavioural):
    return {
        "coding": coding,
        "design": design,
        "behavioural": behavioural,
        "buffer": 0,
        "total": total,
    }
`,
    solution: String.raw`def allocate_time(total, coding, design, behavioural):
    return {
        "coding": coding,
        "design": design,
        "behavioural": behavioural,
        "buffer": total - coding - design - behavioural,
        "total": total,
    }
`,
    tests: String.raw`def test_buffer_fifteen():
    plan = allocate_time(210, 90, 45, 60)
    assert plan["buffer"] == 15

def test_parts_sum_to_total():
    plan = allocate_time(200, 90, 45, 45)
    assert plan["coding"] + plan["design"] + plan["behavioural"] + plan["buffer"] == plan["total"]

def test_total_echoes():
    plan = allocate_time(180, 90, 45, 30)
    assert plan["total"] == 180


def _run_tests():
    tests = [
        ("buffer fifteen", test_buffer_fifteen),
        ("parts sum to total", test_parts_sum_to_total),
        ("total echoes", test_total_echoes),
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
      "What should the buffer be for a 210-minute day with 90, 45 and 60 minutes of rounds?",
      "The buffer is the leftover time — this version never computes it.",
      "Minimal fix: buffer = total - coding - design - behavioural.",
    ],
  },
  quiz: [
    {
      question: "In the final loop, which coding round should go first?",
      options: [
        "The hardest one",
        "Your strongest pattern — an early win settles the nerves",
        "The one you practised least",
        "It does not matter",
      ],
      answer: 1,
      explain: "Start strong. Confidence from round one carries into round two.",
    },
    {
      question: "Why put the behavioural round last?",
      options: [
        "It is the hardest",
        "Talking is easier than coding when you are tired, and a strong finish is remembered",
        "Interviewers prefer it",
        "It needs no preparation",
      ],
      answer: 1,
      explain: "A strong finish is what the interviewer remembers; save the talking round for when coding is hardest.",
    },
    {
      question: "What is the minimum recovery buffer in a loop plan?",
      options: [
        "Zero — buffers waste time",
        "Ten minutes",
        "One hour",
        "Five minutes",
      ],
      answer: 1,
      explain: "Ten minutes minimum; fifteen is comfortable. A plan with no buffer breaks at the first overrun.",
    },
    {
      question: "What is the first step of the recovery plan when a round goes wrong?",
      options: [
        "Replay it until you find the mistake",
        "Reset: the round is over — stand up, water, no replay",
        "Apologise to the interviewer",
        "Skip the next round",
      ],
      answer: 1,
      explain: "Reset first. Replaying a finished round steals focus from the next one.",
    },
    {
      question: "If you freeze in a coding round, what is the fallback?",
      options: [
        "Stay silent",
        "Write the brute force, state its cost, improve it",
        "Ask for a different problem",
        "End the round early",
      ],
      answer: 1,
      explain: "The Day 85 script works in every round: working brute force beats an unwritten perfect approach.",
    },
  ],
};
