import type { DayContent } from "../types";

/**
 * Interview Day 75 — Concurrency basics: threads, locks, the GIL.
 * Verified: the reference solution passes all tests, the buggy version
 * fails the locked tests (see scripts/verify-content.mjs).
 *
 * NOTE: no real threading here — the in-browser runner has no real
 * threads. The race is demonstrated with a deterministic single-threaded
 * interleaving simulation instead.
 */
export const iday75: DayContent = {
  day: 75,
  phase: 4,
  kind: "content",
  title: "Concurrency basics: threads, locks, the GIL",
  concept: "Thread-safe counter with a lock",
  minutes: 80,
  sections: [
    {
      heading: "Two threads, one counter, a lost update",
      text: `Two threads each increment a shared counter three times. An increment is three micro-steps: read the value, add one, write it back. If the threads interleave badly — thread A reads 0, thread B reads 0, A writes 1, B writes 1 — one increment is lost. Six increments produce a final value of 3 instead of 6.

That is a race condition: the result depends on the timing of the interleaving, not on the code. It is also the hardest bug class in interviews to reason about, because the same code passes a thousand times and fails once — whenever the scheduler happens to interleave the reads.

The browser runner here has no real threads, so this day demonstrates the race with a deterministic simulation instead: a list of turns saying which thread acts next, and a tiny machine that runs one micro-step per turn. The numbers are exact and reproducible, and the lesson is the same — the interleaving decides the result.`,
      examples: [
        {
          title: "A lost update, step by step",
          code: String.raw`# Two threads, three increments each. Each increment is
# read -> add 1 -> write. The turns interleave the reads.
shared = [0]
regs = {"A": 0, "B": 0}   # each thread's private copy
step = {"A": 0, "B": 0}   # micro-step inside the current increment

def micro_step(thread):
    s = step[thread] % 3
    if s == 0:
        regs[thread] = shared[0]
    elif s == 1:
        regs[thread] += 1
    else:
        shared[0] = regs[thread]
    step[thread] += 1

for t in ["A", "B"] * 9:
    micro_step(t)
print("final counter:", shared[0], "(expected 6, got 3: three updates lost)")`,
          expectedOutput: "final counter: 3 (expected 6, got 3: three updates lost)",
        },
      ],
    },
    {
      heading: "A lock makes read-add-write atomic",
      text: `The fix is a lock. The thread that holds the lock runs its whole read-add-write without interruption; the other thread waits. With the lock, the same interleaving of turns produces 6 — every increment survives, because no two threads can be inside the critical section at once.

A lock only works when it is shared. Two threads each creating their own lock protect nothing — each thread happily holds its own lock while the other holds a different one, and the race survives untouched. The classic bug is exactly that: a lock created inside the function that needs protecting, so every call gets a fresh lock and no two calls ever contend.

The GIL — Python's global interpreter lock — is often misunderstood here. It stops two threads from executing Python bytecode at the same instant, but it does not make read-add-write atomic: the interpreter can switch threads between the read and the write. The GIL protects the interpreter's own bookkeeping, not your counter. For CPU-bound work, threads do not even run in parallel under the GIL; for shared state, you still need a lock.

> Why it matters in an interview: the concurrency round is about the race, the lock, and the GIL — in that order. Interviewers want the lost-update trace, the shared-lock fix, and the sentence "the GIL does not make compound operations atomic".`,
      examples: [
        {
          title: "With a lock, the same interleaving gives 6",
          code: String.raw`# Same turns, but a turn now runs a whole increment atomically:
# the thread holding the lock cannot be interrupted mid-increment.
def simulate(turns, use_lock):
    shared = [0]
    regs = {"A": 0, "B": 0}
    step = {"A": 0, "B": 0}

    def micro_step(thread):
        s = step[thread] % 3
        if s == 0:
            regs[thread] = shared[0]
        elif s == 1:
            regs[thread] += 1
        else:
            shared[0] = regs[thread]
        step[thread] += 1

    for t in turns:
        if use_lock and step[t] % 3 == 0 and step[t] < 9:
            micro_step(t)
            micro_step(t)
            micro_step(t)
        elif step[t] < 9:
            micro_step(t)
    return shared[0]

turns = ["A", "B"] * 9
print("no lock:  ", simulate(turns, False))
print("with lock:", simulate(turns, True))`,
          expectedOutput: "no lock:   3\nwith lock: 6",
        },
        {
          title: "No interleaving, no race",
          code: String.raw`def simulate(turns, use_lock):
    shared = [0]
    regs = {"A": 0, "B": 0}
    step = {"A": 0, "B": 0}

    def micro_step(thread):
        s = step[thread] % 3
        if s == 0:
            regs[thread] = shared[0]
        elif s == 1:
            regs[thread] += 1
        else:
            shared[0] = regs[thread]
        step[thread] += 1

    for t in turns:
        if use_lock and step[t] % 3 == 0 and step[t] < 9:
            micro_step(t)
            micro_step(t)
            micro_step(t)
        elif step[t] < 9:
            micro_step(t)
    return shared[0]

# A runs all 9 micro-steps first, then B: nothing overlaps.
print(simulate(["A"] * 9 + ["B"] * 9, False))  # 6
print(simulate(["A"] * 9 + ["B"] * 9, True))   # 6`,
          expectedOutput: "6\n6",
        },
      ],
    },
    {
      heading: "Deadlock, and what to use instead of threads",
      text: `Locks have their own failure mode: deadlock. Thread A holds lock 1 and waits for lock 2; thread B holds lock 2 and waits for lock 1; neither ever proceeds. The prevention is a lock ordering rule — always acquire locks in the same global order — or one lock instead of two.

For CPU-bound Python work, the standard answer is not threads at all: it is processes (multiprocessing), which sidestep the GIL entirely, or async I/O for waiting on network and disk. Threads are the right tool when the work is I/O-bound and the shared state is small and well locked. Saying that out loud — threads for waiting, processes for computing — is the sentence that ends most concurrency design questions well.`,
      examples: [
        {
          title: "The rules, in four lines",
          code: String.raw`print("1. A race needs shared mutable state + interleaving.")
print("2. A lock fixes it only when every thread shares the SAME lock.")
print("3. The GIL does not make read-add-write atomic.")
print("4. Threads for waiting (I/O), processes for computing (CPU).")`,
          expectedOutput: "1. A race needs shared mutable state + interleaving.\n2. A lock fixes it only when every thread shares the SAME lock.\n3. The GIL does not make read-add-write atomic.\n4. Threads for waiting (I/O), processes for computing (CPU).",
        },
      ],
    },
  ],
  challenge: {
    title: "Thread-safe counter with a lock",
    prompt: `Implement \`simulate(turns, use_lock)\` — a deterministic model of two threads ("A" and "B") each incrementing a shared counter 3 times. Each increment is three micro-steps: read the shared value into the thread's private register, add 1, write it back. \`turns\` is a list of thread names, one entry per micro-step. When \`use_lock\` is False, each turn runs one micro-step. When \`use_lock\` is True, a turn that starts an increment runs all three micro-steps atomically (the thread cannot be interrupted mid-increment). Return the final counter value. No real threading — this is a single-threaded simulation.`,
    starter: String.raw`def simulate(turns, use_lock):
    """Simulate two threads incrementing a shared counter 3 times each.

    turns: list of "A"/"B", one entry per micro-step.
    use_lock: when True, an increment runs atomically.
    Returns the final counter value.
    """
    raise NotImplementedError("simulate is not implemented yet")
`,
    solution: String.raw`def simulate(turns, use_lock):
    """Simulate two threads incrementing a shared counter 3 times each.

    turns: list of "A"/"B", one entry per micro-step.
    use_lock: when True, an increment runs atomically.
    Returns the final counter value.
    """
    shared = [0]
    regs = {"A": 0, "B": 0}
    step = {"A": 0, "B": 0}

    def micro_step(thread):
        s = step[thread] % 3
        if s == 0:
            regs[thread] = shared[0]
        elif s == 1:
            regs[thread] += 1
        else:
            shared[0] = regs[thread]
        step[thread] += 1

    for t in turns:
        if use_lock and step[t] % 3 == 0 and step[t] < 9:
            micro_step(t)
            micro_step(t)
            micro_step(t)
        elif step[t] < 9:
            micro_step(t)
    return shared[0]
`,
    tests: String.raw`def test_race_loses_updates():
    turns = ["A", "B"] * 9
    assert simulate(turns, False) == 3


def test_lock_prevents_loss():
    turns = ["A", "B"] * 9
    assert simulate(turns, True) == 6


def test_sequential_no_race():
    turns = ["A"] * 9 + ["B"] * 9
    assert simulate(turns, False) == 6
    assert simulate(turns, True) == 6


def test_partial_interleaving():
    # A finishes its first increment alone, then they interleave.
    turns = ["A", "A", "A"] + ["A", "B"] * 6 + ["B", "B", "B"]
    assert simulate(turns, False) == 4
    assert simulate(turns, True) == 6


def test_single_thread_turns():
    assert simulate(["A"] * 9, False) == 3
    assert simulate(["A"] * 9, True) == 3


def _run_tests():
    tests = [
        ("race loses updates", test_race_loses_updates),
        ("lock prevents loss", test_lock_prevents_loss),
        ("sequential, no race", test_sequential_no_race),
        ("partial interleaving", test_partial_interleaving),
        ("single thread turns", test_single_thread_turns),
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
      "Model each increment as three micro-steps: read shared into the thread's register, add 1, write the register back.",
      "Without a lock, one turn is one micro-step. With a lock, a turn that starts an increment (step % 3 == 0) runs all three micro-steps before the next turn.",
      "Minimal fix: in the lock branch, call micro_step three times in a row; guard with step[t] < 9 so extra turns for a finished thread do nothing.",
    ],
  },
  bugHunt: {
    title: "The lock that protects nothing",
    prompt: `This simulation accepts a use_lock flag but ignores it — every turn runs a single micro-step either way, so the "locked" run loses updates exactly like the unlocked one. The tests below pin down the behaviour. Find the bug and fix it — the lock branch is missing.`,
    starter: String.raw`def simulate(turns, use_lock):
    shared = [0]
    regs = {"A": 0, "B": 0}
    step = {"A": 0, "B": 0}

    def micro_step(thread):
        s = step[thread] % 3
        if s == 0:
            regs[thread] = shared[0]
        elif s == 1:
            regs[thread] += 1
        else:
            shared[0] = regs[thread]
        step[thread] += 1

    for t in turns:
        if step[t] < 9:
            micro_step(t)
    return shared[0]
`,
    solution: String.raw`def simulate(turns, use_lock):
    shared = [0]
    regs = {"A": 0, "B": 0}
    step = {"A": 0, "B": 0}

    def micro_step(thread):
        s = step[thread] % 3
        if s == 0:
            regs[thread] = shared[0]
        elif s == 1:
            regs[thread] += 1
        else:
            shared[0] = regs[thread]
        step[thread] += 1

    for t in turns:
        if use_lock and step[t] % 3 == 0 and step[t] < 9:
            micro_step(t)
            micro_step(t)
            micro_step(t)
        elif step[t] < 9:
            micro_step(t)
    return shared[0]
`,
    tests: String.raw`def test_lock_prevents_loss():
    turns = ["A", "B"] * 9
    assert simulate(turns, True) == 6


def test_race_without_lock():
    turns = ["A", "B"] * 9
    assert simulate(turns, False) == 3


def test_sequential():
    turns = ["A"] * 9 + ["B"] * 9
    assert simulate(turns, True) == 6
    assert simulate(turns, False) == 6


def _run_tests():
    tests = [
        ("lock prevents loss", test_lock_prevents_loss),
        ("race without lock", test_race_without_lock),
        ("sequential", test_sequential),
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
      "Trace simulate([\"A\", \"B\"] * 9, True): does the True branch change anything about how the turns execute?",
      "A lock must make the whole read-add-write atomic — the thread that starts an increment has to finish it before the other thread takes a turn.",
      "Minimal fix: when use_lock and the thread is at the start of an increment, run all three micro-steps in a row instead of one.",
    ],
  },
  quiz: [
    {
      question: "What is a race condition?",
      options: [
        "Two threads running at different speeds",
        "A result that depends on the timing of thread interleaving, not just the code",
        "A deadlock between two locks",
        "A thread that never finishes",
      ],
      answer: 1,
      explain: "With shared mutable state, the interleaving decides the outcome — the same code can give 3 or 6 depending on when the scheduler switches threads.",
    },
    {
      question: "Why does the alternating interleaving lose three updates?",
      options: [
        "Because the threads run at different speeds",
        "Because each thread reads the value before the other writes, so both write back the same incremented value",
        "Because the counter overflows",
        "Because the lock is missing entirely",
      ],
      answer: 1,
      explain: "A reads 0, B reads 0, A writes 1, B writes 1 — two increments produce one. That read-read-write-write pattern repeats three times, losing three updates.",
    },
    {
      question: "What makes a lock work?",
      options: [
        "Creating a new lock for every critical section",
        "Every thread sharing the same lock, so only one thread is in the critical section at a time",
        "Holding the lock for as short as possible",
        "Using the lock only on writes, not reads",
      ],
      answer: 1,
      explain: "A lock serialises access only if all threads contend for the same lock. A fresh lock per thread or per call protects nothing.",
    },
    {
      question: "Does the GIL make counter += 1 thread-safe in Python?",
      options: [
        "Yes, the GIL serialises all Python code",
        "No — the interpreter can switch threads between the read and the write, so the increment is still a race",
        "Yes, for integers but not for lists",
        "No, because the GIL only applies to I/O",
      ],
      answer: 1,
      explain: "The GIL stops two threads executing bytecode simultaneously, but a thread switch can still land between the read and the write of one increment. Compound operations need a lock.",
    },
    {
      question: "For CPU-bound work in Python, what is the standard alternative to threads?",
      options: [
        "More locks",
        "Processes (multiprocessing), which sidestep the GIL",
        "Faster threads",
        "Global variables",
      ],
      answer: 1,
      explain: "Threads share the GIL, so CPU-bound threads do not run in parallel. Separate processes each have their own interpreter and GIL, so they do.",
    },
  ],
};
