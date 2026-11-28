import type { DayContent } from "./types";

/**
 * Day 5 — Prompting: roles, instructions, few-shot.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day05: DayContent = {
  day: 5,
  phase: 1,
  kind: "content",
  title: "Prompting: roles, instructions, few-shot",
  concept: "A prompt-template library with versioning",
  minutes: 80,
  sections: [
    {
      heading: "A prompt has three parts",
      text: `A prompt is not a magic spell. It is an interface with three parts, and each part has a job:

- **System / role** — who the model is and what it may and may not do. This is where constraints live: the output format, the tone, the refusal rules.
- **Instructions** — what to do with this specific input, in plain imperative language. One task per prompt beats a prompt that does three things.
- **Few-shot examples** — input and output pairs that show the format and the edge cases. Two good examples beat ten mediocre ones, and the examples teach the format far better than describing it does.`,
      examples: [
        {
          title: "Three parts, one message list",
          code: String.raw`messages = [
    {"role": "system", "content": "You summarise documents in three bullet points."},
    {"role": "user", "content": "Summarise this report."},
]
for m in messages:
    print(m["role"] + ":", m["content"])`,
          expectedOutput: "system: You summarise documents in three bullet points.\nuser: Summarise this report.",
        },
        {
          title: "Examples teach the format",
          code: String.raw`examples = [
    ("The cat sat.", "The cat sat."),
    ("The dog ran fast.", "The dog ran."),
]
for text, summary in examples:
    print(f"in: {text} -> out: {summary}")`,
          expectedOutput: "in: The cat sat. -> out: The cat sat.\nin: The dog ran fast. -> out: The dog ran.",
        },
      ],
    },
    {
      heading: "Why templates, and why versions",
      text: `Prompts change constantly, and a prompt that worked last week can silently change behaviour when the model behind it changes. So prompts belong in versioned templates, not in string literals scattered through the code:

- A template names its variables. Rendering with a missing variable is an error, not an empty string — a silent empty variable is a prompt that looks right and behaves wrong.
- A version bump records what changed and when. When quality drops, you can point at the version that changed and roll back to the one that worked.
- The library keeps every version. "Latest" is the default, but any version can be fetched by number, which is what makes an A/B test or a rollback possible.`,
      examples: [
        {
          title: "A missing variable is an error",
          code: String.raw`template = "Summarise this in {n} bullet points."

try:
    print(template.format())
except KeyError as e:
    print("render failed:", e)`,
          expectedOutput: "render failed: 'n'",
        },
        {
          title: "Fetch any version by number",
          code: String.raw`library = {
    1: "Summarise this document.",
    2: "Summarise this document in three bullet points.",
}
print("latest:", library[max(library)])
print("v1:", library[1])`,
          expectedOutput: "latest: Summarise this document in three bullet points.\nv1: Summarise this document.",
        },
      ],
    },
    {
      heading: "What a good prompt looks like",
      text: `Short, specific and testable. "Summarise this document" is a wish; "Summarise this document in three bullet points, each under 20 words, in plain language, and say nothing that is not in the document" is a specification. The second one can be checked, which means it can be evaluated, which means it can improve.

> Why it matters in production: prompts are the part of the system that changes most often and is reviewed least. A prompt library with versions and a render that fails loudly turns prompt changes from silent regressions into reviewable diffs.`,
      examples: [
        {
          title: "A wish versus a specification",
          code: String.raw`wish = "Summarise this document"
spec = "Summarise this document in three bullet points, each under 20 words"
print("wish:", len(wish.split()), "words")
print("spec:", len(spec.split()), "words")
print("the spec names a number:", "three" in spec)`,
          expectedOutput: "wish: 3 words\nspec: 11 words\nthe spec names a number: True",
        },
      ],
    },
  ],
  challenge: {
    title: "Build a prompt-template library with versioning",
    prompt: `Implement \`PromptTemplate\` and \`PromptLibrary\`. Rendering with a missing variable must raise \`KeyError\` — never silently substitute an empty string. \`with_version\` returns a new template at the next version and leaves the original untouched.`,
    starter: String.raw`class PromptTemplate:
    """A named prompt template with a version.

    template uses {variable} placeholders, filled by render().
    """

    def __init__(self, name, template, version=1):
        raise NotImplementedError("PromptTemplate is not implemented yet")

    def render(self, **kwargs):
        """Fill the template. Raises KeyError on a missing variable."""
        raise NotImplementedError("render is not implemented yet")

    def with_version(self, template):
        """A new template with the same name, version + 1.
        The original is unchanged."""
        raise NotImplementedError("with_version is not implemented yet")


class PromptLibrary:
    """Keeps every version of every template."""

    def __init__(self):
        raise NotImplementedError("PromptLibrary is not implemented yet")

    def add(self, template):
        """Store a template version."""
        raise NotImplementedError("add is not implemented yet")

    def get(self, name, version=None):
        """Latest version by default; a specific version by number.
        Raises KeyError for an unknown name or version."""
        raise NotImplementedError("get is not implemented yet")

    def list_versions(self, name):
        """Sorted version numbers for a template.
        Raises KeyError for an unknown name."""
        raise NotImplementedError("list_versions is not implemented yet")
`,
    solution: String.raw`class PromptTemplate:
    """A named prompt template with a version.

    template uses {variable} placeholders, filled by render().
    """

    def __init__(self, name, template, version=1):
        self.name = name
        self.template = template
        self.version = version

    def render(self, **kwargs):
        """Fill the template. Raises KeyError on a missing variable."""
        try:
            return self.template.format(**kwargs)
        except KeyError as e:
            raise KeyError(f"missing variable {e} in template '{self.name}'") from e

    def with_version(self, template):
        """A new template with the same name, version + 1.
        The original is unchanged."""
        return PromptTemplate(self.name, template, self.version + 1)


class PromptLibrary:
    """Keeps every version of every template."""

    def __init__(self):
        self._templates = {}

    def add(self, template):
        """Store a template version."""
        self._templates.setdefault(template.name, {})[template.version] = template

    def get(self, name, version=None):
        """Latest version by default; a specific version by number.
        Raises KeyError for an unknown name or version."""
        versions = self._templates.get(name)
        if not versions:
            raise KeyError(f"unknown template '{name}'")
        if version is None:
            version = max(versions)
        if version not in versions:
            raise KeyError(f"template '{name}' has no version {version}")
        return versions[version]

    def list_versions(self, name):
        """Sorted version numbers for a template.
        Raises KeyError for an unknown name."""
        if name not in self._templates:
            raise KeyError(f"unknown template '{name}'")
        return sorted(self._templates[name])
`,
    tests: String.raw`def test_render():
    t = PromptTemplate("greet", "Hello, {name}. You are a {role}.")
    assert t.render(name="Ada", role="reviewer") == "Hello, Ada. You are a reviewer."
    try:
        t.render(name="Ada")
    except KeyError:
        pass
    else:
        raise AssertionError("render should raise KeyError on a missing variable")


def test_with_version():
    t = PromptTemplate("summarise", "Summarise: {text}", version=2)
    t2 = t.with_version("Summarise in 3 bullets: {text}")
    assert t2.version == 3
    assert t2.name == "summarise"
    assert t.version == 2
    assert t.template == "Summarise: {text}"


def test_library_latest_and_specific():
    lib = PromptLibrary()
    v1 = PromptTemplate("qa", "Answer: {q}", version=1)
    v2 = v1.with_version("Answer briefly: {q}")
    lib.add(v1)
    lib.add(v2)
    assert lib.get("qa") is v2
    assert lib.get("qa", version=1) is v1
    assert lib.list_versions("qa") == [1, 2]


def test_library_unknown():
    lib = PromptLibrary()
    try:
        lib.get("missing")
    except KeyError:
        pass
    else:
        raise AssertionError("get should raise KeyError for an unknown name")
    try:
        lib.list_versions("missing")
    except KeyError:
        pass
    else:
        raise AssertionError("list_versions should raise KeyError for an unknown name")


def _run_tests():
    tests = [
        ("render fills variables, missing raises", test_render),
        ("with_version bumps without mutating", test_with_version),
        ("library latest and specific versions", test_library_latest_and_specific),
        ("library unknown name raises", test_library_unknown),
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
      "Rendering is str.format — it already raises KeyError on a missing variable. Keep that behaviour, do not swallow it.",
      "with_version builds a new PromptTemplate; it never touches self.",
      "Minimal fix: render returns self.template.format(**kwargs), re-raising KeyError with the template name; the library stores templates in a dict keyed by name, then version, and get defaults to max(version).",
    ],
  },
  bugHunt: {
    title: "The prompt that silently went blank",
    prompt: `A summarisation prompt started producing empty, generic summaries. The template and the caller look right — but the rendered prompt has a hole where a variable should be, and nothing raised. The bug is in \`render\`. Find it and fix it.`,
    starter: String.raw`from collections import defaultdict


class PromptTemplate:
    def __init__(self, name, template, version=1):
        self.name = name
        self.template = template
        self.version = version

    def render(self, **kwargs):
        return self.template.format_map(defaultdict(str, kwargs))
`,
    solution: String.raw`class PromptTemplate:
    def __init__(self, name, template, version=1):
        self.name = name
        self.template = template
        self.version = version

    def render(self, **kwargs):
        try:
            return self.template.format(**kwargs)
        except KeyError as e:
            raise KeyError(f"missing variable {e} in template '{self.name}'") from e
`,
    tests: String.raw`def test_render_ok():
    t = PromptTemplate("greet", "Hello, {name}.")
    assert t.render(name="Ada") == "Hello, Ada."


def test_missing_variable_raises():
    t = PromptTemplate("summarise", "Summarise this {document} in {n} bullets.")
    try:
        t.render(document="report")
    except KeyError:
        pass
    else:
        raise AssertionError("render should raise KeyError on a missing variable")


def test_missing_variable_is_not_empty():
    t = PromptTemplate("summarise", "Summarise this {document}.")
    rendered = None
    try:
        rendered = t.render()
    except KeyError:
        pass
    assert rendered is None, f"render must raise, not return {rendered!r}"


def _run_tests():
    tests = [
        ("render fills variables", test_render_ok),
        ("missing variable raises", test_missing_variable_raises),
        ("missing variable is never an empty string", test_missing_variable_is_not_empty),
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
      "The rendered prompt has a hole where a variable should be, and nothing raised. What fills a missing variable with an empty string?",
      "defaultdict(str) returns '' for missing keys. That is the whole bug.",
      "Minimal fix: use self.template.format(**kwargs) and let KeyError propagate.",
    ],
  },
  quiz: [
    {
      question: "What belongs in the system or role part of a prompt?",
      options: [
        "The user's question",
        "Who the model is and what it may and may not do — constraints, format, tone",
        "Few-shot examples",
        "The model's temperature setting",
      ],
      answer: 1,
      explain:
        "The role sets identity and constraints. The user message carries the task; examples show the format.",
    },
    {
      question: "Why should rendering a template with a missing variable raise an error?",
      options: [
        "Because empty strings are invalid in prompts",
        "Because a silently empty variable produces a prompt that looks right and behaves wrong",
        "Because the model charges for missing variables",
        "Because templates must be re-validated on every render",
      ],
      answer: 1,
      explain:
        "An empty substitution is invisible in the rendered prompt. Failing loudly is the only way to catch it before the call.",
    },
    {
      question: "Why version prompt templates instead of editing them in place?",
      options: [
        "Versions make prompts run faster",
        "So a quality drop can be traced to the version that changed, and rolled back",
        "Because the API requires a version number",
        "To keep the prompt library small",
      ],
      answer: 1,
      explain:
        "Prompts change constantly and models change under them. Versions turn a silent regression into a reviewable diff and a rollback.",
    },
    {
      question:
        "Your summariser worked last week and now produces vague one-line summaries. The model, the data and the code are unchanged. What do you check first?",
      options: [
        "The GPU utilisation",
        "Which prompt template version is live, and what changed in it",
        "The token limit",
        "The network latency",
      ],
      answer: 1,
      explain:
        "When everything else is unchanged, the prompt is the moving part. Version history tells you exactly what changed.",
    },
    {
      question: "What makes few-shot examples more effective than a long description of the format?",
      options: [
        "Examples use fewer tokens",
        "Examples show the format and the edge cases directly, which the model copies",
        "Descriptions are ignored by the model",
        "Examples are only needed for small models",
      ],
      answer: 1,
      explain:
        "Two good input-output pairs demonstrate the format, the tone and the edge cases far better than describing them does.",
    },
  ],
};
