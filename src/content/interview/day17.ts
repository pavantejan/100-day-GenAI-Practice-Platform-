import type { DayContent } from "../types";

/**
 * Interview Day 17 — Review and phase exam (Phase 1).
 * Verified: see scripts/verify-content.mjs.
 */
export const iday17: DayContent = {
  day: 17,
  phase: 1,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 1 recap: the four ideas that matter most",
      text: `Sixteen days, four ideas that everything else hangs on:

1. **The complement pattern.** "Find two things that combine to a target" means a hash map: compute the partner from the current value and look it up. Two sum is the first instance; the pattern returns in pair sums, subarray sums and more.
2. **Windows and pointers.** Two pointers for sorted arrays, sliding window for substrings and subarrays, fast and slow pointers for linked lists. The pointer movement is the algorithm — move the right pointer to grow, the left to shrink, and never move a pointer backwards.
3. **Stacks, queues and heaps.** LIFO for parentheses and the min stack, deques for sliding window maximum, a min-heap of size k for top-k. Each structure exists to answer one question fast: what is on top, what is the maximum, what is the weakest kept element.
4. **Search and enumeration.** Binary search over sorted arrays and over the answer itself, and backtracking over decision trees — subsets by include-or-exclude, permutations by picking the next unused element, always copying at the leaf and undoing both halves of every choice.

If you can name the pattern for each Day 1–15 challenge from its problem statement alone, and write the code for two sum, sliding window maximum, Koko and subsets from memory, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`# Days 1-2:  hash map — complement, counting
# Days 3-7:  pointers, windows, stacks, deques
# Days 8-10: linked lists, binary search
# Days 11-16: answer search, sorting, heaps, backtracking, the pattern map
print("complement, windows, structures, search")`,
          expectedOutput: "complement, windows, structures, search",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — hash maps, windows and pointers, stacks and heaps, and search and backtracking — one question per theme.

A pass is 4 out of 5. That is the bar because the phase gate is real: exam at 80% or above plus a completed capstone mock. If you score below 4, do not move on and hope it fixes itself — go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use in a real interview.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "Why must you check for the complement before storing the current number in two sum?",
      options: [
        "To keep the dictionary small",
        "So a number cannot pair with itself — storing first makes two_sum([3, 3], 6) return [0, 0]",
        "To make the loop run faster",
        "To handle negative numbers",
      ],
      answer: 1,
      explain: "If you store first, the complement of x is x itself whenever the target is 2x. Checking first guarantees the partner was seen earlier.",
    },
    {
      question: "In a variable-size sliding window, when does the left pointer move?",
      options: [
        "On every step, together with the right pointer",
        "Only when the window violates the condition — for example, when a character repeats",
        "Never — the window only grows",
        "When the right pointer reaches the end",
      ],
      answer: 1,
      explain: "The right pointer grows the window; the left pointer shrinks it back until the condition holds again. That shrink step is what keeps the window valid.",
    },
    {
      question: "For the k largest elements, why a min-heap of size k rather than a max-heap?",
      options: [
        "A max-heap is slower",
        "The min-heap keeps the weakest kept element on top, so a newcomer only needs to beat the top to belong",
        "Python has no max-heap",
        "A min-heap uses less memory",
      ],
      answer: 1,
      explain: "With the weakest kept element on top, eviction is one pop. A max-heap would put the best element on top — evicting it throws away the answer.",
    },
    {
      question: "In Koko eating bananas, why is hi = mid (not hi = mid - 1) the correct success branch?",
      options: [
        "It runs faster",
        "mid itself might be the minimum feasible speed, so it must stay in range",
        "It avoids integer overflow",
        "It makes the loop run once more",
      ],
      answer: 1,
      explain: "When mid works, the answer could be mid itself. Discarding it with hi = mid - 1 can skip the true minimum.",
    },
    {
      question: "In backtracking, what must the undo step reverse?",
      options: [
        "Only the append to the current answer",
        "Every piece of state the choice changed — the append and the used flag in permutations, the append alone in subsets",
        "The result list",
        "Nothing — the recursion handles it",
      ],
      answer: 1,
      explain: "The choice in permutations changes two things: current gains an element and used[i] becomes True. Forgetting either half breaks the algorithm — elements stay used forever, or the ordering keeps stale entries.",
    },
  ],
};
