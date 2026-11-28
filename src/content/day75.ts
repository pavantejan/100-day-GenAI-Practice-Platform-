import type { DayContent } from "./types";

export const day75: DayContent = {
  day: 75,
  phase: 4,
  kind: "content",
  title: "Responsible AI: bias, privacy, compliance",
  concept: "Compliance checklist for a GenAI feature",
  minutes: 80,
  sections: [
    {
      heading: "Compliance is a design input, not a checkbox",
      text: `A GenAI feature that handles personal data in India falls under the DPDP Act: you need consent for the data you collect, a stated purpose, and a retention limit. In Europe the AI Act sorts systems into risk classes, and a high-risk system — one that affects hiring, credit, or access to services — carries obligations for documentation, human oversight, and accuracy testing.

None of this is work you bolt on at the end. If the feature collects data it does not need, no amount of documentation fixes it. The cheapest time to do compliance is before the first line of code, when "do we need this field at all?" is still a question you can answer yes or no to.`,
      examples: [
        {
          title: "Risk class in three questions",
          code: String.raw`def risk_class(biometric, livelihood, public):
    if biometric or livelihood:
        return "high"
    if public:
        return "limited"
    return "minimal"

print(risk_class(False, False, True))
print(risk_class(True, False, True))`,
          expectedOutput: "limited\nhigh",
        },
      ],
    },
    {
      heading: "Bias is a measurement problem",
      text: `A model that performs well on average can fail badly for one group of users — one language, one region, one dialect. Bias is not a vibe; it is a measurement: run the same eval set sliced by group and compare the scores. If accuracy is 90% overall and 60% for one group, you have a bias problem with a number attached, and a number can be fixed.

The common causes are in the data: a group under-represented in the fine-tuning set, or represented only in stereotyped examples. The fix is usually data, not model surgery — collect more of the under-served group, and re-measure. And measure before launch, because users will measure it for you afterwards, in public.`,
      examples: [
        {
          title: "Slice the eval by group",
          code: String.raw`scores = {"overall": 0.90, "group_a": 0.88, "group_b": 0.61}
for group, score in sorted(scores.items()):
    gap = round(scores["overall"] - score, 2)
    print(group, score, "gap:", gap,
          "-> FLAG" if gap > 0.1 else "-> ok")`,
          expectedOutput: "group_a 0.88 gap: 0.02 -> ok\ngroup_b 0.61 gap: 0.29 -> FLAG\noverall 0.9 gap: 0.0 -> ok",
        },
      ],
    },
    {
      heading: "The checklist that ships with the feature",
      text: `A compliance checklist is a list of controls, each with evidence: a privacy notice with a link, a retention policy with a number of days, a bias test with a report, a human-oversight step with a name. A control without evidence is not done — an empty string is not evidence, and neither is "we will do it later".

The checklist ships with the feature, not after it. When the feature changes — new data source, new model, new market — the checklist is re-run, because the risk class may have changed with it. That is the whole job of responsible AI in practice: write down what the system does with people's data, prove the claims, and keep the proof current.

> Why it matters in production: a compliance incident costs more than the feature ever earned. The checklist is cheap; the incident is not.`,
      examples: [
        {
          title: "Audit a feature",
          code: String.raw`feature = {
    "privacy_notice": "Published",
    "data_retention": "",
    "bias_test": "Report Q3",
}
gaps = [k for k, v in feature.items() if not v]
print("gaps:", gaps)`,
          expectedOutput: "gaps: ['data_retention']",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Compliance checklist for a GenAI feature",
    prompt: `Build the compliance toolkit. risk_class(feature) takes a dict with handles_biometric, affects_livelihood, makes_automated_decisions and is_public_facing (booleans) and returns "high" when biometric data is handled or livelihood is affected, "limited" when the feature is public-facing or makes automated decisions, otherwise "minimal". audit_checklist(feature) takes a dict of control name to evidence (a string, or None) and returns the list of controls whose evidence is missing or empty, in dict order. compliance_score(gaps, controls) returns 1.0 minus len(gaps)/len(controls), or 1.0 when there are no controls.`,
    starter: String.raw`def risk_class(feature):
    """Return "high", "limited" or "minimal" for a feature dict."""
    raise NotImplementedError("risk_class is not implemented yet")


def audit_checklist(feature):
    """Return the controls with missing or empty evidence."""
    raise NotImplementedError("audit_checklist is not implemented yet")


def compliance_score(gaps, controls):
    """Share of controls satisfied. 1.0 when there are no controls."""
    raise NotImplementedError("compliance_score is not implemented yet")
`,
    solution: String.raw`def risk_class(feature):
    """Return "high", "limited" or "minimal" for a feature dict."""
    if feature.get("handles_biometric") or feature.get("affects_livelihood"):
        return "high"
    if feature.get("is_public_facing") or feature.get("makes_automated_decisions"):
        return "limited"
    return "minimal"


def audit_checklist(feature):
    """Return the controls with missing or empty evidence."""
    return [name for name, evidence in feature.items() if not evidence]


def compliance_score(gaps, controls):
    """Share of controls satisfied. 1.0 when there are no controls."""
    if not controls:
        return 1.0
    return 1.0 - len(gaps) / len(controls)
`,
    tests: String.raw`def test_risk_class_high():
    f = {"handles_biometric": True, "affects_livelihood": False,
         "makes_automated_decisions": True, "is_public_facing": True}
    assert risk_class(f) == "high"


def test_risk_class_limited():
    f = {"handles_biometric": False, "affects_livelihood": False,
         "makes_automated_decisions": False, "is_public_facing": True}
    assert risk_class(f) == "limited"


def test_risk_class_minimal():
    f = {"handles_biometric": False, "affects_livelihood": False,
         "makes_automated_decisions": False, "is_public_facing": False}
    assert risk_class(f) == "minimal"


def test_audit_finds_gaps():
    feature = {
        "privacy_notice": "Published on the site",
        "data_retention": "",
        "bias_test": "Ran on 500 prompts",
        "human_oversight": None,
    }
    gaps = audit_checklist(feature)
    assert gaps == ["data_retention", "human_oversight"]


def test_audit_clean():
    feature = {"privacy_notice": "yes", "data_retention": "30 days"}
    assert audit_checklist(feature) == []


def test_compliance_score():
    assert compliance_score(["a", "b"], ["a", "b", "c", "d"]) == 0.5
    assert compliance_score([], ["a", "b"]) == 1.0

def _run_tests():
    tests = [
        ("biometric plus automated decisions is high risk", test_risk_class_high),
        ("a public-facing feature is limited risk", test_risk_class_limited),
        ("an internal tool is minimal risk", test_risk_class_minimal),
        ("empty and missing evidence are gaps", test_audit_finds_gaps),
        ("complete evidence has no gaps", test_audit_clean),
        ("compliance score is the share of controls satisfied", test_compliance_score),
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
      "Risk class is a ladder: biometric or livelihood puts it at high, public-facing or automated decisions at limited, anything else at minimal.",
      "Evidence is only real when it is a non-empty string. An empty string and None are both gaps — a plain truthiness check catches both.",
      "Minimal fix: risk_class checks the high-risk flags first, then the limited flags; audit_checklist returns names whose evidence is falsy; the score is 1 minus gaps over controls.",
    ],
  },
  bugHunt: 
  {
    title: "The audit that passed an empty checklist",
    prompt: `The compliance audit passed a feature whose data-retention policy was blank — the control was listed, but no evidence was ever written. The audit below is the suspect. Only audit_checklist is wrong.`,
    starter: String.raw`def audit_checklist(feature):
    """Return the controls with missing or empty evidence."""
    return [name for name, evidence in feature.items()
            if evidence is None]
`,
    solution: String.raw`def audit_checklist(feature):
    """Return the controls with missing or empty evidence."""
    return [name for name, evidence in feature.items() if not evidence]
`,
    tests: String.raw`def test_empty_evidence_is_a_gap():
    feature = {"privacy_notice": "yes", "data_retention": ""}
    assert audit_checklist(feature) == ["data_retention"]


def test_none_evidence_is_a_gap():
    feature = {"privacy_notice": "yes", "data_retention": None}
    assert audit_checklist(feature) == ["data_retention"]


def test_real_evidence_passes():
    feature = {"privacy_notice": "yes", "data_retention": "30 days"}
    assert audit_checklist(feature) == []

def _run_tests():
    tests = [
        ("an empty string is not evidence", test_empty_evidence_is_a_gap),
        ("a missing value is not evidence", test_none_evidence_is_a_gap),
        ("real evidence passes the audit", test_real_evidence_passes),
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
      "The buggy check only flags evidence that is None. What does an empty string pass as?",
      "An empty string is not None, so it slips through — a control with blank evidence counts as done.",
      "Minimal fix: flag evidence that is falsy — 'if not evidence' catches both None and empty strings.",
    ],
  },
  quiz: [
    {
      question: "Under India's DPDP Act, what do you need before collecting personal data for a GenAI feature?",
      options: [
        "Nothing — public data is free",
        "Consent, a stated purpose, and a retention limit",
        "Only a privacy policy",
        "Only the user's email address",
      ],
      answer: 1,
      explain: "DPDP requires consent for collection, a clear purpose, and data kept only as long as needed. Collecting without those is a compliance breach.",
    },
    {
      question: "What makes a system 'high risk' under the EU AI Act?",
      options: [
        "It is public-facing",
        "It affects hiring, credit, or access to essential services — decisions about people's livelihoods",
        "It uses a large model",
        "It runs in Europe",
      ],
      answer: 1,
      explain: "High risk is about impact on people's lives: employment, credit, education, access to services. Those systems carry documentation, oversight and accuracy obligations.",
    },
    {
      question: "How do you measure bias in a model?",
      options: [
        "Ask the model if it is biased",
        "Run the same eval set sliced by group and compare scores — a gap is a number you can fix",
        "Count the training examples",
        "Read the model card",
      ],
      answer: 1,
      explain: "Bias is a measurement: same eval, different groups, compare. A 90% overall score with 60% for one group is a bias problem with a number attached.",
    },
    {
      question: "A compliance control has an empty string as its evidence. Is the control done?",
      options: [
        "Yes — it is listed",
        "No — an empty string is not evidence, and the control is a gap",
        "Yes, if someone meant to fill it in",
        "Only if the auditor does not check",
      ],
      answer: 1,
      explain: "A control without evidence is not done. The checklist is the proof, and blank evidence is a gap, not a pass.",
    },
    {
      question: "When should the compliance checklist be re-run?",
      options: [
        "Never — once is enough",
        "When the feature changes: new data source, new model, or new market, because the risk class may have changed",
        "Once a year, regardless",
        "Only after an incident",
      ],
      answer: 1,
      explain: "Risk follows the feature. A new data source or market can change the risk class, so the checklist is re-run with every material change.",
    },
  ],
};
