import type { DayContent } from "./types";

export const day91: DayContent = {
  day: 91,
  phase: 5,
  kind: "content",
  title: "Deployment: containers, health checks, rollbacks",
  concept: "Dockerise, health checks, rollback plan",
  minutes: 80,
  sections: [
    {
      heading: "Containers: the same box everywhere",
      text: `A container packages the app with its exact dependencies — Python version, libraries, environment variables — so the box that passed tests is the box that runs in production. The Dockerfile is the recipe: a slim base image, install dependencies first (so that layer is cached), copy the code last (so a code change does not reinstall everything). Pin versions: an unpinned install that worked in January can pull a breaking release in June.`,
      examples: [
        {
          title: "A minimal Dockerfile as text",
          code: String.raw`dockerfile = """FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]"""

print(dockerfile.splitlines()[0])
print("lines:", len(dockerfile.splitlines()))`,
          expectedOutput: "FROM python:3.12-slim\nlines: 6",
        },
      ],
    },
    {
      heading: "Health checks: liveness vs readiness",
      text: `A health endpoint answers one question: is this instance safe to send traffic to? Liveness says the process is alive; readiness says it is ready — database reachable, cache reachable, model loaded. A container that reports healthy while its database is down receives traffic it cannot serve. The check must actually test the dependencies, and it must list which one failed, or the on-call engineer is debugging blind at 3am.`,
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
      ],
    },
    {
      heading: "Rollbacks: the plan you write before you need it",
      text: `Every deploy needs a rollback that takes minutes, not hours: keep the previous image tagged and ready, keep database migrations backwards-compatible (add columns before code uses them, remove them a deploy later), and define the trigger in advance — error rate above 5% for five minutes means roll back, no meeting required. A rollback decided in the middle of an incident is a rollback decided badly.`,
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
    title: "Health checks and rollback decisions",
    prompt: `Implement Deployer: health(deps) returns {'status': 'healthy'|'unhealthy', 'failed': [names of False deps]}; should_rollback(error_rate, threshold=0.05) returns True when error_rate > threshold; ready(deps, model_loaded) returns True only when health is healthy AND model_loaded is True.`,
    starter: String.raw`class Deployer:
    """Deployment checks: health, rollback, readiness.
    health(deps): deps is a dict of name -> bool. Return
    {'status': 'healthy'|'unhealthy', 'failed': [names]}.
    should_rollback(error_rate, threshold=0.05): True when the
    error rate is above the threshold.
    ready(deps, model_loaded): True only when healthy AND the
    model is loaded."""

    def health(self, deps):
        raise NotImplementedError("health is not implemented yet")

    def should_rollback(self, error_rate, threshold=0.05):
        raise NotImplementedError("should_rollback is not implemented yet")

    def ready(self, deps, model_loaded):
        raise NotImplementedError("ready is not implemented yet")
`,
    solution: String.raw`class Deployer:
    """Deployment checks: health, rollback, readiness.
    health(deps): deps is a dict of name -> bool. Return
    {'status': 'healthy'|'unhealthy', 'failed': [names]}.
    should_rollback(error_rate, threshold=0.05): True when the
    error rate is above the threshold.
    ready(deps, model_loaded): True only when healthy AND the
    model is loaded."""

    def health(self, deps):
        failed = [name for name, ok in deps.items() if not ok]
        if failed:
            return {"status": "unhealthy", "failed": failed}
        return {"status": "healthy", "failed": []}

    def should_rollback(self, error_rate, threshold=0.05):
        return error_rate > threshold

    def ready(self, deps, model_loaded):
        return self.health(deps)["status"] == "healthy" and model_loaded
`,
    tests: String.raw`def test_healthy_when_all_up():
    d = Deployer()
    assert d.health({"db": True, "cache": True}) == {"status": "healthy", "failed": []}


def test_unhealthy_lists_failures():
    d = Deployer()
    result = d.health({"db": True, "cache": False, "llm": False})
    assert result["status"] == "unhealthy"
    assert sorted(result["failed"]) == ["cache", "llm"]


def test_rollback_threshold():
    d = Deployer()
    assert d.should_rollback(0.01) is False
    assert d.should_rollback(0.12) is True
    assert d.should_rollback(0.05) is False
    assert d.should_rollback(0.06, threshold=0.10) is False


def test_ready_needs_model():
    d = Deployer()
    assert d.ready({"db": True}, True) is True
    assert d.ready({"db": True}, False) is False
    assert d.ready({"db": False}, True) is False

def _run_tests():
    tests = [
        ("healthy when all up", test_healthy_when_all_up),
        ("unhealthy lists failures", test_unhealthy_lists_failures),
        ("rollback threshold", test_rollback_threshold),
        ("ready needs model loaded", test_ready_needs_model),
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
      "health collects the names where the value is False \u2014 the status follows from whether that list is empty.",
      "should_rollback is one comparison: error_rate > threshold.",
      "Minimal fix: failed = [name for name, ok in deps.items() if not ok]; status 'unhealthy' when failed is non-empty; ready combines health with model_loaded.",
    ],
  },
  bugHunt: {
    title: "The deploy that served the old model",
    prompt: `After a deploy, the health check reported healthy — but the new model was never loaded, and the old model kept answering. Worse, when the cache went down the check still said healthy. Find the bug.`,
    starter: String.raw`class Deployer:
    def health(self, deps):
        failed = [name for name, ok in deps.items() if not ok]
        return {"status": "healthy", "failed": failed}

    def should_rollback(self, error_rate, threshold=0.05):
        return error_rate > threshold

    def ready(self, deps, model_loaded):
        return self.health(deps)["status"] == "healthy" and model_loaded
`,
    solution: String.raw`class Deployer:
    """Deployment checks: health, rollback, readiness.
    health(deps): deps is a dict of name -> bool. Return
    {'status': 'healthy'|'unhealthy', 'failed': [names]}.
    should_rollback(error_rate, threshold=0.05): True when the
    error rate is above the threshold.
    ready(deps, model_loaded): True only when healthy AND the
    model is loaded."""

    def health(self, deps):
        failed = [name for name, ok in deps.items() if not ok]
        if failed:
            return {"status": "unhealthy", "failed": failed}
        return {"status": "healthy", "failed": []}

    def should_rollback(self, error_rate, threshold=0.05):
        return error_rate > threshold

    def ready(self, deps, model_loaded):
        return self.health(deps)["status"] == "healthy" and model_loaded
`,
    tests: String.raw`def test_down_dependency_is_unhealthy():
    d = Deployer()
    result = d.health({"db": True, "cache": False})
    assert result["status"] == "unhealthy", f"got {result}"


def test_all_up_is_healthy():
    d = Deployer()
    assert d.health({"db": True})["status"] == "healthy"

def _run_tests():
    tests = [
        ("down dependency is unhealthy", test_down_dependency_is_unhealthy),
        ("all up is healthy", test_all_up_is_healthy),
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
      "The health function collects the failed dependencies. What does it do with that list?",
      "It always returns status 'healthy' no matter how many dependencies failed \u2014 the status never looks at the list.",
      "Minimal fix: return 'unhealthy' when the failed list is non-empty, 'healthy' only when it is empty.",
    ],
  },
  quiz: [
    {
      question: "Why install dependencies before copying code in a Dockerfile?",
      options: [
        "It looks tidier",
        "The dependency layer is cached, so a code change does not reinstall everything",
        "pip requires it",
        "It makes the image smaller",
      ],
      answer: 1,
      explain: "Layer caching: unchanged layers are reused. Code changes are frequent; dependency changes are not.",
    },
    {
      question: "What is the difference between liveness and readiness?",
      options: [
        "They are the same",
        "Liveness: the process is alive. Readiness: it is safe to send traffic \u2014 dependencies up, model loaded",
        "Liveness is for users",
        "Readiness is for developers",
      ],
      answer: 1,
      explain: "A live process that cannot reach its database must not receive traffic. Readiness is the traffic gate.",
    },
    {
      question: "Why must a health check list which dependency failed?",
      options: [
        "For the dashboard colours",
        "So the on-call engineer knows what to fix instead of debugging blind",
        "For compliance",
        "It is optional",
      ],
      answer: 1,
      explain: "A bare 'unhealthy' tells you something is wrong; the failed list tells you what.",
    },
    {
      question: "Why keep database migrations backwards-compatible across deploys?",
      options: [
        "It is faster",
        "So the old code still works if you roll back \u2014 a migration that breaks the old version makes rollback impossible",
        "Databases require it",
        "It saves space",
      ],
      answer: 1,
      explain: "Rollback means running old code against the new schema. If the schema breaks old code, there is no safe way back.",
    },
    {
      question: "When should the rollback decision be made?",
      options: [
        "During the incident, by whoever is awake",
        "Before the deploy, with a pre-agreed trigger like error rate above 5% for five minutes",
        "After the post-mortem",
        "Never \u2014 rollbacks are bad",
      ],
      answer: 1,
      explain: "A trigger decided in advance removes debate from the incident. Rollback is a button, not a meeting.",
    },
  ],
};
