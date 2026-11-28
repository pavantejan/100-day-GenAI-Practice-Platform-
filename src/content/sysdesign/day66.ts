import type { DayContent } from "../types";

/**
 * Day 66 — Monolith and modular monolith.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday66: DayContent = {
  day: 66,
  phase: 4,
  kind: "content",
  title: "Monolith and modular monolith",
  concept: "When one deployable wins",
  minutes: 80,
  sections: [
    {
      heading: "One deployable, honestly assessed",
      text: `A monolith is one deployable that does everything. It is the simplest architecture to build, test, debug and deploy: one process, one database, function calls instead of network calls, and a transaction that actually spans the whole operation. For a small team and a young product, it is usually the right choice — and the choice that ships fastest.

The monolith's failure mode is not technical, it is organisational: as the team grows, every change touches the same codebase, deploys become scary, and one team's bug takes down everyone's feature. That is when the architecture needs to change — not before.`,
      examples: [
        {
          title: "A function call beats a network call",
          code: String.raw`# Inside a monolith: a function call, microseconds, no serialisation.
# Across services: a network call, milliseconds, serialisation, retries.
print("in-process call: ~0.001ms, no failure modes")
print("network call: ~1-10ms, plus timeouts, retries, versioning")`,
          expectedOutput: "in-process call: ~0.001ms, no failure modes\nnetwork call: ~1-10ms, plus timeouts, retries, versioning",
        },
      ],
    },
    {
      heading: "The modular monolith: boundaries without the network",
      text: `A modular monolith keeps one deployable but enforces module boundaries inside it: each module owns its data, talks to other modules through a defined interface, and never reaches into another module's tables. The boundaries are the same ones a microservices split would need — which is exactly the point. When the day comes to extract a module into a service, the boundary already exists.

The rules are enforceable in code: layering (a module may only depend on the same or a deeper layer), no cycles (a cycle means the modules are really one module), and no cross-module table access. A test that checks the dependency graph on every commit is what keeps the boundaries honest.`,
      examples: [
        {
          title: "Layering: depend down, never up",
          code: String.raw`layers = ["api", "service", "domain", "infra"]
# api may depend on service, domain, infra; domain may not depend on api.
def allowed(from_layer, to_layer):
    return layers.index(to_layer) >= layers.index(from_layer)

print("api -> domain:", allowed("api", "domain"))
print("domain -> api:", allowed("domain", "api"))`,
          expectedOutput: "api -> domain: True\ndomain -> api: False",
        },
      ],
    },
    {
      heading: "When to split, and when not to",
      text: `Split when the monolith is hurting in a specific way: one team cannot deploy without another, one module needs to scale independently, or one module needs a different runtime. Do not split because microservices are fashionable, or because the diagram looks cleaner. Each split adds network calls, distributed transactions, versioning, and observability work — and a premature split pays those costs with none of the benefits.

> Why it matters in production: the interview trap is treating microservices as the default and the monolith as a failure. The right answer is the trade: one deployable wins until a named pain forces the split, and the modular monolith is how you stay ready for that day without paying for it early.`,
      examples: [
        {
          title: "A cycle means the modules are really one",
          code: String.raw`# billing -> orders -> billing: a cycle. Split them and every call
# between them becomes a network call that can deadlock.
deps = {"billing": ["orders"], "orders": ["billing"]}
print("cycle present:", "billing" in deps["orders"] and "orders" in deps["billing"])`,
          expectedOutput: "cycle present: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Module dependency checker: cycles and layering",
    prompt: `Implement \`check_modules(modules, deps, layers)\`: \`modules\` is a dict of module name -> layer name; \`deps\` is a dict of module -> list of modules it depends on; \`layers\` is the ordered list from top (api) to bottom (infra). Return a list of violation strings: \`"cycle: <module>"\` for each module that can reach itself through dependencies (including a self-dependency), and \`"layering: <from> -> <to>"\` for each dependency from a deeper layer to a shallower one (allowed only when the target layer index >= the source layer index). Sort the result; return [] when clean.`,
    starter: String.raw`def check_modules(modules, deps, layers):
    """Return sorted violation strings: cycles and layering breaks."""
    raise NotImplementedError("check_modules is not implemented yet")
`,
    solution: String.raw`def check_modules(modules, deps, layers):
    """Return sorted violation strings: cycles and layering breaks."""
    violations = []
    depth = {layer: i for i, layer in enumerate(layers)}

    def reaches(start, target):
        seen = set()
        stack = list(deps.get(start, []))
        while stack:
            node = stack.pop()
            if node == target:
                return True
            if node in seen:
                continue
            seen.add(node)
            stack.extend(deps.get(node, []))
        return False

    for module in modules:
        if reaches(module, module):
            violations.append(f"cycle: {module}")
    for source, targets in deps.items():
        for target in targets:
            if source in modules and target in modules:
                if depth[modules[target]] < depth[modules[source]]:
                    violations.append(f"layering: {source} -> {target}")
    return sorted(set(violations))
`,
    tests: String.raw`def test_clean():
    modules = {"api": "api", "svc": "service", "dom": "domain"}
    deps = {"api": ["svc"], "svc": ["dom"], "dom": []}
    layers = ["api", "service", "domain", "infra"]
    assert check_modules(modules, deps, layers) == []


def test_layering_violation():
    modules = {"api": "api", "dom": "domain"}
    deps = {"dom": ["api"]}
    layers = ["api", "service", "domain", "infra"]
    assert check_modules(modules, deps, layers) == ["layering: dom -> api"]


def test_cycle():
    modules = {"a": "service", "b": "service"}
    deps = {"a": ["b"], "b": ["a"]}
    layers = ["api", "service", "domain", "infra"]
    assert check_modules(modules, deps, layers) == ["cycle: a", "cycle: b"]


def test_self_dependency():
    modules = {"a": "service"}
    deps = {"a": ["a"]}
    layers = ["api", "service", "domain", "infra"]
    assert check_modules(modules, deps, layers) == ["cycle: a"]


def test_same_layer_allowed():
    modules = {"a": "service", "b": "service"}
    deps = {"a": ["b"]}
    layers = ["api", "service", "domain", "infra"]
    assert check_modules(modules, deps, layers) == []


def _run_tests():
    tests = [
        ("clean modules", test_clean),
        ("layering violation", test_layering_violation),
        ("cycle", test_cycle),
        ("self dependency", test_self_dependency),
        ("same layer allowed", test_same_layer_allowed),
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
      "A cycle is a reachability question: can a module reach itself by following dependencies? Depth-first search from the module, looking for the module itself.",
      "Layering compares layer indexes: a dependency is allowed only when the target's layer index is >= the source's.",
      "Minimal fix: for each module, DFS its dependency graph for a path back to itself; for each dependency edge, flag it when depth[target layer] < depth[source layer]; return the sorted unique violations.",
    ],
  },
  bugHunt: {
    title: "The cycle check that missed the self-loop",
    prompt: `A module that depended on itself passed the dependency check and shipped — then the build's topological sort looped forever. The cycle check below is the suspect. Find the bug and fix it.`,
    starter: String.raw`def check_modules(modules, deps, layers):
    violations = []
    depth = {layer: i for i, layer in enumerate(layers)}

    def reaches(start, target):
        seen = set()
        stack = list(deps.get(start, []))
        while stack:
            node = stack.pop()
            if node == target and node != start:
                return True
            if node in seen:
                continue
            seen.add(node)
            stack.extend(deps.get(node, []))
        return False

    for module in modules:
        if reaches(module, module):
            violations.append(f"cycle: {module}")
    for source, targets in deps.items():
        for target in targets:
            if source in modules and target in modules:
                if depth[modules[target]] < depth[modules[source]]:
                    violations.append(f"layering: {source} -> {target}")
    return sorted(set(violations))
`,
    solution: String.raw`def check_modules(modules, deps, layers):
    violations = []
    depth = {layer: i for i, layer in enumerate(layers)}

    def reaches(start, target):
        seen = set()
        stack = list(deps.get(start, []))
        while stack:
            node = stack.pop()
            if node == target:
                return True
            if node in seen:
                continue
            seen.add(node)
            stack.extend(deps.get(node, []))
        return False

    for module in modules:
        if reaches(module, module):
            violations.append(f"cycle: {module}")
    for source, targets in deps.items():
        for target in targets:
            if source in modules and target in modules:
                if depth[modules[target]] < depth[modules[source]]:
                    violations.append(f"layering: {source} -> {target}")
    return sorted(set(violations))
`,
    tests: String.raw`def test_self_dependency_caught():
    modules = {"a": "service"}
    deps = {"a": ["a"]}
    layers = ["api", "service", "domain", "infra"]
    assert check_modules(modules, deps, layers) == ["cycle: a"]


def test_two_module_cycle_still_caught():
    modules = {"a": "service", "b": "service"}
    deps = {"a": ["b"], "b": ["a"]}
    layers = ["api", "service", "domain", "infra"]
    assert check_modules(modules, deps, layers) == ["cycle: a", "cycle: b"]


def test_clean_still_clean():
    modules = {"a": "service", "b": "domain"}
    deps = {"a": ["b"]}
    layers = ["api", "service", "domain", "infra"]
    assert check_modules(modules, deps, layers) == []


def _run_tests():
    tests = [
        ("self dependency caught", test_self_dependency_caught),
        ("two-module cycle still caught", test_two_module_cycle_still_caught),
        ("clean still clean", test_clean_still_clean),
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
      "The search starts from the module's own dependencies. A self-dependency puts the module itself at the top of the stack \u2014 what does the buggy check do with it?",
      "The condition node == target and node != start explicitly excuses the start node, so a self-loop is never reported.",
      "Minimal fix: drop the 'and node != start' \u2014 reaching the target, including the start node itself, is a cycle.",
    ],
  },
  quiz: [
    {
      question: "What is the main advantage of a monolith for a small team?",
      options: [
        "It scales better",
        "One deployable, one database, function calls instead of network calls \u2014 it is the simplest thing that ships",
        "It never fails",
        "It needs no tests",
      ],
      answer: 1,
      explain: "A monolith removes distributed-systems problems: no network calls, no distributed transactions, one deploy. For a small team that is the fastest way to ship.",
    },
    {
      question: "What makes a monolith 'modular'?",
      options: [
        "Splitting it into services",
        "Enforced module boundaries inside one deployable \u2014 each module owns its data and talks through a defined interface",
        "Using many databases",
        "Deploying it often",
      ],
      answer: 1,
      explain: "A modular monolith keeps one deployable but enforces the same boundaries a split would need, so extraction later is a move, not a rewrite.",
    },
    {
      question: "Two modules depend on each other. What does that mean?",
      options: [
        "They are well integrated",
        "They form a cycle, so they are really one module \u2014 splitting them would make every call a network call",
        "They are layered correctly",
        "They should share a database",
      ],
      answer: 1,
      explain: "A cycle means neither module can exist without the other. Split them and the cycle becomes network calls that can deadlock; merge them or break the cycle first.",
    },
    {
      question: "A domain module depends on the API layer. What rule does that break?",
      options: [
        "No rule \u2014 any direction is fine",
        "Layering: dependencies may only go to the same or a deeper layer, never up to a shallower one",
        "The cycle rule",
        "The ownership rule",
      ],
      answer: 1,
      explain: "Layers go one way: api depends on service, service on domain, domain on infra. A domain module reaching up to the API layer inverts the dependency and couples the core to the edge.",
    },
    {
      question: "When should a monolith be split into microservices?",
      options: [
        "At the start, because microservices are the default",
        "When a named pain forces it \u2014 teams blocking each other, one module needing independent scale \u2014 not because it is fashionable",
        "When the codebase reaches 10,000 lines",
        "Never",
      ],
      answer: 1,
      explain: "Each split adds network calls, distributed transactions and versioning. Split for a specific pain, and let the modular monolith's boundaries make the split cheap when it comes.",
    },
  ],
};
