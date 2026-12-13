Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.

You are implementing fix group fix9-1 of the T013 fix-9 round. Read first: 05_code_review/REVIEW_REPORT_R9.md sections 5.1 (F-01) and 5.2 (F-02), and the coordinator repro evidence/review/repro-r9-coordinator.test.ts (tests F-01, F-01b, F-02, F-02b must turn green; controls C1-C6 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r9.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline is 8 failed / 6 passed.

## Fix F-01 (P1): merged split hypothesis currency gate must cover interior price rows

In src/core/split-audit.ts, buildMergedHypothesis computes the currency gate over [...pre, ...post] only (anchorWindows returns pre = rows[preStart:firstIndex], post = rows[lastIndex:postEnd]). The interior rows rows[firstIndex:lastIndex] participate in the single-day ratios (SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO evidence uses rows[anchor.index-1] and rows[anchor.index] for every anchor in the cluster) and in combinedJump, but are not gated. Fix: the gate row set passed to unprovenWindowCurrencyEvidence must be pre + interior + post, i.e. every price row participating in the window-median ratio, any single-day ratio, or combinedJump. The median row sets (pre/post) themselves stay unchanged. When an interior row is undeclared or in a conflicting currency, the existing machinery must then produce: conclusion INDETERMINATE, no SPLIT_LIKE_JUMP_NO_RECORD code (evidence.ts already gates the code on priceCurrencyBasisProven), no SINGLE_DAY_RATIO and no PRICE_RATIO evidence, and a SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN evidence item naming the interior row (file:row and its currency or "undeclared").

Also make the unprovenWindowCurrencyEvidence explanation accurate for the interior case: it currently says "so the median close ratio cannot be judged". Broaden it so it covers every ratio that uses the named rows (median and single-day ratios), e.g. "so the window price ratios that use these rows cannot be judged". Keep the recorded-window (checkSplitWindow) behavior otherwise identical; its gate set is already exactly its median rows. Check src/core/evidence.ts line ~89 for the parallel recorded-hypothesis wording and keep the two consistent if you change the phrasing.

Do not change hypothesis generation (the raw-close scan that locates candidate windows stays as is; an unproven basis still yields an INDETERMINATE hypothesis finding, matching the existing pre/post-unproven behavior and repro F-06's expectation that the finding exists).

## Fix F-02 (P2): distributionAmount gated by real component dependency, currency dimension included

In src/core/distribution-audit.ts, computableKinds is currently wrapped in the precondition (priceComparisonProven || priceRows.length === 0), where priceComparisonProven is the currency basis over the whole universe (all amount rows + price rows). That makes an undeclared-currency return_of_capital or unknown_cash_distribution row void the TOTAL distributionAmount even though TOTAL does not depend on those components. Fix: remove the global priceComparisonProven precondition from computableKinds. Each interpretation's distributionAmount is gated only by (a) completeness of its real component categories across cluster events (existing checks) and (b) currencyBasis(...).comparable over exactly its component amount rows (existing per-kind row sets: ORDINARY_ONLY uses totalRows under INCLUDES_CAPITAL_GAINS else cashRows; TOTAL and DOUBLE_COUNT use totalRows; UNKNOWN_COUNTED uses unknownCountedRows). Keep the provenNegativeDates.length === 0 precondition (a negated INCLUDES theory still withholds every interpretation amount). Keep priceComparisonProven as the gate for theoretical multipliers (theoryBroken), for the conclusion (computable), and for INTERVAL_JOINT multiplier presentation — those are unchanged. Expected results: cash EUR 2 + ROC 3 undeclared + EUR prices => TOTAL distributionAmount "2", ROC presentation stays "undeclared 3", multipliers still withheld, conclusion still INDETERMINATE. Cash EUR 2 + unknown 3 undeclared => TOTAL "2", UNKNOWN_COUNTED amount undefined.

## Data dictionary sync (docs/DATA_DICTIONARY.md, "Currency basis contract (fix-8)" section)

- F-01: the split-window sentence must state the basis is required across every price row participating in the judged ratios, including interior rows of a merged multi-anchor window that enter single-day ratios.
- F-02: narrow the universe wording: an interpretation's distributionAmount requires a proven currency basis among its own component amount rows only; amount-to-price comparisons (theoretical multipliers and conclusions depending on them) require a proven basis over the participating amount rows and the endpoint price rows. ROC/unknown rows do not participate in TOTAL/ORDINARY_ONLY/DOUBLE_COUNT amounts.

## Regression tests

Create tests/unit/fix9-regressions.test.ts (fix9-1 portion; more will be appended in fix9-2). Cover at least:
- F-01: merged window (closes 100,100,100,50,25,25,25) with interior row (close 50) undeclared => INDETERMINATE, no code, no SINGLE_DAY_RATIO/PRICE_RATIO evidence, CURRENCY_BASIS_UNPROVEN names the interior row. Interior row in USD => same gating. Interior row in a third conflicting currency with pre/post split EUR/USD is covered by the USD variant; also add a clean merged control (all EUR) => SUSPECTED_ANOMALY with SPLIT_LIKE_JUMP_NO_RECORD and two SINGLE_DAY_RATIO items, proving the gate did not over-suppress. Add a single-anchor unproven control if cheap (existing fix8 regressions may already cover; do not duplicate needlessly).
- F-02: ROC undeclared => TOTAL "2", ROC presentation "undeclared 3", TOTAL theoreticalMultiplier undefined, conclusion INDETERMINATE. Unknown undeclared => TOTAL "2", UNKNOWN_COUNTED undefined. ROC declared USD with EUR cash and EUR prices => TOTAL "2" still presented (ROC is not a TOTAL component), multipliers withheld. Cash undeclared with EUR ROC and EUR prices => TOTAL still withheld (cash is a real component; guards against over-relaxation).

Model the tests on evidence/review/repro-r9-coordinator.test.ts helpers (workerReport / corePrices / action) and tests/unit/fix8-regressions.test.ts style. Do not weaken or rewrite any existing assertion. If an existing test fails because it locked the old F-01/F-02 behavior, stop and report it instead of editing the assertion.

## Gates (run all, report exit codes and counts)

export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
1. npx vitest run --config evidence/review/vitest.repro-r9.config.ts (expect F-01/F-01b/F-02/F-02b green, F-03..F-06 still red, C1-C6 green: 4 failed / 10 passed)
2. npm run typecheck
3. npm test
4. npm run build
5. npm run verify:fixtures
6. npm run test:e2e
7. node scripts/verify-privacy.mjs

Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ (spec originals) and do not change AA fixture expectations. In your final message, list every file you changed, the repro result, and each gate's exit code and test counts.
