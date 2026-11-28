import type { DayContent } from "./types";

export const day72: DayContent = {
  day: 72,
  phase: 4,
  kind: "content",
  title: "RLHF and DPO concepts",
  concept: "Implement DPO loss on toy preference data",
  minutes: 80,
  sections: [
    {
      heading: "From human preferences to a loss function",
      text: `Supervised fine-tuning teaches a model to imitate good answers. But "good" is often a preference, not a fact: answer A is better than answer B, and no single right answer exists. RLHF — reinforcement learning from human feedback — is the machinery for teaching preferences.

The classic pipeline has three stages: collect human rankings of pairs of answers, train a reward model to predict which answer a human would prefer, then use reinforcement learning to push the policy toward high-reward answers. It works, and it is also heavy: a reward model, a PPO loop, and a KL penalty to stop the policy from drifting into reward-hacking nonsense.`,
      examples: [
        {
          title: "A preference pair",
          code: String.raw`pair = {
    "prompt": "Explain photosynthesis simply.",
    "chosen": "Plants turn sunlight, water and air into food.",
    "rejected": "Photosynthesis is a biochemical process involving chlorophyll a and b in the thylakoid membrane.",
}
print("chosen:", pair["chosen"])
print("rejected:", pair["rejected"][:40], "...")`,
          expectedOutput: "chosen: Plants turn sunlight, water and air into food.\nrejected: Photosynthesis is a biochemical process  ...",
        },
      ],
    },
    {
      heading: "DPO: preferences without the reward model",
      text: `Direct Preference Optimization skips the middle steps. It observes that the optimal policy for a reward model has a closed form, and turns the preference directly into a loss on the policy itself. The DPO loss is simple: take the log-probability the policy assigns to the chosen answer and to the rejected answer, subtract the same for a frozen reference model, and push the gap up through a sigmoid.

If the policy already prefers the chosen answer, the loss is small. If it prefers the rejected one, the loss is large, and the gradient pushes it the other way. Beta controls how hard the loss pushes and how far the policy may drift from the reference — a large beta keeps the policy close to the original model (a short leash), a small beta lets it move further. No reward model, no PPO loop, just pairs and a loss.`,
      examples: [
        {
          title: "DPO loss in five lines",
          code: String.raw`import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def dpo_loss(chosen, rejected, ref_chosen, ref_rejected, beta=0.1):
    gap = beta * ((chosen - ref_chosen) - (rejected - ref_rejected))
    return -math.log(sigmoid(gap))

print("prefers chosen:", round(dpo_loss(-1.0, -3.0, -2.0, -2.0, 0.5), 3))
print("prefers rejected:", round(dpo_loss(-3.0, -1.0, -2.0, -2.0, 0.5), 3))`,
          expectedOutput: "prefers chosen: 0.313\nprefers rejected: 1.313",
        },
      ],
    },
    {
      heading: "What DPO cannot fix",
      text: `DPO is only as good as the preference data. If the annotators prefer longer answers, DPO learns to be verbose. If they prefer confident-sounding answers, DPO learns to sound confident while wrong. The loss has no idea what "good" means — it only knows which of two answers a human picked.

And the reference model matters: the KL term implicit in DPO anchors the policy to the reference, so a policy trained from a weak reference cannot wander far. DPO is the cheapest way to align a model to preferences, and it is also the easiest way to bake your annotators' biases into the weights. The data is the alignment.

> Why it matters in production: DPO is how small teams do alignment without a reinforcement-learning team. The skill is not the loss — it is the preference data.`,
      examples: [
        {
          title: "Beta controls the drift",
          code: String.raw`import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

for beta in [0.1, 0.5, 1.0]:
    gap = beta * ((-1.0 - -2.0) - (-3.0 - -2.0))
    print("beta", beta, "-> loss", round(-math.log(sigmoid(gap)), 3))`,
          expectedOutput: "beta 0.1 -> loss 0.598\nbeta 0.5 -> loss 0.313\nbeta 1.0 -> loss 0.127",
        },
      ],
    },
  ],
  challenge: 
  {
    title: "Implement DPO loss on toy preference data",
    prompt: `Implement DPO. sigmoid(z) is 1 / (1 + exp(-z)). dpo_loss(chosen_logp, rejected_logp, ref_chosen_logp, ref_rejected_logp, beta=0.1) computes the log-ratio gap beta * ((chosen - ref_chosen) - (rejected - ref_rejected)) and returns -log(sigmoid(gap)). dpo_loss_batch(pairs, beta=0.1) takes a list of (chosen, rejected, ref_chosen, ref_rejected) tuples and returns the mean loss.`,
    starter: String.raw`import math


def sigmoid(z):
    """The logistic function."""
    raise NotImplementedError("sigmoid is not implemented yet")


def dpo_loss(chosen_logp, rejected_logp,
             ref_chosen_logp, ref_rejected_logp, beta=0.1):
    """DPO loss for one preference pair."""
    raise NotImplementedError("dpo_loss is not implemented yet")


def dpo_loss_batch(pairs, beta=0.1):
    """Mean DPO loss over a list of preference pairs."""
    raise NotImplementedError("dpo_loss_batch is not implemented yet")
`,
    solution: String.raw`import math


def sigmoid(z):
    """The logistic function."""
    return 1 / (1 + math.exp(-z))


def dpo_loss(chosen_logp, rejected_logp,
             ref_chosen_logp, ref_rejected_logp, beta=0.1):
    """DPO loss for one preference pair."""
    gap = beta * ((chosen_logp - ref_chosen_logp)
                  - (rejected_logp - ref_rejected_logp))
    return -math.log(sigmoid(gap))


def dpo_loss_batch(pairs, beta=0.1):
    """Mean DPO loss over a list of preference pairs."""
    if not pairs:
        return 0.0
    total = sum(dpo_loss(*p, beta=beta) for p in pairs)
    return total / len(pairs)
`,
    tests: String.raw`import math


def test_sigmoid():
    assert abs(sigmoid(0) - 0.5) < 1e-9
    assert sigmoid(10) > 0.9999
    assert sigmoid(-10) < 0.0001


def test_dpo_loss_equal():
    # Chosen and rejected equally likely: loss is -log(0.5).
    loss = dpo_loss(0.0, 0.0, 0.0, 0.0, beta=0.1)
    assert abs(loss - math.log(2)) < 1e-9


def test_dpo_loss_prefers_chosen():
    # Policy already prefers the chosen answer: low loss.
    low = dpo_loss(-1.0, -3.0, -2.0, -2.0, beta=0.5)
    # Policy prefers the rejected answer: high loss.
    high = dpo_loss(-3.0, -1.0, -2.0, -2.0, beta=0.5)
    assert low < math.log(2) < high


def test_dpo_loss_reference_cancels():
    # When the policy matches the reference, the loss is log 2
    # no matter what the reference log-probs are.
    assert abs(dpo_loss(-1.5, -1.5, -1.5, -1.5, beta=0.3) - math.log(2)) < 1e-9


def test_dpo_batch_mean():
    pairs = [
        (-1.0, -3.0, -2.0, -2.0),
        (-3.0, -1.0, -2.0, -2.0),
    ]
    losses = [dpo_loss(*p, beta=0.5) for p in pairs]
    assert abs(dpo_loss_batch(pairs, beta=0.5) - sum(losses) / 2) < 1e-9


def test_beta_scales_the_gap():
    small = dpo_loss(-1.0, -3.0, -2.0, -2.0, beta=0.1)
    big = dpo_loss(-1.0, -3.0, -2.0, -2.0, beta=1.0)
    assert big < small  # a bigger beta sharpens a correct preference

def _run_tests():
    tests = [
        ("sigmoid behaves at 0 and at the extremes", test_sigmoid),
        ("equal log-probs give loss log 2", test_dpo_loss_equal),
        ("loss is low when the chosen answer is preferred", test_dpo_loss_prefers_chosen),
        ("matching the reference cancels out", test_dpo_loss_reference_cancels),
        ("batch loss is the mean of pair losses", test_dpo_batch_mean),
        ("a bigger beta sharpens a correct preference", test_beta_scales_the_gap),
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
      "The gap is the policy's preference minus the reference's preference: (chosen - ref_chosen) - (rejected - ref_rejected), all times beta.",
      "The loss is -log(sigmoid(gap)). When the gap is zero the loss is log 2, about 0.693.",
      "Minimal fix: sigmoid returns 1/(1+exp(-z)); dpo_loss returns -log(sigmoid(beta * ((chosen-ref_chosen) - (rejected-ref_rejected)))); the batch version averages the pair losses.",
    ],
  },
  bugHunt: 
  {
    title: "The alignment that taught the opposite",
    prompt: `After a DPO run, the model preferred the rejected answers — the ones humans had ranked worse. The loss below is the suspect. Only dpo_loss is wrong.`,
    starter: String.raw`import math


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def dpo_loss(chosen_logp, rejected_logp,
             ref_chosen_logp, ref_rejected_logp, beta=0.1):
    """DPO loss for one preference pair."""
    gap = beta * ((rejected_logp - ref_rejected_logp)
                  - (chosen_logp - ref_chosen_logp))
    return -math.log(sigmoid(gap))
`,
    solution: String.raw`import math


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def dpo_loss(chosen_logp, rejected_logp,
             ref_chosen_logp, ref_rejected_logp, beta=0.1):
    """DPO loss for one preference pair."""
    gap = beta * ((chosen_logp - ref_chosen_logp)
                  - (rejected_logp - ref_rejected_logp))
    return -math.log(sigmoid(gap))
`,
    tests: String.raw`import math


def test_preferred_pair_has_low_loss():
    loss = dpo_loss(-1.0, -3.0, -2.0, -2.0, beta=0.5)
    assert loss < math.log(2)


def test_rejected_pair_has_high_loss():
    loss = dpo_loss(-3.0, -1.0, -2.0, -2.0, beta=0.5)
    assert loss > math.log(2)

def _run_tests():
    tests = [
        ("preferring the chosen answer lowers the loss", test_preferred_pair_has_low_loss),
        ("preferring the rejected answer raises the loss", test_rejected_pair_has_high_loss),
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
      "The loss should be low when the policy prefers the chosen answer. Which term is subtracted from which in the buggy gap?",
      "The buggy gap puts the rejected log-probs first, so the gradient pushes the policy toward the rejected answer — alignment in reverse.",
      "Minimal fix: the gap is (chosen - ref_chosen) minus (rejected - ref_rejected).",
    ],
  },
  quiz: [
    {
      question: "What does RLHF teach a model that supervised fine-tuning does not?",
      options: [
        "Facts",
        "Human preferences between answers, where no single right answer exists",
        "Grammar",
        "Longer answers",
      ],
      answer: 1,
      explain: "SFT imitates one good answer. RLHF learns from rankings — A is better than B — which is how you teach style, helpfulness and safety.",
    },
    {
      question: "What does DPO remove from the classic RLHF pipeline?",
      options: [
        "The preference data",
        "The separate reward model and the PPO loop — the preference becomes a loss on the policy directly",
        "The reference model",
        "The policy model",
      ],
      answer: 1,
      explain: "DPO derives the loss straight from the preference pairs. No reward model to train, no reinforcement-learning loop to stabilise.",
    },
    {
      question: "In the DPO loss, what is the reference model's job?",
      options: [
        "To generate the answers",
        "To anchor the policy: the loss compares the policy's preference against the reference's, keeping drift in check",
        "To judge the final output",
        "To provide training data",
      ],
      answer: 1,
      explain: "The gap is the policy's log-ratio minus the reference's. Without the reference term, the policy could drift arbitrarily far chasing preferences.",
    },
    {
      question: "What does a bigger beta do in DPO?",
      options: [
        "It makes training slower",
        "It strengthens the KL pull toward the reference, keeping the policy closer to the original model",
        "It adds more data",
        "It reduces the loss to zero",
      ],
      answer: 1,
      explain: "Beta is the KL coefficient: a larger beta means the same preference gap costs more deviation, so the policy stays closer to the reference. A smaller beta is a longer leash — it lets the policy move further.",
    },
    {
      question: "Your annotators systematically prefer longer answers. What does DPO learn?",
      options: [
        "Shorter answers",
        "To be verbose — DPO bakes the annotators' biases into the weights",
        "Nothing, DPO ignores length",
        "To refuse long questions",
      ],
      answer: 1,
      explain: "The loss only knows which answer was picked. If the picks encode a bias — length, confidence, flattery — the policy learns exactly that bias.",
    },
  ],
};
