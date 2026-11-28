import type { DayContent } from "../types";

/**
 * GenAI Interview Day 55 — Final readiness checklist.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday55: DayContent = {
  day: 55,
  phase: 3,
  kind: "content",
  title: "Final readiness checklist",
  concept: "Everything ticked before the call",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the checklist",
      text: `The interview is in two days. The question is not "am I ready?" — it is "what is still unticked?"

The readiness checklist has five groups, and every item is a yes or a no — no "mostly". Content: the weak-topic list is empty, the STAR bank has six stories with results, the two-minute introduction runs without notes. Logistics: the call link works, the camera and microphone are tested, the backup device is charged, the quiet room is booked. Materials: the resume matches what you will say, the questions for the interviewer are written down, a blank page and a pen are ready. Body: sleep, food, water, and a ten-minute buffer before the call. Mind: one full mock done this week, and the graceful stall rehearsed.

An unticked item is a job, not a worry. Tick it, or write down when it will be ticked. A checklist with three unticked items and no plan for them is not a checklist — it is a list of reasons the call will go badly.`,
      examples: [
        {
          title: "Five groups",
          code: String.raw`groups = ["content", "logistics", "materials", "body", "mind"]
print(len(groups), "groups")`,
          expectedOutput: "5 groups",
        },
        {
          title: "Every item is yes or no",
          code: String.raw`print("no 'mostly' — tick it by doing it")`,
          expectedOutput: "no 'mostly' \u2014 tick it by doing it",
        },
      ],
    },
    {
      heading: "The follow-ups the checklist prevents",
      text: `Most interview disasters are logistics, not knowledge. The camera that was never tested. The call link that opens the wrong app. The microphone that picks up the fan. The room that gets noisy halfway through. Every one of them is a checklist item, and every one of them is preventable in ten minutes the day before.

Test the setup with a real call, not a settings page. Join a test meeting, record thirty seconds, play it back: can you be heard, can you be seen, is the background quiet? If the answer to any of those is no, fix it now, while there is time — not two minutes before the interview, when there is none.

The body items matter as much as the content ones. A candidate who slept four hours and skipped breakfast is a candidate whose thinking aloud slows down by the third round. The checklist treats sleep and food as interview preparation, because they are.`,
      examples: [
        {
          title: "Test with a real call",
          code: String.raw`print("record thirty seconds, play it back")`,
          expectedOutput: "record thirty seconds, play it back",
        },
      ],
    },
    {
      heading: "The wrong ways to use a checklist",
      text: `The common wrong answers are about honesty. "I will tick everything from memory" — memory ticks the item you wish were done, not the one that is done. Check each item by doing it: open the link, test the microphone, time the introduction. "I will do the checklist on the morning of the call" — the morning is for the last rehearsal, not for discovering the camera is broken. "I will skip the body items; they are not real preparation" — they are the preparation that keeps the other preparation working.

Another trap: the checklist that grows. Adding new study topics the day before the call does not make you readier; it makes you tireder. The checklist freezes two days before the interview. After that, only rehearsal and rest — no new material, no new topics, no new stories.

> Why it matters in production: this is a launch checklist, and production launches use them for the same reason. The items are small, the cost of missing one is large, and the only way to be sure is to tick each one by doing it.`,
      examples: [
        {
          title: "The checklist freezes two days before",
          code: String.raw`print("after that: rehearsal and rest only")`,
          expectedOutput: "after that: rehearsal and rest only",
        },
      ],
    },
  ],
  challenge: {
    title: "List the unticked checklist items",
    prompt: `Implement \`missing_items(checklist)\`. \`checklist\` maps item names to True (done) or False (not done). Return the names of the items that are not done, in checklist order. A fully ticked checklist returns an empty list.

TIMEBOX: 10 minutes. Self-grade: an unticked item is a job — the function must return the jobs, not the done items.`,
    starter: String.raw`def missing_items(checklist):
    """Return the names of items that are not done, in order."""
    raise NotImplementedError("missing_items is not implemented yet")
`,
    solution: String.raw`def missing_items(checklist):
    """Return the names of items that are not done, in order."""
    return [name for name, done in checklist.items() if not done]
`,
    tests: String.raw`def test_some_missing():
    items = {"link works": True, "camera tested": False, "intro timed": True,
             "questions written": False}
    assert missing_items(items) == ["camera tested", "questions written"]


def test_all_done():
    assert missing_items({"a": True, "b": True}) == []


def test_none_done():
    assert missing_items({"a": False, "b": False}) == ["a", "b"]


def test_empty_checklist():
    assert missing_items({}) == []


def _run_tests():
    tests = [
        ("some missing", test_some_missing),
        ("all done", test_all_done),
        ("none done", test_none_done),
        ("empty checklist", test_empty_checklist)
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
      "Walk the checklist in order and keep the items whose value is not done.",
      "A done item has the value True; keep the ones where it is False.",
      "Minimal fix: return [name for name, done in checklist.items() if not done].",
    ],
  },
  bugHunt: {
    title: "The checklist that reports the done items",
    prompt: `This checklist function is used the day before the interview, but it reports the items that are already done — and the unticked jobs stay hidden. The tests below pin down the behaviour. Find the bug and fix it — only the filter is wrong.`,
    starter: String.raw`def missing_items(checklist):
    return [name for name, done in checklist.items() if done]
`,
    solution: String.raw`def missing_items(checklist):
    return [name for name, done in checklist.items() if not done]
`,
    tests: String.raw`def test_some_missing():
    items = {"link works": True, "camera tested": False, "intro timed": True,
             "questions written": False}
    assert missing_items(items) == ["camera tested", "questions written"]


def test_all_done():
    assert missing_items({"a": True, "b": True}) == []


def test_none_done():
    assert missing_items({"a": False, "b": False}) == ["a", "b"]


def _run_tests():
    tests = [
        ("some missing", test_some_missing),
        ("all done", test_all_done),
        ("none done", test_none_done)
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
      "The failing test has two done items and two not-done items. Which ones does the buggy code return?",
      "The filter keeps the done items. It should keep the not-done ones.",
      "Minimal fix: keep items where not done, not where done.",
    ],
  },
  quiz: [
    {
      question: "What are the five groups of the readiness checklist?",
      options: [
        "Content, logistics, materials, body, mind",
        "Study, sleep, food, luck, hope",
        "Resume, salary, holidays, location, title",
        "Mocks, quizzes, videos, notes, friends",
      ],
      answer: 0,
      explain: "Content, logistics, materials, body, mind — and every item is a yes or a no, no 'mostly'.",
    },
    {
      question: "How do you tick a checklist item?",
      options: [
        "From memory",
        "By doing it: open the link, test the microphone, time the introduction",
        "By intending to do it",
        "By asking someone else",
      ],
      answer: 1,
      explain: "Memory ticks the item you wish were done. Doing it ticks the item that is done.",
    },
    {
      question: "Why test the setup with a real call, not a settings page?",
      options: [
        "Settings pages are unreliable",
        "A thirty-second recorded test shows whether you can be heard, seen, and whether the room is quiet",
        "It saves time",
        "Interviewers require it",
      ],
      answer: 1,
      explain: "Record thirty seconds and play it back. The settings page cannot tell you the fan is too loud.",
    },
    {
      question: "When should the checklist be done?",
      options: [
        "On the morning of the call",
        "Two days before, so the morning is for rehearsal, not discovering a broken camera",
        "A month before",
        "After the call",
      ],
      answer: 1,
      explain: "The morning of the call is too late to fix anything. The checklist freezes two days before.",
    },
    {
      question: "Why are sleep and food on an interview checklist?",
      options: [
        "They are not — they are lifestyle items",
        "They are preparation: a tired, hungry candidate's thinking slows down by the third round",
        "Interviewers ask about them",
        "They replace studying",
      ],
      answer: 1,
      explain: "Sleep and food keep the other preparation working. They are interview preparation, not lifestyle extras.",
    },
  ],
};
