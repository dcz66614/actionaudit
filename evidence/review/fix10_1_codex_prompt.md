Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.

You are implementing fix group fix10-1 of the T013 fix-10 round. Read first: 05_code_review/REVIEW_REPORT_R10.md sections 5.1 (E-01) and 5.2 (E-02), and the coordinator repro evidence/review/repro-r10-coordinator.test.ts (tests E-01a, E-01b, E-02 must turn green; controls C1-C6 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r10.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline is 9 failed / 6 passed.

Coordinator ruling (fix-10 general principle): the scope of every universal/completeness statement must match the range the finding actually cites, and dropped observations count as observations.

## Fix E-01 (P1): recorded-split "first trading day" statement must count dropped observations

In src/core/split-audit.ts, checkSplitWindow builds the SPLIT.ACTION_RECORD evidence with the sentence "The first trading day on or after the ex-date in the price data is {post[0].date}" (post = surviving rows). When a price row dated in [exDate, post[0].date) was dropped before the audit (currency conflict or bad numeric), the supplied price data does contain an earlier observation, so the sentence is falsifiable from the input.

Fix:
1. Add a helper in split-audit.ts, e.g. gapDroppedPriceRows(dropped, exDate, firstSurvivingDate), over the AffectingDroppedRow[] already passed to checkSplitWindow. It returns two sets of price-role dropped rows:
   - definite: certain === true, entry.reliableDate, entry.date defined and exDate <= entry.date < firstSurvivingDate.
   - possible: price-role rows not in definite and not reliably excluded from the gap: (reliableDate with date in the gap but certain === false) or (!reliableDate). Rows reliably dated outside the gap are excluded.
2. In checkSplitWindow, when post[0] exists:
   - No gap rows: keep the current sentence byte-identical.
   - Definite rows: replace with "The first surviving usable price row on or after the ex-date is {post[0].date}. Dropped price data dated {dates} ({identities}) falls between the ex-date and that row, so the first trading day in the supplied price data cannot be proven from the surviving rows." Dates sorted, identities via droppedRowIdentity(entry) (role:fileName:row). Singular/plural agreement for the verb (falls/fall) by count.
   - Possible rows only: "The first surviving usable price row on or after the ex-date is {post[0].date}. Dropped price data with unknown attribution ({identities}) may fall between the ex-date and that row, so the first trading day in the supplied price data cannot be proven from the surviving rows."
   - Both sets: combine both clauses in one replacement (definite clause first, then the possible clause).
   Add the gap rows' refs ({file: entry.file, row: entry.row}) to the ACTION_RECORD rowRefs after the action ref.
3. Recorded-hypothesis text (src/core/evidence.ts splitRecordHypothesisText): the clause ", first observed on trading day {firstObservedDate}" must be qualified the same way when gap dropped price rows exist between the ex-date and firstObservedDate. buildRecordedHypothesis in split-audit.ts already computes affectingDroppedRows for the check; reuse that result (compute it once into a variable), derive the gap sets with the same helper (exDate = record.exDate, firstSurvivingDate = current.date), and carry them on the SplitHypothesis object as a new optional field, e.g. gapDroppedPrices?: readonly { date?: string; identity: string; certain: boolean }[] (definite entries certain=true with date; possible entries certain=false). In splitRecordHypothesisText, when firstObservedDate !== eventDate and gapDroppedPrices is non-empty, use ", first observed in the surviving price rows on trading day {firstObservedDate}; dropped price data dated {dates} ({identities}) falls between the ex-date and that row" (possible-only variant: "dropped price data with unknown attribution ({identities}) may fall between the ex-date and that row"). When no gap rows, keep the current text byte-identical. Do not change the merged-hypothesis text (splitNoRecordHypothesisText observedNote) in this group.

Both repro variants must pass: currency-conflict drop (E-01a) and bad-numeric drop (E-01b, code INVALID_NUMBER or similar from validation — the row is a certain price drop with reliable date 2026-03-10).

## Fix E-02 (P1): joint-interval completeness fallback must use joint scope

In src/core/distribution-audit.ts, the missingEvidence unknown-category sentence uses hasUnknownDistribution (this ex-date's own actions only), while the conclusion already uses clusterHasUnknown. When a sibling ex-date in the same observation interval has an unknown_cash_distribution, this finding's missingEvidence falls through to "The distribution inputs and semantics declarations are complete." even though the same finding's hypothesis cites the sibling unknown allocation — self-contradictory.

Fix: make the unknown-category missingEvidence cluster-scoped. Compute, per cluster event, the unknown_cash_distribution rows (amount rows plus missing-amount rows of that event's unknownCoverage). Then:
- If this ex-date has unknown rows: keep the existing sentence exactly: "The type of the unknown cash distribution is undeclared."
- For each sibling ex-date (exDate !== this ex-date) with unknown rows, push: "An unknown cash distribution on ex-date {date} ({identities}) shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed." Identities via rowIdentities over that event's unknown rows.
- The completeness fallback (distributionCompletenessText) stays as is; with the sibling sentence present it no longer triggers for these findings.

Do not change the sibling proven-negative path: a sibling FIELD_SEMANTICS_CONTRADICTION with complete inputs may still carry the completeness sentence (R10 control C2 / section 4 ruling — the inputs are complete, they contradict the declaration, and INTERVAL_JOINT negates the theory explicitly).

## Regression tests

Create tests/unit/fix10-regressions.test.ts (fix10-1 portion; more will be appended in fix10-2). Cover at least:
- E-01: recorded split via Worker with ex-date row dropped for bad numeric => ACTION_RECORD names the dropped row identity (prices:prices.csv:5), uses surviving/usable wording, conclusion INDETERMINATE. Currency-conflict variant => same qualification. Clean control (no drop) => original "first trading day on or after the ex-date in the price data is ..." sentence unchanged. Core-API variant: checkSplitEvent with a certain dropped price row dated in the gap (construct DroppedRow directly, reliable fields true) => qualified ACTION_RECORD. Recorded-hypothesis text: Worker conflict variant => hypothesis contains "first observed in the surviving price rows on trading day 2026-03-11" and the dropped identity.
- E-02: joint interval, own cash 2026-03-10 + sibling unknown 2026-03-11 => 03-10 finding missingEvidence names 2026-03-11 and the sibling row identity, no completeness claim; 03-11 finding keeps the own unknown sentence. Non-joint unknown control => own sentence only, no sibling sentence. Sibling proven-negative control (C2 shape) => INTERVAL_JOINT negates 2026-03-11 and no unknown sibling sentence appears.

Model the tests on evidence/review/repro-r10-coordinator.test.ts helpers (workerReport / price / action / coreReport) and tests/unit/fix9-regressions.test.ts style. Do not weaken or rewrite any existing assertion. If an existing test fails because it locked the old E-01/E-02 behavior, stop and report it instead of editing the assertion.

## Gates (run all, report exit codes and counts)

export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
1. npx vitest run --config evidence/review/vitest.repro-r10.config.ts (expect E-01a/E-01b/E-02 green, E-03/E-03b/E-04/X-01/X-02/X-03 still red, C1-C6 green: 6 failed / 9 passed)
2. npm run typecheck
3. npm test
4. npm run build
5. npm run verify:fixtures
6. npm run test:e2e
7. node scripts/verify-privacy.mjs

Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ (spec originals) and do not change AA fixture expectations. In your final message, list every file you changed, the repro result, and each gate's exit code and test counts.
