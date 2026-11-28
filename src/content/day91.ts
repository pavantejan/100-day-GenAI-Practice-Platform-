import type { DayContent } from "./types";

/**
 * Day 91 — Kubernetes for GenAI: deployments, scaling, multi-tenancy.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 * Manifests are plain Python dicts and the cluster is a simulator —
 * no kubernetes client is imported anywhere.
 */
export const day91: DayContent = {
  day: 91,
  phase: 5,
  kind: "content",
  title: "Kubernetes for GenAI: deployments, scaling, multi-tenancy",
  concept: "Deploy on K8s: health checks, rollbacks, tenancy",
  minutes: 80,
  sections: [
    {
      heading: "Manifests are data: the desired state",
      text: `Kubernetes does not run commands — it reads manifests, plain data that describes the desired state, and works until reality matches. A Deployment says "run 3 replicas of image rag-api:v2"; a Service says "give those replicas one stable address"; a Namespace says "these resources belong to tenant A". You declare the state; the control plane reconciles.

For a GenAI service the manifest carries three things that matter more than anywhere else: the image tag (the model version is in the tag — rag-api:v2 must mean exactly one model), resource requests and limits (a model that grabs all the GPU memory starves its neighbours), and the health probes (liveness and readiness, below). A manifest without limits is a noisy-neighbour incident waiting for traffic.`,
      examples: [
        {
          title: "A Deployment, as data",
          code: String.raw`deployment = {
    "name": "rag-api",
    "image": "rag-api:v2",
    "replicas": 3,
    "namespace": "tenant-a",
}
print(deployment["name"], "runs", deployment["replicas"], "replicas")
print("image:", deployment["image"])
print("tenant:", deployment["namespace"])`,
          expectedOutput: "rag-api runs 3 replicas\nimage: rag-api:v2\ntenant: tenant-a",
        },
        {
          title: "Limits keep one tenant from starving the rest",
          code: String.raw`limits = {"cpu": "2", "memory": "4Gi", "gpu": "1"}
print("cpu limit:", limits["cpu"])
print("gpu limit:", limits["gpu"])`,
          expectedOutput: "cpu limit: 2\ngpu limit: 1",
        },
      ],
    },
    {
      heading: "Health checks: liveness vs readiness",
      text: `A health endpoint answers one question: is this instance safe to send traffic to? Kubernetes asks it in two ways. **Liveness** says the process is alive — if it fails, Kubernetes restarts the container. **Readiness** says the instance is ready — database reachable, cache reachable, model loaded — and if it fails, Kubernetes stops sending traffic but does not restart anything. A container that reports ready while its model is still loading receives traffic it cannot serve.

The check must actually test the dependencies, and it must list which one failed, or the on-call engineer is debugging blind at 3am. For a GenAI service, readiness must include "model loaded": a pod that is alive, connected, and still downloading weights is not ready.`,
      examples: [
        {
          title: "Health check over dependencies",
          code: String.raw`def health_check(deps):
    failed = [name for name, ok in deps.items() if not ok]
    if failed:
        return {"status": "unhealthy", "failed": failed}
    return {"status": "healthy", "failed": []}

print(health_check({"db": True, "cache": True}))
print(health_check({"db": True, "cache": False}))`,
          expectedOutput: "{'status': 'healthy', 'failed': []}\n{'status': 'unhealthy', 'failed': ['cache']}",
        },
        {
          title: "Ready means healthy AND the model is loaded",
          code: String.raw`def ready(deps, model_loaded):
    healthy = all(deps.values())
    return healthy and model_loaded

print("ready?", ready({"db": True}, True))
print("ready?", ready({"db": True}, False))`,
          expectedOutput: "ready? True\nready? False",
        },
      ],
    },
    {
      heading: "Rolling updates, rollbacks and tenancy",
      text: `A rolling update replaces pods one at a time: new pod comes up, passes readiness, takes traffic, old pod drains. If the new image is bad — error rate above 5% for five minutes — the rollback restores the previous revision. Kubernetes keeps the revision history, so rollback is a command, not a rebuild. The trigger is decided before the deploy, not during the incident.

Multi-tenancy is the same idea at the tenant level: each tenant gets a namespace, resource quotas that cap what it can consume, and network policies that keep its traffic separate. A tenant that spikes cannot take the cluster down for everyone else, and one tenant's pods can never read another tenant's data. The quota is the contract; the namespace is the boundary.

> Why it matters in production: Kubernetes turns deployment from a script you run into a state you declare. The manifest, the probes and the revision history are what make a bad model version a five-minute rollback instead of a five-hour incident — and the quotas are what keep one tenant's spike from becoming everyone's outage.`,
      examples: [
        {
          title: "Error rate above threshold means roll back",
          code: String.raw`def should_rollback(error_rate, threshold=0.05):
    return error_rate > threshold

print("rollback?", should_rollback(0.01))
print("rollback?", should_rollback(0.12))`,
          expectedOutput: "rollback? False\nrollback? True",
        },
      ],
    },
  ],
  challenge: {
    title: "Simulate a Kubernetes cluster: deploy, health, rollout, rollback",
    prompt: `Implement the \`Cluster\` simulator. \`deploy(name, image, replicas, namespace="default")\` creates a deployment with a revision history starting at revision 1. \`set_health(name, ready)\` marks all pods of a deployment ready or not. \`healthy_replicas(name)\` returns the replica count when ready, else 0. \`rollout(name, new_image)\` appends a revision and switches the image — but only when the deployment is currently healthy; it raises RuntimeError otherwise. \`rollback(name)\` restores the previous revision's image and drops the bad revision; it raises RuntimeError when there is no previous revision. \`quota_ok(namespace, used, limit)\` is a module function returning True when used <= limit.`,
    starter: String.raw`class Cluster:
    """A tiny Kubernetes simulator. Deployments are dicts with
    image, replicas, namespace, ready flag and a revision
    history of images. No real cluster is involved."""

    def __init__(self):
        self.deployments = {}

    def deploy(self, name, image, replicas, namespace="default"):
        raise NotImplementedError("deploy is not implemented yet")

    def set_health(self, name, ready):
        raise NotImplementedError("set_health is not implemented yet")

    def healthy_replicas(self, name):
        raise NotImplementedError("healthy_replicas is not implemented yet")

    def rollout(self, name, new_image):
        raise NotImplementedError("rollout is not implemented yet")

    def rollback(self, name):
        raise NotImplementedError("rollback is not implemented yet")


def quota_ok(namespace, used, limit):
    """True when a namespace's usage is within its quota."""
    raise NotImplementedError("quota_ok is not implemented yet")
`,
    solution: String.raw`class Cluster:
    """A tiny Kubernetes simulator. Deployments are dicts with
    image, replicas, namespace, ready flag and a revision
    history of images. No real cluster is involved."""

    def __init__(self):
        self.deployments = {}

    def deploy(self, name, image, replicas, namespace="default"):
        self.deployments[name] = {
            "image": image,
            "replicas": replicas,
            "namespace": namespace,
            "ready": False,
            "revisions": [image],
        }

    def set_health(self, name, ready):
        self.deployments[name]["ready"] = ready

    def healthy_replicas(self, name):
        dep = self.deployments[name]
        return dep["replicas"] if dep["ready"] else 0

    def rollout(self, name, new_image):
        dep = self.deployments[name]
        if not dep["ready"]:
            raise RuntimeError("cannot roll out: deployment is not healthy")
        dep["revisions"].append(new_image)
        dep["image"] = new_image

    def rollback(self, name):
        dep = self.deployments[name]
        if len(dep["revisions"]) < 2:
            raise RuntimeError("nothing to roll back to")
        dep["revisions"].pop()
        dep["image"] = dep["revisions"][-1]


def quota_ok(namespace, used, limit):
    """True when a namespace's usage is within its quota."""
    return used <= limit
`,
    tests: String.raw`def test_deploy_and_health():
    cluster = Cluster()
    cluster.deploy("rag-api", "rag-api:v1", 3, namespace="tenant-a")
    assert cluster.healthy_replicas("rag-api") == 0
    cluster.set_health("rag-api", True)
    assert cluster.healthy_replicas("rag-api") == 3
    assert cluster.deployments["rag-api"]["namespace"] == "tenant-a"


def test_rollout_needs_health():
    cluster = Cluster()
    cluster.deploy("rag-api", "rag-api:v1", 3)
    try:
        cluster.rollout("rag-api", "rag-api:v2")
    except RuntimeError:
        pass
    else:
        raise AssertionError("rollout on an unhealthy deployment should raise")
    cluster.set_health("rag-api", True)
    cluster.rollout("rag-api", "rag-api:v2")
    assert cluster.deployments["rag-api"]["image"] == "rag-api:v2"


def test_rollback_restores_previous():
    cluster = Cluster()
    cluster.deploy("rag-api", "rag-api:v1", 3)
    cluster.set_health("rag-api", True)
    cluster.rollout("rag-api", "rag-api:v2")
    cluster.rollout("rag-api", "rag-api:v3")
    cluster.rollback("rag-api")
    assert cluster.deployments["rag-api"]["image"] == "rag-api:v2"
    cluster.rollback("rag-api")
    assert cluster.deployments["rag-api"]["image"] == "rag-api:v1"


def test_rollback_with_no_history_raises():
    cluster = Cluster()
    cluster.deploy("rag-api", "rag-api:v1", 3)
    try:
        cluster.rollback("rag-api")
    except RuntimeError:
        return
    raise AssertionError("rollback with one revision should raise")


def test_quota():
    assert quota_ok("tenant-a", 8, 10) is True
    assert quota_ok("tenant-a", 10, 10) is True
    assert quota_ok("tenant-a", 11, 10) is False


def _run_tests():
    tests = [
        ("deploy and health", test_deploy_and_health),
        ("rollout needs a healthy deployment", test_rollout_needs_health),
        ("rollback restores the previous image", test_rollback_restores_previous),
        ("rollback with no history raises", test_rollback_with_no_history_raises),
        ("quota caps a namespace", test_quota),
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
      "Keep a revisions list per deployment: deploy starts it with the first image, rollout appends, rollback pops.",
      "rollout must refuse when the deployment is not ready — a bad image must never replace a healthy one.",
      "Minimal fix: healthy_replicas returns replicas only when ready; rollout appends the new image and switches; rollback pops the last revision and restores the one before it.",
    ],
  },
  bugHunt: {
    title: "The rollback that rolled forward",
    prompt: `A bad model version went out, the team hit rollback — and the bad version stayed. The revision history looks right, but the running image never changes back. Only \`rollback\` is wrong.`,
    starter: String.raw`class Cluster:
    def __init__(self):
        self.deployments = {}

    def deploy(self, name, image, replicas, namespace="default"):
        self.deployments[name] = {
            "image": image,
            "replicas": replicas,
            "namespace": namespace,
            "ready": False,
            "revisions": [image],
        }

    def set_health(self, name, ready):
        self.deployments[name]["ready"] = ready

    def rollout(self, name, new_image):
        dep = self.deployments[name]
        if not dep["ready"]:
            raise RuntimeError("cannot roll out: deployment is not healthy")
        dep["revisions"].append(new_image)
        dep["image"] = new_image

    def rollback(self, name):
        dep = self.deployments[name]
        if len(dep["revisions"]) < 2:
            raise RuntimeError("nothing to roll back to")
        dep["image"] = dep["revisions"][-1]
`,
    solution: String.raw`class Cluster:
    def __init__(self):
        self.deployments = {}

    def deploy(self, name, image, replicas, namespace="default"):
        self.deployments[name] = {
            "image": image,
            "replicas": replicas,
            "namespace": namespace,
            "ready": False,
            "revisions": [image],
        }

    def set_health(self, name, ready):
        self.deployments[name]["ready"] = ready

    def rollout(self, name, new_image):
        dep = self.deployments[name]
        if not dep["ready"]:
            raise RuntimeError("cannot roll out: deployment is not healthy")
        dep["revisions"].append(new_image)
        dep["image"] = new_image

    def rollback(self, name):
        dep = self.deployments[name]
        if len(dep["revisions"]) < 2:
            raise RuntimeError("nothing to roll back to")
        dep["revisions"].pop()
        dep["image"] = dep["revisions"][-1]
`,
    tests: String.raw`def test_rollback_restores_previous_image():
    cluster = Cluster()
    cluster.deploy("rag-api", "rag-api:v1", 3)
    cluster.set_health("rag-api", True)
    cluster.rollout("rag-api", "rag-api:v2")
    cluster.rollback("rag-api")
    assert cluster.deployments["rag-api"]["image"] == "rag-api:v1"


def test_two_rollbacks_walk_back():
    cluster = Cluster()
    cluster.deploy("rag-api", "rag-api:v1", 3)
    cluster.set_health("rag-api", True)
    cluster.rollout("rag-api", "rag-api:v2")
    cluster.rollout("rag-api", "rag-api:v3")
    cluster.rollback("rag-api")
    assert cluster.deployments["rag-api"]["image"] == "rag-api:v2"
    cluster.rollback("rag-api")
    assert cluster.deployments["rag-api"]["image"] == "rag-api:v1"


def test_rollback_with_no_history_raises():
    cluster = Cluster()
    cluster.deploy("rag-api", "rag-api:v1", 3)
    try:
        cluster.rollback("rag-api")
    except RuntimeError:
        return
    raise AssertionError("rollback with one revision should raise")


def _run_tests():
    tests = [
        ("rollback restores the previous image", test_rollback_restores_previous_image),
        ("two rollbacks walk back", test_two_rollbacks_walk_back),
        ("rollback with no history raises", test_rollback_with_no_history_raises),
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
      "rollback sets the image to revisions[-1] — but after a rollout, what is revisions[-1]?",
      "The last revision IS the bad image. Restoring it changes nothing — the rollback rolls forward.",
      "Minimal fix: pop the last revision first, then set the image to the new last revision.",
    ],
  },
  quiz: [
    {
      question: "What does a Kubernetes Deployment describe?",
      options: [
        "A command to run once",
        "The desired state: image, replica count, namespace — the control plane reconciles reality to match it",
        "A log file",
        "A database schema",
      ],
      answer: 1,
      explain: "Kubernetes reads manifests as desired state and works until the cluster matches. You declare; it reconciles.",
    },
    {
      question: "What is the difference between liveness and readiness?",
      options: [
        "They are the same",
        "Liveness: the process is alive, restart it if not. Readiness: it is safe to send traffic — dependencies up, model loaded",
        "Liveness is for users",
        "Readiness is for developers",
      ],
      answer: 1,
      explain: "A live process that cannot reach its database must not receive traffic. Readiness is the traffic gate; liveness is the restart gate.",
    },
    {
      question: "Why must readiness include 'model loaded' for a GenAI service?",
      options: [
        "Models load slowly",
        "A pod that is alive and connected but still downloading weights would receive traffic it cannot serve",
        "It makes deploys faster",
        "Kubernetes requires it",
      ],
      answer: 1,
      explain: "Alive is not ready. A pod still loading its model must stay out of the load balancer until it can actually answer.",
    },
    {
      question: "How does a rollback work in Kubernetes?",
      options: [
        "Rebuild the old image from scratch",
        "Restore the previous revision from the kept revision history — a command, not a rebuild",
        "Delete the deployment and recreate it",
        "Restart all the pods",
      ],
      answer: 1,
      explain: "The revision history keeps the old images. Rollback pops the bad revision and restores the previous one.",
    },
    {
      question: "What do namespaces and resource quotas give a multi-tenant cluster?",
      options: [
        "Faster deploys",
        "Isolation: each tenant's usage is capped, so one tenant's spike cannot take the cluster down for everyone else",
        "Cheaper storage",
        "More replicas",
      ],
      answer: 1,
      explain: "The namespace is the boundary and the quota is the contract. Without them, one tenant's spike is everyone's outage.",
    },
  ],
};
