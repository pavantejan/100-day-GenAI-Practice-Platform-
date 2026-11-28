import type { DayContent } from "../types";

/**
 * Day 78 — Capstone 4 — microservices migration plan.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday78: DayContent = {
  day: 78,
  phase: 4,
  kind: "capstone",
  title: "Capstone 4 \u2014 microservices migration plan",
  concept: "Migration plan for a monolith, design doc",
  minutes: 80,
  brief: `Capstone 4 — microservices migration plan: take a monolith and plan its migration to microservices, as a design doc with a sequenced plan. The migration must keep the system running throughout, split on real boundaries, and name the risks. Portfolio artifact #4.

Acceptance criteria: the design doc follows the five-step method (requirements, API, data, scale, trade-offs); the plan sequences the extraction with a strangler-fig approach, one service at a time; each extracted service has an owner, a versioned API and its own data; the rollback for each step is named; the plan is finished and presentable.`,
  sections: [
    {
      heading: "What you are building today",
      text: `Capstone 4 is a microservices migration plan: take a monolith and plan its migration to microservices, as a design doc with a sequenced plan. The migration must keep the system running throughout, split on real boundaries, and name the risks. This is portfolio artifact #4 — the one that shows you can plan a migration, not just describe an architecture.

Today is the design day. The doc is the deliverable: requirements, API, data, scale, trade-offs — the method from Day 76 — applied to a migration. The plan itself uses the strangler-fig approach: new traffic goes to the new service, the monolith shrinks one seam at a time, and nothing is big-bang.

Acceptance criteria, written as tests that must pass: the design doc follows the five-step method (requirements, API, data, scale, trade-offs); the plan sequences the extraction with a strangler-fig approach, one service at a time; each extracted service has an owner, a versioned API and its own data; the rollback for each step is named; the plan is finished and presentable.`,
      examples: [
        {
          title: "The strangler fig, in one picture",
          code: String.raw`steps = ["route new traffic to the new service",
         "move the reads, then the writes",
         "dual-write while both live",
         "switch reads, verify, delete the old path"]
for i, s in enumerate(steps, 1):
    print(f"{i}. {s}")
print("the monolith shrinks one seam at a time — nothing is big-bang")`,
          expectedOutput: "1. route new traffic to the new service\n2. move the reads, then the writes\n3. dual-write while both live\n4. switch reads, verify, delete the old path\nthe monolith shrinks one seam at a time \u2014 nothing is big-bang",
        },
      ],
    },
    {
      heading: "Milestones for today",
      text: `Work in this order, and do not skip ahead — each milestone is a working artifact, not a half-written file.

1. **Requirements.** What hurts in the monolith today — name the pain concretely: which teams block each other, which module needs independent scale, what the deploy cadence costs. No pain, no migration.
2. **Boundaries.** Map the modules and their dependencies with the checker from Day 66. The first service to extract is the one with the cleanest boundary and the least coupling — usually the one with no cycles and the fewest cross-module calls.
3. **Sequencing.** One service at a time, strangler-fig order, with the data migration per service: expand then contract, dual-write, verify, switch. Each step names its owner, its versioned API, and its rollback.
4. **Risks and trade-offs.** Distributed transactions where the monolith had one, versioning, observability across services, and the cost of the migration itself. Name what gets worse, not only what gets better.

Stop at the end of milestone 4 with a design doc and a sequenced plan that covers the first three extractions in detail. The cutover plan and the finished doc are tomorrow.`,
      examples: [],
    },
    {
      heading: "What to deliver by the end of the day",
      text: `A design doc (five steps, with numbers) and a sequenced migration plan covering the first three extractions: boundary, owner, API version, data migration, and rollback for each. Do not plan all ten services today — three done well beats ten sketched, and the pattern repeats.`,
      examples: [],
    },
  ],
};
