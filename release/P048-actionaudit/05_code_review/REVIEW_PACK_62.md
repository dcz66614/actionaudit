## evidence/review/fix10_1_codex_output.txt (part 4/4)
SHA-256: e348346a7daf665ac98e4a9742a15f9ed0ad62de135f9035ec35add4d270c2aa
Bytes: 295383
Lines: 4932
Part: 4/4, lines 4776-4932

````text
4776| v24.22.1
4777| 8.71 4.86 3.45 15/627 17
4778| 
4779|  succeeded in 38034ms:
4780| 
4781| > actionaudit@0.1.0 test
4782| > vitest run
4783| 
4784| 
4785|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-fix10
4786| 
4787| 
4788|  Test Files  52 passed (52)
4789|       Tests  565 passed (565)
4790|    Start at  08:51:41
4791|    Duration  36.81s (tests 80%, import 15%, worker 3%, transform 2%)
4792| 
4793|     Isolate  52 workers spawned · ~587ms startup each (spawn + environment, per file)
4794|              at least ~14.67s faster with isolate: false — reuses workers across files instead of one per file
4795| 
4796| 
4797| exec
4798| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4799| export ACTIONAUDIT_E2E_HOME="$PWD/perf-home"
4800| export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--require=$PWD/local-home.cjs"
4801| npm run test:e2e' in /home/hatch/workspace/p048-establishment-fix10/.fix10-e2e.agM7uq
4802| exec
4803| /bin/bash -lc 'git status --short --untracked-files=normal && git diff --check && cmp src/core/split-audit.ts .fix10-e2e.agM7uq/src/core/split-audit.ts && cmp src/core/evidence.ts .fix10-e2e.agM7uq/src/core/evidence.ts && cmp src/core/distribution-audit.ts .fix10-e2e.agM7uq/src/core/distribution-audit.ts && cmp dist/assets/audit.worker-Domvz7Z4.js .fix10-e2e.agM7uq/dist/assets/audit.worker-Domvz7Z4.js' in /home/hatch/workspace/p048-establishment-fix10
4804|  succeeded in 245ms:
4805|  M src/core/distribution-audit.ts
4806|  M src/core/evidence.ts
4807|  M src/core/split-audit.ts
4808| ?? .fix10-e2e.agM7uq/
4809| ?? 05_code_review/FIX10_PROGRESS.md
4810| ?? evidence/review/fix10_1_codex_output.txt
4811| ?? evidence/review/fix10_1_codex_prompt.md
4812| ?? evidence/review/fix10_2_codex_prompt.md
4813| ?? tests/unit/fix10-regressions.test.ts
4814| ?? tests/unit/zz-probe.test.ts
4815| 
4816| codex
4817| All 565 unit tests passed on retry, including the 10 new regressions. Playwright is running against the production build in a disposable copy inside the repository so its generated screenshots and logs stay separate from the tracked evidence.
4818|  succeeded in 77274ms:
4819| 
4820| > actionaudit@0.1.0 test:e2e
4821| > playwright test
4822| 
4823| [WebServer] (node:62060) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
4824| [WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
4825| [WebServer] (node:62073) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
4826| [WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
4827| 
4828| Running 18 tests using 1 worker
4829| 
4830| (node:62096) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
4831| (Use `node --trace-warnings ...` to show where the warning was created)
4832|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (2.4s)
4833|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (1.6s)
4834|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (2.4s)
4835|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (2.4s)
4836|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.7s)
4837|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (2.0s)
4838|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (2.7s)
4839|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (1.7s)
4840|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (4.3s)
4841|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (2.4s)
4842|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.8s)
4843|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (2.0s)
4844|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.8s)
4845|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (2.5s)
4846| (node:62473) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
4847| (Use `node --trace-warnings ...` to show where the warning was created)
4848|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (6.9s)
4849|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (24.5s)
4850|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.8s)
4851| (node:62642) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
4852| (Use `node --trace-warnings ...` to show where the warning was created)
4853|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (299ms)
4854| 
4855|   18 passed (1.2m)
4856| 
4857| exec
4858| /bin/bash -lc 'cat .fix10-e2e.agM7uq/evidence/test_logs/T012-perf.txt && rm -r -- .fix10-e2e.agM7uq && git diff --check && git status --short && git diff --name-only' in /home/hatch/workspace/p048-establishment-fix10
4859|  succeeded in 191ms:
4860| T012 performance measurements (click Run -> results rendered, min of 3 attempts)
4861| 50000 daily rows attempt 1: 1708 ms (loadavg 7.62 5.22 3.66)
4862| 50000 daily rows attempt 2: 1427 ms (loadavg 7.33 5.20 3.66)
4863| 50000 daily rows attempt 3: 1669 ms (loadavg 7.33 5.20 3.66)
4864| 50000 daily rows: min 1427 ms of [1708, 1427, 1669] (limit 5000 ms) -> PASS
4865| 250000 intraday rows attempt 1: 7126 ms (loadavg 7.10 5.22 3.69)
4866| 250000 intraday rows attempt 2: 6481 ms (loadavg 6.69 5.17 3.68)
4867| 250000 intraday rows attempt 3: 6173 ms (loadavg 6.12 5.10 3.67)
4868| 250000 intraday rows: min 6173 ms of [7126, 6481, 6173] (limit 8000 ms) -> PASS
4869|  M src/core/distribution-audit.ts
4870|  M src/core/evidence.ts
4871|  M src/core/split-audit.ts
4872| ?? 05_code_review/FIX10_PROGRESS.md
4873| ?? evidence/review/fix10_1_codex_output.txt
4874| ?? evidence/review/fix10_1_codex_prompt.md
4875| ?? evidence/review/fix10_2_codex_prompt.md
4876| ?? tests/unit/fix10-regressions.test.ts
4877| ?? tests/unit/zz-probe.test.ts
4878| src/core/distribution-audit.ts
4879| src/core/evidence.ts
4880| src/core/split-audit.ts
4881| 
4882| codex
4883| Implemented fix10-1 for E-01 and E-02. Recorded split evidence and hypotheses now qualify the first observed date when dropped price rows fall or may fall in the gap. Joint distribution findings now cite sibling unknown distributions by ex-date and row identity.
4884| 
4885| The coordinator repro moved from **9 failed, 6 passed** to **6 failed, 9 passed**. E-01a, E-01b, E-02, and controls C1–C6 passed. The six expected failures were E-03, E-03b, E-04, X-01, X-02, and X-03.
4886| 
4887| | Gate | Exit code | Result |
4888| |---|---:|---|
4889| | Coordinator repro | 1 | 9 passed, 6 expected failures |
4890| | `npm run typecheck` | 0 | No type errors |
4891| | `npm test` | 0 | 565 passed across 52 files, including 10 new regressions |
4892| | `npm run build` | 0 | 42 modules transformed |
4893| | `npm run verify:fixtures` | 0 | 53 checks passed, including all 8 AA oracle comparisons |
4894| | `npm run test:e2e` | 0 | 18 passed |
4895| | `node scripts/verify-privacy.mjs` | 0 | 11 checks passed across 27 files |
4896| 
4897| The initial sandboxed unit and fixture runs exited 1 with 24 test failures and 8 check failures, respectively. The sandbox blocked Python oracle subprocesses, and one unit test timed out. Both gates passed on retry. Playwright ran in a disposable copy inside the repository to preserve tracked evidence.
4898| 
4899| Changed files
4900| 
4901| - [src/core/split-audit.ts](/home/hatch/workspace/p048-establishment-fix10/src/core/split-audit.ts)
4902| - [src/core/evidence.ts](/home/hatch/workspace/p048-establishment-fix10/src/core/evidence.ts)
4903| - [src/core/distribution-audit.ts](/home/hatch/workspace/p048-establishment-fix10/src/core/distribution-audit.ts)
4904| - [tests/unit/fix10-regressions.test.ts](/home/hatch/workspace/p048-establishment-fix10/tests/unit/fix10-regressions.test.ts)
4905| 
4906| The changes are uncommitted for review.
4907| tokens used
4908| 95,531
4909| Implemented fix10-1 for E-01 and E-02. Recorded split evidence and hypotheses now qualify the first observed date when dropped price rows fall or may fall in the gap. Joint distribution findings now cite sibling unknown distributions by ex-date and row identity.
4910| 
4911| The coordinator repro moved from **9 failed, 6 passed** to **6 failed, 9 passed**. E-01a, E-01b, E-02, and controls C1–C6 passed. The six expected failures were E-03, E-03b, E-04, X-01, X-02, and X-03.
4912| 
4913| | Gate | Exit code | Result |
4914| |---|---:|---|
4915| | Coordinator repro | 1 | 9 passed, 6 expected failures |
4916| | `npm run typecheck` | 0 | No type errors |
4917| | `npm test` | 0 | 565 passed across 52 files, including 10 new regressions |
4918| | `npm run build` | 0 | 42 modules transformed |
4919| | `npm run verify:fixtures` | 0 | 53 checks passed, including all 8 AA oracle comparisons |
4920| | `npm run test:e2e` | 0 | 18 passed |
4921| | `node scripts/verify-privacy.mjs` | 0 | 11 checks passed across 27 files |
4922| 
4923| The initial sandboxed unit and fixture runs exited 1 with 24 test failures and 8 check failures, respectively. The sandbox blocked Python oracle subprocesses, and one unit test timed out. Both gates passed on retry. Playwright ran in a disposable copy inside the repository to preserve tracked evidence.
4924| 
4925| Changed files
4926| 
4927| - [src/core/split-audit.ts](/home/hatch/workspace/p048-establishment-fix10/src/core/split-audit.ts)
4928| - [src/core/evidence.ts](/home/hatch/workspace/p048-establishment-fix10/src/core/evidence.ts)
4929| - [src/core/distribution-audit.ts](/home/hatch/workspace/p048-establishment-fix10/src/core/distribution-audit.ts)
4930| - [tests/unit/fix10-regressions.test.ts](/home/hatch/workspace/p048-establishment-fix10/tests/unit/fix10-regressions.test.ts)
4931| 
4932| The changes are uncommitted for review.
````

## evidence/review/fix10_1_codex_prompt.md
SHA-256: 628267dbec275fa25cfa813eb2cd8853a8468dbaf5bcccaea813a9e57bfb4801
Bytes: 8863
Lines: 55

````text
0001| Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.
0002| 
0003| You are implementing fix group fix10-1 of the T013 fix-10 round. Read first: 05_code_review/REVIEW_REPORT_R10.md sections 5.1 (E-01) and 5.2 (E-02), and the coordinator repro evidence/review/repro-r10-coordinator.test.ts (tests E-01a, E-01b, E-02 must turn green; controls C1-C6 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r10.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline is 9 failed / 6 passed.
0004| 
0005| Coordinator ruling (fix-10 general principle): the scope of every universal/completeness statement must match the range the finding actually cites, and dropped observations count as observations.
0006| 
0007| ## Fix E-01 (P1): recorded-split "first trading day" statement must count dropped observations
0008| 
0009| In src/core/split-audit.ts, checkSplitWindow builds the SPLIT.ACTION_RECORD evidence with the sentence "The first trading day on or after the ex-date in the price data is {post[0].date}" (post = surviving rows). When a price row dated in [exDate, post[0].date) was dropped before the audit (currency conflict or bad numeric), the supplied price data does contain an earlier observation, so the sentence is falsifiable from the input.
0010| 
0011| Fix:
0012| 1. Add a helper in split-audit.ts, e.g. gapDroppedPriceRows(dropped, exDate, firstSurvivingDate), over the AffectingDroppedRow[] already passed to checkSplitWindow. It returns two sets of price-role dropped rows:
0013|    - definite: certain === true, entry.reliableDate, entry.date defined and exDate <= entry.date < firstSurvivingDate.
0014|    - possible: price-role rows not in definite and not reliably excluded from the gap: (reliableDate with date in the gap but certain === false) or (!reliableDate). Rows reliably dated outside the gap are excluded.
0015| 2. In checkSplitWindow, when post[0] exists:
0016|    - No gap rows: keep the current sentence byte-identical.
0017|    - Definite rows: replace with "The first surviving usable price row on or after the ex-date is {post[0].date}. Dropped price data dated {dates} ({identities}) falls between the ex-date and that row, so the first trading day in the supplied price data cannot be proven from the surviving rows." Dates sorted, identities via droppedRowIdentity(entry) (role:fileName:row). Singular/plural agreement for the verb (falls/fall) by count.
0018|    - Possible rows only: "The first surviving usable price row on or after the ex-date is {post[0].date}. Dropped price data with unknown attribution ({identities}) may fall between the ex-date and that row, so the first trading day in the supplied price data cannot be proven from the surviving rows."
0019|    - Both sets: combine both clauses in one replacement (definite clause first, then the possible clause).
0020|    Add the gap rows' refs ({file: entry.file, row: entry.row}) to the ACTION_RECORD rowRefs after the action ref.
0021| 3. Recorded-hypothesis text (src/core/evidence.ts splitRecordHypothesisText): the clause ", first observed on trading day {firstObservedDate}" must be qualified the same way when gap dropped price rows exist between the ex-date and firstObservedDate. buildRecordedHypothesis in split-audit.ts already computes affectingDroppedRows for the check; reuse that result (compute it once into a variable), derive the gap sets with the same helper (exDate = record.exDate, firstSurvivingDate = current.date), and carry them on the SplitHypothesis object as a new optional field, e.g. gapDroppedPrices?: readonly { date?: string; identity: string; certain: boolean }[] (definite entries certain=true with date; possible entries certain=false). In splitRecordHypothesisText, when firstObservedDate !== eventDate and gapDroppedPrices is non-empty, use ", first observed in the surviving price rows on trading day {firstObservedDate}; dropped price data dated {dates} ({identities}) falls between the ex-date and that row" (possible-only variant: "dropped price data with unknown attribution ({identities}) may fall between the ex-date and that row"). When no gap rows, keep the current text byte-identical. Do not change the merged-hypothesis text (splitNoRecordHypothesisText observedNote) in this group.
0022| 
0023| Both repro variants must pass: currency-conflict drop (E-01a) and bad-numeric drop (E-01b, code INVALID_NUMBER or similar from validation — the row is a certain price drop with reliable date 2026-03-10).
0024| 
0025| ## Fix E-02 (P1): joint-interval completeness fallback must use joint scope
0026| 
0027| In src/core/distribution-audit.ts, the missingEvidence unknown-category sentence uses hasUnknownDistribution (this ex-date's own actions only), while the conclusion already uses clusterHasUnknown. When a sibling ex-date in the same observation interval has an unknown_cash_distribution, this finding's missingEvidence falls through to "The distribution inputs and semantics declarations are complete." even though the same finding's hypothesis cites the sibling unknown allocation — self-contradictory.
0028| 
0029| Fix: make the unknown-category missingEvidence cluster-scoped. Compute, per cluster event, the unknown_cash_distribution rows (amount rows plus missing-amount rows of that event's unknownCoverage). Then:
0030| - If this ex-date has unknown rows: keep the existing sentence exactly: "The type of the unknown cash distribution is undeclared."
0031| - For each sibling ex-date (exDate !== this ex-date) with unknown rows, push: "An unknown cash distribution on ex-date {date} ({identities}) shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed." Identities via rowIdentities over that event's unknown rows.
0032| - The completeness fallback (distributionCompletenessText) stays as is; with the sibling sentence present it no longer triggers for these findings.
0033| 
0034| Do not change the sibling proven-negative path: a sibling FIELD_SEMANTICS_CONTRADICTION with complete inputs may still carry the completeness sentence (R10 control C2 / section 4 ruling — the inputs are complete, they contradict the declaration, and INTERVAL_JOINT negates the theory explicitly).
0035| 
0036| ## Regression tests
0037| 
0038| Create tests/unit/fix10-regressions.test.ts (fix10-1 portion; more will be appended in fix10-2). Cover at least:
0039| - E-01: recorded split via Worker with ex-date row dropped for bad numeric => ACTION_RECORD names the dropped row identity (prices:prices.csv:5), uses surviving/usable wording, conclusion INDETERMINATE. Currency-conflict variant => same qualification. Clean control (no drop) => original "first trading day on or after the ex-date in the price data is ..." sentence unchanged. Core-API variant: checkSplitEvent with a certain dropped price row dated in the gap (construct DroppedRow directly, reliable fields true) => qualified ACTION_RECORD. Recorded-hypothesis text: Worker conflict variant => hypothesis contains "first observed in the surviving price rows on trading day 2026-03-11" and the dropped identity.
0040| - E-02: joint interval, own cash 2026-03-10 + sibling unknown 2026-03-11 => 03-10 finding missingEvidence names 2026-03-11 and the sibling row identity, no completeness claim; 03-11 finding keeps the own unknown sentence. Non-joint unknown control => own sentence only, no sibling sentence. Sibling proven-negative control (C2 shape) => INTERVAL_JOINT negates 2026-03-11 and no unknown sibling sentence appears.
0041| 
0042| Model the tests on evidence/review/repro-r10-coordinator.test.ts helpers (workerReport / price / action / coreReport) and tests/unit/fix9-regressions.test.ts style. Do not weaken or rewrite any existing assertion. If an existing test fails because it locked the old E-01/E-02 behavior, stop and report it instead of editing the assertion.
0043| 
0044| ## Gates (run all, report exit codes and counts)
0045| 
0046| export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
0047| 1. npx vitest run --config evidence/review/vitest.repro-r10.config.ts (expect E-01a/E-01b/E-02 green, E-03/E-03b/E-04/X-01/X-02/X-03 still red, C1-C6 green: 6 failed / 9 passed)
0048| 2. npm run typecheck
0049| 3. npm test
0050| 4. npm run build
0051| 5. npm run verify:fixtures
0052| 6. npm run test:e2e
0053| 7. node scripts/verify-privacy.mjs
0054| 
0055| Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ (spec originals) and do not change AA fixture expectations. In your final message, list every file you changed, the repro result, and each gate's exit code and test counts.
````

## evidence/review/fix10_2_codex_output.txt (part 1/3)
SHA-256: d1a3e5596d2b47e01a9a43e0cd5a2efefc62b8800114216a36f70f009b75c17c
Bytes: 304486
Lines: 5646
Part: 1/3, lines 1-1560

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-fix10
0004| model: gpt-6.2-sol
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26e9e-7b8e-76c3-bbad-fe8ccd2fcc92
0011| --------
0012| user
0013| Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.
0014| 
0015| You are implementing fix group fix10-2 of the T013 fix-10 round. Fix group fix10-1 (E-01/E-02) is already applied in the working tree; read the current code before editing. Read first: 05_code_review/REVIEW_REPORT_R10.md sections 5.3-5.7 (E-03..E-07) and the coordinator repro evidence/review/repro-r10-coordinator.test.ts (tests E-03, E-03b, E-04, X-01, X-02, X-03 must turn green; E-01a/E-01b/E-02 and controls C1-C6 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r10.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline after fix10-1 is 6 failed / 9 passed.
0016| 
0017| Coordinator ruling (fix-10 general principle): the scope of every universal/completeness statement must match the range the finding actually cites, dropped observations count as observations, and presenting a computed value that relies on the common-currency-basis assumption counts as relying on it.
0018| 
0019| ## Fix E-03 (P2): assumption-disclosure predicate must cover INTERVAL_JOINT per-event presentation
0020| 
0021| In src/core/distribution-audit.ts, commonCurrencyBasisAssumed (universeUndeclared && (...)) covers presented interpretations, proven negatives, multi-row category subtotals, and cross-row subtraction, but not the DIST.INTERVAL_JOINT per-event presentation: when joint, prevClose is usable, and an event is not negated, complete (cashCapGainComplete) and subtractionComparable, the evidence presents a numeric "D=..., multiplier=..." computed under the common-basis assumption (under UNKNOWN field semantics D adds cash + capital gain across categories). Add a condition to the predicate: joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(event => !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable). This must mirror the perEvent presentation branch exactly (same three conditions that produce a numeric D). No other predicate change.
0022| 
0023| ## Fix E-04 (P2): declared currency conflicts must name the conflicting rows
0024| 
0025| In src/core/distribution-audit.ts:
0026| 1. The missingEvidence conflict sentence currently reads "Conflicting currencies (EUR, USD) prevent comparing amounts with prices." Replace with "Conflicting currencies prevent comparing amounts with prices: {list}." where list names every participating row that declares a currency, formatted "{sourceFile}:{sourceRow} ({currency})", over the universe participants (clusterAmountRows then priceRows, in their existing order). Example: "actions:actions.csv:2 (USD), prices:prices.csv:2 (EUR), prices:prices.csv:3 (EUR)".
0027| 2. ordinaryUncomputableReason's conflicting branch currently reads "not computable (conflicting currencies)". Replace with "not computable (conflicting currencies: {list})" where list names the ordinary-basis component rows that declare a currency (cash + capital-gain amount rows under INCLUDES_CAPITAL_GAINS, else cash amount rows), same format.
0028| 3. The INTERVAL_JOINT jointLimitations conflict sentence "Conflicting currencies prevent comparing amounts with prices." stays verbatim; immediately after it push a second sentence "The conflicting rows are {list}." with the same universe list as (1).
0029| 
0030| Permitted assertion rewrites (these existing tests lock the old wording that this fix necessarily changes; rewrite them to the new exact strings, keeping exact-match strength — the new strings pin the same clause plus the row identities):
0031| - tests/unit/fix8-regressions.test.ts: the exact missingEvidence sentence "Conflicting currencies (EUR, USD) prevent comparing amounts with prices." becomes the new sentence for that scenario (verify the identities by running).
0032| - tests/unit/fix7-regressions.test.ts (two spots) and tests/unit/fix8-regressions.test.ts (two spots): "ordinary=not computable (conflicting currencies)" / "ordinary not computable (conflicting currencies)" become the new reason strings for those scenarios.
0033| No other existing assertion may be edited. If any other existing test fails, stop and report it instead of editing.
0034| 
0035| ## Fix E-05 (P2): undeclared-currency rows must not be summed into a proven subtotal
0036| 
0037| In src/core/distribution-audit.ts, currencyBreakdown sums rows per currency including an "undeclared" group. Two rows with undeclared currency are not a proven same-currency group (in a mixed universe the common-basis assumption does not apply), so "undeclared 2" states an unproven total. Change currencyBreakdown: declared-currency groups keep their summed presentation; undeclared rows are listed one entry per row, "undeclared {amount}", in row order, after the declared groups. A single undeclared row renders exactly as today ("undeclared 1"), so existing presentations with one undeclared row are byte-identical. Example: EUR 2 + undeclared 1 + undeclared 1 renders "EUR 2 + undeclared 1 + undeclared 1".
0038| 
0039| ## Fix E-06 (P3): zero pre-split median — ratio not computable, disclosure follows median presentation
0040| 
0041| In src/core/split-audit.ts checkSplitWindow: the price ratio is preMedianClose / postMedianClose. A zero pre-split median close currently yields observedRatio 0 with supported=false (SUSPECTED), although a zero median price is not a usable ratio observation — symmetric to the existing zero post-split median handling ("A zero post-split median close prevents computing the price ratio.") and the zero pre-split median volume handling. Fix:
0042| 1. When preMedianClose is zero, treat the price ratio as not computable: pass no numerator to the price checkSide call so observedRatio and supported stay undefined (conclusion INDETERMINATE via the existing path). expectedPostClose stays computed from preMedianClose as today.
0043| 2. Add missingEvidence sentence "A zero pre-split median close prevents computing the price ratio." adjacent to the existing zero post-split sentence.
0044| 3. Change the disclosure flag: commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined && windowRows.every(row => row.currency === undefined). Rationale: the medians are computed and presented (expected post-split median close; the recorded-hypothesis text presents the window-median ratio, which is 0 in the zero-pre case), and median aggregation over undeclared rows relies on the common-basis assumption. Medians are only computed when the basis is proven, so the proven condition is implied. The dropped-conflict-gated case (medians undefined) must keep the flag false, as today.
0045| 
0046| Expected X-02 result: check.price.observedRatio undefined, expectedPostClose defined (0), finding hypothesis still contains "window-median close ratio is 0", conclusion INDETERMINATE, and the report limitations disclose the common-basis assumption.
0047| 
0048| ## Fix E-07 (P3): merged single-day ratios spanning a dropped-row gap must not claim a single day
0049| 
0050| In src/core/split-audit.ts buildMergedHypothesis, the SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO evidence says "Single-day close ratio into {date}; ..." even when a dropped price row falls between the anchor's two surviving rows. Fix per anchor:
0051| - Definite gap rows: dropped price rows with certain === true, reliableDate, and rows[anchor.index-1].date < entry.date < rows[anchor.index].date. When present, the explanation becomes: "Close ratio into {date} from the previous surviving row dated {prevDate}, spanning dropped price data dated {dates} ({identities}); adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
0052| - Possible gap rows only (price-role dropped rows with !reliableDate, which may fall in the gap): "Close ratio into {date} from the previous surviving row dated {prevDate}; dropped price data with unknown attribution ({identities}) may fall in this gap. Adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
0053| - No gap rows: keep the current explanation byte-identical.
0054| Reuse/generalize the gap helper from fix10-1 (recorded gap is [exDate, firstSurviving); merged anchor gap is (prevDate, anchorDate) — generalize the helper bounds rather than duplicating logic).
0055| 
0056| Same-family scope fix for the merged hypothesis text: when the first anchor gap contains definite dropped price rows but the event is dated to the surviving row (firstObservedDate === eventDate, e.g. bad-numeric drop), src/core/evidence.ts splitNoRecordHypothesisText must disclose the gap. Carry the first-anchor gap rows on the hypothesis (reuse the gapDroppedPrices field from fix10-1; compute it for the first anchor gap (previous.date, current.date)). In the text, when firstObservedDate === eventDate and definite gap rows exist, append: " Dropped price data dated {dates} ({identities}) falls between the previous surviving row and {eventDate}, so the first day of the move cannot be proven." When firstObservedDate !== eventDate the existing observedNote already discloses the gap; do not add a second note. Possible-only gap rows: append the may-fall variant instead ("Dropped price data with unknown attribution ({identities}) may fall between the previous surviving row and {eventDate}, so the first day of the move cannot be proven.").
0057| 
0058| ## Repro migration
0059| 
0060| After the repro is 15/15 green: move evidence/review/repro-r10-coordinator.test.ts to tests/unit/repro-r10-coordinator.test.ts byte-identical (git mv semantics; import paths are the same depth, no edits), and delete evidence/review/vitest.repro-r10.config.ts. Verify with cmp against the pre-move content that the moved file is byte-identical, and report the cmp result.
0061| 
0062| ## Regression tests
0063| 
0064| Append to tests/unit/fix10-regressions.test.ts (fix10-2 portion). Cover at least:
0065| - E-03: all-undeclared joint interval with one complete event and one missing-amount event => INTERVAL_JOINT presents D/multiplier for the complete event AND limitations disclose the assumption. UNKNOWN-semantics variant (cash 2 + capital gain 1, sibling missing amount) => "D=3" presented and disclosed. Control: all-undeclared joint interval where every event is incomplete (no numeric D presented) and no other predicate condition holds => no assumption disclosure from the joint presentation.
0066| - E-04: audit A (USD amount row) vs audit B (USD endpoint price) => missingEvidence names actions:actions.csv:2 (USD) in A and prices:prices.csv:3 (USD) in B, and the two findings' missingEvidence differ. Ordinary reason names the conflicting component rows.
0067| - E-05: EUR 2 + undeclared 1 + undeclared 1 => ACTION_RECORD observed contains "EUR 2 + undeclared 1 + undeclared 1" and not "undeclared 2"; declared-only breakdown unchanged (EUR 2 + USD 3 shape); single undeclared row still "undeclared 1".
0068| - E-06: zero pre median core scenario => observedRatio undefined, INDETERMINATE, zero-pre missingEvidence sentence, limitations disclose. Zero post median all-undeclared => disclosure present with zero-post sentence. Declared-currency zero pre median => INDETERMINATE and NO assumption disclosure (over-disclosure guard).
0069| - E-07: Worker merged scenario with bad-numeric drop in the first anchor gap => gap ratio explanation matches /dropped|gap|surviving/ and names the dropped row; hypothesis text carries the gap note. Clean merged control (no drops) => explanations keep "Single-day close ratio into" verbatim and no gap note.
0070| 
0071| Model the tests on the repro helpers and fix9-regressions style.
0072| 
0073| ## Gates (run all, report exit codes and counts)
0074| 
0075| export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
0076| 1. npx vitest run --config evidence/review/vitest.repro-r10.config.ts (expect 15 passed / 0 failed) — run before the migration move
0077| 2. npm run typecheck
0078| 3. npm test (after migration; includes the 15 migrated repro tests)
0079| 4. npm run build
0080| 5. npm run verify:fixtures
0081| 6. npm run test:e2e
0082| 7. node scripts/verify-privacy.mjs
0083| 
0084| Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ (spec originals) and do not change AA fixture expectations. In your final message, list every file you changed, the repro result, the migration cmp result, the assertion rewrites you made (file:line, old -> new), and each gate's exit code and test counts.
0085| 
0086| codex
0087| I’ll read the review findings, coordinator repro, and current fix10-1 code first. Then I’ll implement fix10-2, verify the repro before moving it, and run all seven gates.
0088| exec
0089| /bin/bash -lc "sed -n '/"'^### 5'"\\.3/,/"'^## 6/p'"' 05_code_review/REVIEW_REPORT_R10.md" in /home/hatch/workspace/p048-establishment-fix10
0090| exec
0091| /bin/bash -lc "git status --short; rg --files --hidden -g AGENTS.md -g '"'!*node_modules*'"' -g '"'!.git'"'" in /home/hatch/workspace/p048-establishment-fix10
0092| exec
0093| /bin/bash -lc 'cat evidence/review/repro-r10-coordinator.test.ts' in /home/hatch/workspace/p048-establishment-fix10
0094|  succeeded in 28ms:
0095| import { describe, expect, it } from 'vitest';
0096| import Decimal from 'decimal.js';
0097| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0098| import { checkSplitEvent } from '../../src/core/split-audit';
0099| import { runAudit } from '../../src/core/audit';
0100| import { serializeReport } from '../../src/io/export';
0101| import {
0102|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
0103|   type DroppedRow, type PriceRow,
0104| } from '../../src/core/types';
0105| import { handleAuditRequest } from '../../src/worker/audit.worker';
0106| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0107| 
0108| const CONFIG: AuditConfig = {
0109|   ...DEFAULT_AUDIT_CONFIG,
0110|   priceBasis: 'UNADJUSTED',
0111|   volumeBasis: 'UNADJUSTED',
0112|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0113|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0114| };
0115| const EVENT_DATE = '2026-03-10';
0116| const ASSUMPTION = 'assumes a common currency basis';
0117| 
0118| async function workerReport(prices: string[], actions: string[]) {
0119|   const encoder = new TextEncoder();
0120|   const files: WorkerRequest['files'] = [
0121|     {
0122|       role: 'prices', fileName: 'prices.csv',
0123|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0124|     },
0125|     {
0126|       role: 'actions', fileName: 'actions.csv',
0127|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0128|     },
0129|   ];
0130|   const responses: WorkerResponse[] = [];
0131|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r10', config: CONFIG, files }, (r) => responses.push(r));
0132|   const result = responses.find((r) => r.type === 'RESULT');
0133|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0134|   return result.report;
0135| }
0136| 
0137| function price(date: string, close: number, sourceRow: number, currency: string | undefined, adjClose?: number): PriceRow {
0138|   const value = new Decimal(close);
0139|   return {
0140|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0141|     adjClose: new Decimal(adjClose ?? close), volume: 100n,
0142|     sourceFile: 'prices:prices.csv', sourceRow,
0143|   };
0144| }
0145| 
0146| function action(
0147|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0148|   currency: string | undefined, exDate = EVENT_DATE,
0149| ): CorporateAction {
0150|   return {
0151|     symbol: 'X', exDate, actionType, currency,
0152|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0153|     sourceFile: 'actions:actions.csv', sourceRow,
0154|   };
0155| }
0156| 
0157| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0158|   return runAudit(
0159|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0160|   );
0161| }
0162| 
0163| function distFinding(report: AuditReport, exDate = EVENT_DATE) {
0164|   const finding = report.findings.find((f) => f.category === 'DISTRIBUTION' && f.eventDate === exDate);
0165|   expect(finding).toBeDefined();
0166|   return finding!;
0167| }
0168| 
0169| const splitPrices = (exDateRow: string) => [
0170|   'X,2026-03-07,100,100,100,100,100,100,EUR',
0171|   'X,2026-03-08,100,100,100,100,100,100,EUR',
0172|   'X,2026-03-09,100,100,100,100,100,100,EUR',
0173|   exDateRow,
0174|   'X,2026-03-11,25,25,25,25,25,400,EUR',
0175|   'X,2026-03-12,25,25,25,25,25,400,EUR',
0176|   'X,2026-03-13,25,25,25,25,25,400,EUR',
0177| ];
0178| const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
0179| 
0180| describe('R10 coordinator repro: candidate defects (failure = defect reproduced)', () => {
0181|   it('E-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop', async () => {
0182|     const report = await workerReport(
0183|       splitPrices('X,2026-03-10,50,50,50,50,50,200,USD'), [splitActionLine],
0184|     );
0185|     const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
0186|     expect(finding.status).toBe('INDETERMINATE');
0187|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0188|     // The supplied price data contains a March 10 observation; the evidence
0189|     // must not call March 11 the first trading day in the price data.
0190|     expect(record.explanation).not.toContain('first trading day on or after the ex-date in the price data is 2026-03-11');
0191|     expect(record.explanation).toMatch(/surviving|usable|dropped/);
0192|   });
0193| 
0194|   it('E-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop', async () => {
0195|     const report = await workerReport(
0196|       splitPrices('X,2026-03-10,50,50,50,bad,50,200,EUR'), [splitActionLine],
0197|     );
0198|     const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
0199|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0200|     expect(record.explanation).not.toContain('first trading day on or after the ex-date in the price data is 2026-03-11');
0201|     expect(record.explanation).toMatch(/surviving|usable|dropped/);
0202|   });
0203| 
0204|   it('E-02 a joint finding names the sibling unknown category instead of claiming completeness', async () => {
0205|     const report = await workerReport(
0206|       ['X,2026-03-09,100,100,100,100,98,100,EUR', 'X,2026-03-13,100,100,100,100,100,100,EUR'],
0207|       ['X,2026-03-10,cash_dividend,2,,,EUR', 'X,2026-03-11,unknown_cash_distribution,1,,,EUR'],
0208|     );
0209|     const finding = distFinding(report);
0210|     expect(finding.status).toBe('INDETERMINATE');
0211|     expect(finding.missingEvidence.join(' ')).not.toContain('declarations are complete');
0212|     expect(finding.missingEvidence.join(' ')).toMatch(/unknown/);
0213|     expect(finding.missingEvidence.join(' ')).toContain('2026-03-11');
0214|   });
0215| 
0216|   it('E-03 a displayed joint per-event multiplier discloses the common-basis assumption', () => {
0217|     const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
0218|     const report = coreReport(prices, [
0219|       action('cash_dividend', 2, 2, undefined),
0220|       action('cash_dividend', undefined, 3, undefined, '2026-03-11'),
0221|     ]);
0222|     const finding = distFinding(report);
0223|     expect(JSON.stringify(finding)).toContain('multiplier=0.98');
0224|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
0225|       || finding.missingEvidence.join(' ').includes('common currency basis');
0226|     expect(disclosed).toBe(true);
0227|   });
0228| 
0229|   it('E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption', () => {
0230|     const config = { ...CONFIG, dividendsFieldSemantics: 'UNKNOWN' as const };
0231|     const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
0232|     const report = coreReport(prices, [
0233|       action('cash_dividend', 2, 2, undefined),
0234|       action('capital_gain_distribution', 1, 3, undefined),
0235|       action('cash_dividend', undefined, 4, undefined, '2026-03-11'),
0236|     ], config);
0237|     const finding = distFinding(report);
0238|     expect(JSON.stringify(finding)).toContain('2026-03-10: D=3');
0239|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
0240|       || finding.missingEvidence.join(' ').includes('common currency basis');
0241|     expect(disclosed).toBe(true);
0242|   });
0243| 
0244|   it('E-04 a declared currency conflict identifies the conflicting rows', () => {
0245|     const eurPrices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
0246|     const usdEndpoint = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'USD')];
0247|     const a = distFinding(coreReport(eurPrices, [action('cash_dividend', 2, 2, 'USD')]));
0248|     const b = distFinding(coreReport(usdEndpoint, [action('cash_dividend', 2, 2, 'EUR')]));
0249|     // Audit A: the USD participant is the action row; audit B: the endpoint price.
0250|     expect(a.missingEvidence.join(' ')).toContain('actions:actions.csv:2');
0251|     expect(b.missingEvidence.join(' ')).toContain('prices:prices.csv:3');
0252|     expect(a.missingEvidence.join(' ')).toContain('USD');
0253|     expect(b.missingEvidence.join(' ')).toContain('USD');
0254|   });
0255| 
0256|   it('X-01 two undeclared cash rows are not summed into a proven undeclared subtotal', () => {
0257|     const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
0258|     const report = coreReport(prices, [
0259|       action('cash_dividend', 2, 2, 'EUR'),
0260|       action('cash_dividend', 1, 3, undefined),
0261|       action('cash_dividend', 1, 4, undefined),
0262|     ]);
0263|     const finding = distFinding(report);
0264|     expect(finding.status).toBe('INDETERMINATE');
0265|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0266|     // Two rows with undeclared currency are not a proven same-currency group;
0267|     // presenting their sum as "undeclared 2" states an unproven total.
0268|     expect(record.observed).not.toContain('undeclared 2');
0269|   });
0270| 
0271|   it('X-02 a zero pre-split median still discloses common-basis reliance (core API)', () => {
0272|     const prices = [
0273|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0274|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
0275|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0276|     ];
0277|     const split: CorporateAction = {
0278|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', splitNum: 2n, splitDen: 1n,
0279|       sourceFile: 'actions:actions.csv', sourceRow: 2,
0280|     };
0281|     const check = checkSplitEvent(prices, split, CONFIG);
0282|     expect(check.expectedPostClose).toBeDefined();
0283|     expect(check.price.observedRatio).toBeUndefined();
0284|     const report = coreReport(prices, [split]);
0285|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0286|     // The hypothesis presents the median ratio computed from the undeclared
0287|     // window rows, so the report must disclose the common-basis assumption.
0288|     expect(finding.hypothesis).toContain('window-median close ratio is 0');
0289|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
0290|       || finding.missingEvidence.join(' ').includes('common currency basis');
0291|     expect(disclosed).toBe(true);
0292|   });
0293| 
0294|   it('X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day', async () => {
0295|     const prices = [
0296|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0297|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0298|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0299|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0300|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0301|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0302|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0303|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0304|     ];
0305|     const report = await workerReport(prices, []);
0306|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0307|     const singleDay = finding.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
0308|     expect(singleDay.length).toBeGreaterThan(0);
0309|     // The first ratio spans March 9 -> March 11 across the dropped March 10
0310|     // row; calling it a single-day ratio without qualification overstates it.
0311|     const gapRatio = singleDay.find((e) => e.explanation.includes('2026-03-11'))!;
0312|     expect(gapRatio.explanation).toMatch(/dropped|gap|surviving/);
0313|   });
0314| });
0315| 
0316| describe('R10 coordinator controls (expected to pass)', () => {
0317|   it('C1 Worker conflict interior drop gates the merged hypothesis and dates the event to the drop', async () => {
0318|     const report = await workerReport(
0319|       splitPrices('X,2026-03-10,50,50,50,50,50,200,USD'), [],
0320|     );
0321|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0322|     expect(finding.status).toBe('INDETERMINATE');
0323|     expect(finding.eventDate).toBe('2026-03-10');
0324|     expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
0325|     expect(JSON.stringify(finding)).toContain('CURRENCY_CONFLICT');
0326|     expect(finding.supportingEvidence.some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')).toBe(false);
0327|   });
0328| 
0329|   it('C2 a sibling proven-negative contradiction is named in the joint evidence', () => {
0330|     const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
0331|     const report = coreReport(prices, [
0332|       action('cash_dividend', 2, 2, 'EUR'),
0333|       action('cash_dividend', 2, 3, 'EUR', '2026-03-11'),
0334|       action('capital_gain_distribution', 3, 4, 'EUR', '2026-03-11'),
0335|     ]);
0336|     const finding = distFinding(report);
0337|     expect(finding.status).toBe('INDETERMINATE');
0338|     const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0339|     expect(joint.explanation).toContain('negated for ex-date 2026-03-11');
0340|     const sibling = distFinding(report, '2026-03-11');
0341|     expect(sibling.counterEvidence.some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
0342|   });
0343| 
0344|   it('C3 a currency-conflict price drop inside the distribution interval downgrades and is named', async () => {
0345|     const report = await workerReport(
0346|       [
0347|         'X,2026-03-09,100,100,100,100,98,100,EUR',
0348|         'X,2026-03-10,100,100,100,100,100,100,USD',
0349|         'X,2026-03-13,100,100,100,100,100,100,EUR',
0350|       ],
0351|       ['X,2026-03-10,cash_dividend,2,,,EUR'],
0352|     );
0353|     const finding = distFinding(report);
0354|     expect(finding.status).toBe('INDETERMINATE');
0355|     expect(finding.missingEvidence.join(' ')).toContain('CURRENCY_CONFLICT');
0356|     expect(finding.counterEvidence.some((e) => e.formulaId === 'DIST.DROPPED_PRICE_ROW')).toBe(true);
0357|   });
0358| 
0359|   it('C4 a reliably typed split dropped for a bad ratio makes the stripped factor unknown', () => {
0360|     const prices = [price('2026-03-09', 100, 2, 'EUR', 49), price('2026-03-13', 50, 3, 'EUR', 50)];
0361|     const droppedSplit: DroppedRow = {
0362|       role: 'actions', file: 'actions:actions.csv', row: 3, code: 'INVALID_SPLIT_RATIO',
0363|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split',
0364|       reliableSymbol: true, reliableDate: true, reliableActionType: true,
0365|     };
0366|     const checks = checkDistributionEvents(
0367|       prices, [action('cash_dividend', 2, 2, 'EUR')], CONFIG, [droppedSplit], [],
0368|     );
0369|     expect(checks).toHaveLength(1);
0370|     expect(checks[0]!.mDistribution).toBeUndefined();
0371|     expect(checks[0]!.missingEvidence.join(' ')).toContain('split factor is unknown');
0372|     expect(checks[0]!.conclusion).toBe('INDETERMINATE');
0373|   });
0374| 
0375|   it('C5 an all-undeclared CONSISTENT distribution discloses the assumption and qualifies completeness', () => {
0376|     const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
0377|     const report = coreReport(prices, [action('cash_dividend', 2, 2, undefined)]);
0378|     const finding = distFinding(report);
0379|     expect(finding.status).toBe('CONSISTENT');
0380|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0381|     expect(finding.missingEvidence.join(' ')).toContain('complete apart from currency declarations');
0382|   });
0383| 
0384|   it('C6 serialization is byte-identical across runs on the joint-unknown scenario', () => {
0385|     const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
0386|     const actions = [
0387|       action('cash_dividend', 2, 2, 'EUR'),
0388|       action('unknown_cash_distribution', 1, 3, 'EUR', '2026-03-11'),
0389|     ];
0390|     const a = serializeReport(coreReport(prices, actions));
0391|     const b = serializeReport(coreReport(prices, actions));
0392|     expect(a).toBe(b);
0393|   });
0394| });
0395| 
0396|  succeeded in 101ms:
0397| ### 5.3 E-03 联合逐事件计算的假设依赖未纳入披露判定（Astra，协调员复现双变体）
0398| 
0399| - **严重度**：P2｜**状态**：CONFIRMED
0400| - **位置**：`src/core/distribution-audit.ts:682-690`（commonCurrencyBasisAssumed 谓词四条件）、`distribution-audit.ts:888-895`（INTERVAL_JOINT perEvent 呈现 D 与 multiplier）、`src/core/audit.ts:216-223`（limitations 依赖任一检查标志）
0401| - **问题**：全未声明联合区间内，03-11 金额缺失使 interpretations 全 withheld，但 INTERVAL_JOINT 仍呈现 03-10 的「D=2, multiplier=0.98」（priceComparisonProven 在全未声明下为真）。该乘数计算依赖共同基础假设，谓词四条件（interpretations 呈现、矛盾已证、多行小计、跨行相减）均不覆盖逐事件呈现：limitations 无假设条目、finding 无假设句。UNKNOWN 语义变体下 D=3（现金+资本利得跨类别相加）同理。数值在契约假设下正确、结论保守，故 P2（披露缺口，与 F-04 同类）。
0402| - **触发**：核心层价格与金额全未声明，03-10 cash 2，03-11 cash 金额缺失，同区间（E-03b：UNKNOWN 语义 + 03-10 cash 2 + capGain 1）。
0403| - **期望**（§7.4、§11、fix-9 裁定③）：凡呈现的计算依赖假设即披露——谓词须纳入 INTERVAL_JOINT 逐事件 D/multiplier 的呈现（任一事件呈现数值 D 或 multiplier 且 universe 全未声明）。
0404| - **复现**：`repro-r10-coordinator.test.ts` E-03、E-03b；Astra `r10.test.ts` joint partial reliance。
0405| - **修复方向**：commonCurrencyBasisAssumed 增加条件：joint 且任一 clusterEvent 将呈现数值 D 或 multiplier（与 perEvent 的呈现条件同集：cashCapGainComplete && subtractionComparable && 未被否定；multiplier 另需 priceComparisonProven）。
0406| 
0407| ### 5.4 E-04 已声明币种冲突不点名冲突行（Astra，协调员复现）
0408| 
0409| - **严重度**：P2｜**状态**：CONFIRMED
0410| - **位置**：`src/core/distribution-audit.ts:1129-1132`（冲突句仅列币种集合）、`distribution-audit.ts:1133-1150`（未声明分支逐行点名，对照）
0411| - **问题**：冲突分支 missingEvidence 仅称「Conflicting currencies (EUR, USD) prevent comparing amounts with prices.」，不标识哪行声明哪种币种。两个审计（USD 在金额行 vs USD 在端点价格行）产出逐字相同的 finding 数组，报告读者无法定位分歧来源。门禁与结论正确，故 P2（归属精度，与拆股侧冲突点名口径不一致）。
0412| - **触发**：核心层审计 A：EUR 价格 + USD 现金 2；审计 B：EUR/USD 端点价格 + EUR 现金 2。
0413| - **期望**（§7.4）：冲突句逐行点名参与行与其声明币种（与未声明分支及拆股窗口 CURRENCY_BASIS_UNPROVEN 同口径）。
0414| - **复现**：`repro-r10-coordinator.test.ts` E-04；Astra `r10.test.ts` conflicting price versus action。
0415| - **修复方向**：冲突句改述为逐行清单（amount/price row 身份 + 币种），ordinaryUncomputableReason 的 conflicting 分支同步点名。
0416| 
0417| ### 5.5 E-05 未声明行被求和呈现为已证小计（协调员）
0418| 
0419| - **严重度**：P2｜**状态**：CONFIRMED
0420| - **位置**：`src/core/distribution-audit.ts:177-184`（currencyBreakdown 对未声明组求和）、`distribution-audit.ts:570-575`（presentCategory 非 comparable 时走 breakdown）
0421| - **问题**：现金 EUR 2 + 未声明 1 + 未声明 1（同 ex-date）时，类别呈现为「EUR 2 + undeclared 2」。两行未声明币种彼此之间亦未证明同币种（全未声明共同基础假设在混合 universe 下不适用），「undeclared 2」陈述了一个未经证明的合计，与 G-02「类别总额只在已证同币种组内相加」契约不一致。结论 INDETERMINATE 且 ordinary 正确 withheld 并逐行点名，故 P2（呈现过强）。
0422| - **触发**：核心层 EUR 价格 + 现金 EUR 2、未声明 1、未声明 1。
0423| - **期望**（§6.3、§7.4、G-02 契约）：未声明行逐行呈现（或标注为未证合计），不得以单一小计数字呈现未证明同币种组的总和。
0424| - **复现**：`repro-r10-coordinator.test.ts` X-01。
0425| - **修复方向**：currencyBreakdown 的未声明组改为逐行列示（undeclared 1 + undeclared 1）或加「basis unproven」限定；已声明币种组求和不变。
0426| 
0427| ### 5.6 E-06 零中位数时中位数比值呈现无假设披露（协调员）
0428| 
0429| - **严重度**：P3｜**状态**：CONFIRMED（核心 API 复现；Worker 路径经 validate.ts:27-31 以 NON_POSITIVE_PRICE 删行不可达）
0430| - **位置**：`src/core/split-audit.ts:462-463`（commonCurrencyBasisAssumed 要求 price.observedRatio 已定义）、`split-audit.ts:196-214`（checkSide 在分母为零时 observedRatio 未定义）、`src/core/evidence.ts:90-103`（记录假设文本无条件呈现 priceRatio）
0431| - **问题**：全未声明窗口 pre 中位数为 0（核心 API 零收盘行）时，checkSide 的 observedRatio 未定义使披露标志为 false，但记录假设文本仍呈现「window-median close ratio is 0 (single-day ratio 2)」——该中位数比值在共同基础假设下计算，报告无任何披露。结论 INDETERMINATE 正确，影响限核心 API 直接消费方且触发需零收盘行，故 P3。
0432| - **触发**：核心层 pre closes [0,0,100]、post [50,50,50]，全未声明，记录 2:1。
0433| - **期望**（§7.4、§11）：披露判定以「中位数比值已呈现」为准（含 priceRatio 呈现路径），不以 checkSide.observedRatio 的可定义性为准。
0434| - **复现**：`repro-r10-coordinator.test.ts` X-02。
0435| - **修复方向**：记录窗口标志改为「priceCurrencyBasisProven 且窗口全未声明且（observedRatio 已定义或 medians 已计算呈现）」；或以 medians 存在性替代 observedRatio 条件。
0436| 
0437| ### 5.7 E-07 合并单日比值跨删行间隙仍称 single-day（协调员）
0438| 
0439| - **严重度**：P3｜**状态**：CONFIRMED
0440| - **位置**：`src/core/split-audit.ts:948-957`（SINGLE_DAY_RATIO 证据模板）、`split-audit.ts:738-760`（findAnchors 以幸存行相邻定义锚点）
0441| - **问题**：合并簇首锚点的单日比值跨越被删行间隙（03-09 → 03-11，03-10 行因坏数值被删）时，证据仍称「Single-day close ratio into 2026-03-11」。比值本身是相邻幸存收盘之比，数值无误；finding 另有 DROPPED_ROWS 证据与 missingEvidence 点名删行，故仅该证据项的时间精度措辞过强，计 P3。
0442| - **触发**：Worker 路径 closes 100,100,100,[03-10 close=bad 被删],50,25,25,25 EUR。
0443| - **期望**（§7.4）：锚点间隙内存在被删价格行时，比值证据限定为相邻幸存行之比并注明间隙（与冲突间隙 observedNote 同口径）。
0444| - **复现**：`repro-r10-coordinator.test.ts` X-03。
0445| - **修复方向**：SINGLE_DAY_RATIO 模板在锚点两行之间存在被删价格行时改述（如「close ratio from the previous surviving row … across dropped price data」）。
0446| 
0447| ## 6. 已查无发现项（避免误报）
0448| 
0449|  exited 1 in 161ms:
0450| ?? evidence/review/fix10_2_codex_output.txt
0451| 
0452| exec
0453| /bin/bash -lc "rg -n 'currencyBreakdown|commonCurrencyBasisAssumed|ordinaryUncomputableReason|Conflicting currencies|perEvent|clusterAmountRows' src/core/distribution-audit.ts; rg -n 'gapDroppedPrices|checkSplitWindow|MedianClose|buildMergedHypothesis|SINGLE_DAY_RATIO' src/core/split-audit.ts src/core/evidence.ts" in /home/hatch/workspace/p048-establishment-fix10
0454| exec
0455| /bin/bash -lc "cat tests/unit/fix10-regressions.test.ts; rg -n 'ordinary.*not computable \\(conflicting currencies\\)|Conflicting currencies \\(EUR, USD\\)' tests/unit/fix{7,8}-regressions.test.ts" in /home/hatch/workspace/p048-establishment-fix10
0456| exec
0457| /bin/bash -lc 'cat package.json; cat evidence/review/vitest.repro-r10.config.ts; ls -d node_modules ~/workspace/tmp-cache/{npm,tmp,playwright}; git status --short' in /home/hatch/workspace/p048-establishment-fix10
0458|  succeeded in 107ms:
0459| 83:  ordinaryUncomputableReason?: string;
0460| 85:  commonCurrencyBasisAssumed: boolean;
0461| 169:export function distributionCompletenessText(commonCurrencyBasisAssumed: boolean): string {
0462| 170:  return commonCurrencyBasisAssumed
0463| 180:function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
0464| 501:  const clusterAmountRows = clusterActions.filter(
0465| 505:  const universe = [...clusterAmountRows, ...priceRows];
0466| 578:    const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
0467| 594:  const ordinaryUncomputableReason = ordinaryComputable ? undefined
0468| 678:  const commonCurrencyBasisAssumed = universeUndeclared && (
0469| 826:        + `ordinary=${ordinaryUncomputableReason ?? decimalToString(ordinaryAmount)}, `
0470| 885:    const perEvent = clusterEvents.map((event) => {
0471| 908:      jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
0472| 924:      observed: perEvent.join('; '),
0473| 1127:      `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
0474| 1131:    const undeclaredAmounts = clusterAmountRows.filter((row) => row.currency === undefined);
0475| 1195:    missingEvidence.push(distributionCompletenessText(commonCurrencyBasisAssumed));
0476| 1219:    ordinaryUncomputableReason,
0477| 1221:    commonCurrencyBasisAssumed,
0478| src/core/evidence.ts:92:  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
0479| src/core/evidence.ts:95:    observed = gapDroppedPrices?.length
0480| src/core/evidence.ts:97:        + droppedPriceGapText(gapDroppedPrices)
0481| src/core/split-audit.ts:106:  preMedianClose?: Decimal;
0482| src/core/split-audit.ts:107:  postMedianClose?: Decimal;
0483| src/core/split-audit.ts:483:function checkSplitWindow(
0484| src/core/split-audit.ts:498:  const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
0485| src/core/split-audit.ts:499:  const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
0486| src/core/split-audit.ts:503:    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
0487| src/core/split-audit.ts:512:  if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
0488| src/core/split-audit.ts:513:  if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
0489| src/core/split-audit.ts:597:  if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
0490| src/core/split-audit.ts:609:    preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
0491| src/core/split-audit.ts:625:  return checkSplitWindow(
0492| src/core/split-audit.ts:660:    return checkSplitWindow(
0493| src/core/split-audit.ts:715:  gapDroppedPrices?: readonly GapDroppedPrice[];
0494| src/core/split-audit.ts:854:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
0495| src/core/split-audit.ts:855:  const postMedianClose = medianDecimal(post.map((row) => row.close));
0496| src/core/split-audit.ts:856:  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0497| src/core/split-audit.ts:857:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0498| src/core/split-audit.ts:872:  const check = checkSplitWindow({ pre, post }, record, config, dropped);
0499| src/core/split-audit.ts:874:  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
0500| src/core/split-audit.ts:880:    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0501| src/core/split-audit.ts:905:function buildMergedHypothesis(
0502| src/core/split-audit.ts:966:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
0503| src/core/split-audit.ts:967:  const postMedianClose = medianDecimal(post.map((row) => row.close));
0504| src/core/split-audit.ts:968:  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0505| src/core/split-audit.ts:969:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0506| src/core/split-audit.ts:1016:        formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0507| src/core/split-audit.ts:1314:      const hypothesis = buildMergedHypothesis(
0508| 
0509|  succeeded in 178ms:
0510| import { describe, expect, it } from 'vitest';
0511| import Decimal from 'decimal.js';
0512| import { runAudit } from '../../src/core/audit';
0513| import { checkSplitEvent } from '../../src/core/split-audit';
0514| import {
0515|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
0516|   type DroppedRow, type PriceRow,
0517| } from '../../src/core/types';
0518| import { handleAuditRequest } from '../../src/worker/audit.worker';
0519| import type { WorkerResponse } from '../../src/worker/protocol';
0520| 
0521| const CONFIG: AuditConfig = {
0522|   ...DEFAULT_AUDIT_CONFIG,
0523|   priceBasis: 'UNADJUSTED',
0524|   volumeBasis: 'UNADJUSTED',
0525|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0526|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0527| };
0528| const EVENT_DATE = '2026-03-10';
0529| const SIBLING_DATE = '2026-03-11';
0530| const PRICE_FILE = 'prices:prices.csv';
0531| const ACTION_FILE = 'actions:actions.csv';
0532| const OWN_UNKNOWN = 'The type of the unknown cash distribution is undeclared.';
0533| const COMPLETE = 'The distribution inputs and semantics declarations are complete.';
0534| 
0535| async function workerReport(prices: string[], actions: string[]) {
0536|   const encoder = new TextEncoder();
0537|   const responses: WorkerResponse[] = [];
0538|   await handleAuditRequest({
0539|     type: 'AUDIT', requestId: 'fix10-evidence', config: CONFIG,
0540|     files: [
0541|       {
0542|         role: 'prices', fileName: 'prices.csv',
0543|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0544|       },
0545|       {
0546|         role: 'actions', fileName: 'actions.csv',
0547|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0548|       },
0549|     ],
0550|   }, (response) => responses.push(response));
0551|   const result = responses.find((response) => response.type === 'RESULT');
0552|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0553|   return result.report;
0554| }
0555| 
0556| function price(date: string, close: number, sourceRow: number, adjClose = close): PriceRow {
0557|   const value = new Decimal(close);
0558|   return {
0559|     symbol: 'X', date, currency: 'EUR', open: value, high: value, low: value, close: value,
0560|     adjClose: new Decimal(adjClose), volume: BigInt(10_000 / close), sourceFile: PRICE_FILE, sourceRow,
0561|   };
0562| }
0563| 
0564| function action(
0565|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, exDate = EVENT_DATE,
0566| ): CorporateAction {
0567|   return {
0568|     symbol: 'X', exDate, actionType, currency: 'EUR',
0569|     cashAmount: amount === undefined ? undefined : new Decimal(amount), sourceFile: ACTION_FILE, sourceRow,
0570|   };
0571| }
0572| 
0573| function coreReport(prices: PriceRow[], actions: CorporateAction[]): AuditReport {
0574|   return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
0575| }
0576| 
0577| function finding(report: AuditReport, category: 'SPLIT' | 'DISTRIBUTION', date = EVENT_DATE) {
0578|   const matches = report.findings.filter((entry) => entry.category === category && entry.eventDate === date);
0579|   expect(matches).toHaveLength(1);
0580|   return matches[0]!;
0581| }
0582| 
0583| function splitPrices(exDateRow: string) {
0584|   return [
0585|     'X,2026-03-07,100,100,100,100,100,100,EUR',
0586|     'X,2026-03-08,100,100,100,100,100,100,EUR',
0587|     'X,2026-03-09,100,100,100,100,100,100,EUR',
0588|     exDateRow,
0589|     'X,2026-03-11,25,25,25,25,25,400,EUR',
0590|     'X,2026-03-12,25,25,25,25,25,400,EUR',
0591|     'X,2026-03-13,25,25,25,25,25,400,EUR',
0592|   ];
0593| }
0594| 
0595| const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
0596| const splitRecord: CorporateAction = { ...action('stock_split', undefined, 2), splitNum: 4n, splitDen: 1n };
0597| const droppedPrice: DroppedRow = {
0598|   role: 'prices', file: PRICE_FILE, row: 5, code: 'INVALID_NUMBER', symbol: 'X', date: EVENT_DATE,
0599|   reliableSymbol: true, reliableDate: true, reliableActionType: false,
0600| };
0601| 
0602| function actionRecord({ supportingEvidence }: Pick<ReturnType<typeof checkSplitEvent>, 'supportingEvidence'>) {
0603|   const evidence = supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.ACTION_RECORD');
0604|   expect(evidence).toBeDefined();
0605|   return evidence!;
0606| }
0607| 
0608| describe('fix10-1 E-01 recorded split observations', () => {
0609|   it.each([
0610|     { reason: 'bad numeric', row: 'X,2026-03-10,50,50,50,bad,50,200,EUR', code: 'INVALID_NUMBER' },
0611|     { reason: 'currency conflict', row: 'X,2026-03-10,50,50,50,50,50,200,USD', code: 'CURRENCY_CONFLICT' },
0612|   ])('qualifies the Worker action record and hypothesis after a $reason drop', async ({ row, code }) => {
0613|     const split = finding(await workerReport(splitPrices(row), [splitActionLine]), 'SPLIT');
0614|     const record = actionRecord(split);
0615| 
0616|     expect(split.status).toBe('INDETERMINATE');
0617|     expect(split.missingEvidence.join(' ')).toContain(code);
0618|     expect(record.explanation).toContain('The first surviving usable price row on or after the ex-date is 2026-03-11.');
0619|     expect(record.explanation).toContain('Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between');
0620|     expect(record.explanation).toContain('the first trading day in the supplied price data cannot be proven');
0621|     expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
0622|     expect(split.hypothesis).toContain(
0623|       'first observed in the surviving price rows on trading day 2026-03-11; '
0624|       + 'dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row',
0625|     );
0626|   });
0627| 
0628|   it('preserves the original action record sentence when no rows were dropped', async () => {
0629|     const prices = splitPrices('X,2026-03-10,25,25,25,25,25,400,EUR');
0630|     const record = actionRecord(finding(await workerReport(prices, [splitActionLine]), 'SPLIT'));
0631| 
0632|     expect(record.explanation).toBe('The corporate action record declares a stock_split ex-date 2026-03-10. '
0633|       + 'The first trading day on or after the ex-date in the price data is 2026-03-10.');
0634|     expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }]);
0635|   });
0636| 
0637|   it('qualifies the core action record for a certain price drop in the gap', () => {
0638|     const prices = [price('2026-03-09', 100, 4), price(SIBLING_DATE, 25, 6)];
0639|     const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [droppedPrice]));
0640| 
0641|     expect(record.explanation).toContain('The first surviving usable price row on or after the ex-date is 2026-03-11.');
0642|     expect(record.explanation).toContain('Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between');
0643|     expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
0644|   });
0645| 
0646|   it('qualifies the core action record when the gap has only a possible price drop', () => {
0647|     const prices = [price('2026-03-09', 100, 4), price(SIBLING_DATE, 25, 6)];
0648|     const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [
0649|       { ...droppedPrice, symbol: undefined, reliableSymbol: false },
0650|     ]));
0651| 
0652|     expect(record.explanation).toContain('Dropped price data with unknown attribution (prices:prices.csv:5) may fall between');
0653|     expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
0654|   });
0655| 
0656|   it('names definite and possible price drops together and excludes reliably out-of-gap rows', () => {
0657|     const prices = [price('2026-03-09', 100, 4), price('2026-03-12', 25, 8)];
0658|     const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [
0659|       { ...droppedPrice, date: SIBLING_DATE, row: 6 },
0660|       { ...droppedPrice, date: '2026-03-13', row: 9, reliableSymbol: false },
0661|       droppedPrice,
0662|       { ...droppedPrice, date: undefined, row: 7, reliableDate: false },
0663|     ]));
0664| 
0665|     expect(record.explanation).toContain(
0666|       'Dropped price data dated 2026-03-10, 2026-03-11 (prices:prices.csv:5, prices:prices.csv:6) '
0667|       + 'fall between the ex-date and that row, and dropped price data with unknown attribution (prices:prices.csv:7) '
0668|       + 'may fall between the ex-date and that row',
0669|     );
0670|     expect(record.rowRefs).toHaveLength(4);
0671|     expect(record.rowRefs).not.toContainEqual({ file: PRICE_FILE, row: 9 });
0672|   });
0673| });
0674| 
0675| const distributionPrices = [price('2026-03-09', 100, 2, 98), price('2026-03-13', 100, 3)];
0676| 
0677| describe('fix10-1 E-02 joint distribution completeness', () => {
0678|   it('names a sibling unknown in Worker findings and preserves its own unknown sentence', async () => {
0679|     const report = await workerReport(
0680|       ['X,2026-03-09,100,100,100,100,98,100,EUR', 'X,2026-03-13,100,100,100,100,100,100,EUR'],
0681|       ['X,2026-03-10,cash_dividend,2,,,EUR', 'X,2026-03-11,unknown_cash_distribution,1,,,EUR'],
0682|     );
0683|     const cash = finding(report, 'DISTRIBUTION');
0684| 
0685|     expect(cash.status).toBe('INDETERMINATE');
0686|     expect(cash.missingEvidence).toEqual([
0687|       'An unknown cash distribution on ex-date 2026-03-11 (actions:actions.csv:3) shares this observation interval; '
0688|       + 'its type is undeclared, so the joint conclusion for this finding cannot be completed.',
0689|     ]);
0690|     expect(finding(report, 'DISTRIBUTION', SIBLING_DATE).missingEvidence).toEqual([OWN_UNKNOWN]);
0691|   });
0692| 
0693|   it('identifies a sibling unknown row even when its amount is missing', () => {
0694|     const report = coreReport(distributionPrices, [
0695|       action('cash_dividend', 2, 2), action('unknown_cash_distribution', undefined, 3, SIBLING_DATE),
0696|     ]);
0697|     const missing = finding(report, 'DISTRIBUTION').missingEvidence;
0698| 
0699|     expect(missing.join(' ')).toContain('An unknown cash distribution on ex-date 2026-03-11 (actions:actions.csv:3)');
0700|     expect(missing).not.toContain(COMPLETE);
0701|   });
0702| 
0703|   it('keeps only the original unknown-category sentence for a non-joint finding', () => {
0704|     const report = coreReport(distributionPrices, [action('unknown_cash_distribution', 1, 2)]);
0705| 
0706|     expect(finding(report, 'DISTRIBUTION').missingEvidence).toEqual([OWN_UNKNOWN]);
0707|   });
0708| 
0709|   it('keeps complete inputs and names a sibling proven-negative contradiction in joint evidence', () => {
0710|     const report = coreReport(distributionPrices, [
0711|       action('cash_dividend', 2, 2), action('cash_dividend', 2, 3, SIBLING_DATE),
0712|       action('capital_gain_distribution', 3, 4, SIBLING_DATE),
0713|     ]);
0714|     const cash = finding(report, 'DISTRIBUTION');
0715|     const joint = cash.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.INTERVAL_JOINT');
0716|     const sibling = finding(report, 'DISTRIBUTION', SIBLING_DATE);
0717| 
0718|     expect(joint?.explanation).toContain('negated for ex-date 2026-03-11');
0719|     expect(cash.missingEvidence).toEqual([COMPLETE]);
0720|     expect(sibling.counterEvidence.map(({ formulaId }) => formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
0721|   });
0722| });
0723| tests/unit/fix7-regressions.test.ts:69:    expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies)');
0724| tests/unit/fix7-regressions.test.ts:73:      'cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0',
0725| tests/unit/fix8-regressions.test.ts:139:      expect(record?.observed).toContain('ordinary=not computable (conflicting currencies)');
0726| tests/unit/fix8-regressions.test.ts:140:      expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies)');
0727| tests/unit/fix8-regressions.test.ts:173:    expect(finding.missingEvidence).toContain('Conflicting currencies (EUR, USD) prevent comparing amounts with prices.');
0728| 
0729|  succeeded in 208ms:
0730| {
0731|   "name": "actionaudit",
0732|   "version": "0.1.0",
0733|   "private": true,
0734|   "type": "module",
0735|   "scripts": {
0736|     "dev": "vite",
0737|     "build": "vite build",
0738|     "preview": "vite preview --port 4173",
0739|     "typecheck": "tsc --noEmit",
0740|     "test": "vitest run",
0741|     "test:e2e": "playwright test",
0742|     "verify:fixtures": "node scripts/verify-fixtures.mjs"
0743|   },
0744|   "dependencies": {
0745|     "decimal.js": "^10.6.0",
0746|     "react": "^19.3.1",
0747|     "react-dom": "^19.3.1"
0748|   },
0749|   "devDependencies": {
0750|     "@playwright/test": "^1.66.0",
0751|     "@types/node": "^24.19.5",
0752|     "@types/react": "^19.3.3",
0753|     "@types/react-dom": "^19.3.0",
0754|     "@vitejs/plugin-react": "^5.2.0",
0755|     "typescript": "^5.9.3",
0756|     "vite": "^7.3.8",
0757|     "vitest": "^5.1.2"
0758|   }
0759| }
0760| export default { test: { include: ['evidence/review/repro-r10-coordinator.test.ts'] } };
0761| /home/hatch/workspace/tmp-cache/npm
0762| /home/hatch/workspace/tmp-cache/playwright
0763| /home/hatch/workspace/tmp-cache/tmp
0764| node_modules
0765| ?? evidence/review/fix10_2_codex_output.txt
0766| 
0767| exec
0768| /bin/bash -lc "sed -n '28,82p' tests/unit/fix7-regressions.test.ts; sed -n '70,185p' tests/unit/fix8-regressions.test.ts; sed -n '1,105p' tests/unit/fix9-regressions.test.ts; ls -ld node_modules; command -v node npm" in /home/hatch/workspace/p048-establishment-fix10
0769| exec
0770| /bin/bash -lc "sed -n '145,198p;477,517p;554,620p;652,708p;878,929p;1110,1160p' src/core/distribution-audit.ts" in /home/hatch/workspace/p048-establishment-fix10
0771| exec
0772| /bin/bash -lc "sed -n '1,46p;190,245p;390,620p;695,730p;775,1055p;1265,1345p' src/core/split-audit.ts; sed -n '1,160p' src/core/evidence.ts" in /home/hatch/workspace/p048-establishment-fix10
0773|  succeeded in 21ms:
0774| import Decimal from 'decimal.js';
0775| import {
0776|   decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
0777|   relativeResidual, withinRelativeTolerance,
0778| } from './decimal';
0779| import {
0780|   CANDIDATE_SPLIT_RATIOS,
0781|   affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0782|   type AffectingDroppedRow,
0783|   type AuditConfig, type AuditStatus, type CorporateAction, type DroppedRow, type EvidenceItem,
0784|   type PriceBasis, type PriceRow, type RowRef,
0785| } from './types';
0786| 
0787| export const SPLIT_WINDOW_SIZE = 5;
0788| 
0789| export interface SplitFactor {
0790|   num: bigint;
0791|   den: bigint;
0792|   ratio: Decimal;
0793|   priceFactor: Decimal;
0794|   volumeFactor: Decimal;
0795| }
0796| 
0797| export function splitFactor(num: bigint, den: bigint): SplitFactor {
0798|   const ratio = decimalFromBigInt(num).div(decimalFromBigInt(den));
0799|   return { num, den, ratio, priceFactor: new Decimal(1).div(ratio), volumeFactor: ratio };
0800| }
0801| 
0802| export function cumulativeSplitFactors(
0803|   factors: readonly SplitFactor[],
0804| ): { priceFactor: Decimal; volumeFactor: Decimal } {
0805|   let priceFactor = new Decimal(1);
0806|   let volumeFactor = new Decimal(1);
0807|   for (const factor of factors) {
0808|     priceFactor = priceFactor.mul(factor.priceFactor);
0809|     volumeFactor = volumeFactor.mul(factor.volumeFactor);
0810|   }
0811|   return { priceFactor, volumeFactor };
0812| }
0813| 
0814| function compareText(a: string, b: string): number {
0815|   if (a < b) return -1;
0816|   return a === b ? 0 : 1;
0817| }
0818| 
0819| function comparePriceRows(a: PriceRow, b: PriceRow): number {
0820|   return dropped.filter(({ entry, certain }) =>
0821|     certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT');
0822| }
0823| 
0824| function checkSide(
0825|   basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
0826|   denominator: Decimal | undefined, tolerancePct: number,
0827| ): SplitSideCheck {
0828|   const side: SplitSideCheck = { basis };
0829|   if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
0830|   if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
0831|   if (numerator !== undefined && denominator !== undefined) {
0832|     const observedRatio = ratioOrUndefined(numerator, denominator);
0833|     if (observedRatio !== undefined) side.observedRatio = observedRatio;
0834|   }
0835|   const { observedRatio, expectedRatio } = side;
0836|   if (observedRatio !== undefined && expectedRatio !== undefined) {
0837|     side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
0838|     side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
0839|   }
0840|   return side;
0841| }
0842| 
0843| /**
0844|  * R-07 confirmation standard (separation condition accepted by the
0845|  * fix-2 N-08 ruling): a median-ratio deviation is heuristic evidence
0846|  * (Book §6.1: market movement is not a mathematical identity), so it
0847|  * confirms an inconsistency only when the observed ratio matches a
0848|  * different concrete factor — another frozen candidate, or 1.0 (no
0849|  * split effect) — within tolerance, refutes the recorded factor beyond
0850|  * tolerance, and the alternative candidate is itself separated from
0851|  * the recorded factor beyond tolerance. The separation condition
0852|  * matters: when the candidate and the recorded factor are within
0853|  * tolerance of each other, an observation matching the candidate
0854|  * cannot deterministically distinguish "candidate factor" from
0855|  * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
0856|  * A deviation matching no concrete alternative also stays
0857|  * SUSPECTED_ANOMALY.
0858|  */
0859| function matchedAlternativeCandidate(
0860|   observed: Decimal, expected: Decimal, tolerancePct: number,
0861| ): Decimal | undefined {
0862|   const candidates = [
0863|     ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
0864|     new Decimal(1),
0865|   ];
0866|   return candidates.find((candidate) =>
0867|     withinRelativeTolerance(observed, candidate, tolerancePct)
0868|     && !withinRelativeTolerance(candidate, expected, tolerancePct));
0869| }
0870| 
0871| const CASH_ACTION_TYPES = new Set([
0872|   'cash_dividend', 'capital_gain_distribution', 'return_of_capital', 'unknown_cash_distribution',
0873| ]);
0874| 
0875| /**
0876|   const prices = dropped.filter(({ entry }) => entry.role === 'prices');
0877|   const actions = dropped.filter(({ entry }) => entry.role === 'actions');
0878|   const single = dropped.length === 1;
0879|   const coverage = `${dropped.length} dropped ${single ? 'row' : 'rows'} ${windowCoverageText(dropped)}`;
0880|   const explanation: string[] = [`${coverage}.`];
0881|   const missing: string[] = [
0882|     `${coverage} and ${single ? 'was' : 'were'} dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}).`,
0883|   ];
0884|   if (prices.length > 0) {
0885|     const certain = prices.some((row) => row.certain);
0886|     const priceInput = certain ? 'The window price input is incomplete.' : 'The window price input may be incomplete.';
0887|     explanation.push(hasMedians
0888|       ? certain
0889|         ? 'The dropped price input means the window medians were computed from incomplete input.'
0890|         : 'The dropped price input means the window medians may rest on incomplete input.'
0891|       : priceInput);
0892|     missing.push(priceInput);
0893|   }
0894|   if (actions.length > 0) {
0895|     const actionInput = actions.some((row) => row.certain)
0896|       ? 'The corporate-action input for the window is incomplete.'
0897|       : 'The corporate-action input for the window may be incomplete.';
0898|     explanation.push(actionInput);
0899|     missing.push(actionInput);
0900|   }
0901|   return {
0902|     evidence: {
0903|       formulaId: 'SPLIT.DROPPED_ROWS',
0904|       observed: droppedEvidenceText(dropped),
0905|       rowRefs,
0906|       explanation: explanation.join(' '),
0907|     },
0908|     missing: missing.join(' '),
0909|   };
0910| }
0911| 
0912| function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
0913|   // Price support requires usable windows and proven price and currency bases.
0914|   if (price.supported === undefined) return 'INDETERMINATE';
0915|   if (!price.supported) {
0916|     const { observedRatio, expectedRatio } = price;
0917|     if (observedRatio !== undefined && expectedRatio !== undefined
0918|       && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
0919|       return 'CONFIRMED_INCONSISTENCY';
0920|     }
0921|     return 'SUSPECTED_ANOMALY';
0922|   }
0923|   // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
0924|   // never be reported as CONSISTENT, even when the price factor checks out.
0925|   if (volume.supported === undefined) return 'INDETERMINATE';
0926|   if (volume.supported === false) return 'SUSPECTED_ANOMALY';
0927|   return 'CONSISTENT';
0928| }
0929| 
0930| function addSideEvidence(
0931|   label: 'price' | 'volume', side: SplitSideCheck, rowRefs: RowRef[],
0932|   supportingEvidence: EvidenceItem[], counterEvidence: EvidenceItem[],
0933| ): void {
0934|   const { observedRatio, expectedRatio, supported } = side;
0935|   // R-13: under an UNKNOWN basis there is no expected ratio to judge
0936|   // against, but the observed ratio and the price rows it came from are
0937|   // still evidence (Book §6.2: UNKNOWN reports the observed change).
0938|   if (observedRatio !== undefined && (expectedRatio === undefined || supported === undefined)) {
0939|     supportingEvidence.push({
0940|       formulaId: label === 'price' ? 'SPLIT.PRICE_OBSERVED' : 'SPLIT.VOLUME_OBSERVED',
0941|       observed: decimalToString(observedRatio),
0942|       rowRefs,
0943|       explanation:
0944|         `The observed median ${label} ratio across the split window; the ${label} basis is `
0945|         + 'undeclared, so no expected factor can be judged against it.',
0946|     });
0947|     return;
0948|   }
0949|   if (observedRatio === undefined || expectedRatio === undefined || supported === undefined) return;
0950|   const evidence = {
0951|     formulaId: label === 'price' ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.VOLUME_FACTOR',
0952|     observed: decimalToString(observedRatio),
0953|     expected: decimalToString(expectedRatio),
0954|     rowRefs,
0955|     explanation: supported
0956|       ? `The median ${label} ratio is within tolerance for the declared ${side.basis} basis.`
0957|       : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0958|   };
0959|   (supported ? supportingEvidence : counterEvidence).push(evidence);
0960| }
0961| 
0962| export function splitWindowCompletenessText(commonCurrencyBasisAssumed: boolean): string {
0963|   return commonCurrencyBasisAssumed
0964|     ? 'The window and basis declarations are complete apart from currency declarations: '
0965|       + 'no currency is declared for the window price rows, so this check assumes a common currency basis.'
0966|     : 'The window and basis declarations are complete.';
0967| }
0968| 
0969| function checkSplitWindow(
0970|   { pre, post }: ReturnType<typeof priceWindows>, action: ValidSplitAction, config: AuditConfig,
0971|   dropped: readonly AffectingDroppedRow[] = [],
0972|   pricesUnavailableCode?: string,
0973| ): SplitEventCheck {
0974|   const { symbol, exDate, splitNum, splitDen } = action;
0975|   const factor = splitFactor(splitNum, splitDen);
0976|   const actionRef = rowRef(action);
0977|   const preRowRefs = pre.map(rowRef);
0978|   const postRowRefs = post.map(rowRef);
0979|   const windowRows = [...pre, ...post];
0980|   const currencyEvidence = unprovenWindowCurrencyEvidence(
0981|     windowRows, 'SPLIT.CURRENCY_BASIS_UNPROVEN', droppedCurrencyConflictRows(dropped),
0982|   );
0983|   const priceCurrencyBasisProven = currencyEvidence === undefined;
0984|   const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
0985|   const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
0986|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0987|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0988|   const price = priceCurrencyBasisProven
0989|     ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
0990|     : { basis: config.priceBasis };
0991|   const commonCurrencyBasisAssumed = price.observedRatio !== undefined
0992|     && windowRows.every((row) => row.currency === undefined);
0993|   const volume = checkSide(
0994|     config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
0995|   );
0996| 
0997|   let expectedPostClose: Decimal | undefined;
0998|   if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
0999|   if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
1000| 
1001|   const actionRecordRefs = [actionRef];
1002|   const firstPost = post[0];
1003|   let firstPostEvidence = '';
1004|   if (firstPost !== undefined) {
1005|     const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
1006|     const gapRows = [...definite, ...possible];
1007|     if (gapRows.length === 0) {
1008|       firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
1009|     } else {
1010|       const gapText = droppedPriceGapText(gapRows);
1011|       firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
1012|         + gapText.charAt(0).toUpperCase() + gapText.slice(1)
1013|         + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
1014|       actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
1015|     }
1016|   }
1017|   const supportingEvidence: EvidenceItem[] = [{
1018|     formulaId: 'SPLIT.ACTION_RECORD',
1019|     observed: `${splitNum}:${splitDen}`,
1020|     rowRefs: actionRecordRefs,
1021|     explanation:
1022|       `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
1023|       + firstPostEvidence,
1024|   }];
1025|   const counterEvidence: EvidenceItem[] = [];
1026|   const windowRefs = [...preRowRefs, ...postRowRefs];
1027|   addSideEvidence('price', price, windowRefs, supportingEvidence, counterEvidence);
1028|   addSideEvidence('volume', volume, windowRefs, supportingEvidence, counterEvidence);
1029|   if (price.supported === false && price.observedRatio !== undefined && price.expectedRatio !== undefined) {
1030|     const alternative = matchedAlternativeCandidate(
1031|       price.observedRatio, price.expectedRatio, config.priceTolerancePct,
1032|     );
1033|     counterEvidence.push(alternative !== undefined
1034|       ? {
1035|         formulaId: 'SPLIT.ALTERNATIVE_FACTOR_MATCH',
1036|         observed: decimalToString(price.observedRatio),
1037|         expected: decimalToString(alternative),
1038|         rowRefs: windowRefs,
1039|         explanation:
1040|           `The observed price ratio matches the alternative factor ${decimalToString(alternative)} `
1041|           + `within tolerance while refuting the recorded factor ${decimalToString(price.expectedRatio)}; `
1042|           + 'the data deterministically follow a different concrete factor than the record declares.',
1043|       }
1044|       : {
1045|         formulaId: 'SPLIT.PRICE_DEVIATION_UNCONFIRMED',
1046|         observed: decimalToString(price.observedRatio),
1047|         expected: decimalToString(price.expectedRatio),
1048|         rowRefs: windowRefs,
1049|         explanation:
1050|           'The median price ratio deviates from the recorded factor but matches no other concrete '
1051|           + 'candidate factor (including 1.0, no split effect); market movement inside the window '
1052|           + 'can produce such a deviation, so it is suspected, not confirmed.',
1053|       });
1054|   }
1055|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1056|   const missingEvidence: string[] = [];
1057|   if (currencyEvidence !== undefined) {
1058|     counterEvidence.push(currencyEvidence);
1059|     missingEvidence.push(currencyEvidence.explanation);
1060|   }
1061|   if (dropped.length > 0) {
1062|     const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, pre.length + post.length > 0);
1063|     counterEvidence.push(evidence);
1064|     missingEvidence.push(missing);
1065|   }
1066|   if (counterEvidence.length === 0) {
1067|     counterEvidence.push({
1068|       formulaId: 'SPLIT.COUNTER_EVIDENCE_SCAN', observed: 'none', rowRefs: [actionRef],
1069|       explanation: 'The available factor comparisons yielded no counter-evidence.',
1070|     });
1071|   }
1072| 
1073|   if (pre.length === 0 || post.length === 0) {
1074|     missingEvidence.push('The price window needs rows both before and on or after the ex-date.');
1075|   }
1076|   if (pricesUnavailableCode !== undefined) {
1077|     missingEvidence.push(
1078|       `The prices file is unavailable (${pricesUnavailableCode}); `
1079|       + 'no usable price rows could be read for the window.',
1080|     );
1081|   }
1082|   if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
1083|   if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
1084|   if (volume.basis === 'UNKNOWN') {
1085|     missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
1086|   }
1087|   if (preMedianVolume?.isZero()) {
1088|     missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
1089|   }
1090|   if (missingEvidence.length === 0) missingEvidence.push(splitWindowCompletenessText(commonCurrencyBasisAssumed));
1091| 
1092|   const baseConclusion = splitConclusion(price, volume, config.priceTolerancePct);
1093|   return {
1094|     symbol, exDate, actionRef, factor, preRowRefs, postRowRefs, droppedRowRefs,
1095|     preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
1096|     price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
1097|     conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
1098|     supportingEvidence, counterEvidence,
1099|     alternatives: ['Market price movement or trading activity during the window can affect the median ratios.'],
1100|     missingEvidence,
1101|   };
1102| }
1103| 
1104| export function checkSplitEvent(
1105|   prices: readonly PriceRow[], action: CorporateAction, config: AuditConfig,
1106|   droppedPrices: readonly DroppedRow[] = [],
1107|       };
1108|     }
1109|   }
1110|   // CANDIDATE_SPLIT_RATIOS is frozen non-empty, so a selection always exists.
1111|   return best!;
1112| }
1113| 
1114| export type VolumeSupport = 'SUPPORTS' | 'CONTRADICTS' | 'MISSING' | 'UNDECLARED_BASIS' | 'UNPROVEN_PRICE_CURRENCY';
1115| 
1116| export interface SplitHypothesis {
1117|   symbol: string;
1118|   /**
1119|    * Finding event date: the declared ex-date for a recorded split (R-15),
1120|    * else the first trading day on/after the suspected ex-date.
1121|    */
1122|   eventDate: string;
1123|   /** Declared ex-date from the action record, when one exists. */
1124|   declaredExDate?: string;
1125|   /** Date of the surviving price row where the jump is first observed. */
1126|   firstObservedDate: string;
1127|   gapDroppedPrices?: readonly GapDroppedPrice[];
1128|   fromDate: string;
1129|   /** Recorded factor when an action record exists, else the window candidate. */
1130|   candidate: SplitFactor;
1131|   windowCandidate: SplitCandidateSelection;
1132|   singleDayRatio: Decimal;
1133|   /** Single-day ratios of every merged anchor (C-01); one entry when unmerged. */
1134|   singleDayRatios: Decimal[];
1135|   /** Scan ratio used to locate candidate windows. Judging it requires a proven currency basis. */
1136|   priceRatio: Decimal;
1137|   priceCurrencyBasisProven: boolean;
1138|   commonCurrencyBasisAssumed: boolean;
1139|   volumeRatio?: Decimal;
1140|   volumeSupport: VolumeSupport;
1141|   hasActionRecord: boolean;
1142|   /**
1143|   if (volumeRatio === undefined) return 'MISSING';
1144|   if (config.volumeBasis === 'UNKNOWN') return 'UNDECLARED_BASIS';
1145|   const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
1146|   return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
1147|     ? 'SUPPORTS'
1148|     : 'CONTRADICTS';
1149| }
1150| 
1151| interface JumpAnchor {
1152|   /** Index of the first post-jump row. */
1153|   index: number;
1154|   singleDayRatio: Decimal;
1155|   record?: ValidSplitAction;
1156| }
1157| 
1158| function findAnchors(
1159|   rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1160| ): JumpAnchor[] {
1161|   const anchors: JumpAnchor[] = [];
1162|   for (let index = 1; index < rows.length; index += 1) {
1163|     const previous = rows[index - 1]!;
1164|     const current = rows[index]!;
1165|     if (previous.close.lte(0) || current.close.lte(0)) continue;
1166|     const singleDayRatio = previous.close.div(current.close);
1167|     // Anchor on an actual overnight jump; the window median below does the scoring.
1168|     if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
1169|     const record = actions
1170|       .filter(isValidSplitAction)
1171|       .filter((action) =>
1172|         action.symbol === current.symbol
1173|         && action.exDate > previous.date
1174|         && action.exDate <= current.date)
1175|       .sort((a, b) => a.sourceRow - b.sourceRow)[0];
1176|     anchors.push({ index, singleDayRatio, record });
1177|   }
1178|   return anchors;
1179| }
1180| 
1181| /**
1182|  * Window rows for an anchor span [firstIndex, lastIndex], isolated from
1183|  * neighboring anchors (R-01): the pre window starts no earlier than the
1184|  * previous anchor's first post-jump row, and the post window ends before
1185|  * the next anchor's first post-jump row.
1186|  */
1187| function anchorWindows(
1188|   rows: PriceRow[],
1189|   firstIndex: number,
1190|   lastIndex: number,
1191|   prevAnchorIndex: number | undefined,
1192|   nextAnchorIndex: number | undefined,
1193| ): { pre: PriceRow[]; post: PriceRow[] } {
1194|   const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
1195|   const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
1196|   return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
1197| }
1198| 
1199| function buildRecordedHypothesis(
1200|   rows: PriceRow[],
1201|   anchor: JumpAnchor,
1202|   prevAnchorIndex: number | undefined,
1203|   nextAnchorIndex: number | undefined,
1204|   splitExDates: readonly string[],
1205|   config: AuditConfig,
1206|   droppedPrices: readonly DroppedRow[] = [],
1207|   droppedActions: readonly DroppedRow[] = [],
1208| ): SplitHypothesis | undefined {
1209|   const previous = rows[anchor.index - 1]!;
1210|   const current = rows[anchor.index]!;
1211|   const record = anchor.record!;
1212|   let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
1213|   // Neighboring recorded splits bound the window as well (R-01).
1214|   const position = splitExDates.indexOf(record.exDate);
1215|   const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
1216|   const nextExDate = position >= 0 && position < splitExDates.length - 1
1217|     ? splitExDates[position + 1]
1218|     : undefined;
1219|   if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
1220|   if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
1221| 
1222|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
1223|   const postMedianClose = medianDecimal(post.map((row) => row.close));
1224|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1225|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1226|   if (priceRatio === undefined) return undefined;
1227| 
1228|   const windowCandidate = selectSplitCandidate(priceRatio);
1229|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1230|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1231|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1232|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1233|     : undefined;
1234|   const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
1235|   const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
1236| 
1237|   const dropped = affectingDroppedRows(
1238|     current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
1239|   );
1240|   const check = checkSplitWindow({ pre, post }, record, config, dropped);
1241|   const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
1242|   const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
1243|   return {
1244|     symbol: current.symbol,
1245|     eventDate: record.exDate,
1246|     declaredExDate: record.exDate,
1247|     firstObservedDate: current.date,
1248|     ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
1249|     fromDate: previous.date,
1250|     candidate: check.factor,
1251|     windowCandidate,
1252|     singleDayRatio: anchor.singleDayRatio,
1253|     singleDayRatios: [anchor.singleDayRatio],
1254|     priceRatio,
1255|     priceCurrencyBasisProven: check.priceCurrencyBasisProven,
1256|     commonCurrencyBasisAssumed: check.commonCurrencyBasisAssumed,
1257|     volumeRatio,
1258|     volumeSupport,
1259|     hasActionRecord: true,
1260|     recordExistence: 'usable',
1261|     actionRef: check.actionRef,
1262|     preRowRefs: pre.map(rowRef),
1263|     postRowRefs: post.map(rowRef),
1264|     droppedRowRefs: check.droppedRowRefs,
1265|     conclusion: check.conclusion,
1266|     supportingEvidence: check.supportingEvidence,
1267|     counterEvidence: check.counterEvidence,
1268|     alternatives: [...new Set([...check.alternatives, ...HYPOTHESIS_ALTERNATIVES])],
1269|     missingEvidence: check.missingEvidence,
1270|   };
1271| }
1272| 
1273| function buildMergedHypothesis(
1274|   rows: PriceRow[],
1275|   cluster: JumpAnchor[],
1276|   prevAnchorIndex: number | undefined,
1277|   nextAnchorIndex: number | undefined,
1278|   config: AuditConfig,
1279|   droppedPrices: readonly DroppedRow[] = [],
1280|   droppedActions: readonly DroppedRow[] = [],
1281|   actionsUnavailableCode?: string,
1282|   actionsNotProvided = false,
1283| ): SplitHypothesis | undefined {
1284|   const first = cluster[0]!;
1285|   const last = cluster[cluster.length - 1]!;
1286|   const previous = rows[first.index - 1]!;
1287|   const current = rows[first.index]!;
1288|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
1289|   const interior = rows.slice(first.index, last.index);
1290|   // Fix-2: dropped rows inside the hypothesis window downgrade like
1291|   // any split check (the no-record cap already keeps this at
1292|   // SUSPECTED or below, so the downgrade is recorded as evidence and
1293|   // missing input). Computed before the currency gate and the
1294|   // record-existence evidence: fix-4 K-02 five-tier wording needs
1295|   // the dropped action rows, and fix-9 F-01 puts certain
1296|   // currency-conflict price drops inside the gate set.
1297|   const dropped = affectingDroppedRows(
1298|     current.symbol, pre, post,
1299|     {
1300|       prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
1301|       nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
1302|     },
1303|     droppedPrices, droppedActions,
1304|   );
1305|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1306|   const gateRows = [...pre, ...interior, ...post];
1307|   const currencyEvidence = unprovenWindowCurrencyEvidence(
1308|     gateRows, 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
1309|     droppedCurrencyConflictRows(dropped),
1310|   );
1311|   const priceCurrencyBasisProven = currencyEvidence === undefined;
1312|   const commonCurrencyBasisAssumed = priceCurrencyBasisProven
1313|     && gateRows.every((row) => row.currency === undefined);
1314|   // Fix-9 F-01: a certain price row dropped inside the first anchor
1315|   // gap (between the last pre-jump row and the first post-jump row)
1316|   // for a currency conflict is a complete price observation rejected
1317|   // only for its currency declaration: the series contains an
1318|   // observation on that day, so the move's first leg is dated there.
1319|   // The event is dated to the earliest such day; firstObservedDate
1320|   // keeps the first surviving post-jump row, and the hypothesis text
1321|   // discloses the difference. Rows dropped for unusable values carry
1322|   // no observation to date a leg to and do not shift the event date.
1323|   const gapDroppedDates = dropped
1324|     .filter(({ entry, certain }) =>
1325|       certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
1326|       && entry.reliableDate && entry.date !== undefined
1327|       && entry.date > previous.date && entry.date < current.date)
1328|     .map(({ entry }) => entry.date!)
1329|     .sort();
1330|   const eventDate = gapDroppedDates[0] ?? current.date;
1331| 
1332|   // The scan locates potentially relevant windows by their raw close values.
1333|   // Candidate-based evidence requires a proven window currency basis.
1334|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
1335|   const postMedianClose = medianDecimal(post.map((row) => row.close));
1336|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1337|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1338|   if (priceRatio === undefined) return undefined;
1339| 
1340|   const windowCandidate = selectSplitCandidate(priceRatio);
1341|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
1342|     return undefined;
1343|   }
1344|   // The anchoring jump itself must sit closer to the candidate than to no
1345|   // jump. For a merged cluster the relevant jump is the combined overnight
1346|   // move (product of the single-day ratios): one leg of a two-day move can
1347|   // sit marginally closer to no-jump while the combined move is split-like.
1348|   const combinedJump = cluster.reduce(
1349|     (product, anchor) => product.mul(anchor.singleDayRatio),
1350|     new Decimal(1),
1351|   );
1352|   if (
1353|     logResidual(combinedJump, windowCandidate.factor.ratio)
1354|       .gt(logResidual(combinedJump, new Decimal(1)))
1355|   ) {
1356|     return undefined;
1357|   }
1358| 
1359|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1360|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1361|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1362|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1363|     : undefined;
1364|   const volumeSupport = priceCurrencyBasisProven
1365|     ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
1366|     : 'UNPROVEN_PRICE_CURRENCY';
1367| 
1368|   const preRowRefs = pre.map(rowRef);
1369|   const postRowRefs = post.map(rowRef);
1370|   const windowRefs = [...preRowRefs, ...postRowRefs];
1371| 
1372|   const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
1373|     formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
1374|     observed: decimalToString(priceRatio),
1375|     expected: decimalToString(windowCandidate.factor.ratio),
1376|     rowRefs: windowRefs,
1377|     explanation:
1378|       'The window-median price ratio is within tolerance of the candidate split ratio; '
1379|       + 'a price ratio alone can never confirm a split.',
1380|   }] : [];
1381|   if (priceCurrencyBasisProven && cluster.length > 1) {
1382|     for (const anchor of cluster) {
1383|       supportingEvidence.push({
1384|         formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
1385|         observed: decimalToString(anchor.singleDayRatio),
1386|         rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
1387|         explanation:
1388|           `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
1389|           + 'within one window are reported as one hypothesis (combined window ratio above).',
1390|       });
1391|     }
1392|   }
1393|   // Fix-6 J-04: evidence inherits the main computation's window,
1394|   // symbol and type constraints. Within that window a reliable
1395|   // date excludes event-date candidacy even if symbol or type is
1396|   // unknown. Unreliable symbol attribution can still leave the
1397|   // window input for this symbol incomplete.
1398|   const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
1399|   const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
1400|   const isCertainSplit = ({ entry, certain }: AffectingDroppedRow): boolean =>
1401|     certain && entry.reliableActionType && entry.actionType !== undefined
1402|     && SPLIT_TYPES.has(entry.actionType);
1403|   const certainSplitDropped = droppedActionRows.filter((row) =>
1404|     isCertainSplit(row) && row.entry.exDate === current.date);
1405|   const offDateSplitDropped = droppedActionRows.filter((row) =>
1406|     isCertainSplit(row) && row.entry.exDate !== current.date);
1407|   const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
1408|   const isOffDate = ({ entry }: AffectingDroppedRow): boolean =>
1409|     entry.reliableDate && entry.exDate !== current.date;
1410|   const offDateUnknownRows = unknownActionRows.filter(isOffDate);
1411|   const eventDateUnknownRows = unknownActionRows.filter((row) => !isOffDate(row));
1412|   const offDateSymbolUnknownRows = offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol);
1413|   const recordExistence: SplitHypothesis['recordExistence'] =
1414|     actionsNotProvided ? 'not-provided'
1415|       : actionsUnavailableCode !== undefined ? 'unavailable'
1416|         : certainSplitDropped.length > 0 ? 'dropped'
1417|           : eventDateUnknownRows.length > 0 || offDateSymbolUnknownRows.length > 0 ? 'unknown'
1418|             : 'absent';
1419|   const unknownOffDateOnly = recordExistence === 'unknown' && eventDateUnknownRows.length === 0;
1420|   const offDateUnknownDates = unknownOffDateOnly
1421|     ? [...new Set(offDateSymbolUnknownRows.map(({ entry }) => entry.exDate!))].sort()
1422|     : undefined;
1423|   const offDateUnknownDateText = offDateUnknownDates?.join(', ');
1424|     // Hard cap (Book §0.3): without an action record a split-like jump is at
1425|     // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
1426|     conclusion: downgradeForDroppedRows(
1427|       !priceCurrencyBasisProven || volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
1428|     ),
1429|     supportingEvidence,
1430|     counterEvidence,
1431|     alternatives: [...HYPOTHESIS_ALTERNATIVES],
1432|     missingEvidence,
1433|   };
1434| }
1435| 
1436| /**
1437|  * Detects split-like price jumps per symbol. Recorded splits without a
1438|  * split-like jump are covered by checkSplitEvents, not by this scan.
1439|  * Adjacent unrecorded anchors (index gap at most the window size) merge
1440|  * into one hypothesis judged on the combined window (C-01); windows are
1441|  * isolated from neighboring anchors so adjacent events cannot contaminate
1442|  * each other's medians (R-01).
1443|  */
1444| export function detectSplitHypotheses(
1445|   prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1446|   droppedPrices: readonly DroppedRow[] = [],
1447|   droppedActions: readonly DroppedRow[] = [],
1448|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1449|   notProvidedFiles: Partial<Record<'prices' | 'actions' | 'intraday', true>> = {},
1450| ): SplitHypothesis[] {
1451|   const pricesBySymbol = new Map<string, PriceRow[]>();
1452|   for (const row of prices) {
1453|     const rows = pricesBySymbol.get(row.symbol) ?? [];
1454|     rows.push(row);
1455|     pricesBySymbol.set(row.symbol, rows);
1456|   }
1457| 
1458|   const hypotheses: SplitHypothesis[] = [];
1459|   for (const symbol of [...pricesBySymbol.keys()].sort(compareText)) {
1460|     const rows = pricesBySymbol.get(symbol)!.sort(comparePriceRows);
1461|     const anchors = findAnchors(rows, actions, config);
1462|     const splitExDates = [...new Set(
1463|       actions.filter(isValidSplitAction)
1464|         .filter((action) => action.symbol === symbol)
1465|         .map((action) => action.exDate),
1466|     )].sort(compareText);
1467| 
1468|     let cluster: JumpAnchor[] = [];
1469|     const flushCluster = (nextAnchorIndex: number | undefined) => {
1470|       if (cluster.length === 0) return;
1471|       const firstPosition = anchors.indexOf(cluster[0]!);
1472|       const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
1473|       const hypothesis = buildMergedHypothesis(
1474|         rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
1475|         unavailableFiles.actions, notProvidedFiles.actions === true,
1476|       );
1477|       if (hypothesis !== undefined) hypotheses.push(hypothesis);
1478|       cluster = [];
1479|     };
1480| 
1481|     for (let position = 0; position < anchors.length; position += 1) {
1482|       const anchor = anchors[position]!;
1483|       if (anchor.record !== undefined) {
1484|         flushCluster(anchor.index);
1485|         const hypothesis = buildRecordedHypothesis(
1486|           rows,
1487|           anchor,
1488|           position > 0 ? anchors[position - 1]!.index : undefined,
1489|           position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
1490|           splitExDates,
1491|           config,
1492|           droppedPrices,
1493|           droppedActions,
1494|         );
1495|         if (hypothesis !== undefined) hypotheses.push(hypothesis);
1496|         continue;
1497|       }
1498|       const lastInCluster = cluster[cluster.length - 1];
1499|       if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
1500|         flushCluster(anchor.index);
1501|       }
1502|       cluster.push(anchor);
1503|     }
1504|     flushCluster(undefined);
1505| import { decimalToString } from './decimal';
1506| import { distributionCompletenessText, type DistributionCheck } from './distribution-audit';
1507| import type { SessionCheck } from './session-audit';
1508| import { droppedPriceGapText, splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
1509| import type {
1510|   AuditFinding,
1511|   AuditInput,
1512|   AuditStatus,
1513|   EvidenceItem,
1514|   FindingCategory,
1515|   RowRef,
1516|   Severity,
1517|   ValidationIssue,
1518| } from './types';
1519| 
1520| // Book §5 FR-10 / §7.2: every finding states supporting evidence,
1521| // counter-evidence, alternative explanations, and missing evidence, each
1522| // evidence item anchored to real source rows. This module only converts the
1523| // frozen T005–T008 check results into findings; it never upgrades a status
1524| // (Book §6.5) and never invents a row reference or a hash. Finding ids are
1525| // assigned by audit.ts after the deterministic sort.
1526| 
1527| export type FindingDraft = Omit<AuditFinding, 'id'>;
1528| 
1529| /** Finding code for a split-like jump with no corporate action record. */
1530| export const SPLIT_LIKE_JUMP_NO_RECORD = 'SPLIT_LIKE_JUMP_NO_RECORD';
1531| /** Finding code for a recorded split whose observed factor contradicts the record. */
1532| export const SPLIT_FACTOR_MISMATCH = 'SPLIT_FACTOR_MISMATCH';
1533| 
1534| /**
1535|  * Severity follows the four-state conclusion (Book §6.5): a confirmed
1536|  * inconsistency is HIGH, a suspected anomaly MEDIUM, an indeterminate result
1537|  * LOW, and a consistent result INFO. Validation WARNINGs are the one
1538|  * exception: they stay LOW because a warning alone does not assert an
1539|  * anomaly in the audited values.
1540|  */
1541| export function severityForStatus(status: AuditStatus, category?: FindingCategory): Severity {
1542|   if (category === 'VALIDATION' && status === 'SUSPECTED_ANOMALY') return 'LOW';
1543|   switch (status) {
1544|     case 'CONFIRMED_INCONSISTENCY':
1545|       return 'HIGH';
1546|     case 'SUSPECTED_ANOMALY':
1547|       return 'MEDIUM';
1548|     case 'INDETERMINATE':
1549|       return 'LOW';
1550|     case 'CONSISTENT':
1551|       return 'INFO';
1552|   }
1553| }
1554| 
1555| function copyEvidence(items: readonly EvidenceItem[]): EvidenceItem[] {
1556|   return items.map((item) => ({ ...item, rowRefs: item.rowRefs.map((ref) => ({ ...ref })) }));
1557| }
1558| 
1559| /**
1560|  * Guarantees the frozen report shape without fabricating evidence: items
````

