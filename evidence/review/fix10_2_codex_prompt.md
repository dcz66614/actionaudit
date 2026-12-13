Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.

You are implementing fix group fix10-2 of the T013 fix-10 round. Fix group fix10-1 (E-01/E-02) is already applied in the working tree; read the current code before editing. Read first: 05_code_review/REVIEW_REPORT_R10.md sections 5.3-5.7 (E-03..E-07) and the coordinator repro evidence/review/repro-r10-coordinator.test.ts (tests E-03, E-03b, E-04, X-01, X-02, X-03 must turn green; E-01a/E-01b/E-02 and controls C1-C6 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r10.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline after fix10-1 is 6 failed / 9 passed.

Coordinator ruling (fix-10 general principle): the scope of every universal/completeness statement must match the range the finding actually cites, dropped observations count as observations, and presenting a computed value that relies on the common-currency-basis assumption counts as relying on it.

## Fix E-03 (P2): assumption-disclosure predicate must cover INTERVAL_JOINT per-event presentation

In src/core/distribution-audit.ts, commonCurrencyBasisAssumed (universeUndeclared && (...)) covers presented interpretations, proven negatives, multi-row category subtotals, and cross-row subtraction, but not the DIST.INTERVAL_JOINT per-event presentation: when joint, prevClose is usable, and an event is not negated, complete (cashCapGainComplete) and subtractionComparable, the evidence presents a numeric "D=..., multiplier=..." computed under the common-basis assumption (under UNKNOWN field semantics D adds cash + capital gain across categories). Add a condition to the predicate: joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(event => !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable). This must mirror the perEvent presentation branch exactly (same three conditions that produce a numeric D). No other predicate change.

## Fix E-04 (P2): declared currency conflicts must name the conflicting rows

In src/core/distribution-audit.ts:
1. The missingEvidence conflict sentence currently reads "Conflicting currencies (EUR, USD) prevent comparing amounts with prices." Replace with "Conflicting currencies prevent comparing amounts with prices: {list}." where list names every participating row that declares a currency, formatted "{sourceFile}:{sourceRow} ({currency})", over the universe participants (clusterAmountRows then priceRows, in their existing order). Example: "actions:actions.csv:2 (USD), prices:prices.csv:2 (EUR), prices:prices.csv:3 (EUR)".
2. ordinaryUncomputableReason's conflicting branch currently reads "not computable (conflicting currencies)". Replace with "not computable (conflicting currencies: {list})" where list names the ordinary-basis component rows that declare a currency (cash + capital-gain amount rows under INCLUDES_CAPITAL_GAINS, else cash amount rows), same format.
3. The INTERVAL_JOINT jointLimitations conflict sentence "Conflicting currencies prevent comparing amounts with prices." stays verbatim; immediately after it push a second sentence "The conflicting rows are {list}." with the same universe list as (1).

Permitted assertion rewrites (these existing tests lock the old wording that this fix necessarily changes; rewrite them to the new exact strings, keeping exact-match strength — the new strings pin the same clause plus the row identities):
- tests/unit/fix8-regressions.test.ts: the exact missingEvidence sentence "Conflicting currencies (EUR, USD) prevent comparing amounts with prices." becomes the new sentence for that scenario (verify the identities by running).
- tests/unit/fix7-regressions.test.ts (two spots) and tests/unit/fix8-regressions.test.ts (two spots): "ordinary=not computable (conflicting currencies)" / "ordinary not computable (conflicting currencies)" become the new reason strings for those scenarios.
No other existing assertion may be edited. If any other existing test fails, stop and report it instead of editing.

## Fix E-05 (P2): undeclared-currency rows must not be summed into a proven subtotal

In src/core/distribution-audit.ts, currencyBreakdown sums rows per currency including an "undeclared" group. Two rows with undeclared currency are not a proven same-currency group (in a mixed universe the common-basis assumption does not apply), so "undeclared 2" states an unproven total. Change currencyBreakdown: declared-currency groups keep their summed presentation; undeclared rows are listed one entry per row, "undeclared {amount}", in row order, after the declared groups. A single undeclared row renders exactly as today ("undeclared 1"), so existing presentations with one undeclared row are byte-identical. Example: EUR 2 + undeclared 1 + undeclared 1 renders "EUR 2 + undeclared 1 + undeclared 1".

## Fix E-06 (P3): zero pre-split median — ratio not computable, disclosure follows median presentation

In src/core/split-audit.ts checkSplitWindow: the price ratio is preMedianClose / postMedianClose. A zero pre-split median close currently yields observedRatio 0 with supported=false (SUSPECTED), although a zero median price is not a usable ratio observation — symmetric to the existing zero post-split median handling ("A zero post-split median close prevents computing the price ratio.") and the zero pre-split median volume handling. Fix:
1. When preMedianClose is zero, treat the price ratio as not computable: pass no numerator to the price checkSide call so observedRatio and supported stay undefined (conclusion INDETERMINATE via the existing path). expectedPostClose stays computed from preMedianClose as today.
2. Add missingEvidence sentence "A zero pre-split median close prevents computing the price ratio." adjacent to the existing zero post-split sentence.
3. Change the disclosure flag: commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined && windowRows.every(row => row.currency === undefined). Rationale: the medians are computed and presented (expected post-split median close; the recorded-hypothesis text presents the window-median ratio, which is 0 in the zero-pre case), and median aggregation over undeclared rows relies on the common-basis assumption. Medians are only computed when the basis is proven, so the proven condition is implied. The dropped-conflict-gated case (medians undefined) must keep the flag false, as today.

Expected X-02 result: check.price.observedRatio undefined, expectedPostClose defined (0), finding hypothesis still contains "window-median close ratio is 0", conclusion INDETERMINATE, and the report limitations disclose the common-basis assumption.

## Fix E-07 (P3): merged single-day ratios spanning a dropped-row gap must not claim a single day

In src/core/split-audit.ts buildMergedHypothesis, the SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO evidence says "Single-day close ratio into {date}; ..." even when a dropped price row falls between the anchor's two surviving rows. Fix per anchor:
- Definite gap rows: dropped price rows with certain === true, reliableDate, and rows[anchor.index-1].date < entry.date < rows[anchor.index].date. When present, the explanation becomes: "Close ratio into {date} from the previous surviving row dated {prevDate}, spanning dropped price data dated {dates} ({identities}); adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
- Possible gap rows only (price-role dropped rows with !reliableDate, which may fall in the gap): "Close ratio into {date} from the previous surviving row dated {prevDate}; dropped price data with unknown attribution ({identities}) may fall in this gap. Adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
- No gap rows: keep the current explanation byte-identical.
Reuse/generalize the gap helper from fix10-1 (recorded gap is [exDate, firstSurviving); merged anchor gap is (prevDate, anchorDate) — generalize the helper bounds rather than duplicating logic).

Same-family scope fix for the merged hypothesis text: when the first anchor gap contains definite dropped price rows but the event is dated to the surviving row (firstObservedDate === eventDate, e.g. bad-numeric drop), src/core/evidence.ts splitNoRecordHypothesisText must disclose the gap. Carry the first-anchor gap rows on the hypothesis (reuse the gapDroppedPrices field from fix10-1; compute it for the first anchor gap (previous.date, current.date)). In the text, when firstObservedDate === eventDate and definite gap rows exist, append: " Dropped price data dated {dates} ({identities}) falls between the previous surviving row and {eventDate}, so the first day of the move cannot be proven." When firstObservedDate !== eventDate the existing observedNote already discloses the gap; do not add a second note. Possible-only gap rows: append the may-fall variant instead ("Dropped price data with unknown attribution ({identities}) may fall between the previous surviving row and {eventDate}, so the first day of the move cannot be proven.").

## Repro migration

After the repro is 15/15 green: move evidence/review/repro-r10-coordinator.test.ts to tests/unit/repro-r10-coordinator.test.ts byte-identical (git mv semantics; import paths are the same depth, no edits), and delete evidence/review/vitest.repro-r10.config.ts. Verify with cmp against the pre-move content that the moved file is byte-identical, and report the cmp result.

## Regression tests

Append to tests/unit/fix10-regressions.test.ts (fix10-2 portion). Cover at least:
- E-03: all-undeclared joint interval with one complete event and one missing-amount event => INTERVAL_JOINT presents D/multiplier for the complete event AND limitations disclose the assumption. UNKNOWN-semantics variant (cash 2 + capital gain 1, sibling missing amount) => "D=3" presented and disclosed. Control: all-undeclared joint interval where every event is incomplete (no numeric D presented) and no other predicate condition holds => no assumption disclosure from the joint presentation.
- E-04: audit A (USD amount row) vs audit B (USD endpoint price) => missingEvidence names actions:actions.csv:2 (USD) in A and prices:prices.csv:3 (USD) in B, and the two findings' missingEvidence differ. Ordinary reason names the conflicting component rows.
- E-05: EUR 2 + undeclared 1 + undeclared 1 => ACTION_RECORD observed contains "EUR 2 + undeclared 1 + undeclared 1" and not "undeclared 2"; declared-only breakdown unchanged (EUR 2 + USD 3 shape); single undeclared row still "undeclared 1".
- E-06: zero pre median core scenario => observedRatio undefined, INDETERMINATE, zero-pre missingEvidence sentence, limitations disclose. Zero post median all-undeclared => disclosure present with zero-post sentence. Declared-currency zero pre median => INDETERMINATE and NO assumption disclosure (over-disclosure guard).
- E-07: Worker merged scenario with bad-numeric drop in the first anchor gap => gap ratio explanation matches /dropped|gap|surviving/ and names the dropped row; hypothesis text carries the gap note. Clean merged control (no drops) => explanations keep "Single-day close ratio into" verbatim and no gap note.

Model the tests on the repro helpers and fix9-regressions style.

## Gates (run all, report exit codes and counts)

export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
1. npx vitest run --config evidence/review/vitest.repro-r10.config.ts (expect 15 passed / 0 failed) — run before the migration move
2. npm run typecheck
3. npm test (after migration; includes the 15 migrated repro tests)
4. npm run build
5. npm run verify:fixtures
6. npm run test:e2e
7. node scripts/verify-privacy.mjs

Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ (spec originals) and do not change AA fixture expectations. In your final message, list every file you changed, the repro result, the migration cmp result, the assertion rewrites you made (file:line, old -> new), and each gate's exit code and test counts.
