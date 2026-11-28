import type { DayContent } from "../types";

/**
 * Day 65 — Cell-based architecture.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday65: DayContent = {
  day: 65,
  phase: 4,
  kind: "content",
  title: "Cell-based architecture",
  concept: "Blast-radius cells",
  minutes: 80,
  sections: [
    {
      heading: "Split the fleet into cells",
      text: `A cell is a self-contained slice of the system: its own compute, its own data partition, its own failure domain. Tenants are assigned to cells, and a cell's failure affects only its tenants. The blast radius of any incident is one cell, not the whole fleet — and that bound is the point.

Cells are the bulkhead idea from Day 53, applied to the whole architecture. Instead of one big system where a bad deploy or a hot tenant takes everything down, there are many small systems that fail independently.`,
      examples: [
        {
          title: "One cell fails, the rest keep serving",
          code: String.raw`cells = {"cell-a": "down", "cell-b": "up", "cell-c": "up"}
down = [c for c, s in cells.items() if s == "down"]
print("cells down:", down)
print("tenants affected: only those in", down)`,
          expectedOutput: "cells down: ['cell-a']\ntenants affected: only those in ['cell-a']",
        },
      ],
    },
    {
      heading: "Assigning tenants to cells",
      text: `Assignment balances three things: capacity (a cell must have room), health (never assign to a sick cell), and load (prefer the least loaded cell, so growth spreads evenly). A new tenant goes to the healthiest cell with room and the lowest utilisation. When a cell fails, its tenants move — but only to cells with room, and only after the cell is fenced, so the old cell cannot keep writing.

Cell size is a trade-off. Small cells mean a small blast radius but more cells to operate; large cells mean fewer to operate but a bigger blast radius. Most systems land at a size where one cell's failure is a bad day for a few customers, not a company-wide incident.`,
      examples: [
        {
          title: "Pick the healthiest cell with room",
          code: String.raw`cells = [
    {"name": "a", "capacity": 100, "used": 95, "healthy": True},
    {"name": "b", "capacity": 100, "used": 40, "healthy": True},
    {"name": "c", "capacity": 100, "used": 10, "healthy": False},
]
candidates = [c for c in cells if c["healthy"] and c["used"] < c["capacity"]]
best = min(candidates, key=lambda c: c["used"] / c["capacity"])
print("assign to cell:", best["name"])`,
          expectedOutput: "assign to cell: b",
        },
      ],
    },
    {
      heading: "The control plane is the single point of failure \u2014 handle it",
      text: `Cells need a control plane: something that knows which tenant is in which cell and routes requests there. That control plane is itself a shared component, so it must be the most boring, most reliable part of the system — a simple lookup, heavily cached, with a fallback when it is unreachable. If the control plane dies, the cells keep serving their existing tenants; only new assignments stop.

> Why it matters in production: cell-based architecture is how the largest systems bound their incidents. The interview answer is not 'we have cells' — it is the cell size, the assignment rule, and what happens to the control plane when it fails.`,
      examples: [
        {
          title: "The routing table is small and cacheable",
          code: String.raw`routing = {"tenant-1": "cell-a", "tenant-2": "cell-b", "tenant-3": "cell-a"}
print("tenant-2 lives in:", routing["tenant-2"])
print("a cached copy keeps serving even if the control plane is down")`,
          expectedOutput: "tenant-2 lives in: cell-b\na cached copy keeps serving even if the control plane is down",
        },
      ],
    },
  ],
  challenge: {
    title: "Cell assignment with capacity and health",
    prompt: `Implement \`assign_cell(tenant, cells)\`: \`cells\` is a list of dicts with keys \`name\`, \`capacity\`, \`used\`, \`healthy\`. Return the name of the healthiest cell with room (used < capacity), choosing the lowest utilisation (used / capacity); return None when no cell qualifies. Also implement \`blast_radius(cells, failed_name)\` returning the number of tenants in the failed cell (its \`used\` count), or 0 when the cell is unknown.`,
    starter: String.raw`def assign_cell(tenant, cells):
    """Name of the best cell for a new tenant, or None.
    Healthy, with room, lowest utilisation wins."""
    raise NotImplementedError("assign_cell is not implemented yet")


def blast_radius(cells, failed_name):
    """Tenants affected when the named cell fails, or 0 when unknown."""
    raise NotImplementedError("blast_radius is not implemented yet")
`,
    solution: String.raw`def assign_cell(tenant, cells):
    """Name of the best cell for a new tenant, or None.
    Healthy, with room, lowest utilisation wins."""
    candidates = [c for c in cells if c["healthy"] and c["used"] < c["capacity"]]
    if not candidates:
        return None
    best = min(candidates, key=lambda c: c["used"] / c["capacity"])
    return best["name"]


def blast_radius(cells, failed_name):
    """Tenants affected when the named cell fails, or 0 when unknown."""
    for c in cells:
        if c["name"] == failed_name:
            return c["used"]
    return 0
`,
    tests: String.raw`def cells():
    return [
        {"name": "a", "capacity": 100, "used": 95, "healthy": True},
        {"name": "b", "capacity": 100, "used": 40, "healthy": True},
        {"name": "c", "capacity": 100, "used": 10, "healthy": False},
    ]


def test_picks_least_loaded_healthy():
    assert assign_cell("t1", cells()) == "b"


def test_skips_full_cells():
    full = [
        {"name": "a", "capacity": 10, "used": 10, "healthy": True},
        {"name": "b", "capacity": 10, "used": 3, "healthy": True},
    ]
    assert assign_cell("t1", full) == "b"


def test_skips_unhealthy():
    only_sick = [{"name": "c", "capacity": 100, "used": 10, "healthy": False}]
    assert assign_cell("t1", only_sick) is None


def test_no_cells():
    assert assign_cell("t1", []) is None


def test_blast_radius():
    assert blast_radius(cells(), "a") == 95
    assert blast_radius(cells(), "c") == 10
    assert blast_radius(cells(), "nope") == 0


def _run_tests():
    tests = [
        ("picks least loaded healthy cell", test_picks_least_loaded_healthy),
        ("skips full cells", test_skips_full_cells),
        ("skips unhealthy cells", test_skips_unhealthy),
        ("no cells", test_no_cells),
        ("blast radius", test_blast_radius),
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
      "Filter first: healthy AND used < capacity. Then pick the minimum by utilisation, used / capacity.",
      "An unhealthy cell with the lowest utilisation is still a bad assignment \u2014 health is a filter, not a tie-break.",
      "Minimal fix: candidates = [c for c in cells if c['healthy'] and c['used'] < c['capacity']]; return min(candidates, key=utilisation)['name'] or None; blast_radius returns the matching cell's used count or 0.",
    ],
  },
  bugHunt: {
    title: "The assignment that filled a full cell",
    prompt: `A new tenant was assigned to a cell that was already at capacity, and its first requests failed. The \`assign_cell\` below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def assign_cell(tenant, cells):
    candidates = [c for c in cells if c["healthy"]]
    if not candidates:
        return None
    best = min(candidates, key=lambda c: c["used"] / c["capacity"])
    return best["name"]
`,
    solution: String.raw`def assign_cell(tenant, cells):
    candidates = [c for c in cells if c["healthy"] and c["used"] < c["capacity"]]
    if not candidates:
        return None
    best = min(candidates, key=lambda c: c["used"] / c["capacity"])
    return best["name"]
`,
    tests: String.raw`def test_full_cell_not_chosen():
    cells = [
        {"name": "a", "capacity": 10, "used": 10, "healthy": True},
        {"name": "b", "capacity": 10, "used": 9, "healthy": True},
    ]
    assert assign_cell("t1", cells) == "b"


def test_all_full_returns_none():
    cells = [{"name": "a", "capacity": 10, "used": 10, "healthy": True}]
    assert assign_cell("t1", cells) is None


def test_healthy_pick_still_works():
    cells = [
        {"name": "a", "capacity": 100, "used": 90, "healthy": True},
        {"name": "b", "capacity": 100, "used": 10, "healthy": True},
    ]
    assert assign_cell("t1", cells) == "b"


def _run_tests():
    tests = [
        ("full cell not chosen", test_full_cell_not_chosen),
        ("all full returns None", test_all_full_returns_none),
        ("healthy pick still works", test_healthy_pick_still_works),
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
      "The buggy version filters on health only. What happens when the least-loaded healthy cell is already full?",
      "A full cell has the lowest utilisation only if it is the only cell \u2014 but with used == capacity it has no room at all, and still gets picked.",
      "Minimal fix: add used < capacity to the candidate filter.",
    ],
  },
  quiz: [
    {
      question: "What is a cell in cell-based architecture?",
      options: [
        "A database table",
        "A self-contained slice of the system \u2014 its own compute, data partition and failure domain \u2014 holding a subset of tenants",
        "A cache node",
        "A load balancer",
      ],
      answer: 1,
      explain: "Cells partition the fleet so a failure affects only the tenants in one cell. The blast radius is bounded by design, not by luck.",
    },
    {
      question: "A new tenant is assigned. Which cell should it go to?",
      options: [
        "The first cell in the list",
        "The healthiest cell with room, at the lowest utilisation",
        "The fullest cell, to fill it up",
        "A random cell",
      ],
      answer: 1,
      explain: "Health, capacity and load all matter: never assign to a sick or full cell, and spread growth across the cells that have room.",
    },
    {
      question: "What is the trade-off in cell size?",
      options: [
        "There is none",
        "Small cells mean a small blast radius but more cells to operate; large cells are fewer to operate but a bigger blast radius",
        "Small cells are slower",
        "Large cells are cheaper per tenant",
      ],
      answer: 1,
      explain: "Cell size balances operational cost against incident scope. The right size makes one cell's failure a bad day for a few customers, not a company-wide incident.",
    },
    {
      question: "The control plane that routes tenants to cells goes down. What should happen?",
      options: [
        "All cells stop serving",
        "Cells keep serving their existing tenants from a cached routing table; only new assignments stop",
        "Tenants are reassigned randomly",
        "Traffic stops everywhere",
      ],
      answer: 1,
      explain: "The control plane must be boring and reliable, and the routing table cacheable. Its failure should pause assignment, not serving.",
    },
    {
      question: "Why is cell-based architecture the bulkhead idea at architecture scale?",
      options: [
        "Because cells are bulkheads in a ship",
        "Because it partitions the whole system so one compartment's failure cannot take down the rest \u2014 the same isolation, one level up",
        "Because it uses threads",
        "Because it is faster",
      ],
      answer: 1,
      explain: "Bulkheads partition a shared pool; cells partition the whole fleet. Both bound the blast radius by isolating failure domains.",
    },
  ],
};
