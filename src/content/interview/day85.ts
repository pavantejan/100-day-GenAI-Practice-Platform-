import type { DayContent } from "../types";

export const iday85: DayContent = {
  day: 85,
  phase: 5,
  kind: "content",
  title: "Mock interview 1: two problems, 45 minutes",
  concept: "Think aloud, no hints",
  minutes: 80,
  sections: [
    {
      heading: "How a mock round actually runs",
      text: `A real interview round is 45 minutes: about 5 minutes of introductions and clarifying questions, 30 minutes of coding, and 10 minutes of your questions for the interviewer. Today you run that clock for real, with a partner if you have one, or out loud to an empty room if you do not.

No hints today. No peeking at the solution after two failed attempts — in a real round there is no solution to peek at. If you get stuck, say so out loud, state what you have tried, and ask for a smaller hint from your partner, exactly as you would ask a real interviewer.

The two problems are in the challenge below: longest substring without repeating characters, then merge intervals. Twenty minutes on the first, twenty on the second, five minutes to review. Start the timer now.`,
      examples: [
        {
          title: "The 45-minute shape",
          code: String.raw`print("0-5 min:   introductions, clarify the problem")
print("5-25 min:  problem 1 — code it, test it")
print("25-45 min: problem 2 — code it, test it")
print("Last 5 min: your questions for the interviewer")`,
          expectedOutput: "0-5 min:   introductions, clarify the problem\n5-25 min:  problem 1 \u2014 code it, test it\n25-45 min: problem 2 \u2014 code it, test it\nLast 5 min: your questions for the interviewer",
        },
      ],
    },
    {
      heading: "Thinking aloud is the deliverable",
      text: `Interviewers cannot grade your thoughts — only your words and your code. Thinking aloud means narrating three things as you work: what you are trying, what you expect to happen, and what actually happened. 'I will try a sliding window because the input is a string and we need a longest substring' is a gradeable sentence. Silent typing is not.

The script that works: restate the problem in your own words, give one small example and walk through it by hand, state the brute force and its cost, state the better approach and its cost, then code. If the better approach does not come, code the brute force anyway — a working brute force with tests beats a perfect approach that stays in your head.

When you are stuck, narrate the stuckness: 'I have the window expanding, but I am not sure how to move the left edge when a repeat appears.' That sentence is what lets an interviewer help you — and helping you is part of their job.`,
      examples: [
        {
          title: "Say the approach before the code",
          code: String.raw`print("Restate: longest substring with no repeated letters.")
print("Example: abcabcbb -> abc, length 3.")
print("Brute force: check every substring, O(n squared).")
print("Better: sliding window with last-seen positions, O(n).")
print("Now code the window.")`,
          expectedOutput: "Restate: longest substring with no repeated letters.\nExample: abcabcbb -> abc, length 3.\nBrute force: check every substring, O(n squared).\nBetter: sliding window with last-seen positions, O(n).\nNow code the window.",
        },
      ],
    },
    {
      heading: "Recovery: what to do when the first approach fails",
      text: `Every candidate hits a wrong first approach. The difference between a pass and a fail is recovery speed. The recovery script has three steps: say what is wrong ('my window shrinks the wrong way'), go back to the small example and trace it by hand, and change one thing at a time.

Never delete everything and start over — that burns the remaining time and throws away the partial understanding you built. Keep the code, add a print, and trace the failing example through it. Most bugs in mocks are one line: a pointer moving the wrong way, a bound off by one, a dictionary updated in the wrong order.

After the round, write down where the time went: clarifying, choosing, coding, or debugging. That log is the most valuable output of this mock — it tells you what to drill tomorrow.`,
      examples: [
        {
          title: "The recovery script",
          code: String.raw`print("1. Say what is wrong, out loud.")
print("2. Trace the smallest failing example by hand.")
print("3. Change one line, re-run, watch what changes.")
print("Never delete everything and restart.")`,
          expectedOutput: "1. Say what is wrong, out loud.\n2. Trace the smallest failing example by hand.\n3. Change one line, re-run, watch what changes.\nNever delete everything and restart.",
        },
      ],
    },
  ],
  challenge: {
    title: "Mock 1: longest substring, then merge intervals",
    prompt: `Two problems, 45 minutes, no hints. Implement longest_substring(s) (length of the longest substring without repeating characters) and merge_intervals(intervals) (merge all overlapping intervals and return them sorted by start). Talk through your approach out loud before you type. Twenty minutes each, then review.`,
    starter: String.raw`def longest_substring(s):
    """Length of the longest substring without repeating characters."""
    raise NotImplementedError("longest_substring is not implemented yet")


def merge_intervals(intervals):
    """Merge overlapping intervals; return them sorted by start."""
    raise NotImplementedError("merge_intervals is not implemented yet")
`,
    solution: String.raw`def longest_substring(s):
    """Length of the longest substring without repeating characters."""
    last = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best


def merge_intervals(intervals):
    """Merge overlapping intervals; return them sorted by start."""
    if not intervals:
        return []
    ordered = sorted(intervals)
    merged = [list(ordered[0])]
    for start, end in ordered[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
`,
    tests: String.raw`def test_substring_classic():
    assert longest_substring("abcabcbb") == 3

def test_substring_all_same():
    assert longest_substring("bbbbb") == 1

def test_substring_mixed():
    assert longest_substring("pwwkew") == 3

def test_merge_classic():
    assert merge_intervals([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]]

def test_merge_touching():
    assert merge_intervals([[1, 4], [4, 5]]) == [[1, 5]]

def test_merge_nested():
    assert merge_intervals([[1, 10], [2, 3]]) == [[1, 10]]


def _run_tests():
    tests = [
        ("substring classic", test_substring_classic),
        ("substring all same", test_substring_all_same),
        ("substring mixed", test_substring_mixed),
        ("merge classic", test_merge_classic),
        ("merge touching", test_merge_touching),
        ("merge nested", test_merge_nested),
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
      "Substring: sliding window, jump left past the last occurrence of a repeat.",
      "Intervals: sort by start first, then merge each interval into the last merged one.",
      "When intervals overlap, the merged end is the max of the two ends, not the new one.",
    ],
  },
  bugHunt: {
    title: "The merge that shrinks nested intervals",
    prompt: `This merge_intervals passes the classic case but breaks when one interval sits entirely inside another. The tests below pin down the behaviour. Find the bug and fix it — the merged end is computed wrong.`,
    starter: String.raw`def merge_intervals(intervals):
    if not intervals:
        return []
    ordered = sorted(intervals)
    merged = [list(ordered[0])]
    for start, end in ordered[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = end
        else:
            merged.append([start, end])
    return merged
`,
    solution: String.raw`def merge_intervals(intervals):
    if not intervals:
        return []
    ordered = sorted(intervals)
    merged = [list(ordered[0])]
    for start, end in ordered[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
`,
    tests: String.raw`def test_merge_nested():
    assert merge_intervals([[1, 10], [2, 3]]) == [[1, 10]]

def test_merge_classic():
    assert merge_intervals([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]]

def test_merge_single():
    assert merge_intervals([[1, 4]]) == [[1, 4]]


def _run_tests():
    tests = [
        ("merge nested", test_merge_nested),
        ("merge classic", test_merge_classic),
        ("merge single", test_merge_single),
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
      "Trace it on [[1, 10], [2, 3]]: what end does the merged interval get?",
      "A nested interval ends before the interval that contains it — taking its end shrinks the merge.",
      "Minimal fix: merged[-1][1] = max(merged[-1][1], end).",
    ],
  },
  quiz: [
    {
      question: "How is a 45-minute interview round usually split?",
      options: [
        "45 minutes of coding",
        "5 intro, 30 coding, 10 your questions",
        "20 coding, 25 talking",
        "All behavioural",
      ],
      answer: 1,
      explain: "Roughly 5 minutes of introductions and clarifying, 30 of coding, and 10 for your questions.",
    },
    {
      question: "What should you do first when you get a problem?",
      options: [
        "Start coding immediately",
        "Restate it, walk a small example by hand, state the brute force",
        "Ask for the answer",
        "Write the tests first",
      ],
      answer: 1,
      explain: "Restate, example, brute force, then the better approach — the interviewer grades that sequence.",
    },
    {
      question: "Why code the brute force if you cannot see the better approach?",
      options: [
        "It always passes",
        "A working brute force with tests beats a perfect approach that stays in your head",
        "Interviewers prefer it",
        "It is faster to write",
      ],
      answer: 1,
      explain: "Partial credit is real: working code you can optimise beats an unwritten idea.",
    },
    {
      question: "Merge intervals on [[1, 4], [4, 5]] gives what?",
      options: [
        "[[1, 4], [4, 5]]",
        "[[1, 5]]",
        "[[4, 5]]",
        "[[1, 4]]",
      ],
      answer: 1,
      explain: "Intervals that touch at an endpoint overlap, so they merge into [1, 5].",
    },
    {
      question: "When your first approach fails in a mock, what is the recovery script?",
      options: [
        "Delete everything and restart",
        "Say what is wrong, trace the smallest failing example, change one line",
        "Stay silent and keep typing",
        "Move to the next problem",
      ],
      answer: 1,
      explain: "Narrate the failure, trace by hand, change one thing at a time — never restart from scratch.",
    },
  ],
};
