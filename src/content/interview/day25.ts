import type { DayContent } from "../types";

/**
 * Interview Day 25 — DFS: islands and flood fill.
 * Verified: the reference solution passes all tests, the buggy version
 * fails three of five bug-hunt tests (see scripts/verify-content.mjs).
 */
export const iday25: DayContent = {
  day: 25,
  phase: 2,
  kind: "content",
  title: "DFS: islands and flood fill",
  concept: "Number of islands",
  minutes: 80,
  sections: [
    {
      heading: "An island is one connected piece of land",
      text: `You are given a grid of \`'1'\`s (land) and \`'0'\`s (water). An island is a group of \`'1'\`s connected up, down, left or right — diagonals do not count. Count the islands.

The algorithm is a scan plus a flood fill. Walk every cell. When you find a \`'1'\` you have not visited, that is a new island: count it, then flood-fill from it, marking every connected \`'1'\` as visited so it is never counted again. The flood fill is a DFS: from a land cell, recurse into its four neighbours, stopping at water, edges, or cells already visited.

The scan is O(rows × cols) and the flood fill visits each land cell once, so the whole thing is O(rows × cols) time. The recursion depth can reach the size of the largest island, which is the one space risk — an iterative stack version removes it.`,
      examples: [
        {
          title: "Count the islands",
          code: String.raw`def num_islands(grid):
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])

    def flood(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return
        if grid[r][c] != "1":
            return
        grid[r][c] = "0"  # mark visited by sinking the land
        flood(r + 1, c)
        flood(r - 1, c)
        flood(r, c + 1)
        flood(r, c - 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                flood(r, c)
    return count

grid = [
    ["1", "1", "0", "0", "0"],
    ["1", "1", "0", "0", "0"],
    ["0", "0", "1", "0", "0"],
    ["0", "0", "0", "1", "1"],
]
print(num_islands(grid))`,
          expectedOutput: "3",
        },
      ],
    },
    {
      heading: "Mark visited by sinking the land",
      text: `The version above marks a visited cell by flipping it from \`'1'\` to \`'0'\` — sinking it. That is the standard interview shortcut: no separate \`visited\` set, and the grid itself is the bookkeeping. It works because the input grid is yours to mutate in the interview; in production you would copy it first if the caller still needs it.

The alternative is a \`visited\` set of (row, col) pairs. Same complexity, more memory, but the input stays intact. If an interviewer asks "what if you may not mutate the grid?", that is the answer — swap the flip for a set.

One more detail: the bounds check comes *before* the value check in \`flood\`. Python would raise \`IndexError\` on an out-of-range access, so the order of those two guards is not cosmetic. Write bounds first, always.`,
      examples: [
        {
          title: "Same count, without mutating the grid",
          code: String.raw`def num_islands_clean(grid):
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    visited = set()

    def flood(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return
        if grid[r][c] != "1" or (r, c) in visited:
            return
        visited.add((r, c))
        flood(r + 1, c)
        flood(r - 1, c)
        flood(r, c + 1)
        flood(r, c - 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in visited:
                count += 1
                flood(r, c)
    return count

grid = [
    ["1", "0", "1"],
    ["0", "1", "0"],
    ["1", "0", "1"],
]
print(num_islands_clean(grid))
print(grid[0])  # input untouched`,
          expectedOutput: "5\n['1', '0', '1']",
        },
      ],
    },
    {
      heading: "Flood fill is the same DFS with a paintbrush",
      text: `Flood fill is the island DFS with a different payload. Instead of counting a connected region, you recolour it: start from a cell, and repaint every connected cell of the same original colour with a new colour. That is the paint-bucket tool in an image editor, and the algorithm is identical — four-direction DFS, stop at edges and at cells of a different colour.

The one trap is starting a fill where the new colour equals the old colour. Then every cell "matches" forever, and a naive version recurses until it crashes. Guard it: if the new colour is the same as the old, return the image unchanged. Interviewers include that case deliberately.

> Why it matters in production: grids are images, maps and game boards. Flood fill is region selection, island counting is connected-component labelling in disguise — the same code counts blobs in a scanned document or clusters in a sensor grid.`,
      examples: [
        {
          title: "Flood fill: repaint a region",
          code: String.raw`def flood_fill(image, sr, sc, new_color):
    old = image[sr][sc]
    if old == new_color:
        return image
    rows, cols = len(image), len(image[0])

    def fill(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return
        if image[r][c] != old:
            return
        image[r][c] = new_color
        fill(r + 1, c)
        fill(r - 1, c)
        fill(r, c + 1)
        fill(r, c - 1)

    fill(sr, sc)
    return image

image = [
    [1, 1, 1],
    [1, 1, 0],
    [1, 0, 1],
]
print(flood_fill(image, 1, 1, 2))`,
          expectedOutput: "[[2, 2, 2], [2, 2, 0], [2, 0, 1]]",
        },
      ],
    },
  ],
  challenge: {
    title: "Number of islands",
    prompt: `Implement \`num_islands(grid)\`. The grid is a list of lists of \`'1'\` (land) and \`'0'\` (water). Count the islands: groups of \`'1'\`s connected up, down, left or right. Diagonals do NOT connect islands. You may mutate the grid. An empty grid has 0 islands.`,
    starter: String.raw`def num_islands(grid):
    """Return the number of islands in the grid. '1' is land, '0' is
    water. Land connected up/down/left/right is one island."""
    raise NotImplementedError("num_islands is not implemented yet")
`,
    solution: String.raw`def num_islands(grid):
    """Return the number of islands in the grid. '1' is land, '0' is
    water. Land connected up/down/left/right is one island."""
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])

    def flood(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return
        if grid[r][c] != "1":
            return
        grid[r][c] = "0"
        flood(r + 1, c)
        flood(r - 1, c)
        flood(r, c + 1)
        flood(r, c - 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                flood(r, c)
    return count
`,
    tests: String.raw`def test_classic():
    grid = [
        ["1", "1", "1", "1", "0"],
        ["1", "1", "0", "1", "0"],
        ["1", "1", "0", "0", "0"],
        ["0", "0", "0", "0", "0"],
    ]
    assert num_islands(grid) == 1


def test_three_islands():
    grid = [
        ["1", "1", "0", "0", "0"],
        ["1", "1", "0", "0", "0"],
        ["0", "0", "1", "0", "0"],
        ["0", "0", "0", "1", "1"],
    ]
    assert num_islands(grid) == 3


def test_empty_grid():
    assert num_islands([]) == 0


def test_all_water():
    grid = [["0", "0"], ["0", "0"]]
    assert num_islands(grid) == 0


def test_all_land():
    grid = [["1", "1"], ["1", "1"]]
    assert num_islands(grid) == 1


def test_diagonals_do_not_connect():
    grid = [
        ["1", "0", "1"],
        ["0", "1", "0"],
        ["1", "0", "1"],
    ]
    assert num_islands(grid) == 5


def test_single_cell_land():
    assert num_islands([["1"]]) == 1


def test_snake_island():
    # One island that winds up and left — needs all four directions.
    grid = [
        ["0", "0", "1", "1"],
        ["0", "1", "1", "0"],
        ["1", "1", "0", "0"],
    ]
    assert num_islands(grid) == 1


def _run_tests():
    tests = [
        ("classic single island", test_classic),
        ("three islands", test_three_islands),
        ("empty grid", test_empty_grid),
        ("all water", test_all_water),
        ("all land", test_all_land),
        ("diagonals do not connect", test_diagonals_do_not_connect),
        ("single land cell", test_single_cell_land),
        ("snake-shaped island", test_snake_island),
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
      "Scan every cell; each unvisited '1' starts a new island, then flood-fill from it.",
      "The flood fill recurses into the four neighbours and stops at water, edges, or visited land.",
      "Minimal fix: mark visited land by setting it to '0' inside the flood fill, and count one island per flood started from the scan.",
    ],
  },
  bugHunt: {
    title: "The flood fill that only looks down and right",
    prompt: `This island counter works on tidy rectangular islands but splits winding ones in two, because its flood fill only explores two of the four directions. The tests below pin down the behaviour. Find the bug and fix it.`,
    starter: String.raw`def num_islands(grid):
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])

    def flood(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return
        if grid[r][c] != "1":
            return
        grid[r][c] = "0"
        flood(r + 1, c)
        flood(r, c + 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                flood(r, c)
    return count
`,
    solution: String.raw`def num_islands(grid):
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])

    def flood(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return
        if grid[r][c] != "1":
            return
        grid[r][c] = "0"
        flood(r + 1, c)
        flood(r - 1, c)
        flood(r, c + 1)
        flood(r, c - 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                flood(r, c)
    return count
`,
    tests: String.raw`def test_classic():
    grid = [
        ["1", "1", "1", "1", "0"],
        ["1", "1", "0", "1", "0"],
        ["1", "1", "0", "0", "0"],
        ["0", "0", "0", "0", "0"],
    ]
    assert num_islands(grid) == 1


def test_snake_island():
    grid = [
        ["0", "0", "1", "1"],
        ["0", "1", "1", "0"],
        ["1", "1", "0", "0"],
    ]
    assert num_islands(grid) == 1


def test_upward_island():
    # The island connects up and left from its lowest cells.
    grid = [
        ["0", "1", "1"],
        ["0", "0", "1"],
        ["1", "1", "1"],
    ]
    assert num_islands(grid) == 1


def test_diagonals_do_not_connect():
    grid = [
        ["1", "0", "1"],
        ["0", "1", "0"],
        ["1", "0", "1"],
    ]
    assert num_islands(grid) == 5


def test_all_water():
    grid = [["0", "0"], ["0", "0"]]
    assert num_islands(grid) == 0


def _run_tests():
    tests = [
        ("classic single island", test_classic),
        ("snake-shaped island", test_snake_island),
        ("island connecting upward", test_upward_island),
        ("diagonals do not connect", test_diagonals_do_not_connect),
        ("all water", test_all_water),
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
      "Trace the snake island: starting from the top-right cell, which land cells can the flood reach by only going down and right?",
      "An island connects in all four directions — a flood that only goes two ways leaves land unvisited, and the scan counts it as a second island.",
      "Minimal fix: add flood(r - 1, c) and flood(r, c - 1) to the flood fill.",
    ],
  },
  quiz: [
    {
      question: "What is the time complexity of counting islands in an r x c grid?",
      options: ["O(r + c)", "O(r x c)", "O(r² x c²)", "O(number of islands)"],
      answer: 1,
      explain: "The scan visits every cell once and the flood fill visits each land cell once, so the total work is proportional to the number of cells, O(r x c).",
    },
    {
      question: "Why does the flood fill flip visited '1's to '0's?",
      options: [
        "To save memory — the grid itself records what is visited",
        "To make the grid smaller",
        "To count the island's area",
        "To stop the scan early",
      ],
      answer: 0,
      explain: "Flipping land to water marks it visited with no extra data structure, so the scan never counts the same island twice.",
    },
    {
      question: "In the flood fill, why must the bounds check come before the value check?",
      options: [
        "It is faster",
        "Accessing grid[r][c] out of range raises IndexError before the value can be checked",
        "It makes the code shorter",
        "Water cells are always at the edges",
      ],
      answer: 1,
      explain: "grid[r][c] on an out-of-range index raises IndexError immediately, so the bounds guard has to run first.",
    },
    {
      question: "Do diagonally touching '1's belong to the same island?",
      options: [
        "Yes, all eight neighbours count",
        "No — only up, down, left and right connect land",
        "Yes, but only on the main diagonal",
        "Only if there is no water between them",
      ],
      answer: 1,
      explain: "The standard definition connects land only in the four cardinal directions. Diagonally adjacent '1's are separate islands.",
    },
    {
      question: "In flood fill, what must you check before repainting?",
      options: [
        "That the image is square",
        "That the new colour differs from the old colour",
        "That the start cell is at the centre",
        "That the image has only two colours",
      ],
      answer: 1,
      explain: "If new colour equals old colour, every cell matches forever and the fill recurses without end. Return the image unchanged in that case.",
    },
  ],
};
