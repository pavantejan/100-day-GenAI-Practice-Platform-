import type { DayContent } from "./types";

export const day69: DayContent = {
  day: 69,
  phase: 4,
  kind: "content",
  title: "Fine-tuning vs RAG: decision framework",
  concept: "Decision doc for 3 real scenarios",
  minutes: 80,
  sections: [
    {
      heading: "Two ways to teach a model something new",
      text: `RAG and fine-tuning solve different problems, and confusing them is the most expensive mistake in applied GenAI. RAG gives the model knowledge at query time: it retrieves documents and the model reads them. Fine-tuning changes the model's weights at training time: it bakes behaviour in.

RAG is right when the knowledge changes often, when you need citations to a source, or when you have no labelled training data. Fine-tuning is right when you need a consistent style, a specific output format, or behaviour that no prompt can reliably produce — and when you have enough clean examples to teach it.`,
      examples: [
        {
          title: "The one-question test",
          code: String.raw`def first_question(changes_often, needs_citations):
    if changes_often or needs_citations:
        return "RAG first"
    return "Consider fine-tuning"

print(first_question(True, False))
print(first_question(False, False))`,
          expectedOutput: "RAG first\nConsider fine-tuning",
        },
      ],
    },
    {
      heading: "Score the scenario, don't argue it",
      text: `Decisions made by debate go to whoever argues longest. Decisions made by scoring go to the numbers. Score each scenario on four dimensions, each 0 to 10: knowledge freshness (how fast the facts change), style importance (how much the output must sound a certain way), labelled data (how many clean examples you have), and latency sensitivity (how much an extra retrieval step costs).

RAG scores high on freshness and on low data, and on latency when retrieval is cheap. Fine-tuning scores high on style and on abundant data, and on freshness only when the facts are stable. The winner is the higher total — and the reason is whichever dimension decided it, written down so the decision can be revisited when the facts change.`,
      examples: [
        {
          title: "Scoring one scenario",
          code: String.raw`s = {"freshness": 9, "style": 2, "labelled_data": 2, "latency": 8}
rag = 2 * s["freshness"] + (10 - s["labelled_data"]) + s["latency"]
ft = 2 * s["style"] + s["labelled_data"] + (10 - s["freshness"])
print("RAG:", rag, "Fine-tune:", ft)
print("choice:", "RAG" if rag > ft else "Fine-tune")`,
          expectedOutput: "RAG: 34 Fine-tune: 7\nchoice: RAG",
        },
      ],
    },
    {
      heading: "Both is a valid answer",
      text: `The framework often returns a close score, and that is information: the scenario genuinely wants both. RAG for the fresh knowledge, fine-tuning for the style and format, is the most common production architecture — the fine-tuned model is simply better at using the retrieved context, and the retriever keeps the facts current.

What the framework forbids is the lazy default: fine-tuning because "our data is special" when the data changes weekly, or RAG because "fine-tuning is scary" when the model must produce a rigid JSON schema a thousand times a day. Write the decision down with its scores. Six months later, when the product has changed, the doc tells you exactly which assumption to re-check.

> Why it matters in production: a fine-tune on fast-changing knowledge is a model that is confidently out of date on the day it ships.`,
      examples: [
        {
          title: "A close call means both",
          code: String.raw`rag, ft = 24, 22
gap = abs(rag - ft)
print("gap:", gap)
print("verdict:", "both — RAG for facts, fine-tune for style"
      if gap <= 5 else "one clear winner")`,
          expectedOutput: "gap: 2\nverdict: both — RAG for facts, fine-tune for style",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Decision doc for 3 real scenarios",
    prompt: `Implement the decision framework. recommend(scenario) takes a dict with freshness, style, labelled_data and latency (each 0-10) and returns a dict with rag_score = 2*freshness + (10 - labelled_data) + latency, ft_score = 2*style + labelled_data + (10 - freshness), choice ("RAG" when rag_score is higher, "Fine-tune" otherwise — ties go to RAG) and reason (a sentence naming the deciding factor: "fresh knowledge" when freshness is the highest input, "style" when style is, otherwise "labelled data"). decision_doc(scenarios) returns a list of recommendation dicts, each with the scenario's name added.`,
    starter: String.raw`def recommend(scenario):
    """Score RAG vs fine-tuning for one scenario.
    Return {"rag_score", "ft_score", "choice", "reason"}."""
    raise NotImplementedError("recommend is not implemented yet")


def decision_doc(scenarios):
    """Recommend for each scenario, keeping its name."""
    raise NotImplementedError("decision_doc is not implemented yet")
`,
    solution: String.raw`def recommend(scenario):
    """Score RAG vs fine-tuning for one scenario.
    Return {"rag_score", "ft_score", "choice", "reason"}."""
    f = scenario["freshness"]
    s = scenario["style"]
    d = scenario["labelled_data"]
    lat = scenario["latency"]
    rag = 2 * f + (10 - d) + lat
    ft = 2 * s + d + (10 - f)
    if f >= s and f >= d:
        reason = "fresh knowledge changes fast, so retrieve it at query time"
    elif s >= d:
        reason = "style matters most, so bake the behaviour into the weights"
    else:
        reason = "labelled data is plentiful, so fine-tuning can learn from it"
    return {
        "rag_score": rag,
        "ft_score": ft,
        "choice": "RAG" if rag >= ft else "Fine-tune",
        "reason": reason,
    }


def decision_doc(scenarios):
    """Recommend for each scenario, keeping its name."""
    out = []
    for scenario in scenarios:
        rec = recommend(scenario)
        rec["name"] = scenario["name"]
        out.append(rec)
    return out
`,
    tests: String.raw`def test_rag_for_fresh_knowledge():
    s = {"freshness": 9, "style": 2, "labelled_data": 2, "latency": 8}
    r = recommend(s)
    assert r["choice"] == "RAG"
    assert r["rag_score"] > r["ft_score"]


def test_finetune_for_style():
    s = {"freshness": 1, "style": 9, "labelled_data": 9, "latency": 2}
    r = recommend(s)
    assert r["choice"] == "Fine-tune"
    assert r["ft_score"] > r["rag_score"]


def test_scores_match_formula():
    s = {"freshness": 5, "style": 5, "labelled_data": 5, "latency": 5}
    r = recommend(s)
    assert r["rag_score"] == 2 * 5 + (10 - 5) + 5
    assert r["ft_score"] == 2 * 5 + 5 + (10 - 5)


def test_reasons_mention_deciding_factor():
    s = {"freshness": 10, "style": 1, "labelled_data": 1, "latency": 5}
    r = recommend(s)
    assert "fresh" in r["reason"].lower()


def test_decision_doc_covers_three_scenarios():
    scenarios = [
        {"name": "support bot", "freshness": 9, "style": 3,
         "labelled_data": 2, "latency": 7},
        {"name": "brand voice", "freshness": 2, "style": 9,
         "labelled_data": 8, "latency": 3},
        {"name": "code assistant", "freshness": 6, "style": 7,
         "labelled_data": 7, "latency": 6},
    ]
    doc = decision_doc(scenarios)
    assert len(doc) == 3
    assert doc[0]["choice"] == "RAG"
    assert doc[1]["choice"] == "Fine-tune"
    assert all("name" in d and "reason" in d for d in doc)

def _run_tests():
    tests = [
        ("fresh knowledge points to RAG", test_rag_for_fresh_knowledge),
        ("style plus data points to fine-tuning", test_finetune_for_style),
        ("scores follow the stated formula", test_scores_match_formula),
        ("the reason names the deciding factor", test_reasons_mention_deciding_factor),
        ("the decision doc covers all three scenarios", test_decision_doc_covers_three_scenarios),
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
      "The two scores are fixed formulas — write them exactly as stated, then compare.",
      "The reason follows the largest input dimension: freshness wins the reason when it is the highest, then style, then labelled data.",
      "Minimal fix: rag = 2*f + (10-d) + latency, ft = 2*s + d + (10-f); choice is RAG when rag >= ft; decision_doc adds each scenario's name to its recommendation.",
    ],
  },
  bugHunt: 
  {
    title: "The framework that always fine-tuned",
    prompt: `The decision framework recommended fine-tuning for a support bot whose docs change daily. The recommend below is the suspect. Only the scoring is wrong.`,
    starter: String.raw`def recommend(scenario):
    """Score RAG vs fine-tuning for one scenario."""
    f = scenario["freshness"]
    s = scenario["style"]
    d = scenario["labelled_data"]
    lat = scenario["latency"]
    rag = 2 * s + (10 - d) + lat
    ft = 2 * f + d + (10 - s)
    if f >= s and f >= d:
        reason = "fresh knowledge changes fast, so retrieve it at query time"
    elif s >= d:
        reason = "style matters most, so bake the behaviour into the weights"
    else:
        reason = "labelled data is plentiful, so fine-tuning can learn from it"
    return {
        "rag_score": rag,
        "ft_score": ft,
        "choice": "RAG" if rag >= ft else "Fine-tune",
        "reason": reason,
    }
`,
    solution: String.raw`def recommend(scenario):
    """Score RAG vs fine-tuning for one scenario."""
    f = scenario["freshness"]
    s = scenario["style"]
    d = scenario["labelled_data"]
    lat = scenario["latency"]
    rag = 2 * f + (10 - d) + lat
    ft = 2 * s + d + (10 - f)
    if f >= s and f >= d:
        reason = "fresh knowledge changes fast, so retrieve it at query time"
    elif s >= d:
        reason = "style matters most, so bake the behaviour into the weights"
    else:
        reason = "labelled data is plentiful, so fine-tuning can learn from it"
    return {
        "rag_score": rag,
        "ft_score": ft,
        "choice": "RAG" if rag >= ft else "Fine-tune",
        "reason": reason,
    }
`,
    tests: String.raw`def test_fresh_knowledge_is_rag():
    s = {"freshness": 9, "style": 2, "labelled_data": 2, "latency": 8}
    assert recommend(s)["choice"] == "RAG"


def test_style_is_finetune():
    s = {"freshness": 1, "style": 9, "labelled_data": 9, "latency": 2}
    assert recommend(s)["choice"] == "Fine-tune"

def _run_tests():
    tests = [
        ("fresh knowledge recommends RAG", test_fresh_knowledge_is_rag),
        ("style plus data recommends fine-tuning", test_style_is_finetune),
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
      "Freshness should reward RAG and style should reward fine-tuning. Which variable is multiplied by 2 in the buggy rag score?",
      "The buggy version swapped the two: rag scores style and fine-tuning scores freshness, so the framework recommends the opposite of what the scenario needs.",
      "Minimal fix: rag uses 2*freshness and (10 - freshness) goes to fine-tuning; ft uses 2*style.",
    ],
  },
  quiz: [
    {
      question: "When is RAG the right choice over fine-tuning?",
      options: [
        "When you need a consistent brand voice",
        "When the knowledge changes often, or you need citations to a source",
        "When you have 10,000 labelled examples",
        "When latency does not matter at all",
      ],
      answer: 1,
      explain: "RAG reads fresh documents at query time and can cite them. Fine-tuning bakes knowledge into weights, which goes stale the moment the facts change.",
    },
    {
      question: "When is fine-tuning the right choice over RAG?",
      options: [
        "When the facts change daily",
        "When you need a consistent style or a rigid output format, and you have enough clean examples",
        "When you have no training data",
        "When you need citations",
      ],
      answer: 1,
      explain: "Style and format are behaviour, and behaviour is what weights learn. RAG cannot reliably force a format; fine-tuning can.",
    },
    {
      question: "Why score scenarios instead of debating them?",
      options: [
        "Scoring is faster",
        "Debates go to whoever argues longest; a score makes the deciding factor explicit and revisitable",
        "Scores are always right",
        "Debates are banned in production",
      ],
      answer: 1,
      explain: "A written score with a named deciding factor can be re-checked when the facts change. A debate leaves no record of why the decision was made.",
    },
    {
      question: "The framework returns a near-tie between RAG and fine-tuning. What does that mean?",
      options: [
        "The framework failed",
        "The scenario genuinely wants both — RAG for fresh facts, fine-tuning for style and format",
        "Pick the cheaper one at random",
        "Do neither",
      ],
      answer: 1,
      explain: "A close score is information, not a failure. The most common production architecture is exactly this combination.",
    },
    {
      question: "You fine-tune a model on product docs that change weekly. What happens?",
      options: [
        "The model stays current",
        "The model is confidently out of date the day it ships — and retraining weekly is expensive",
        "The model learns to retrieve",
        "Nothing — fine-tuning handles fresh knowledge",
      ],
      answer: 1,
      explain: "Weights freeze knowledge at training time. Fast-changing facts belong in retrieval, not in the model.",
    },
  ],
};
