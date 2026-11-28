import type { DayContent } from "../types";

/**
 * Day 55 — Disaster recovery.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday55: DayContent = {
  day: 55,
  phase: 3,
  kind: "content",
  title: "Disaster recovery",
  concept: "RPO and RTO, backups, failover drills",
  minutes: 80,
  sections: [
    {
      heading: "Two numbers define recovery",
      text: `Disaster recovery is two numbers and a drill. RPO — recovery point objective — is how much data you can afford to lose, measured in time: a backup every hour means an RPO of one hour, because the worst case is losing the hour since the last backup. RTO — recovery time objective — is how long you can afford to be down: the time to detect, restore, verify, and switch traffic.

Both are business numbers, not engineering ones. The business says 'we can lose 15 minutes of orders and be down for an hour'; engineering builds the backup schedule and the restore runbook that meets them.`,
      examples: [
        {
          title: "RPO comes from the backup interval",
          code: String.raw`backup_every_minutes = 60
print("RPO: at most", backup_every_minutes, "minutes of data lost")
backup_every_minutes = 15
print("tighter schedule, RPO:", backup_every_minutes, "minutes")`,
          expectedOutput: "RPO: at most 60 minutes of data lost\ntighter schedule, RPO: 15 minutes",
        },
        {
          title: "RTO is detect plus restore plus verify",
          code: String.raw`detect = 5
restore = 25
verify = 10
print("RTO:", detect + restore + verify, "minutes")`,
          expectedOutput: "RTO: 40 minutes",
        },
      ],
    },
    {
      heading: "Backups that have never been restored are wishes",
      text: `A backup is only as good as its last restore test. The failure modes are boring and common: the backup job silently stopped three weeks ago, the backup is corrupt, the restore needs a credential nobody has, the data restores but the indexes take six hours to rebuild. The only defence is a scheduled restore drill — restore to a scratch environment, time it, and check the data — and a runbook that a tired person can follow at 3am.

Failover drills are the same idea for the live system: switch traffic to the standby, watch it take the load, switch back. A failover that has never been practised will take four times as long as the plan says, in front of the whole company.`,
      examples: [
        {
          title: "Restore time is data divided by speed, plus verification",
          code: String.raw`data_gb = 500
restore_gb_per_min = 20
verify_minutes = 15
restore_minutes = data_gb / restore_gb_per_min + verify_minutes
print("restore takes:", restore_minutes, "minutes")`,
          expectedOutput: "restore takes: 40.0 minutes",
        },
      ],
    },
    {
      heading: "Active-passive vs active-active",
      text: `Active-passive keeps a standby region idle, receiving replicated data, ready to take over. It is cheaper and simpler, but the failover takes minutes and the standby's health is only proven by drills. Active-active serves traffic from both regions all the time — failover is a traffic shift, not a cold start — but it needs conflict resolution for writes that land in both places, which is Day 56.

> Why it matters in production: the interview answer is not 'we have backups' — it is the RPO, the RTO, the last drill date, and what the drill found. A recovery plan without a drill date is a hope with a filename.`,
      examples: [
        {
          title: "Does the plan meet the objectives?",
          code: String.raw`rpo_minutes, rto_minutes = 15, 60
plan_rpo, plan_rto = 60, 45
print("RPO met:", plan_rpo <= rpo_minutes)
print("RTO met:", plan_rto <= rto_minutes)`,
          expectedOutput: "RPO met: False\nRTO met: True",
        },
      ],
    },
  ],
  challenge: {
    title: "RPO/RTO calculator and SLO check",
    prompt: `Implement \`rpo_minutes(backup_interval_minutes)\` returning the interval (the worst case data loss); \`rto_minutes(data_gb, restore_gb_per_min, verify_minutes)\` returning \`data_gb / restore_gb_per_min + verify_minutes\`, rounded to 1 decimal; \`meets_objectives(rpo, rto, target_rpo, target_rto)\` returning a dict \`{"rpo_ok": bool, "rto_ok": bool, "meets": bool}\` where each \`_ok\` is \`actual <= target\` and \`meets\` is both.`,
    starter: String.raw`def rpo_minutes(backup_interval_minutes):
    """Worst-case data loss: the backup interval itself."""
    raise NotImplementedError("rpo_minutes is not implemented yet")


def rto_minutes(data_gb, restore_gb_per_min, verify_minutes):
    """Restore time: data / restore speed + verification, 1 decimal."""
    raise NotImplementedError("rto_minutes is not implemented yet")


def meets_objectives(rpo, rto, target_rpo, target_rto):
    """{"rpo_ok": bool, "rto_ok": bool, "meets": bool}."""
    raise NotImplementedError("meets_objectives is not implemented yet")
`,
    solution: String.raw`def rpo_minutes(backup_interval_minutes):
    """Worst-case data loss: the backup interval itself."""
    return backup_interval_minutes


def rto_minutes(data_gb, restore_gb_per_min, verify_minutes):
    """Restore time: data / restore speed + verification, 1 decimal."""
    return round(data_gb / restore_gb_per_min + verify_minutes, 1)


def meets_objectives(rpo, rto, target_rpo, target_rto):
    """{"rpo_ok": bool, "rto_ok": bool, "meets": bool}."""
    rpo_ok = rpo <= target_rpo
    rto_ok = rto <= target_rto
    return {"rpo_ok": rpo_ok, "rto_ok": rto_ok, "meets": rpo_ok and rto_ok}
`,
    tests: String.raw`def test_rpo_is_interval():
    assert rpo_minutes(60) == 60
    assert rpo_minutes(15) == 15


def test_rto_math():
    assert rto_minutes(500, 20, 15) == 40.0
    assert rto_minutes(100, 10, 5) == 15.0


def test_meets_both():
    assert meets_objectives(15, 45, 15, 60) == {
        "rpo_ok": True, "rto_ok": True, "meets": True}


def test_rpo_missed():
    result = meets_objectives(60, 45, 15, 60)
    assert result == {"rpo_ok": False, "rto_ok": True, "meets": False}


def test_both_missed():
    result = meets_objectives(60, 90, 15, 60)
    assert result["meets"] is False
    assert result["rpo_ok"] is False
    assert result["rto_ok"] is False


def _run_tests():
    tests = [
        ("RPO is the interval", test_rpo_is_interval),
        ("RTO math", test_rto_math),
        ("meets both", test_meets_both),
        ("RPO missed", test_rpo_missed),
        ("both missed", test_both_missed),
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
      "RPO is the worst case: if the crash happens just before the next backup, you lose the whole interval since the last one.",
      "RTO is three parts \u2014 detection, restore, verification \u2014 and this function computes the restore-plus-verify part from the data size and the restore speed.",
      "Minimal fix: rpo returns the interval; rto returns round(data_gb / restore_gb_per_min + verify_minutes, 1); each _ok is actual <= target and meets is both.",
    ],
  },
  bugHunt: {
    title: "The recovery plan that forgot verification",
    prompt: `A restore drill 'passed' in 25 minutes — and then the service took another 15 minutes to verify before it could serve traffic, blowing the RTO. The \`rto_minutes\` below is the suspect: it forgets a whole phase. Find the bug and fix it.`,
    starter: String.raw`def rto_minutes(data_gb, restore_gb_per_min, verify_minutes):
    return round(data_gb / restore_gb_per_min, 1)
`,
    solution: String.raw`def rto_minutes(data_gb, restore_gb_per_min, verify_minutes):
    return round(data_gb / restore_gb_per_min + verify_minutes, 1)
`,
    tests: String.raw`def test_verify_time_counts():
    assert rto_minutes(500, 20, 15) == 40.0


def test_no_verify_still_works():
    assert rto_minutes(100, 10, 0) == 10.0


def _run_tests():
    tests = [
        ("verification time counts", test_verify_time_counts),
        ("no verification still works", test_no_verify_still_works),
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
      "The plan says 25 minutes, the drill took 40. Which phase is missing from the calculation?",
      "Restore time is data divided by restore speed \u2014 plus the verification step before traffic can switch back.",
      "Minimal fix: add verify_minutes to the restore time before rounding.",
    ],
  },
  quiz: [
    {
      question: "Backups run every hour. What is the RPO?",
      options: [
        "One hour \u2014 the worst case is losing the hour since the last backup",
        "Zero \u2014 backups never lose data",
        "One day",
        "It depends on the restore speed",
      ],
      answer: 0,
      explain: "RPO is the worst-case data loss. If the crash happens just before the next backup, the whole hour since the last backup is gone.",
    },
    {
      question: "What is the RTO?",
      options: [
        "How much data you can lose",
        "How long you can afford to be down: detect, restore, verify, switch traffic",
        "How often backups run",
        "How big the backup is",
      ],
      answer: 1,
      explain: "RTO is the downtime budget. It includes every phase of recovery, and verification is the phase teams most often forget.",
    },
    {
      question: "Why must backups be restore-tested on a schedule?",
      options: [
        "To save disk space",
        "Because a backup that has never been restored may be corrupt, incomplete, or unrestorable \u2014 and you only find out during the incident",
        "To compress them",
        "To satisfy auditors only",
      ],
      answer: 1,
      explain: "Silent backup failures are common: the job stopped, the data is corrupt, a credential is missing. A drill finds that on a quiet Tuesday, not during the outage.",
    },
    {
      question: "What is the difference between active-passive and active-active?",
      options: [
        "Active-passive has no standby",
        "Active-passive keeps an idle standby that takes over on failover; active-active serves traffic from both regions all the time",
        "Active-active is cheaper",
        "There is no difference",
      ],
      answer: 1,
      explain: "Active-passive failover is a cold start of traffic in the standby; active-active failover is a traffic shift, but it needs conflict resolution for writes in both regions.",
    },
    {
      question: "A restore takes 25 minutes and verification takes 15. The RTO is 30 minutes. Does the plan meet it?",
      options: [
        "Yes \u2014 restore is under 30",
        "No \u2014 25 + 15 = 40 minutes, over the RTO",
        "Yes \u2014 verification does not count",
        "It depends on the RPO",
      ],
      answer: 1,
      explain: "RTO covers the whole recovery, verification included. 40 minutes beats a 30-minute objective \u2014 the plan needs a faster restore or a shorter verification.",
    },
  ],
};
