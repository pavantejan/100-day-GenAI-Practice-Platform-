import type { DayContent } from "./types";

export const day96: DayContent = {
  day: 96,
  phase: 5,
  kind: "content",
  title: "Capstone prep",
  concept: "Architecture document for the platform",
  minutes: 80,
  sections: [
    {
      heading: "The architecture document",
      text: `Capstone 5 is a deployed platform, and a deployed platform without a design doc is a demo nobody can maintain. The document has five parts: the goal and the non-goals, the components and how they connect, the data model, the acceptance criteria (what 'done' means, measurably), and the risks with mitigations. A reviewer should be able to read it and rebuild the system — or, more usefully, find the flaw in it before you build.`,
      examples: [
        {
          title: "The document's shape",
          code: String.raw`doc = {
    "title": "GenAI Platform in a Box",
    "components": ["api", "cache", "queue", "db", "evals"],
    "acceptance": ["deployed", "auth works", "cost dashboard live"],
}
print(doc["title"])
print("components:", len(doc["components"]))
print("acceptance:", len(doc["acceptance"]))`,
          expectedOutput: "GenAI Platform in a Box\ncomponents: 5\nacceptance: 3",
        },
      ],
    },
    {
      heading: "Build order is a dependency graph",
      text: `Components depend on each other: the API needs the database and the cache, the worker needs the queue. A topological order turns that graph into a build sequence — every dependency built before the thing that needs it. If no component is ready, the graph has a cycle, and a cycle in the plan is a design flaw to fix now, not during the build. Sort the build order before the capstone starts; it is the schedule.`,
      examples: [
        {
          title: "Topological build order",
          code: String.raw`deps = {"api": ["db", "cache"], "worker": ["queue", "db"], "db": [], "cache": [], "queue": []}

def topo(deps):
    done = []
    remaining = dict(deps)
    while remaining:
        ready = [k for k, v in remaining.items() if all(d in done for d in v)]
        if not ready:
            raise ValueError("cycle detected")
        for k in sorted(ready):
            done.append(k)
            del remaining[k]
    return done

print(topo(deps))`,
          expectedOutput: "['cache', 'db', 'queue', 'api', 'worker']",
        },
      ],
    },
    {
      heading: "Acceptance criteria, written before the build",
      text: `Write the acceptance list before writing code: deployed at a URL, auth enforced, per-user filtering proven, cache hit rate measured, cost dashboard live, eval gate blocking a bad deploy. Each item is checkable, not vibes. The checklist is also the demo script — on Day 100 you walk through it live, and every tick is a feature the reviewers can see.`,
      examples: [
        {
          title: "What is still missing",
          code: String.raw`checklist = {"auth": True, "cache": True, "observability": False, "cost dashboard": True}
missing = [k for k, v in checklist.items() if not v]
print("missing:", missing)`,
          expectedOutput: "missing: ['observability']",
        },
      ],
    },
  ],
  challenge: {
    title: "Architecture checklist and build order",
    prompt: `Implement topo_order(deps): repeatedly pick components whose dependencies are all already built (sorted for determinism); raise ValueError('cycle detected') when none is ready. Implement arch_checklist(doc): return the names of missing pieces among 'components', 'acceptance' and 'risks' (empty or absent counts as missing).`,
    starter: String.raw`def topo_order(deps):
    """Topological order for building platform components.
    deps maps component -> list of components it depends on.
    Return a build order where every dependency comes before
    the component that needs it. Raise ValueError('cycle
    detected') when no component is ready (a dependency cycle)."""


def arch_checklist(doc):
    """Check an architecture document dict with keys
    'components', 'acceptance' and 'risks'. Return a list of
    missing pieces: empty components, empty acceptance list,
    or missing/empty risks."""
    raise NotImplementedError("arch_checklist is not implemented yet")
`,
    solution: String.raw`def topo_order(deps):
    """Topological order for building platform components.
    deps maps component -> list of components it depends on.
    Return a build order where every dependency comes before
    the component that needs it. Raise ValueError('cycle
    detected') when no component is ready (a dependency cycle)."""
    done = []
    remaining = dict(deps)
    while remaining:
        ready = [k for k, v in remaining.items() if all(d in done for d in v)]
        if not ready:
            raise ValueError("cycle detected")
        for k in sorted(ready):
            done.append(k)
            del remaining[k]
    return done


def arch_checklist(doc):
    """Check an architecture document dict with keys
    'components', 'acceptance' and 'risks'. Return a list of
    missing pieces: empty components, empty acceptance list,
    or missing/empty risks."""
    missing = []
    if not doc.get("components"):
        missing.append("components")
    if not doc.get("acceptance"):
        missing.append("acceptance")
    if not doc.get("risks"):
        missing.append("risks")
    return missing
`,
    tests: String.raw`def test_topo_simple():
    deps = {"api": ["db", "cache"], "db": [], "cache": []}
    order = topo_order(deps)
    assert order.index("db") < order.index("api")
    assert order.index("cache") < order.index("api")


def test_topo_chain():
    deps = {"c": ["b"], "b": ["a"], "a": []}
    assert topo_order(deps) == ["a", "b", "c"]


def test_topo_cycle_detected():
    deps = {"a": ["b"], "b": ["a"]}
    try:
        topo_order(deps)
    except ValueError as e:
        assert "cycle" in str(e)
        return
    raise AssertionError("cycle was not detected")


def test_checklist_complete():
    doc = {"components": ["api"], "acceptance": ["deployed"], "risks": ["cost"]}
    assert arch_checklist(doc) == []


def test_checklist_missing_pieces():
    doc = {"components": [], "acceptance": ["deployed"]}
    missing = arch_checklist(doc)
    assert "components" in missing
    assert "risks" in missing
    assert "acceptance" not in missing

def _run_tests():
    tests = [
        ("topo simple order", test_topo_simple),
        ("topo chain order", test_topo_chain),
        ("topo cycle detected", test_topo_cycle_detected),
        ("checklist complete", test_checklist_complete),
        ("checklist missing pieces", test_checklist_missing_pieces),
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
      "topo_order: loop while anything remains; ready = deps whose every dependency is in done.",
      "A cycle means ready is empty while work remains \u2014 that is the error case, not an infinite loop.",
      "Minimal fix: topo picks sorted ready components each round and raises on an empty ready set; arch_checklist reports each empty/missing key.",
    ],
  },
  bugHunt: {
    title: "The build order that hid the cycle",
    prompt: `The capstone build planner silently returned a half-finished build order on a two-component cycle: the API depended on the worker and the worker depended on the API. Instead of reporting the cycle, the planner gave up quietly and returned the partial list. Find the bug.`,
    starter: String.raw`def topo_order(deps):
    done = []
    remaining = dict(deps)
    while remaining:
        ready = [k for k, v in remaining.items() if all(d in done for d in v)]
        if not ready:
            break
        for k in sorted(ready):
            done.append(k)
            del remaining[k]
    return done
`,
    solution: String.raw`def topo_order(deps):
    done = []
    remaining = dict(deps)
    while remaining:
        ready = [k for k, v in remaining.items() if all(d in done for d in v)]
        if not ready:
            raise ValueError("cycle detected")
        for k in sorted(ready):
            done.append(k)
            del remaining[k]
    return done
`,
    tests: String.raw`def test_cycle_raises_instead_of_hanging():
    deps = {"a": ["b"], "b": ["a"]}
    try:
        topo_order(deps)
    except ValueError as e:
        assert "cycle" in str(e)
        return
    raise AssertionError("cycle did not raise ValueError")


def test_acyclic_still_orders():
    deps = {"api": ["db"], "db": []}
    assert topo_order(deps) == ["db", "api"]

def _run_tests():
    tests = [
        ("cycle raises instead of silently returning", test_cycle_raises_instead_of_hanging),
        ("acyclic still orders", test_acyclic_still_orders),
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
      "When no component is ready, what does the loop do with an empty ready list?",
      "It breaks out and returns the partial order \u2014 the cycle is swallowed silently instead of reported.",
      "Minimal fix: if not ready: raise ValueError('cycle detected') before processing the round.",
    ],
  },
  quiz: [
    {
      question: "What must an architecture document contain to be useful?",
      options: [
        "Only a diagram",
        "Goal and non-goals, components, data model, measurable acceptance criteria, risks with mitigations",
        "Only the tech stack",
        "Only the risks",
      ],
      answer: 1,
      explain: "A doc a reviewer can rebuild from \u2014 or find the flaw in \u2014 needs all five parts, not just a diagram.",
    },
    {
      question: "Why compute a topological build order before the capstone?",
      options: [
        "It looks impressive",
        "It turns the dependency graph into a schedule, and exposes cycles as design flaws before the build",
        "It is required by the exam",
        "It makes the code faster",
      ],
      answer: 1,
      explain: "Build order is the schedule. A cycle found during the build is a week lost; found in planning, it is a ten-minute fix.",
    },
    {
      question: "What makes a good acceptance criterion?",
      options: [
        "It sounds ambitious",
        "It is checkable \u2014 deployed at a URL, auth proven, dashboard live \u2014 not vibes",
        "It is long",
        "It mentions every component",
      ],
      answer: 1,
      explain: "Done must be demonstrable. 'Fast' is a vibe; 'p95 under 500ms on the load test' is a criterion.",
    },
    {
      question: "A dependency cycle appears in the build plan. What does it mean?",
      options: [
        "Build both at once",
        "A design flaw: two components each need the other first \u2014 break it before building",
        "Ignore it",
        "Build in alphabetical order",
      ],
      answer: 1,
      explain: "A cycle has no valid build order. One of the dependencies is wrong and must be cut or inverted.",
    },
    {
      question: "Why write acceptance criteria before the build?",
      options: [
        "To fill the doc",
        "So the demo script is already written and 'done' is agreed in advance, not negotiated at the end",
        "To impress reviewers",
        "Criteria change anyway",
      ],
      answer: 1,
      explain: "Criteria written after the build just describe whatever got built. Written before, they are the contract.",
    },
  ],
};
