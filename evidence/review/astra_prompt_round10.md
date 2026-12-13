This is an authorized defensive code review of our own open-source project ActionAudit before publication. It is a read-only local analysis of the source code in this workspace. The goal is to find correctness and disclosure issues so we can fix them before release. Do not build any harmful tooling and do not touch any live system. Reproduction means a local behavioral test script that runs the library functions with crafted in-memory inputs. Please review the code as an independent reviewer.

## Context

ActionAudit is an offline audit tool that checks corporate-action data (splits, distributions, session aggregation) for consistency. It produces findings with four statuses: CONFIRMED, SUSPECTED_ANOMALY, INDETERMINATE, CONSISTENT. Core principle: never state a conclusion stronger than the inputs can prove; when a currency basis, amount, or attribution is unproven, downgrade the conclusion and name the missing evidence.

You are doing round 10, a targeted re-review. The reviewed commit is 116c193. Two fix commits are in scope: ea917e1 (fix9-1: gate row-set completeness) and 40b9ae4 (fix9-2: disclosure self-consistency).

Read these files first:
- 05_code_review/REVIEW_REPORT_R9.md (round 9 findings F-01 to F-06, severities, triggers, expected behavior)
- 05_code_review/FIX9_REPORT.md (what fix-9 claims to have done, regression locations, deviations in section 5)
- 00_control/BUILD_LOG.md last two sections (fix-9 rulings and merge record)
- docs/DATA_DICTIONARY.md currency basis contract section
- src/core/split-audit.ts, src/core/distribution-audit.ts, src/core/audit.ts, src/core/evidence.ts, src/core/session-audit.ts, src/core/validate.ts
- tests/unit/repro-r9-coordinator.test.ts (14 migrated items), tests/unit/fix9-regressions.test.ts (27 items)

## What to check

### 1. Per-item verdicts (7 items)
For each of F-01, F-02, F-03, F-04, F-05, F-06 from the round 9 report, plus K-03 (the round 9 PARTIAL: formula provability across the whole contract), give a verdict: FIXED, PARTIALLY_FIXED, or NOT_FIXED. Each verdict needs code evidence (file:line) and the regression test location that covers it. Judge each item on its original trigger and on the whole contract surface it claims to cover.

### 2. Gate row-set completeness matrix (main focus this round)
For every formula, ratio, and median computation point, check whether the currency gate row-set covers every row that participates in the computation. Points to cover at minimum:
- merged split-hypothesis interior rows (rows between the first and last anchor)
- recorded split anchor windows (pre and post median sets)
- Worker channel CURRENCY_CONFLICT dropped rows: a certain currency-conflict drop inside the window should downgrade the conclusion and name the dropped row; a bad-numeric drop must not shift the event date (control case)
- split-factor stripping in distribution intervals (known split factor divided out of the observed multiplier)
- distribution interval joint checks (multi-event products)
- session aggregation (daily vs intraday sums)
For each point, construct a scenario where an interior row or a dropped row carries a currency anomaly (undeclared currency, or a different declared currency) and verify the conclusion downgrades and the row is named. Report any computation point whose gate set is smaller than its participating row set.

### 3. Disclosure self-consistency spot checks
- The all-undeclared common-basis assumption must appear in report limitations exactly when the audit actually relied on it. Check the reliance boundary: a finding that relies on the assumption and has non-empty missingEvidence does not get a separate assumption sentence (FIX9 report section 5, deviation 3). Is that boundary self-consistent, or can a report rely on the assumption while neither limitations nor the finding discloses it?
- The completeness fallback sentence in missingEvidence ("inputs are complete" style wording) must appear only under its stated conditions. Find its exact appearance conditions in code and test the boundaries.
- TOTAL amounts must be gated by real component dependency: an undeclared ROC or unknown-category currency must not void a TOTAL amount that does not depend on it.
- Zero-amount currency invariance: a zero amount row must not participate in the currency basis.
- The literal label "price row(s)" retained for plural price rows (FIX9 report section 5, deviation 2): judge whether this is acceptable wording or a defect, and at what severity.
- Same-finding evidence consistency: scan findings where two evidence items could contradict each other (for example a proven negative contradiction next to a currency-gated comparison).
- Conclusion conservativeness: no scenario may produce CONFIRMED or CONSISTENT when an input needed for that conclusion is unproven.

### 4. Regression spot checks
- AA-01 to AA-08 fixtures still produce their exact expected conclusion sets.
- The 14 migrated repro-r9 items still pass (run the tests).
- Deterministic serialization: running the same audit twice gives byte-identical report output (apart from an injected timestamp).
- Performance gates still have real proving power (row-count assertions plus a planted-anomaly finding assertion), not just a timer.

## Output format

1. A per-item verdict table: ID, verdict, code evidence (file:line), regression location.
2. New findings, numbered E-01, E-02, ... Each with: severity P0 (wrong strong conclusion), P1 (evidence overstates what inputs prove, or a gate misses participating rows), P2 (conservative-direction error or disclosure gap), P3 (wording); file:line; trigger inputs; expected behavior with the spec section it comes from (cite PROJECT_BOOK sections as referenced in the round 9 report); and a local behavioral test description that reproduces it.
3. An overall assessment: P0 and P1 counts, and whether the candidate can enter release freeze (P0 and P1 must both be zero).

Run the existing tests to ground your claims. If you write probe tests, keep them read-only with respect to product source: add them under evidence/review/ only, or describe them precisely enough to reproduce.
