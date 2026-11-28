import type { DayContent } from "../types";

/**
 * GenAI Interview Day 72 — Kubernetes for GenAI.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday72: DayContent = {
  day: 72,
  phase: 4,
  kind: "content",
  title: "Kubernetes for GenAI",
  concept: "Deployments, scaling, tenancy",
  minutes: 80,
  sections: [
    {
      heading: "The question, and the model answer",
      text: `The interviewer asks: "How would you deploy a GenAI service on Kubernetes?" The model answer starts with what the service is: a stateless API in front of a model, and the model is the hard part.

The API runs as a Deployment: multiple replicas behind a Service, a health check that proves the model is loaded before traffic arrives, and a rolling update so a new model version replaces the old one without downtime. The model itself runs in the pod — either baked into the image or loaded from shared storage at startup — because a pod that cannot load its model is a pod that should never receive traffic.

Scaling has two axes. Horizontal Pod Autoscaling adds replicas when GPU utilisation or queue depth rises, and the Cluster Autoscaler adds GPU nodes when the pods do not fit. The numbers matter: a pod takes minutes to start when it must load a multi-gigabyte model, so scaling must start early — on queue depth, not on latency — or the traffic spike is over before the new pods are ready.`,
      examples: [
        {
          title: "A pod must load its model first",
          code: String.raw`print("readiness: model loaded, not just HTTP 200")`,
          expectedOutput: "readiness: model loaded, not just HTTP 200",
        },
        {
          title: "Scale on queue depth, not latency",
          code: String.raw`print("model pods start in minutes — scale early")`,
          expectedOutput: "model pods start in minutes \u2014 scale early",
        },
      ],
    },
    {
      heading: "Follow-ups: GPUs, tenancy, and rollbacks",
      text: `The first follow-up is GPUs: "How do you schedule them?" GPU nodes are tainted so only GPU workloads land on them, pods request whole GPUs, and the model server pins one model per GPU — sharing a GPU between two models means sharing its memory, and the KV cache is what pays for it. Node affinity keeps the model close to its cache and its data.

The second follow-up is tenancy: "Two teams share the cluster — how do you isolate them?" Namespaces per team, resource quotas per namespace, and network policies that stop one team's pods talking to another's. A team that can burst without a quota is a team that can starve every other team on the cluster.

The third follow-up is the rollback: "A new model version answers worse. What happens?" The Deployment rolls back to the previous ReplicaSet — one command, no rebuild — because the old image and the old model are still there. The trigger is the eval: a canary that serves a slice of traffic, scored against the eval set, and rolled back automatically when the score drops.`,
      examples: [
        {
          title: "GPU nodes are tainted",
          code: String.raw`print("only GPU workloads land on GPU nodes")`,
          expectedOutput: "only GPU workloads land on GPU nodes",
        },
      ],
    },
    {
      heading: "Common wrong answers",
      text: `The common wrong answers treat the model like any other container. "Scale on CPU" — a GenAI service is GPU-bound, and CPU scaling adds pods that wait on the same GPUs. "Health check the HTTP endpoint" — an endpoint that answers 200 while the model is still loading is a health check that lies; readiness must prove the model is loaded. "Deploy the model like a web app" — a web app starts in seconds, a model pod starts in minutes, and every scaling and rollout decision has to account for that.

Another trap: "Kubernetes solves the cost problem." It does not; it solves the deployment problem. GPU nodes are the expensive part, and an autoscaler that scales up fast and down slowly is a bill that grows in one direction. The model answer names the scale-down delay and the GPU node pool as cost decisions, not afterthoughts.

> Why it matters in production: Kubernetes is where GenAI services live once they outgrow one machine. Deployments, health checks, GPU scheduling, quotas and rollbacks — the same primitives as any service, with model loading time as the difference that changes every decision.`,
      examples: [
        {
          title: "Rollback is one command",
          code: String.raw`print("previous ReplicaSet is still there")`,
          expectedOutput: "previous ReplicaSet is still there",
        },
      ],
    },
  ],
  challenge: {
    title: "Replicas for a GenAI service",
    prompt: `Implement \`k8s_replicas(qps, per_pod_qps, min_replicas=1)\`. Return the number of pods needed for \`qps\`, rounding up, and never fewer than \`min_replicas\` — a service with zero pods serves nobody, even at zero traffic.

TIMEBOX: 10 minutes. Self-grade: 1000 qps at 300 per pod is 4 pods, and 100 qps is still 1 pod, not 0.`,
    starter: String.raw`import math


def k8s_replicas(qps, per_pod_qps, min_replicas=1):
    """Return the pods needed for qps, rounded up,
    never fewer than min_replicas."""
    raise NotImplementedError("k8s_replicas is not implemented yet")
`,
    solution: String.raw`import math


def k8s_replicas(qps, per_pod_qps, min_replicas=1):
    """Return the pods needed for qps, rounded up,
    never fewer than min_replicas."""
    needed = math.ceil(qps / per_pod_qps) if qps > 0 else 0
    return max(min_replicas, needed)
`,
    tests: String.raw`def test_rounds_up():
    assert k8s_replicas(1000, 300) == 4


def test_exact_fit():
    assert k8s_replicas(900, 300) == 3


def test_min_replicas():
    assert k8s_replicas(100, 300) == 1
    assert k8s_replicas(0, 300) == 1


def test_custom_min():
    assert k8s_replicas(100, 300, min_replicas=3) == 3
    assert k8s_replicas(2000, 300, min_replicas=3) == 7


def _run_tests():
    tests = [
        ("rounds up", test_rounds_up),
        ("exact fit", test_exact_fit),
        ("minimum replicas", test_min_replicas),
        ("custom minimum", test_custom_min)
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
      "Compute the pods by rounding up, then take the larger of that and min_replicas.",
      "Zero traffic needs zero pods by the maths — but the minimum still applies, so use max().",
      "Minimal fix: needed = math.ceil(qps / per_pod_qps) if qps > 0 else 0; return max(min_replicas, needed).",
    ],
  },
  bugHunt: {
    title: "The service that scales to zero",
    prompt: `This replica calculator drives an autoscaler, but the service keeps scaling to zero pods at quiet times and serving nobody. The tests below pin down the behaviour. Find the bug and fix it — the minimum is ignored.`,
    starter: String.raw`import math


def k8s_replicas(qps, per_pod_qps, min_replicas=1):
    if qps <= 0:
        return 0
    return math.ceil(qps / per_pod_qps)
`,
    solution: String.raw`import math


def k8s_replicas(qps, per_pod_qps, min_replicas=1):
    needed = math.ceil(qps / per_pod_qps) if qps > 0 else 0
    return max(min_replicas, needed)
`,
    tests: String.raw`def test_min_replicas():
    assert k8s_replicas(100, 300) == 1
    assert k8s_replicas(0, 300) == 1


def test_rounds_up():
    assert k8s_replicas(1000, 300) == 4


def test_custom_min():
    assert k8s_replicas(100, 300, min_replicas=3) == 3


def _run_tests():
    tests = [
        ("minimum replicas", test_min_replicas),
        ("rounds up", test_rounds_up),
        ("custom minimum", test_custom_min)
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
      "At zero traffic the buggy code returns 0 pods. What should a service with zero pods do for the next request?",
      "The minimum exists so the service always has pods. The buggy code never applies it.",
      "Minimal fix: return max(min_replicas, needed) instead of the raw ceiling.",
    ],
  },
  quiz: [
    {
      question: "What must a GenAI readiness check prove?",
      options: [
        "The HTTP endpoint answers 200",
        "The model is loaded — an endpoint that answers while the model loads is a health check that lies",
        "The pod exists",
        "The CPU is idle",
      ],
      answer: 1,
      explain: "Readiness must prove the model is loaded before traffic arrives. A 200 from an unloaded pod sends users to a pod that cannot answer.",
    },
    {
      question: "What should autoscaling trigger on for a GenAI service?",
      options: [
        "CPU utilisation",
        "GPU utilisation or queue depth — scaling must start early, because a model pod takes minutes to start",
        "Latency after the spike",
        "Memory usage",
      ],
      answer: 1,
      explain: "A pod takes minutes to load a multi-gigabyte model. Scaling on latency starts too late; the spike is over before the pods are ready.",
    },
    {
      question: "How do you keep GPU nodes for GPU work?",
      options: [
        "Trust teams to behave",
        "Taint GPU nodes so only GPU workloads land on them, and pods request whole GPUs",
        "Use bigger nodes",
        "Share GPUs freely",
      ],
      answer: 1,
      explain: "Sharing a GPU between two models means sharing its memory, and the KV cache pays for it. One model per GPU, tainted nodes.",
    },
    {
      question: "How do two teams share a cluster safely?",
      options: [
        "They share everything",
        "Namespaces per team, resource quotas per namespace, and network policies between them",
        "Separate clusters always",
        "First come, first served",
      ],
      answer: 1,
      explain: "A team that can burst without a quota can starve every other team. Quotas and network policies are the isolation.",
    },
    {
      question: "A new model version answers worse. What happens?",
      options: [
        "Rebuild everything",
        "Roll back to the previous ReplicaSet — one command — triggered by the canary eval score dropping",
        "Keep it and hope",
        "Restart the pods",
      ],
      answer: 1,
      explain: "The old image and model are still there. A canary serving a slice of traffic, scored on the eval set, rolls back automatically.",
    },
  ],
};
