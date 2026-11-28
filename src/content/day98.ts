import type { DayContent } from "./types";

export const day98: DayContent = {
  day: 98,
  phase: 5,
  kind: "capstone",
  title: "Capstone 5 — GenAI platform in a box",
  concept: "Deployed service, auth, cache, observability, cost dashboard",
  minutes: 80,
  brief: `# Capstone 5 — GenAI Platform in a Box (build)

Build and deploy a production GenAI service that pulls together the whole phase: a FastAPI-style service with lifespan and middleware, per-user auth with retrieval filtering, a Redis-style cache with single-flight protection, a background job queue for indexing, structured logging with a latency dashboard, a model router with a cost dashboard, and a CI pipeline whose eval gate blocks deploys on regression.

Acceptance: the service is live at a public URL; auth is enforced and cross-user retrieval is proven impossible; cache, queue and dashboards are demonstrably working; the eval gate blocks a deliberately regressed deploy.`,
  sections: [
    {
      heading: "What to build",
      text: `# Capstone 5 — GenAI Platform in a Box (build)

Build and deploy a production GenAI service that pulls together the whole phase: a FastAPI-style service with lifespan and middleware, per-user auth with retrieval filtering, a Redis-style cache with single-flight protection, a background job queue for indexing, structured logging with a latency dashboard, a model router with a cost dashboard, and a CI pipeline whose eval gate blocks deploys on regression.

Acceptance: the service is live at a public URL; auth is enforced and cross-user retrieval is proven impossible; cache, queue and dashboards are demonstrably working; the eval gate blocks a deliberately regressed deploy.

Start from the architecture document (Day 96): components, data model, acceptance criteria. Build in topological order — database and cache first, then the API and the worker, then the dashboards and the pipeline. Each piece is one you already built in isolation this phase; the capstone is wiring them together into one deployed service.`,
      examples: [
        {
          title: "Capstone checklist tracker",
          code: String.raw`checklist = [
    ("service live at a URL", True),
    ("auth enforced", True),
    ("per-user filtering proven", False),
    ("cache working", True),
    ("cost dashboard live", False),
]
done = sum(1 for _, ok in checklist if ok)
print(f"capstone progress: {done}/{len(checklist)}")
for name, ok in checklist:
    print(("done: " if ok else "todo: ") + name)`,
          expectedOutput: "capstone progress: 3/5\ndone: service live at a URL\ndone: auth enforced\ntodo: per-user filtering proven\ndone: cache working\ntodo: cost dashboard live",
        },
      ],
    },
    {
      heading: "Milestones",
      text: `Milestone 1: the service runs locally with lifespan, middleware and auth, and per-user retrieval filtering is proven by test (Day 89's test, run against the real service). Milestone 2: cache with single-flight and the background indexing queue are live, with the latency dashboard showing real numbers. Milestone 3: the cost dashboard and the CI eval gate work — prove the gate by deliberately regressing a prompt and watching the pipeline block the deploy. Milestone 4: deploy to a public URL and run the full acceptance checklist against it.`,
      examples: [
      ],
    },
    {
      heading: "What to deliver",
      text: `A live URL, a repository with the service, the pipeline and the eval suite, and a filled-in acceptance checklist with evidence for each item (a test run, a dashboard screenshot, a blocked deploy log). Day 99 finishes the architecture document and records the demo — today is the build; keep the evidence as you go, because a checklist tick without evidence is a claim, not a proof.`,
      examples: [
      ],
    },
  ],
};
