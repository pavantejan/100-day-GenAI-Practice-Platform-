import type { DayContent } from "../types";

/**
 * Interview Day 37 — Review and phase exam.
 * Exam day: no challenge, no bug hunt — quiz only, per the frozen spec.
 */
export const iday37: DayContent = {
  day: 37,
  phase: 2,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 2 recap: the five ideas that matter",
      text: `Phase 2 covered trees, graphs and heaps. Five ideas carry the whole phase — if these are solid, the exam is a formality.

**1. Traversals are one pattern.** Recursive or iterative, preorder/inorder/postorder differ only in when the node is visited. The iterative inorder stack — walk down the left edge, pop, visit, go right — is the pattern to have memorised.

**2. Every tree check carries its context down.** BST validation passes bounds, not just parent comparisons. Diameter returns depth and tracks the best path. House robber returns a (rob, skip) pair. The recursion always returns one thing and tracks another.

**3. BFS is for distance, DFS is for shape.** BFS on an unweighted graph gives shortest paths; DFS gives components, islands and flood fill. Mark visited when you enqueue in BFS; use three states (unvisited, on-stack, finished) in DFS cycle checks so diamonds do not read as cycles.

**4. Union-find and Dijkstra are the two "repeated question" tools.** Union-find answers "same group?" after incremental merges in almost-constant time, with path compression doing the work. Dijkstra answers "cheapest route?" on weighted graphs by always expanding the closest node — and it needs non-negative weights.

**5. Greedy works when the local choice is safe.** Meeting rooms reuses the earliest-ending room; jump game tracks one reach number; tries trade the is_end flag for prefix search. In each case, say the greedy choice and why it cannot hurt the future.`,
      examples: [],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no peeking at solutions or notes from Days 21–36. Work through the five questions below from memory — they sample the phase's main themes, one per theme, not one per day.

A pass is 4 out of 5. If you score below that, do not move on to the capstone yet: re-read the day the missed question came from, redo its challenge from scratch, and retake the exam tomorrow. The capstone builds on all five ideas at once, and a gap in any one of them will show up there under time pressure.

When you finish, write down which question you hesitated on, even if you got it right. Hesitation is the signal for what to drill in the capstone mock.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "A BST validator checks each node only against its parent. What does it miss?",
      options: [
        "Nothing — parent checks are sufficient",
        "A value that is ordered against its parent but violates an ancestor's range",
        "Duplicate values at the leaves",
        "Empty subtrees",
      ],
      answer: 1,
      explain: "The BST rule binds a node to all its ancestors. A 6 under a 3 under a 5 passes every parent check but breaks the rule for 5 — only bounds carried down the tree catch it.",
    },
    {
      question: "Why does BFS give the shortest path on an unweighted graph but not on a weighted one?",
      options: [
        "BFS is too slow on weighted graphs",
        "BFS counts edges; with weights, the cheapest path may use more edges",
        "BFS cannot handle directed edges",
        "BFS visits nodes in alphabetical order",
      ],
      answer: 1,
      explain: "BFS expands in rings of equal edge count. When edges have different costs, edge count and cost disagree, and the first arrival is not necessarily the cheapest — that needs Dijkstra.",
    },
    {
      question: "In the diameter solution, what two jobs does the depth recursion do?",
      options: [
        "It counts nodes and edges",
        "It returns the subtree depth upward and tracks the best diameter seen so far",
        "It visits left and right subtrees",
        "It checks the BST property and the balance",
      ],
      answer: 1,
      explain: "Return one thing, track another: the recursion returns depth so the parent can use it, while a running best records the longest path through any node.",
    },
    {
      question: "What does path compression do in union-find, and why does it matter?",
      options: [
        "It deletes redundant edges so unions are faster",
        "It re-points nodes directly at the root during find, keeping finds almost O(1)",
        "It sorts the parent array after every union",
        "It merges the two largest groups first",
      ],
      answer: 1,
      explain: "Without compression, repeated unions build long chains and find degrades to O(n). Compression flattens the path on every find, so later finds are effectively constant time.",
    },
    {
      question: "A meeting ends at 10:00 and another starts at 10:00. How many rooms do they need, and why?",
      options: [
        "Two — the meetings touch, so they overlap",
        "One — the first meeting frees its room exactly when the second starts",
        "Two — the heap comparison uses strict less-than",
        "One — but only if the meetings are the same length",
      ],
      answer: 1,
      explain: "Intervals are half-open [start, end): ending at 10:00 frees the room from 10:00 onward, so the reuse check is heap[0] <= start and back-to-back meetings share one room.",
    },
  ],
};
