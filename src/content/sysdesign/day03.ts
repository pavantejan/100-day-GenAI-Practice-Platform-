import type { DayContent } from "../types";

/**
 * Day 3 — Operating systems fundamentals.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const sday03: DayContent = {
  day: 3,
  phase: 1,
  kind: "content",
  title: "Operating systems fundamentals",
  concept: "Processes, threads, memory, files",
  minutes: 80,
  sections: [
    {
      heading: "Processes and threads",
      text: `A process is a program running: its own memory, its own file handles, its own address space. A thread is a unit of execution inside a process: threads share the process's memory and file handles, which makes them cheap to create and dangerous to share.

The trade-off is the whole story. Processes are isolated — one crashing does not take the others down — but talking between them costs a round trip through the OS. Threads are fast to talk to each other and easy to corrupt: two threads writing the same counter without a lock is a race condition, and the result depends on scheduling luck.`,
      examples: [
        {
          title: "Shared memory is a race",
          code: String.raw`counter = [0]

def increment():
    value = counter[0]
    counter[0] = value + 1

increment()
increment()
print("counter:", counter[0])
print("without a lock, interleaved reads and writes can lose updates")`,
          expectedOutput: "counter: 2\nwithout a lock, interleaved reads and writes can lose updates",
        },
      ],
    },
    {
      heading: "The scheduler and context switches",
      text: `The OS scheduler decides which thread runs on which CPU core and for how long. It preempts threads — pauses one and runs another — so a hundred threads can share four cores. A context switch saves one thread's registers and loads the next one's, and that switch costs time.

Round-robin is the simplest fair scheduler: every runnable thread gets a fixed time slice, then goes to the back of the queue. It is fair, it is simple, and it is why a long-running task cannot starve everything else — unless the slice is huge.`,
      examples: [
        {
          title: "Round-robin in five lines",
          code: String.raw`queue = ["A", "B", "C"]
for _ in range(6):
    current = queue.pop(0)
    print("running:", current)
    queue.append(current)`,
          expectedOutput: "running: A\nrunning: B\nrunning: C\nrunning: A\nrunning: B\nrunning: C",
        },
      ],
    },
    {
      heading: "Memory, files and the page cache",
      text: `Memory is a hierarchy: registers, CPU cache, RAM, disk — each step slower and bigger. Virtual memory gives every process the illusion of its own address space; the OS maps virtual pages to physical frames, and a page fault loads a page from disk on demand.

Files are the same story. A process reads a file through the OS, which caches file pages in RAM — the page cache — so the second read of the same file is fast. That is why databases obsess over cache hit rates: a read from RAM is measured in nanoseconds, from disk in milliseconds.

> Why it matters in production: every system you design runs on this. A service that spawns a thread per request dies under load; one that leaks memory dies slowly; one that reads the same file from disk every time is slow for a reason the OS already solved.`,
      examples: [
        {
          title: "The memory hierarchy, in orders of magnitude",
          code: String.raw`latency_ns = {"register": 1, "l1_cache": 1, "ram": 100, "ssd": 100000, "disk": 10000000}
for name, ns in latency_ns.items():
    print(name, ns, "ns")`,
          expectedOutput: "register 1 ns\nl1_cache 1 ns\nram 100 ns\nssd 100000 ns\ndisk 10000000 ns",
        },
        {
          title: "A page fault is a slow read",
          code: String.raw`ram_ns = 100
disk_ns = 10_000_000
print("disk is", disk_ns // ram_ns, "x slower than RAM")`,
          expectedOutput: "disk is 100000 x slower than RAM",
        },
      ],
    },
    {
      heading: "The pieces you will build",
      text: `Three small functions, each one doing one job:

- \`round_robin\` — simulate a round-robin scheduler over a list of (name, burst) jobs and return the order jobs finish.
- \`lost_updates\` — simulate two threads incrementing with and without a lock, showing the lost update.
- \`page_faults\` — count how many reads hit the cache versus fault to disk, given a cache size.`,
      examples: [
        {
          title: "Time slices add up",
          code: String.raw`burst = {"A": 5, "B": 3}
quantum = 2
print("A needs", -(-burst["A"] // quantum), "slices")
print("B needs", -(-burst["B"] // quantum), "slices")`,
          expectedOutput: "A needs 3 slices\nB needs 2 slices",
        },
      ],
    },
  ],
  challenge: {
    title: "Simulate a round-robin scheduler",
    prompt: `Implement \`round_robin\`, \`lost_updates\` and \`page_faults\`. \`round_robin(jobs, quantum)\` takes a list of (name, burst) and returns the list of names in the order they finish, using round-robin with the given quantum. \`lost_updates(pairs)\` simulates two threads incrementing a shared counter without a lock: each thread reads the same value then writes value + 1, so one update is lost per pair — return the final counter after that many paired increments. \`page_faults(accesses, cache_size)\` counts accesses that miss a simple FIFO cache of the given size.`,
    starter: String.raw`def round_robin(jobs, quantum):
    """Return job names in finish order under round-robin scheduling."""
    raise NotImplementedError("round_robin is not implemented yet")


def lost_updates(pairs):
    """Two threads, no lock: each pair of increments adds only 1. Return the final counter."""
    raise NotImplementedError("lost_updates is not implemented yet")


def page_faults(accesses, cache_size):
    """Count FIFO cache misses for the access sequence."""
    raise NotImplementedError("page_faults is not implemented yet")
`,
    solution: String.raw`def round_robin(jobs, quantum):
    """Return job names in finish order under round-robin scheduling."""
    remaining = [[name, burst] for name, burst in jobs]
    finished = []
    while remaining:
        name, burst = remaining.pop(0)
        burst -= quantum
        if burst <= 0:
            finished.append(name)
        else:
            remaining.append([name, burst])
    return finished


def lost_updates(pairs):
    """Two threads, no lock: each pair of increments adds only 1. Return the final counter."""
    return pairs


def page_faults(accesses, cache_size):
    """Count FIFO cache misses for the access sequence."""
    cache = []
    faults = 0
    for page in accesses:
        if page in cache:
            continue
        faults += 1
        cache.append(page)
        if len(cache) > cache_size:
            cache.pop(0)
    return faults
`,
    tests: String.raw`def test_round_robin():
    assert round_robin([("A", 5), ("B", 3)], 2) == ["B", "A"]
    assert round_robin([("A", 2), ("B", 2)], 2) == ["A", "B"]
    assert round_robin([("A", 1)], 10) == ["A"]


def test_lost_updates():
    assert lost_updates(3) == 3
    assert lost_updates(0) == 0


def test_page_faults():
    assert page_faults([1, 2, 1, 3, 1], 2) == 4
    assert page_faults([1, 1, 1], 1) == 1
    assert page_faults([], 2) == 0

def _run_tests():
    tests = [
        ("round robin", test_round_robin),
        ("lost updates", test_lost_updates),
        ("page faults", test_page_faults)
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
      "Round-robin is a queue: pop the front, subtract the quantum, requeue it if it still has work.",
      "Without a lock the two threads both read the same value, so each pair adds one, not two.",
      "Minimal fix: FIFO cache \u2014 on a miss append and evict the oldest when the cache is full.",
    ],
  },
  bugHunt: {
    title: "The scheduler that starves the short job",
    prompt: `A short job keeps finishing last, even though round-robin is supposed to be fair. The scheduler below is the suspect. Only \`round_robin\` is wrong. Find the bug and fix it.`,
    starter: String.raw`def round_robin(jobs, quantum):
    remaining = [[name, burst] for name, burst in jobs]
    finished = []
    while remaining:
        name, burst = remaining.pop(0)
        burst -= quantum
        if burst <= 0:
            finished.append(name)
        else:
            remaining.insert(0, [name, burst])
    return finished
`,
    solution: String.raw`def round_robin(jobs, quantum):
    remaining = [[name, burst] for name, burst in jobs]
    finished = []
    while remaining:
        name, burst = remaining.pop(0)
        burst -= quantum
        if burst <= 0:
            finished.append(name)
        else:
            remaining.append([name, burst])
    return finished
`,
    tests: String.raw`def test_fair_order():
    assert round_robin([("A", 5), ("B", 3)], 2) == ["B", "A"]


def test_equal_jobs():
    assert round_robin([("A", 4), ("B", 4)], 2) == ["A", "B"]

def _run_tests():
    tests = [
        ("fair order", test_fair_order),
        ("equal jobs", test_equal_jobs)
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
      "The unfinished job goes back into the queue \u2014 but where? Trace A(5), B(3) with quantum 2.",
      "Putting it at the front means the same job runs again immediately: that is not round-robin, it is run-to-completion.",
      "Minimal fix: append the unfinished job to the back of the queue, not the front.",
    ],
  },
  quiz: [
    {
      question: "Why are threads cheaper than processes?",
      options: [
        "Threads share the process memory, so creating one needs no new address space",
        "Threads run on separate machines",
        "Threads never need locks",
        "Processes share memory too",
      ],
      answer: 0,
      explain: "Threads share the process's memory and handles; a process needs its own address space.",
    },
    {
      question: "What is a race condition?",
      options: [
        "Two processes on different machines",
        "The result depends on the timing of unsynchronised shared-memory access",
        "A scheduler bug",
        "A slow disk",
      ],
      answer: 1,
      explain: "Two threads writing shared state without a lock produce results that depend on scheduling order.",
    },
    {
      question: "What does a context switch cost?",
      options: [
        "Nothing \u2014 it is free",
        "Time to save one thread's state and load the next one's",
        "A disk read",
        "A network round trip",
      ],
      answer: 1,
      explain: "Switching threads saves registers and state; too many switches waste CPU on switching instead of work.",
    },
    {
      question: "What is a page fault?",
      options: [
        "A corrupted file",
        "The OS loading a page from disk because it is not in RAM",
        "A crashed process",
        "A full disk",
      ],
      answer: 1,
      explain: "Virtual memory loads pages on demand; a fault means the page was not resident and must come from disk.",
    },
    {
      question: "Why is a second read of the same file usually fast?",
      options: [
        "The file shrinks",
        "The OS page cache keeps file pages in RAM",
        "The disk speeds up",
        "The file is copied to the CPU",
      ],
      answer: 1,
      explain: "The page cache serves repeat reads from RAM instead of disk.",
    },
  ],
};
