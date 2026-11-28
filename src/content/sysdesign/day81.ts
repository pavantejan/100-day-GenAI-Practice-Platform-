import type { DayContent } from "../types";

/**
 * System Design Day 81 — Design Uber.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday81: DayContent = {
  day: 81,
  phase: 5,
  kind: "content",
  title: "Design Uber",
  concept: "Ride matching at scale",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `A ride-hailing interview case is a numbers case first. State your scale out loud before drawing anything: how many rides a day, how many drivers, how many requests a second at peak. The interviewer is listening for whether you check your assumptions — a design for one city is not a design for a country.

Take a city doing 1,000,000 rides a day. That is only about 12 requests a second on average, but rush hour triples it, and every request triggers a driver search, an ETA estimate and a price quote. The matching service is the hot path: it must answer in well under a second, because the rider is staring at a spinner.

Watch: "Uber System Design: How Ride Sharing Apps like Uber, Lyft Works at Scale" — https://youtube.com/playlist?list=PLtUBJBQF5VJgSzegWtlFiNTWehra8eSHU — it walks through dispatch, surge pricing and geo-indexing at real scale, which is exactly the order this day follows.`,
      examples: [
        {
          title: "Average vs peak requests per second",
          code: String.raw`rides_per_day = 1_000_000
peak_factor = 3
avg_per_sec = rides_per_day / 86400
peak_per_sec = avg_per_sec * peak_factor
print(round(avg_per_sec, 1))
print(round(peak_per_sec, 1))`,
          expectedOutput: "11.6\n34.7",
        },
        {
          title: "How many drivers does the city need?",
          code: String.raw`rides_per_day = 1_000_000
rides_per_driver_per_day = 20
drivers_needed = rides_per_day // rides_per_driver_per_day
print("drivers:", drivers_needed)
print("rides per driver per hour:", rides_per_driver_per_day // 10)`,
          expectedOutput: "drivers: 50000\nrides per driver per hour: 2",
        },
      ],
    },
    {
      heading: "The API and the matching problem",
      text: `Four calls carry the product: request a ride, match a driver, track the trip, pay. The matching call is the interesting one — everything else is a straightforward CRUD service with a payment step at the end.

Matching is a nearest-neighbour search with a constraint: only drivers who are online, free, and close enough count, and two riders must never be given the same driver. The naive version scans every driver in the city and computes a distance; the production version only looks at drivers in the rider's geo-cell and its neighbours, which turns a city-wide scan into a handful of candidates.

The data is small and fast-moving. Driver locations update every few seconds and live in memory or a geo-index, not in the trip database — a relational table that updates a million driver rows every few seconds is the wrong tool, and the location data is worthless ten seconds later anyway.`,
      examples: [
        {
          title: "Distance between rider and driver",
          code: String.raw`def dist(ax, ay, bx, by):
    return round(((ax - bx) ** 2 + (ay - by) ** 2) ** 0.5, 2)

print(dist(0, 0, 3, 4))
print(dist(1, 2, 4, 6))`,
          expectedOutput: "5.0\n5.0",
        },
        {
          title: "Surge: price follows the ratio",
          code: String.raw`def surge(demand, supply):
    ratio = demand / supply
    if ratio <= 1:
        return 1.0
    return round(min(ratio, 3.0), 1)

print(surge(100, 100))
print(surge(300, 100))
print(surge(500, 100))`,
          expectedOutput: "1.0\n3.0\n3.0",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `What breaks first is the location stream: a million drivers reporting every 3 seconds is about 300,000 updates a second, and the matching service only needs the drivers near a request. Geo-cells fix that — a city cut into 1 km squares means a request checks its own cell and the eight around it, and a cell with no drivers expands the search ring instead of scanning the city.

Surge pricing is the pressure valve. When demand outruns supply the price rises, which pulls more drivers online and pushes some riders to wait — the system balances itself instead of queueing forever. The trade-off is fairness: surge must be explainable to the rider, and capped, or trust goes first.

Failure modes to name in the interview: a driver accepts two rides (fix with a single atomic claim, one driver, one rider), the location stream lags (match on slightly stale positions and re-check before dispatch), and the payment step fails after the ride (the ride record and the charge must reconcile, never lose a completed trip).

> Why it matters in production: matching is a stateful race, not a lookup. The design that wins is the one that names the race — two riders, one driver — and says exactly which write makes the match final.`,
      examples: [
        {
          title: "Geo-cells shrink the search",
          code: String.raw`city_km = 20
cell_km = 1
cells = (city_km // cell_km) ** 2
print("cells:", cells)
print("drivers per cell:", 50000 // cells)
print("cells checked per request:", 9)`,
          expectedOutput: "cells: 400\ndrivers per cell: 125\ncells checked per request: 9",
        },
      ],
    },
  ],
  challenge: {
    title: "Match the nearest available driver",
    prompt: `Implement \`match_driver(rider, drivers)\`. Each driver is a dict with \`id\`, \`x\`, \`y\` and \`available\`. Return the \`id\` of the nearest available driver to the rider (Euclidean distance), breaking ties by the lowest driver id. Return \`None\` when no driver is available.`,
    starter: String.raw`def match_driver(rider, drivers):
    """Return the id of the nearest available driver, or None.
    Ties break by the lowest driver id."""
    raise NotImplementedError("match_driver is not implemented yet")
`,
    solution: String.raw`def match_driver(rider, drivers):
    """Return the id of the nearest available driver, or None.
    Ties break by the lowest driver id."""
    best = None
    best_dist = None
    for d in drivers:
        if not d["available"]:
            continue
        dist = ((rider["x"] - d["x"]) ** 2 + (rider["y"] - d["y"]) ** 2) ** 0.5
        if best_dist is None or dist < best_dist or (dist == best_dist and d["id"] < best["id"]):
            best = d
            best_dist = dist
    return best["id"] if best else None
`,
    tests: String.raw`def test_nearest():
    drivers = [{"id": 1, "x": 0, "y": 0, "available": True},
               {"id": 2, "x": 10, "y": 0, "available": True}]
    assert match_driver({"x": 1, "y": 0}, drivers) == 1


def test_skips_busy_driver():
    drivers = [{"id": 1, "x": 0, "y": 0, "available": False},
               {"id": 2, "x": 10, "y": 0, "available": True}]
    assert match_driver({"x": 1, "y": 0}, drivers) == 2


def test_tie_goes_to_lowest_id():
    drivers = [{"id": 7, "x": 0, "y": 1, "available": True},
               {"id": 3, "x": 0, "y": -1, "available": True}]
    assert match_driver({"x": 0, "y": 0}, drivers) == 3


def test_none_available():
    drivers = [{"id": 1, "x": 0, "y": 0, "available": False}]
    assert match_driver({"x": 0, "y": 0}, drivers) is None
    assert match_driver({"x": 0, "y": 0}, []) is None


def test_exact_position_wins():
    drivers = [{"id": 5, "x": 3, "y": 4, "available": True},
               {"id": 6, "x": 0, "y": 0, "available": True}]
    assert match_driver({"x": 3, "y": 4}, drivers) == 5


def _run_tests():
    tests = [
        ("nearest driver wins", test_nearest),
        ("busy driver is skipped", test_skips_busy_driver),
        ("tie goes to lowest id", test_tie_goes_to_lowest_id),
        ("none available returns None", test_none_available),
        ("exact position wins", test_exact_position_wins)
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
      "Skip unavailable drivers first, then compare distances.",
      "Track the best driver and the best distance seen so far; update on a strictly smaller distance, or an equal distance with a lower id.",
      "Minimal fix: loop over drivers, ignore busy ones, compute Euclidean distance, keep the closest, tie-break by lower id, return None when nothing qualifies.",
    ],
  },
  bugHunt: {
    title: "The matcher that gives the ride to the wrong driver",
    prompt: `Riders keep getting matched to a driver who is further away, but only when two drivers are exactly the same distance from the rider. The matcher below is the suspect — \`match_driver\` is the only function with a bug. Find it and fix it.`,
    starter: String.raw`def match_driver(rider, drivers):
    best = None
    best_dist = None
    for d in drivers:
        if not d["available"]:
            continue
        dist = ((rider["x"] - d["x"]) ** 2 + (rider["y"] - d["y"]) ** 2) ** 0.5
        if best_dist is None or dist <= best_dist:
            best = d
            best_dist = dist
    return best["id"] if best else None
`,
    solution: String.raw`def match_driver(rider, drivers):
    best = None
    best_dist = None
    for d in drivers:
        if not d["available"]:
            continue
        dist = ((rider["x"] - d["x"]) ** 2 + (rider["y"] - d["y"]) ** 2) ** 0.5
        if best_dist is None or dist < best_dist or (dist == best_dist and d["id"] < best["id"]):
            best = d
            best_dist = dist
    return best["id"] if best else None
`,
    tests: String.raw`def test_tie_goes_to_lowest_id():
    drivers = [{"id": 3, "x": 0, "y": 1, "available": True},
               {"id": 7, "x": 0, "y": -1, "available": True}]
    assert match_driver({"x": 0, "y": 0}, drivers) == 3


def test_nearest_still_wins():
    drivers = [{"id": 1, "x": 0, "y": 0, "available": True},
               {"id": 2, "x": 10, "y": 0, "available": True}]
    assert match_driver({"x": 1, "y": 0}, drivers) == 1


def _run_tests():
    tests = [
        ("tie goes to lowest id", test_tie_goes_to_lowest_id),
        ("nearest still wins", test_nearest_still_wins)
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
      "The bug only shows when two drivers tie on distance. Trace the loop on two drivers at the same distance.",
      "The comparison lets a later driver replace the current best on an equal distance — so the last tied driver wins, not the lowest id.",
      "Minimal fix: replace on a strictly smaller distance, or on an equal distance with a lower id.",
    ],
  },
  quiz: [
    {
      question: "Why does the design keep driver locations out of the trip database?",
      options: [
        "Because locations are rarely read",
        "Because a million rows updating every few seconds is the wrong workload, and the data is worthless seconds later",
        "Because SQL cannot store coordinates",
        "Because drivers dislike databases",
      ],
      answer: 1,
      explain: "Location is a fast-moving, short-lived stream. It belongs in memory or a geo-index, not in the durable trip store.",
    },
    {
      question: "What does surge pricing actually do for the system?",
      options: [
        "It increases revenue only",
        "It balances demand and supply — higher prices pull drivers online and push some riders to wait",
        "It replaces matching",
        "It makes ETAs shorter",
      ],
      answer: 1,
      explain: "Surge is a pressure valve: it moves both sides of the market instead of letting a queue grow forever.",
    },
    {
      question: "Two riders request at the same instant and the same driver is nearest to both. What must the design guarantee?",
      options: [
        "The driver with the lower id wins",
        "Only one rider gets the driver — the claim must be atomic",
        "Both riders share the ride",
        "The second rider retries forever",
      ],
      answer: 1,
      explain: "Matching is a race. The claim — one driver, one rider — must be a single atomic write, or the same driver is promised twice.",
    },
    {
      question: "A rider is in a cell with no available drivers. What is the right next step?",
      options: [
        "Return no drivers found",
        "Expand the search ring to neighbouring cells",
        "Scan every driver in the city",
        "Wait five minutes and retry",
      ],
      answer: 1,
      explain: "Geo-cells expand outward ring by ring. A city-wide scan on every empty cell is the bottleneck you built the cells to avoid.",
    },
    {
      question: "What is the most useful first sentence in this design interview?",
      options: [
        "The tech stack you would use",
        "The scale: rides per day and peak requests per second",
        "The database schema",
        "The surge formula",
      ],
      answer: 1,
      explain: "Scale decides the architecture. A design for one city and a design for a country share boxes but not bottlenecks.",
    },
  ],
};
