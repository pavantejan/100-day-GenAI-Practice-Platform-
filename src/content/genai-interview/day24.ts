import type { DayContent } from "../types";

/**
 * GenAI Interview Day 24 — Retrieval drift.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday24: DayContent = {
  day: 24,
  phase: 2,
  kind: "content",
  title: "Retrieval drift",
  concept: "Stale index, bad chunks",
  minutes: 80,
  sections: [
    {
      heading: "The incident: answers got worse after the re-index",
      text: `The re-index finished on Sunday. On Monday the support team reports that answers are "different" — not wrong exactly, but citing odd documents, missing the usual ones, and occasionally answering from last year's policy. The eval scores have not collapsed, which is why no alert fired; they have drifted down a few points, which is worse, because drift hides.

Retrieval drift means the index changed under the system: new chunks, new embeddings, a new chunking rule — and the top-k for the same questions is now a different set. The triage evidence is a comparison, not a single number: for a fixed set of probe questions, the top-k before the re-index and the top-k after. The overlap between the two sets — Jaccard similarity — is the drift number. An overlap of 0.9 is a healthy re-index; 0.4 is a broken one.

The suspects: the chunking rule changed (smaller chunks split the key paragraph), the embedding model changed (old vectors in a new space, or vice versa), a bad document got indexed (a draft, a duplicate, a stale version), or the dedupe step was skipped and the same answer now appears three times.`,
      examples: [
        {
          title: "Overlap is the drift number",
          code: String.raw`def jaccard(a, b):
    sa, sb = set(a), set(b)
    if not sa and not sb:
        return 1.0
    return len(sa & sb) / len(sa | sb)

before = ["policy-v3", "faq-refunds", "pricing"]
after = ["policy-v2", "faq-refunds", "pricing"]
print("overlap:", round(jaccard(before, after), 2))`,
          expectedOutput: "overlap: 0.5",
        }
      ],
    },
    {
      heading: "Prove the drift, then roll the index back",
      text: `Prove it with probe questions: a fixed set of real user questions, run against the old index and the new one, comparing the top-k overlap and the eval scores. If the overlap is low and the eval score dropped, the re-index is the cause — not the model, not the prompt, not the users.

The mitigation is a rollback of the index, not the code: keep the previous index version and switch the traffic back to it. An index is a deployable artifact with a version, and a version you cannot roll back is a version you should not have shipped. While the old index serves, the new one is rebuilt with the fix — the chunking rule restored, the bad document removed, the dedupe step put back.

The lasting fix is a gate: no index ships without a probe-question overlap check and an eval run. The re-index pipeline gets the same treatment as a code deploy — a canary, a comparison, and a rollback button.`,
      examples: [
        {
          title: "A gate for every re-index",
          code: String.raw`def index_gate(overlap, eval_before, eval_after, min_overlap=0.7, max_drop=0.02):
    if overlap < min_overlap:
        return "BLOCK: retrieval drifted"
    if eval_before - eval_after > max_drop:
        return "BLOCK: eval dropped"
    return "SHIP"

print(index_gate(0.9, 0.82, 0.81))
print(index_gate(0.4, 0.82, 0.81))
print(index_gate(0.9, 0.82, 0.70))`,
          expectedOutput: "SHIP\nBLOCK: retrieval drifted\nBLOCK: eval dropped",
        }
      ],
    },
    {
      heading: "The common wrong moves",
      text: `Three moves that make it worse:

- **"The eval only dropped a few points, so it is fine."** A few points of drift is a broken index that has not finished breaking. Drift compounds: every answer cites slightly worse documents until a user notices what the evals missed.
- **"Re-index again, it will fix itself."** Re-indexing with the same broken rule produces the same broken index, faster. Find the rule that changed before you run the pipeline again.
- **"It must be the model — the provider updated something."** The re-index is the change on the timeline. Check the change that happened before blaming the change that did not.

> Why it matters in production: the index is a deployable. Treat it like one — versioned, gated, rollback-able — and retrieval drift becomes a five-minute rollback instead of a week of weird answers.`,
      examples: [],
    },
  ],
  challenge:   {
    title: "Retrieval drift detector",
    prompt: `Implement \`jaccard(a, b)\` and \`drift_detected(before, after, threshold=0.5)\`. \`jaccard\` is |intersection| / |union| of the two top-k lists (1.0 when both are empty). \`drift_detected\` returns True when the Jaccard overlap of the before and after top-k lists is strictly below the threshold. 30-minute timebox. Triage write-up: (1) what happened, in one sentence; (2) the evidence — the numbers and the trace; (3) the suspected layer; (4) the immediate mitigation; (5) the fix and how you will prove it. Write the triage before you touch any code.`,
    starter: String.raw`def jaccard(a, b):
    """Jaccard similarity of two lists (1.0 when both empty)."""
    raise NotImplementedError("jaccard is not implemented yet")


def drift_detected(before, after, threshold=0.5):
    """True when the top-k overlap is below the threshold."""
    raise NotImplementedError("drift_detected is not implemented yet")
`,
    solution: String.raw`def jaccard(a, b):
    """Jaccard similarity of two lists (1.0 when both empty)."""
    sa, sb = set(a), set(b)
    if not sa and not sb:
        return 1.0
    return len(sa & sb) / len(sa | sb)


def drift_detected(before, after, threshold=0.5):
    """True when the top-k overlap is below the threshold."""
    return jaccard(before, after) < threshold
`,
    tests: String.raw`def test_jaccard():
    assert jaccard(["a", "b", "c"], ["a", "b", "c"]) == 1.0
    assert jaccard(["a", "b"], ["c", "d"]) == 0.0
    assert jaccard(["a", "b", "c"], ["a", "b", "d"]) == 0.5
def test_empty():
    assert jaccard([], []) == 1.0
    assert jaccard(["a"], []) == 0.0
def test_drift():
    assert drift_detected(["a", "b", "c"], ["a", "d", "e"]) is True
    assert drift_detected(["a", "b", "c"], ["a", "b", "d"]) is False
def test_threshold():
    assert drift_detected(["a", "b"], ["a", "c"], threshold=1 / 3) is False
def _run_tests():
    tests = [
        ("jaccard measures overlap", test_jaccard),
        ("empty lists are identical", test_empty),
        ("drift fires below the threshold", test_drift),
        ("threshold is strict", test_threshold),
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
      "Jaccard is the intersection over the union — both sets, not one.",
      "Drift is an overlap below the threshold, strictly.",
      "Minimal fix: jaccard divides |intersection| by |union|; drift_detected compares it with < threshold.",
    ],
  },
  bugHunt:   {
    title: "The drift check that calls everything fine",
    prompt: `This drift check reported an overlap of 1.0 for an index that had clearly changed — the team shipped a broken re-index because the gate said it was fine. The threshold check is right — only the overlap math is wrong. Find the bug and fix it.`,
    starter: String.raw`def jaccard(a, b):
    sa, sb = set(a), set(b)
    if not sa and not sb:
        return 1.0
    return len(sa & sb) / len(sa) if sa else 0.0


def drift_detected(before, after, threshold=0.5):
    return jaccard(before, after) < threshold
`,
    solution: String.raw`def jaccard(a, b):
    sa, sb = set(a), set(b)
    if not sa and not sb:
        return 1.0
    return len(sa & sb) / len(sa | sb)


def drift_detected(before, after, threshold=0.5):
    return jaccard(before, after) < threshold
`,
    tests: String.raw`def test_both():
    assert jaccard(["a", "b", "c"], ["a", "b", "c", "d", "e", "f"]) == 0.5
def test_identical():
    assert jaccard(["a", "b"], ["a", "b"]) == 1.0
def test_disjoint():
    assert jaccard(["a"], ["b"]) == 0.0
def _run_tests():
    tests = [
        ("overlap counts both sides", test_both),
        ("identical lists are 1.0", test_identical),
        ("disjoint lists are 0.0", test_disjoint),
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
      "Three shared documents out of three before, but six after — is the overlap really 1.0?",
      "Dividing by one side only ignores the documents the new index added.",
      "Minimal fix: divide by the size of the union, not by the size of the before set.",
    ],
  },
  quiz: [
    {
      question: "What number measures retrieval drift after a re-index?",
      options: [
        "The eval score alone",
        "Jaccard overlap of the top-k before and after, for fixed probe questions",
        "The index size",
        "The chunk count",
      ],
      answer: 1,
      explain: "Overlap between the before and after top-k for the same questions is the drift number. 0.9 is healthy; 0.4 is broken.",
    },
    {
      question: "Answers got worse after a re-index but the eval only dropped a few points. What do you do?",
      options: [
        "Ignore it — a few points is fine",
        "Treat it as drift: probe the overlap and roll the index back if it is low",
        "Re-index again immediately",
        "Blame the model",
      ],
      answer: 1,
      explain: "A few points of drift is a broken index that has not finished breaking. Probe the overlap; a low overlap means rollback.",
    },
    {
      question: "What is the mitigation for a bad re-index?",
      options: [
        "Retrain the model",
        "Roll back the index version — the index is a deployable with a version",
        "Delete the index",
        "Increase top-k",
      ],
      answer: 1,
      explain: "The index is a deployable artifact. Switch traffic back to the previous version while the new one is rebuilt with the fix.",
    },
    {
      question: "What gate should every re-index pass before shipping?",
      options: [
        "None — re-indexes are safe",
        "A probe-question overlap check and an eval run",
        "A manager's approval",
        "A bigger index",
      ],
      answer: 1,
      explain: "A re-index pipeline gets the same treatment as a code deploy: a canary, a comparison against the old index, and a rollback button.",
    },
    {
      question: "The re-index is the change on the timeline. Why check it before blaming the model?",
      options: [
        "Models never change",
        "Check the change that happened before the change that did not",
        "Re-indexes are always broken",
        "The model is innocent",
      ],
      answer: 1,
      explain: "Incident triage follows the timeline. The re-index happened; the model update did not. Start with what changed.",
    }
  ],
};
