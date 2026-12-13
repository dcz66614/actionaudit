## evidence/review/fix10_2_codex_prompt.md
SHA-256: 09c750285f7678a2970e2e3f23b4d06411b2b9369dbcbf9b5fcb06a1b6c2b3c6
Bytes: 12640
Lines: 72

````text
0001| Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.
0002| 
0003| You are implementing fix group fix10-2 of the T013 fix-10 round. Fix group fix10-1 (E-01/E-02) is already applied in the working tree; read the current code before editing. Read first: 05_code_review/REVIEW_REPORT_R10.md sections 5.3-5.7 (E-03..E-07) and the coordinator repro evidence/review/repro-r10-coordinator.test.ts (tests E-03, E-03b, E-04, X-01, X-02, X-03 must turn green; E-01a/E-01b/E-02 and controls C1-C6 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r10.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline after fix10-1 is 6 failed / 9 passed.
0004| 
0005| Coordinator ruling (fix-10 general principle): the scope of every universal/completeness statement must match the range the finding actually cites, dropped observations count as observations, and presenting a computed value that relies on the common-currency-basis assumption counts as relying on it.
0006| 
0007| ## Fix E-03 (P2): assumption-disclosure predicate must cover INTERVAL_JOINT per-event presentation
0008| 
0009| In src/core/distribution-audit.ts, commonCurrencyBasisAssumed (universeUndeclared && (...)) covers presented interpretations, proven negatives, multi-row category subtotals, and cross-row subtraction, but not the DIST.INTERVAL_JOINT per-event presentation: when joint, prevClose is usable, and an event is not negated, complete (cashCapGainComplete) and subtractionComparable, the evidence presents a numeric "D=..., multiplier=..." computed under the common-basis assumption (under UNKNOWN field semantics D adds cash + capital gain across categories). Add a condition to the predicate: joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(event => !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable). This must mirror the perEvent presentation branch exactly (same three conditions that produce a numeric D). No other predicate change.
0010| 
0011| ## Fix E-04 (P2): declared currency conflicts must name the conflicting rows
0012| 
0013| In src/core/distribution-audit.ts:
0014| 1. The missingEvidence conflict sentence currently reads "Conflicting currencies (EUR, USD) prevent comparing amounts with prices." Replace with "Conflicting currencies prevent comparing amounts with prices: {list}." where list names every participating row that declares a currency, formatted "{sourceFile}:{sourceRow} ({currency})", over the universe participants (clusterAmountRows then priceRows, in their existing order). Example: "actions:actions.csv:2 (USD), prices:prices.csv:2 (EUR), prices:prices.csv:3 (EUR)".
0015| 2. ordinaryUncomputableReason's conflicting branch currently reads "not computable (conflicting currencies)". Replace with "not computable (conflicting currencies: {list})" where list names the ordinary-basis component rows that declare a currency (cash + capital-gain amount rows under INCLUDES_CAPITAL_GAINS, else cash amount rows), same format.
0016| 3. The INTERVAL_JOINT jointLimitations conflict sentence "Conflicting currencies prevent comparing amounts with prices." stays verbatim; immediately after it push a second sentence "The conflicting rows are {list}." with the same universe list as (1).
0017| 
0018| Permitted assertion rewrites (these existing tests lock the old wording that this fix necessarily changes; rewrite them to the new exact strings, keeping exact-match strength — the new strings pin the same clause plus the row identities):
0019| - tests/unit/fix8-regressions.test.ts: the exact missingEvidence sentence "Conflicting currencies (EUR, USD) prevent comparing amounts with prices." becomes the new sentence for that scenario (verify the identities by running).
0020| - tests/unit/fix7-regressions.test.ts (two spots) and tests/unit/fix8-regressions.test.ts (two spots): "ordinary=not computable (conflicting currencies)" / "ordinary not computable (conflicting currencies)" become the new reason strings for those scenarios.
0021| No other existing assertion may be edited. If any other existing test fails, stop and report it instead of editing.
0022| 
0023| ## Fix E-05 (P2): undeclared-currency rows must not be summed into a proven subtotal
0024| 
0025| In src/core/distribution-audit.ts, currencyBreakdown sums rows per currency including an "undeclared" group. Two rows with undeclared currency are not a proven same-currency group (in a mixed universe the common-basis assumption does not apply), so "undeclared 2" states an unproven total. Change currencyBreakdown: declared-currency groups keep their summed presentation; undeclared rows are listed one entry per row, "undeclared {amount}", in row order, after the declared groups. A single undeclared row renders exactly as today ("undeclared 1"), so existing presentations with one undeclared row are byte-identical. Example: EUR 2 + undeclared 1 + undeclared 1 renders "EUR 2 + undeclared 1 + undeclared 1".
0026| 
0027| ## Fix E-06 (P3): zero pre-split median — ratio not computable, disclosure follows median presentation
0028| 
0029| In src/core/split-audit.ts checkSplitWindow: the price ratio is preMedianClose / postMedianClose. A zero pre-split median close currently yields observedRatio 0 with supported=false (SUSPECTED), although a zero median price is not a usable ratio observation — symmetric to the existing zero post-split median handling ("A zero post-split median close prevents computing the price ratio.") and the zero pre-split median volume handling. Fix:
0030| 1. When preMedianClose is zero, treat the price ratio as not computable: pass no numerator to the price checkSide call so observedRatio and supported stay undefined (conclusion INDETERMINATE via the existing path). expectedPostClose stays computed from preMedianClose as today.
0031| 2. Add missingEvidence sentence "A zero pre-split median close prevents computing the price ratio." adjacent to the existing zero post-split sentence.
0032| 3. Change the disclosure flag: commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined && windowRows.every(row => row.currency === undefined). Rationale: the medians are computed and presented (expected post-split median close; the recorded-hypothesis text presents the window-median ratio, which is 0 in the zero-pre case), and median aggregation over undeclared rows relies on the common-basis assumption. Medians are only computed when the basis is proven, so the proven condition is implied. The dropped-conflict-gated case (medians undefined) must keep the flag false, as today.
0033| 
0034| Expected X-02 result: check.price.observedRatio undefined, expectedPostClose defined (0), finding hypothesis still contains "window-median close ratio is 0", conclusion INDETERMINATE, and the report limitations disclose the common-basis assumption.
0035| 
0036| ## Fix E-07 (P3): merged single-day ratios spanning a dropped-row gap must not claim a single day
0037| 
0038| In src/core/split-audit.ts buildMergedHypothesis, the SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO evidence says "Single-day close ratio into {date}; ..." even when a dropped price row falls between the anchor's two surviving rows. Fix per anchor:
0039| - Definite gap rows: dropped price rows with certain === true, reliableDate, and rows[anchor.index-1].date < entry.date < rows[anchor.index].date. When present, the explanation becomes: "Close ratio into {date} from the previous surviving row dated {prevDate}, spanning dropped price data dated {dates} ({identities}); adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
0040| - Possible gap rows only (price-role dropped rows with !reliableDate, which may fall in the gap): "Close ratio into {date} from the previous surviving row dated {prevDate}; dropped price data with unknown attribution ({identities}) may fall in this gap. Adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
0041| - No gap rows: keep the current explanation byte-identical.
0042| Reuse/generalize the gap helper from fix10-1 (recorded gap is [exDate, firstSurviving); merged anchor gap is (prevDate, anchorDate) — generalize the helper bounds rather than duplicating logic).
0043| 
0044| Same-family scope fix for the merged hypothesis text: when the first anchor gap contains definite dropped price rows but the event is dated to the surviving row (firstObservedDate === eventDate, e.g. bad-numeric drop), src/core/evidence.ts splitNoRecordHypothesisText must disclose the gap. Carry the first-anchor gap rows on the hypothesis (reuse the gapDroppedPrices field from fix10-1; compute it for the first anchor gap (previous.date, current.date)). In the text, when firstObservedDate === eventDate and definite gap rows exist, append: " Dropped price data dated {dates} ({identities}) falls between the previous surviving row and {eventDate}, so the first day of the move cannot be proven." When firstObservedDate !== eventDate the existing observedNote already discloses the gap; do not add a second note. Possible-only gap rows: append the may-fall variant instead ("Dropped price data with unknown attribution ({identities}) may fall between the previous surviving row and {eventDate}, so the first day of the move cannot be proven.").
0045| 
0046| ## Repro migration
0047| 
0048| After the repro is 15/15 green: move evidence/review/repro-r10-coordinator.test.ts to tests/unit/repro-r10-coordinator.test.ts byte-identical (git mv semantics; import paths are the same depth, no edits), and delete evidence/review/vitest.repro-r10.config.ts. Verify with cmp against the pre-move content that the moved file is byte-identical, and report the cmp result.
0049| 
0050| ## Regression tests
0051| 
0052| Append to tests/unit/fix10-regressions.test.ts (fix10-2 portion). Cover at least:
0053| - E-03: all-undeclared joint interval with one complete event and one missing-amount event => INTERVAL_JOINT presents D/multiplier for the complete event AND limitations disclose the assumption. UNKNOWN-semantics variant (cash 2 + capital gain 1, sibling missing amount) => "D=3" presented and disclosed. Control: all-undeclared joint interval where every event is incomplete (no numeric D presented) and no other predicate condition holds => no assumption disclosure from the joint presentation.
0054| - E-04: audit A (USD amount row) vs audit B (USD endpoint price) => missingEvidence names actions:actions.csv:2 (USD) in A and prices:prices.csv:3 (USD) in B, and the two findings' missingEvidence differ. Ordinary reason names the conflicting component rows.
0055| - E-05: EUR 2 + undeclared 1 + undeclared 1 => ACTION_RECORD observed contains "EUR 2 + undeclared 1 + undeclared 1" and not "undeclared 2"; declared-only breakdown unchanged (EUR 2 + USD 3 shape); single undeclared row still "undeclared 1".
0056| - E-06: zero pre median core scenario => observedRatio undefined, INDETERMINATE, zero-pre missingEvidence sentence, limitations disclose. Zero post median all-undeclared => disclosure present with zero-post sentence. Declared-currency zero pre median => INDETERMINATE and NO assumption disclosure (over-disclosure guard).
0057| - E-07: Worker merged scenario with bad-numeric drop in the first anchor gap => gap ratio explanation matches /dropped|gap|surviving/ and names the dropped row; hypothesis text carries the gap note. Clean merged control (no drops) => explanations keep "Single-day close ratio into" verbatim and no gap note.
0058| 
0059| Model the tests on the repro helpers and fix9-regressions style.
0060| 
0061| ## Gates (run all, report exit codes and counts)
0062| 
0063| export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
0064| 1. npx vitest run --config evidence/review/vitest.repro-r10.config.ts (expect 15 passed / 0 failed) — run before the migration move
0065| 2. npm run typecheck
0066| 3. npm test (after migration; includes the 15 migrated repro tests)
0067| 4. npm run build
0068| 5. npm run verify:fixtures
0069| 6. npm run test:e2e
0070| 7. node scripts/verify-privacy.mjs
0071| 
0072| Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ (spec originals) and do not change AA fixture expectations. In your final message, list every file you changed, the repro result, the migration cmp result, the assertion rewrites you made (file:line, old -> new), and each gate's exit code and test counts.
````

## evidence/review/fix6_1_codex_prompt.md
SHA-256: 9a848c2b92e1307feb8689e8cda022171d2a64de55d58178c57b5856d79cb4f7
Bytes: 8184
Lines: 65

````text
0001| This is an authorized defensive code-repair task on the user's own project (ActionAudit, a local market-data audit tool) in this repository only. Read-only analysis plus targeted source edits in this repo; no live systems, no network targets, no exploit development. The goal is to make the audit tool's evidence statements provably accurate so its reports never overstate what the input data proves.
0002| 
0003| You are fixing round-6 review findings J-02 and J-03 in src/core/distribution-audit.ts, plus a comment correction in src/io/csv.ts. Work in the current directory. Do not modify any test files. Do not change conclusion logic outcomes (statuses must stay identical for all inputs); only evidence computation/wording and internal classification change.
0004| 
0005| ## Background: current code (src/core/distribution-audit.ts, buildCheck)
0006| 
0007| - `clusterEvents` holds per-group usable amounts; empty action sets yield zero placeholders.
0008| - `ordinaryNegative = clusterEvents.some(e => e.ordinary.lt(0))` is interval-level.
0009| - `DIST.INTERVAL_JOINT` evidence (around line 595) renders `D=<total>, multiplier=<1-D/P_prev>` per group from clusterEvents with no computability constraint, and rowRefs exclude dropped rows.
0010| - `DIST.FIELD_SEMANTICS_CONTRADICTION` (around line 638) fires on interval-level ordinaryNegative but fills the CURRENT group's amounts and refs.
0011| - Cash dropped-row classification (around line 520): certainCashDropped / possibleCashDropped / unknownTypeDropped. `droppedAffecting` items have `certain: boolean` (reliable symbol matching + reliable date in interval scope) and `entry` with fields reliableSymbol, reliableDate, reliableActionType, symbol, exDate, actionType, code, file, row.
0012| - `missingAmount = clusterActions.some(a => a.cashAmount === undefined) || dropped.length > 0` (interval-level, keep as is for conclusion computation).
0013| 
0014| ## Required changes
0015| 
0016| ### 1. Refine dropped-cash classification into subsets (internal; wording strings for group 1 stay byte-identical where noted)
0017| 
0018| Replace possibleCashDropped/unknownTypeDropped usage with these subsets (keep certainCashDropped as is):
0019| 
0020| - `otherDateProvenCash`: reliable cash type (isReliableCash) AND entry.reliableDate AND entry.exDate !== exDate. (Reliable date proves it is not a record for this ex-date, regardless of symbol reliability. Note: affecting set already excludes reliable-other-symbol rows.)
0021| - `attributionUnknownCash`: reliable cash type AND NOT certainCash AND NOT otherDateProvenCash. (Date unreliable, or date == exDate with unreliable symbol: may involve this date.)
0022| - `unknownTypeThisDate`: !reliableActionType AND reliableDate AND entry.exDate === exDate.
0023| - `unknownTypeOtherDate`: !reliableActionType AND reliableDate AND entry.exDate !== exDate.
0024| - `unknownTypeUnattributed`: !reliableActionType AND !reliableDate.
0025| 
0026| For THIS group (fix6-1), keep the existing syntheticExplanation and missingEvidence wording behavior equivalent: define `possibleCashDropped = [...attributionUnknownCash, ...otherDateProvenCash]` and `unknownTypeDropped = [...unknownTypeThisDate, ...unknownTypeOtherDate, ...unknownTypeUnattributed]` so existing strings produce identical output. (Wording split happens in fix6-2.)
0027| 
0028| ### 2. Per-group amount completeness
0029| 
0030| Define for a cluster group (by its exDate `g`):
0031| `groupAmountsComplete(g)`: no usable action of that group has cashAmount === undefined, AND no dropped row could add cash/capital-gain amounts to that group. Dropped rows that could add amounts to group g: certainCash for g; attributionUnknownCash (could belong to any group); unknownTypeThisDate for g; unknownTypeUnattributed. (otherDateProvenCash and unknownTypeOtherDate for other dates do not affect g.)
0032| 
0033| Compute per cluster group inside buildCheck (you have cluster.groups, droppedAffecting subsets, and each group's actions).
0034| 
0035| ### 3. J-02: DIST.INTERVAL_JOINT respects per-group computability
0036| 
0037| - For each group: if groupAmountsComplete(group.exDate), render numeric `D=<total>, multiplier=<1-total/P_prev>` as today. Otherwise render `<exDate>: D=unknown, multiplier=unknown`.
0038| - rowRefs: include usable cluster action refs, price evidence refs, AND dropped row refs (droppedCashRefs) so the rows causing unknown amounts are cited.
0039| - Explanation: keep the joint-interval sentence; when any group is not complete, add that the joint comparison cannot be completed because the marked ex-date amounts are unknown (dropped records cited). When all complete, keep current explanation.
0040| - Must not render `D=0` or `multiplier=1` for an incomplete group. A complete group with genuinely zero total may still render D=0 (that is proven).
0041| 
0042| ### 4. J-03: field-semantics contradiction per group, proven only
0043| 
0044| - `provenNegativeDates`: cluster groups where dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS' (deriveOrdinary only subtracts then; ordinary lt 0 can only occur under INCLUDES anyway) AND groupAmountsComplete(group.exDate) AND that group's derived ordinary < 0.
0045| - Emit DIST.FIELD_SEMANTICS_CONTRADICTION only on the finding whose own group is in provenNegativeDates, with that group's own cashDividend/capitalGain/derivedOrdinary values (current format `cashDividend=..., capitalGain=..., derivedOrdinary=...`) and its own actionRefs. Explanation: keep current sentences but name the ex-date (e.g. append `for ex-date <exDate>` phrasing naturally).
0046| - theoryBroken: replace ordinaryNegative with provenNegativeDates.length > 0. (Equivalent for conclusions: usable-negative with incomplete amounts already implies missingAmount.) Keep variable naming clear.
0047| - distributionConclusion: pass provenNegativeDates; its INDETERMINATE conditionalNote must name the ex-date(s) where the derived ordinary is negative instead of a blanket interval claim. Keep the rest of the note's meaning. Conclusion statuses unchanged.
0048| - missingEvidence: the current ordinaryNegative item ('Records consistent with the INCLUDES_CAPITAL_GAINS declaration...') fires only when this finding's own group is proven negative. Additionally, when semantics is INCLUDES_CAPITAL_GAINS and this group is NOT amounts-complete, add a missing-evidence item stating that consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for this ex-date because dropped rows leave the cash and capital-gain totals unknown. Do not add it when the group is complete.
0049| 
0050| ### 5. Same-family evidence constraints (distribution)
0051| 
0052| - DIST.RETURN_OF_CAPITAL: when dropped.length > 0, its explanation must state the amount sums usable records only and dropped rows may add unknown amounts (mirror the ACTION_RECORD usable-only qualifier style).
0053| - src/core/evidence.ts distributionHypothesisText: when check.amountsUnknown is false but check.droppedActionRefs.length > 0, the amounts parenthetical must add a usable-records-only qualifier (dropped rows may add unknown amounts). Keep format otherwise.
0054| 
0055| ### 6. csv.ts comment correction (comment only, no behavior change)
0056| 
0057| Around line 456-458 the comment says header structure errors report the full encountered count "even past the row limit". That is unreachable: resolveColumns (header structure) runs after the TOO_MANY_ROWS check, so a structure-invalid file past the limit is rejected as TOO_MANY_ROWS with the capped disclosed count. Rewrite that part of the comment to state the true precedence: header tokenizer errors and MULTI_LAYER_HEADER are judged before the row limit and report the full encountered count even past the limit; header structure errors are judged after the row limit, so past the limit the file is rejected as TOO_MANY_ROWS (capped, disclosed) and the structure defect is not separately reported; under the limit a structure rejection reports the full encountered count.
0058| 
0059| ## Constraints
0060| 
0061| - Existing unit tests must keep passing (394 tests). Run: npm run typecheck && npm test. Fix any compile errors. Do not edit tests.
0062| - Keep code style: comments explaining the fix-6 ruling (evidence inherits the main computation's constraints), similar density to surrounding fix-5 comments.
0063| - Deterministic output: sort or preserve existing deterministic orders; subsets derive from droppedAffecting order.
0064| 
0065| Report at the end: files changed, key design points, typecheck/test results.
````

## evidence/review/fix6_2_codex_prompt.md
SHA-256: 3963b7e706861e5f6bda597e6716ca2de0525142e2f37eeadd85c9f2652ca076
Bytes: 15181
Lines: 92

````text
0001| This is an authorized defensive code-repair task on the user's own project (ActionAudit, a local market-data audit tool) in this repository only. Read-only analysis plus targeted source edits in this repo; no live systems, no network targets, no exploit development. The goal is to make the audit tool's evidence statements provably accurate so its reports never overstate what the input data proves.
0002| 
0003| You are fixing round-6 review findings J-01, J-05 (src/core/distribution-audit.ts) and J-04 (src/core/split-audit.ts + src/core/evidence.ts). Work in the current directory. Do not modify test files (test migration is handled separately). Do not change conclusion statuses for any input; only evidence wording, tier assignment in the J-04 sub-case described below, and hypothesis text change. Tier change note: J-04 moves one sub-case from 'unknown' to 'absent' tier wording; the finding status stays SUSPECTED_ANOMALY either way (hard cap), so statuses are unchanged.
0004| 
0005| ## Part A: distribution wording (J-01, J-05)
0006| 
0007| Current state after fix6-1: buildCheck classifies dropped rows into certainCashDropped, otherDateProvenCash (reliable cash type, reliableDate, exDate !== this exDate), attributionUnknownCash (reliable cash type, not certain, not other-date-proven), unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed. The syntheticExplanation and the dropped-rows missingEvidence item still use legacy combined wording via possibleCashDropped/unknownTypeDropped aliases. Replace that wording with per-subset scoped clauses. Use droppedRowIdentity(entry) (`role:fileName:row`) to scope clauses to rows.
0008| 
0009| ### syntheticExplanation (used when amountsUnknown, i.e. no usable actions)
0010| 
0011| Branch 1 — certainCashDropped.length > 0:
0012| - Start: `Every cash distribution record for ${exDate} was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.` (keep verbatim)
0013| - If attributionUnknownCash.length > 0: append ` Additional dropped cash-type record(s) with attribution unknown may also involve ${exDate}; whether they belong to this symbol and date cannot be proven.`
0014| - If otherDateProvenCash.length > 0: append one clause per distinct other date (sorted): for rows whose symbol attribution is certain (entry.certain true via the AffectingDroppedRow wrapper — note subsets currently hold AffectingDroppedRow items; use .entry and .certain): ` A dropped cash record dated <date> (<identities>) is proven to belong to another ex-date of the joint interval and is not a record for ${exDate}.` For rows with reliable date but unreliable symbol (certain false): ` A dropped cash-type record reliably dated <date> (<identities>) is not a record for ${exDate}, although whether it belongs to this symbol cannot be proven.`
0015| - Unknown-type clauses, scoped by identity:
0016|   - unknownTypeThisDate + unknownTypeUnattributed (may involve this date): ` Additional dropped row(s) with unknown type (<identities>) may also involve a cash distribution.`
0017|   - unknownTypeOtherDate: per distinct date: ` A dropped row reliably dated <date> (<identities>) has unknown type and is not a record for ${exDate}.`
0018| - If any additional subset is non-empty, end with ` All amounts are unknown.` (keep)
0019| - Hard constraints for branch 1: when attributionUnknownCash is empty, the explanation must NOT contain `may also involve ${exDate}` and must NOT contain `attribution unknown`. (Other-date clauses above satisfy this; mind the substring `attribution unknown` — do not use it in other-date clauses.)
0020| 
0021| Branch 2 — certainCashDropped.length === 0:
0022| - Start: `No usable cash distribution record is available for ${exDate}; `
0023| - Clauses (joined with `, and ` / `; ` as grammar requires), each present only when its subset is non-empty:
0024|   - attributionUnknownCash: `dropped cash-type record(s) with unreliable attribution exist (<identities>), but whether they belong to this symbol and date cannot be proven`
0025|   - unknownTypeThisDate + unknownTypeUnattributed: `the dropped row(s) with unknown type (<identities>) may involve a cash distribution`
0026|   - otherDateProvenCash: per distinct date, certain-symbol variant: `a dropped cash record dated <date> (<identities>) is proven to belong to another ex-date of the joint interval`; unreliable-symbol variant: `a dropped cash-type record reliably dated <date> (<identities>) is not a record for ${exDate}, although whether it belongs to this symbol cannot be proven`
0027|   - unknownTypeOtherDate: per distinct date: `a dropped row reliably dated <date> (<identities>) has unknown type and is not a record for ${exDate}`
0028| - End: `, so whether a cash distribution record exists cannot be determined for ${exDate} and any amount is unknown.` (adjust conjunctions so the sentence reads correctly with 1..n clauses; the tail must contain `cannot be determined`.)
0029| - Hard constraints for branch 2: must NOT contain `their symbol or date cannot be proven`; must NOT contain `the dropped action row(s) cited have unknown type`; when attributionUnknownCash is empty must NOT contain `unreliable attribution`; must NOT contain `may also involve ${exDate}` for other-date rows (the attributionUnknownCash clause uses "whether they belong...", not "may also involve", so this holds).
0030| 
0031| Note: a synthetic group always has at least one this-date candidate (certainCash or unknownTypeThisDate), so branch 2's "cannot be determined" tail is always warranted. Keep a code comment stating this.
0032| 
0033| ### dropped-rows missingEvidence item
0034| 
0035| Replace the current three-way tail with per-subset clauses:
0036| - Prefix (keep): `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} and were dropped before the audit (${codes}); `
0037| - Then clauses joined with `; `, ending with `.`:
0038|   - certainCashDropped non-empty: `the dropped cash amounts for ${exDate} are unknown`
0039|   - attributionUnknownCash non-empty: `whether the cash-type rows with attribution unknown belong to this symbol and date is unknown`
0040|   - otherDateProvenCash non-empty: per distinct date: certain-symbol: `the dropped cash record(s) dated <date> belong to another ex-date of the interval and their amounts are unknown`; unreliable-symbol: `the dropped cash-type record(s) reliably dated <date> are not records for ${exDate}, and whether they belong to this symbol is unknown`
0041|   - unknownTypeThisDate/unknownTypeUnattributed non-empty: `whether the unknown-type rows (<identities>) involve a cash distribution for ${exDate} is unknown`
0042|   - unknownTypeOtherDate non-empty: per distinct date: `the dropped row(s) reliably dated <date> have unknown type and are not records for ${exDate}`
0043|   - If certainCashDropped empty and no clause above covers this-date existence (i.e. only other-date clauses present — should not happen for synthetic groups, but usable groups reach here too): add `any cash distribution amount for ${exDate} beyond the usable records is unknown`. For usable groups with dropped rows, clauses above already state what is unknown; ensure at least one clause always renders when dropped.length > 0.
0044| - Hard constraint: when attributionUnknownCash is empty, missingEvidence must NOT contain `attribution unknown belong to this symbol and date is unknown`.
0045| 
0046| Also remove the now-unused possibleCashDropped/unknownTypeDropped aliases if nothing else references them (check groupAmountsComplete usage from fix6-1 — keep subsets it needs).
0047| 
0048| ## Part B: split unknown tier by reliable date (J-04)
0049| 
0050| Current code (buildMergedHypothesis in src/core/split-audit.ts): unknownActionRows = droppedActionRows not certain-split; recordExistence 'unknown' when unknownActionRows non-empty. Unknown-tier counterEvidence explanation says rows "may include a split record for this symbol"; missingEvidence says "Whether a usable corporate action record exists for the suspected split cannot be determined..."; evidence.ts splitNoRecordHypothesisText unknown note: "whether one exists cannot be determined (dropped rows with unknown attribution may include one)."
0051| 
0052| Changes:
0053| 
0054| 1. Partition unknownActionRows by reliable date:
0055|    - `offDateUnknownRows`: entry.reliableDate && entry.exDate !== current.date (already window-scoped by affectingDroppedRows).
0056|    - `eventDateUnknownRows`: the rest (!reliableDate || exDate === current.date).
0057| 
0058| 2. Tier assignment:
0059|    - certainSplitDropped > 0 → 'dropped' (unchanged).
0060|    - eventDateUnknownRows > 0 → 'unknown' (standard).
0061|    - eventDateUnknownRows empty, offDateUnknownRows non-empty:
0062|      - if every offDateUnknownRow has entry.reliableSymbol (affecting set already excludes reliable-other-symbol, so reliable symbol means this symbol): → 'absent' (all candidates proven this-symbol other-date; event-date existence is determined absent), plus off-date disclosure evidence (below).
0063|      - else (some row's symbol unreliable): → 'unknown' with off-date-only wording variant (below).
0064|    - otherwise 'absent' (unchanged).
0065| 
0066| 3. Add fields to SplitHypothesis (src/core/split-audit.ts interface): `unknownOffDateOnly?: boolean` and `offDateUnknownDates?: string[]` (sorted distinct reliable dates of offDateUnknownRows when unknownOffDateOnly). Set them in buildMergedHypothesis return. evidence.ts uses them.
0067| 
0068| 4. Wording:
0069|    - Standard unknown (eventDateUnknownRows non-empty): counterEvidence explanation scoped to event-date candidates: `Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown (<identities of eventDateUnknownRows>) may include a split record for this symbol at this date, so the jump cannot be confirmed as a split.` observed text: keep `split record existence undetermined (dropped action rows: ...)` but list eventDateUnknownRows. rowRefs: eventDateUnknownRows refs.
0070|    - Off-date disclosure evidence (whenever offDateUnknownRows non-empty, in both unknown variants and the absent sub-case): new counterEvidence item formulaId `SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION`, rowRefs = offDateUnknownRows refs, observed: `dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (<code at identity list>)`, explanation per row: for symbol-reliable rows: `A dropped record for this symbol dated <date> (<identity>) has unknown type and falls in the judged window; its reliable date excludes it as a record for the event date <current.date>.` for symbol-unreliable rows: `A dropped record reliably dated <date> (<identity>) falls in the judged window; its reliable date excludes it as a record for the event date <current.date>, although whether it belongs to this symbol cannot be proven.` Join per-row sentences. (Do NOT use formulaId SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT here — that is reserved for certain split records.)
0071|    - Unknown off-date-only variant: counterEvidence main item (formulaId SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN): observed `split record existence undetermined (dropped action rows: <offDateUnknownRows list>)`; explanation: `No usable split record is available for this date. The only dropped candidate row(s) are reliably dated <dates joined>, which excludes them as records for the event date <current.date>; whether they belong to this symbol cannot be determined because their symbol attribution is unknown, so the window input is incomplete and the jump cannot be confirmed as a split.` rowRefs = offDateUnknownRows refs. (Plus the off-date disclosure item above.)
0072|    - Absent sub-case (all off-date rows symbol-reliable): main counterEvidence stays NO_ACTION_RECORD with absent explanation `No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.` plus the off-date disclosure item.
0073|    - missingEvidence:
0074|      - standard unknown: `No usable corporate action record is available for the suspected split; whether an original record declaring a split at this date exists cannot be determined (dropped action rows with unknown attribution: <eventDateUnknownRows list>).` Must NOT contain `Whether a usable corporate action record exists`.
0075|      - unknown off-date-only: `No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated <dates> and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: <list>). A usable split record dated <current.date> would be needed to confirm the jump as a split.`
0076|      - absent sub-case: keep `A corporate action record for the suspected split is missing.` and append (as separate item or same item) the off-date sentences + `A usable split record dated <current.date> would be needed to confirm the jump as a split.` — mirror the existing offDateSplitDropped missingEvidence pattern.
0077|      - standard unknown with offDateUnknownRows also present: append off-date disclosure sentences to missingEvidence as well (separate item).
0078|    - evidence.ts splitNoRecordHypothesisText: when recordExistence === 'unknown' && hypothesis.unknownOffDateOnly: recordNote = `with no usable split action record; the only dropped candidate rows are reliably dated <offDateUnknownDates joined ', '> (not the event date), so they cannot be split records for this date, but their symbol attribution cannot be determined.` Standard unknown note unchanged. Absent note unchanged (`with no split action record.`).
0079| 
0080| 5. Hard constraints (whole finding text):
0081|    - Off-date-only cases (both variants): text must contain the reliable date(s) (e.g. 2026-03-09); must NOT contain `may include a split record for this symbol`; hypothesis must NOT contain `whether one exists cannot be determined`.
0082|    - Symbol-unreliable off-date case: text must contain `cannot be determined`; must NOT contain `No corporate action record declares a split at this date`; must NOT contain `declares a split at this date, but it was dropped`; no evidence item with formulaId SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT.
0083|    - Event-date unattributable case (standard unknown): missingEvidence must contain `cannot be determined` and must NOT contain `Whether a usable corporate action record exists`.
0084|    - Existing behaviors to preserve: certain off-date split records still produce SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT with `dated <date>` sentences and missingEvidence `A usable split record dated <eventDate> would be needed`; ragged rows (all fields unreliable) stay standard unknown; other-symbol reliable rows stay silent/absent.
0085| 
0086| ## Constraints
0087| 
0088| - Run npm run typecheck && npm test; existing tests must pass except any that assert the exact legacy strings this task intentionally changes — if a test fails ONLY because of an intended wording change above, do not edit the test; list it in your final report (test updates are handled separately with documented reasons).
0089| - Keep deterministic ordering (sort distinct dates; row lists in droppedAffecting order).
0090| - Comments: explain the fix-6 ruling (evidence inherits the main computation's constraints; reliable date excludes event-date candidacy independent of symbol/type reliability).
0091| 
0092| Report at the end: files changed, design points, typecheck/test results, any test failures caused solely by intended wording changes.
````

## evidence/review/fix7_1_codex_prompt.md
SHA-256: 64f5cacb9d6c4eb940f87b757bd69ba0c4cce0bf1d57745ab1233cfb9dbf1d45
Bytes: 8793
Lines: 35

````text
0001| This is an authorized, defensive code-correctness repair on our own local project (ActionAudit, a data-quality audit tool we own and maintain). Work is read/write only inside this repository; do not contact any live system. The goal is to make the tool's own evidence statements provable from its inputs, so its reports stay accurate for its users. Implement the fixes below, run the local behavioral tests, and report what changed. Do not weaken any existing test assertion; if an existing assertion conflicts with a fix below, stop and report the conflict instead of editing the test.
0002| 
0003| Context: read `05_code_review/REVIEW_REPORT_R7.md` sections 5.1 (H-01), 5.2 (H-02), 5.6 (H-06) and the reproduction tests `evidence/review/repro-r7-astra.test.ts` (H-01, H-02, H-06 cases). The main code is `src/core/distribution-audit.ts`; `src/core/evidence.ts` renders the distribution hypothesis text. Coordinator ruling for this round: formula provability and impact scope follow minimal scope — a currency conflict blocks all cross-currency arithmetic; a negated theory must not be presented as a valid event; unknown-ness propagates per component, not per whole group.
0004| 
0005| Implement fix7-1 only (H-01, H-02, H-06). Do not implement H-03/H-04/H-05/H-07/H-08 yet (a later group handles scope narrowing of qualifiers, split wording, identities, plurals, and test migration). Specifically do not yet change: the `dropped.length > 0` qualifier triggers in DIST.ACTION_RECORD / DIST.RETURN_OF_CAPITAL / evidence.ts hypothesis, the `any cash distribution amount ... beyond the usable records is unknown` clause, split-audit.ts, or the singular/plural sentences. But you will introduce the per-group flags those later fixes need.
0006| 
0007| Required changes in `src/core/distribution-audit.ts`:
0008| 
0009| 1. Per-category amount completeness (H-06 foundation). The current `droppedAmountsUnknown` / `amountsComplete` treat any dropped cash-class row (including a reliably-typed return_of_capital row) as making every total unknown. Replace with per-category completeness for the four cash categories: cash_dividend, capital_gain_distribution, return_of_capital, unknown_cash_distribution.
0010|    - A dropped row "could add" to category C at ex-date D iff: (a) date scope — it is certain with exDate === D, or it is not proven to another date (NOT (reliableDate && exDate !== D)); and (b) type scope — its action type is unreliable (could be any category) or its reliable action type equals C's type. (This must reproduce the current `droppedAmountsUnknown` semantics when OR-ed over all four categories: certainCashDropped, attributionUnknownCash, unknownTypeThisDate, unknownTypeUnattributed.)
0011|    - Category complete = no dropped row could add to it at that date AND no usable action of that type in the group is missing cashAmount.
0012|    - Keep overall `amountsComplete` = all four categories complete (equivalent to today's definition).
0013|    - Expose on each cluster event: cashComplete, capGainComplete, cashCapGainComplete (= cashComplete && capGainComplete), rocComplete, cashCapGainDroppedUnknown (a dropped row could add cash or capital-gain), rocDroppedUnknown, amountsDroppedUnknown (any category). Also add `cashCapGainDroppedUnknown`, `rocDroppedUnknown`, `amountsDroppedUnknown`, and `ordinaryComputable` (see 2) to the `DistributionCheck` interface/result for the current group.
0014| 
0015| 2. Currency comparability (H-01).
0016|    - Per group: `subtractionComparable` = the distinct defined currencies among the group's cash_dividend and capital_gain_distribution usable actions number at most 1.
0017|    - `provenNegativeDates` requires INCLUDES semantics AND cashCapGainComplete AND subtractionComparable AND derived ordinary < 0. (Today it requires amountsComplete; a reliably-typed dropped ROC row must no longer suppress a provable negative derivation, and cross-currency subtraction must never prove one.)
0018|    - `ordinaryComputable` for the current group = semantics is not INCLUDES_CAPITAL_GAINS, or subtractionComparable. In the DIST.ACTION_RECORD observed text, when the current group's ordinary amount is not computable, render `ordinary=not computable (conflicting currencies)` instead of the numeric derived value; in its explanation, replace the "ordinary amount is derived by subtracting" sentence with a statement that the cash and capital-gain amounts are stated in conflicting currencies so the ordinary amount cannot be derived by subtraction. Raw category amounts (cashDividend, capitalGain, returnOfCapital, unknown) stay numeric.
0019|    - In `src/core/evidence.ts` distributionHypothesisText, render the ordinary amount the same way when `check.ordinaryComputable` is false.
0020|    - Scan for other presentations of the derived ordinary amount or theoretical multipliers under a currency conflict (ordinaryAmount, kindAmount, theoreticalMultiplier, distributionAmount consumers) and confirm each is already gated (theoryBroken / computable) or gate it; list what you checked in your report.
0021| 
0022| 3. INTERVAL_JOINT provability (H-01 + H-02).
0023|    - Per event: if the event date is in provenNegativeDates, render `D=unknown, multiplier=unknown` (the INCLUDES theory is negated for that group; it must not appear as a valid D=0 / multiplier=1 event). A genuine zero group (cash equals capital gain, not negative) keeps D=0.
0024|    - Else if not cashCapGainComplete, or not subtractionComparable, render `D=unknown, multiplier=unknown`.
0025|    - Else render numeric D; render the numeric multiplier only when there is no interval currency conflict (amount-to-price comparability); under a currency conflict render `multiplier=unknown` while keeping the numeric D for internally comparable groups.
0026|    - Explanation: keep the "multiplied together and compared once" wording only when the joint comparison is actually computable (every group D-complete and subtraction-comparable, no currency conflict, no proven-negative group, and mDistribution is defined). Otherwise state that the ex-dates share one observation interval so their multipliers would be combined into a single product for one comparison, and that the joint comparison cannot be completed, naming each applicable reason: marked ex-date amounts unknown (keep the existing sentence for that case), conflicting currencies prevent comparing amounts with prices, and/or the INCLUDES theory is negated for the named ex-date(s) whose records contradict the declared semantics. The blocked-case text must not contain the substring "multiplied together and compared once". Keep the existing dropped-references sentence when a group's cash/capital-gain amounts are dropped-unknown.
0027| 
0028| 4. Consistency-unverifiable missing evidence (H-06).
0029|    - Replace the `includesCapitalGains && !amountsComplete` sentence with one gated on `!cashCapGainComplete` for the current group, naming only the totals that are actually unknown: cash only, capital-gain only, or both ("the cash and capital-gain totals" when both). Attribute dropped-row causation only to categories a dropped row could add to; when a category is incomplete solely because a usable record is missing its cash amount, say so (keep the existing "because a usable record is missing its cash amount" phrasing for that case). When only a reliably-typed ROC row is dropped, this sentence must not appear and the proven-negative contradiction evidence must appear instead.
0030| 
0031| Invariants: conclusion statuses must not change for any input except where H-06 restores a provable contradiction evidence item (status stays INDETERMINATE there because missingAmount still holds). Do not change missingAmount, computable, theoryBroken definitions (theoryBroken may keep using provenNegativeDates). Do not change AA fixtures or specs.
0032| 
0033| Tests: after the fix, H-01, H-02, H-06 in evidence/review/repro-r7-astra.test.ts must pass; the other repro-r7 failures (H-03, H-04, H-05, H-07, H-08, coordinator C1/C2/C5) are expected to remain until fix7-2. Add `tests/unit/fix7-regressions.test.ts` with additional local behavioral tests covering at least: single-group (non-joint) cross-currency amounts produce no FIELD_SEMANTICS_CONTRADICTION and no numeric derived ordinary in evidence text; a genuine zero group in a joint interval still presents D=0; a joint interval where only a reliably-typed ROC row is dropped keeps numeric D for the affected group and proves the negative derivation; same-currency negative derivation still proves the contradiction (control). Use the same Worker-pipeline test style as the repro files.
0034| 
0035| Run and report: `npx vitest run --config evidence/review/vitest.repro-r7.config.ts` (expect exactly the fix7-2 failures to remain), `npm run typecheck`, `npm test`. Environment: npm_config_cache=~/workspace/tmp-cache/npm, TMPDIR=~/workspace/tmp-cache/tmp. Report files changed, test counts, and any assertion conflict you found.
````

## evidence/review/fix7_2_codex_prompt.md
SHA-256: 1373323a0182adf090b8450fb1d8d67bbe6c63430bc2553137c8482faa85540d
Bytes: 8618
Lines: 33

````text
0001| This is an authorized, defensive code-correctness repair on our own local project (ActionAudit, a data-quality audit tool we own and maintain). Work is read/write only inside this repository; do not contact any live system. The goal is to make the tool's own evidence statements provable from its inputs, so its reports stay accurate for its users. Implement the fixes below, run the local behavioral tests, and report what changed. Do not weaken any existing test assertion; if an existing assertion conflicts with a fix below, stop and report the conflict instead of editing the test.
0002| 
0003| Context: read `05_code_review/REVIEW_REPORT_R7.md` sections 5.3 (H-03), 5.4 (H-04), 5.5 (H-05), 5.7 (H-07), 5.8 (H-08) and the reproduction tests `evidence/review/repro-r7-astra.test.ts` and `evidence/review/repro-r7-coordinator.test.ts`. fix7-1 has already landed per-category completeness: cluster events and DistributionCheck expose cashComplete, capGainComplete, cashCapGainComplete, rocComplete, cashCapGainDroppedUnknown, rocDroppedUnknown, amountsDroppedUnknown, ordinaryComputable. Coordinator ruling: impact scope follows minimal scope — incomplete/usable-only qualifiers trigger on the group's own completeness, not interval-level dropped rows; sample completeness is decided only by the relevant row type; existence wording asserts only the dimensions that are truly undecided.
0004| 
0005| Implement fix7-2 (H-03, H-04, H-05, H-07, H-08) plus the repro-r7 test migration:
0006| 
0007| 1. H-03 — scope the distribution qualifiers to the current group's own completeness (`src/core/distribution-audit.ts`, `src/core/evidence.ts`):
0008|    - DIST.ACTION_RECORD observed suffix `(usable records only; dropped rows may add unknown amounts)` and its explanation sentence `The amounts sum only the usable records; dropped rows may add unknown amounts.`: trigger on the current group's `amountsDroppedUnknown` (a dropped row could add some cash-category amount to this ex-date), not `dropped.length > 0`. A dropped row proven to another ex-date, a symbol-unreliable row reliably dated to another ex-date, and a dropped split row must not trigger it; a same-date certain dropped cash row must (coordinator control C6).
0009|    - DIST.RETURN_OF_CAPITAL explanation qualifier: trigger on the current group's `rocDroppedUnknown` only.
0010|    - evidence.ts distributionHypothesisText qualifier `, usable records only (dropped rows may add unknown amounts)`: trigger on `check.cashCapGainDroppedUnknown` (the hypothesis displays ordinary and capital-gain amounts), not `droppedActionRefs.length > 0`.
0011|    - missingEvidence: remove the clause `any cash distribution amount for ${exDate} beyond the usable records is unknown` in its current form (it fires exactly when the dropped rows are all proven to other dates, where the statement is false). The per-subset droppedMissingClauses already state what is unknown; when the current group is genuinely amount-incomplete those clauses cover it. Verify no existing test depends on that clause text; report if one does.
0012|    - Same-family sweep: review every other `dropped.length > 0` / `droppedActionRefs.length > 0` trigger in distribution-audit.ts and evidence.ts and scope each to the completeness dimension its sentence actually asserts. In particular DIST.DROPPED_ACTION's `so the total distribution amount is unknown` is an interval-level claim: keep it only insofar as it asserts the interval total; if the current group is complete but another interval group is not, the wording must not imply this ex-date's amounts are unknown (reword to name the interval scope). Report each site you reviewed and your decision.
0013| 
0014| 2. H-04 — off-date unknown variant wording (`src/core/split-audit.ts`, `src/core/evidence.ts`):
0015|    - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN observed: when `unknownOffDateOnly`, do not say `split record existence undetermined`. State the scoped fact, e.g. `no split record for the event date; symbol attribution of off-date dropped row(s) undetermined (dropped action rows: ...)`. The non-offDateOnly unknown branch keeps `split record existence undetermined`.
0016|    - Replace the unscoped `only` claims with the actual set: split-audit explanation `The only dropped candidate row(s) are reliably dated ...` and evidence.ts hypothesis `the only dropped candidate rows are reliably dated ...` must scope to the rows whose symbol attribution is unresolved (e.g. `The dropped row(s) with unresolved symbol attribution are reliably dated ...`). Dates listed must be those rows' dates. Apply the same scoping to the unknownOffDateOnly missingEvidence sentence. In scenario B (a certain off-date split record also exists) no text may call the attribution-unresolved set the only dropped candidates.
0017|    - Window-membership determinism: in offDateUnknownSentences, the symbol-unreliable sentence must not assert `falls in the judged window` deterministically for this symbol; state the calendar fact and the attribution gap, e.g. `A dropped record reliably dated ${date} (${id}) has a date inside the judged window range; its reliable date excludes it as a record for the event date ${eventDate}, although whether it belongs to this symbol cannot be proven.` The reliable-symbol sentence may keep deterministic window wording (symbol and date both reliable). Do not change the certain off-date split sentences (`falls in the judged window; whether it relates to this jump is unknown`) — an existing test asserts that text.
0018| 
0019| 3. H-05 — median-input claim scoped by row role and coverage certainty (`src/core/split-audit.ts`, both SPLIT.DROPPED_ROWS sites: the recorded-split check and the hypothesis builder):
0020|    - Split the dropped set by `entry.role`: price rows vs action rows.
0021|    - The sentence `the window medians were computed from incomplete input` may appear only when a dropped price row certainly falls in the window (certain attribution). When price rows only may fall in the window, use non-deterministic wording (e.g. `the window medians may rest on incomplete input`). Dropped action rows alone must produce no median claim; state instead that the corporate-action input for the window is incomplete / the event record input is limited.
0022|    - Scope the companion missingEvidence `the window input is incomplete` the same way (price sample vs action input), keeping a window-input-incomplete statement when price rows are involved.
0023|    - Keep the conclusion downgrade for dropped rows unchanged. The control case (a certain dropped price row inside the window) must still contain `window medians were computed from incomplete input`.
0024| 
0025| 4. H-07 — certain-branch attribution-unknown clause (`src/core/distribution-audit.ts`): add the row identities, matching the non-certain branch: `Additional dropped cash-type record(s) with attribution unknown (${droppedIdentities(attributionUnknownCash)}) may also involve ${exDate}; ...`.
0026| 
0027| 5. H-08 — number agreement (`src/core/distribution-audit.ts`): in the otherDateProvenCash sentences and the unknownTypeOtherDate sentences, choose singular/plural by row count: one row keeps `A dropped cash record dated ... is proven ...` / `... is not a record for ...`; multiple rows use plural subjects and verbs (`Dropped cash records dated ... are proven ...`, `... are not records for ...`, `dropped rows reliably dated ... have unknown type and are not records for ...`). Preserve the existing capitalization convention (clauses joined with `. ` after the certain-cash lead start capitalized; clauses joined with `; ` stay lowercase).
0028| 
0029| 6. Test migration: move `evidence/review/repro-r7-astra.test.ts` to `tests/unit/repro-r7-astra.test.ts` and `evidence/review/repro-r7-coordinator.test.ts` to `tests/unit/repro-r7-coordinator.test.ts` (adjust relative import paths only; assertion strength unchanged), delete `evidence/review/vitest.repro-r7.config.ts`, and keep the run logs. Add regression tests to `tests/unit/fix7-regressions.test.ts` for the same-family cases you fixed beyond the repro set (e.g. ROC qualifier with a same-date dropped ROC row present; may-fall price row median wording; plural uncertain other-date rows; unknownOffDateOnly with a reliable-symbol off-date unknown-type row alongside).
0030| 
0031| Invariants: conclusion statuses unchanged; AA fixtures and specs untouched; no existing assertion weakened.
0032| 
0033| Run and report: `npm run typecheck`, `npm test` (all repro-r7 tests must now pass inside the unit suite), `npm run build`, `npm run verify:fixtures`. Environment: npm_config_cache=~/workspace/tmp-cache/npm, TMPDIR=~/workspace/tmp-cache/tmp. Report files changed, test counts, each same-family site reviewed, and any assertion conflict.
````

## evidence/review/fix8_1_codex_prompt.md
SHA-256: 8ff1cc51bfe595ecbdd4456225f367fe44851f0b0340f45dadeb94010a17aa15
Bytes: 10355
Lines: 29

````text
0001| Authorized defensive code repair on our own project (ActionAudit, a local audit tool we own and maintain). This is ordinary software maintenance: fix correctness defects in our own repository files only, run the project's own tests. No third-party systems, no security testing of external targets.
0002| 
0003| You are in ~/workspace/p048-establishment-fix8. Implement fix8-1 (G-01/G-02: unified pricing/currency basis) in src/core/distribution-audit.ts, src/core/evidence.ts, src/core/split-audit.ts, docs/DATA_DICTIONARY.md, plus new regression tests tests/unit/fix8-regressions.test.ts. Do NOT edit existing tests, fixtures, or specs. Read 05_code_review/REVIEW_REPORT_R8.md sections 5.1/5.2 first, and the repro tests evidence/review/repro-r8-astra.test.ts (G-01, G-02) and repro-r8-coordinator.test.ts (C2, C3). Run: npx vitest run --config evidence/review/vitest.repro-r8.config.ts (env npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp).
0004| 
0005| Currency contract to implement (coordinator ruling; frozen spec has NO currency inheritance rule):
0006| - Four cases. (a) ALL participants undeclared (no declared currency anywhere in the comparison universe: cluster amount rows + interval price rows): documented common undeclared basis; deterministic formulas allowed (existing fixtures/tests rely on this). (b) PARTIAL: some declared, some participant undeclared -> basis UNPROVEN. (c) Declared consistent single currency -> proven. (d) Declared conflict (>1) -> unproven/conflict.
0007| - "Participants" for a formula = the amount rows whose amounts enter it. A participant is an amount row with cashAmount defined. An absent category contributes a neutral zero and is not a participant.
0008| 
0009| Distribution changes (src/core/distribution-audit.ts):
0010| 1. Per cluster event and category (cash_dividend, capital_gain_distribution, return_of_capital, unknown_cash_distribution) compute: amount rows, declared currency set, undeclared amount rows, missing-amount rows (usable row with cashAmount undefined). Category comparable iff declared set <=1 AND (no undeclared amount rows OR universe has no declared currency at all). Universe = all cluster amount rows + prev/ex price rows.
0011| 2. subtractionComparable (cash vs capital gain): participants = cash+capgain amount rows; comparable iff declared set <=1 AND (no undeclared participants OR universe fully undeclared). provenNegativeDates keeps its formula (INCLUDES && cashCapGainComplete && subtractionComparable && ordinary<0) with the strengthened comparable.
0012| 3. priceComparisonProven: true iff universe fully undeclared, OR every cluster amount row is declared with one single currency C AND every present price row (prev/ex) is declared C. currencyConflict stays: declared set over cluster amounts+prices >1.
0013| 4. computable = mDistribution!==undefined && priceComparisonProven && !missingAmount && !splitFactorUnknown. theoryBroken = missingAmount || !priceComparisonProven || provenNegativeDates.length>0.
0014| 5. Category presentation (G-02): a category total is presented as a plain number only when the category is comparable (per rule 1) and has no missing-amount rows. Otherwise present a per-currency breakdown: declared groups sorted alphabetically as "USD 2", undeclared group as "undeclared 2", joined " + " (e.g. cashDividend=USD 2 + EUR 3). Missing-amount presentation is fix8-2; for fix8-1 keep missing-amount rows contributing 0 to the breakdown sums (fix8-2 will refine), but a category with missing-amount rows must still not present a plain definite total if it is currency-incomparable.
0015|    Apply presentations in: DIST.ACTION_RECORD observed (cashDividend/capitalGain/returnOfCapital/unknown), DIST.RETURN_OF_CAPITAL observed, and the hypothesis amounts line in src/core/evidence.ts (capital gain part). Add to DistributionCheck: categoryPresentations {cashDividend, capitalGain, returnOfCapital, unknown: string}, ordinaryUncomputableReason?: string, currencyBasisProven: boolean. Numeric Decimal fields keep usable-record sums (document as such in comments).
0016| 6. ordinary presentation: numeric only when ordinaryComputable. Redefine ordinaryComputable: INCLUDES -> subtractionComparable (completeness refinement is fix8-2; keep subtraction-only for now BUT also require cash category comparable when not INCLUDES). Reasons: declared conflict among subtraction participants (declared set >1) -> exactly 'not computable (conflicting currencies)' (existing tests assert this verbatim in ACTION_RECORD and hypothesis). Partial undeclared -> 'not computable (currency not declared for actions:actions.csv:2, ...)' naming each undeclared participant row as `${sourceFile}:${sourceRow}`. ACTION_RECORD explanation: conflict keeps existing sentence containing 'the ordinary amount cannot be derived by subtraction'; partial adds a sentence naming the undeclared rows and stating a common pricing basis cannot be proven, also containing that phrase. evidence.ts hypothesis uses ordinaryUncomputableReason when present.
0017| 7. Interpretations: remove the currencyConflict special case; always buildInterpretations. distributionAmount for a kind is present only when kindComputable: involved categories' participants across the cluster form a proven basis (declared set <=1 and (no undeclared participants or universe fully undeclared)) AND priceComparisonProven (or no price rows present at all). Involved: ORDINARY_ONLY -> cash (+capgain under INCLUDES); TOTAL/DOUBLE_COUNT -> cash+capgain; UNKNOWN_COUNTED -> cash+capgain+unknown. theoreticalMultiplier additionally requires !theoryBroken (existing global gate). (Completeness/negation gating of distributionAmount is fix8-2.)
0018| 8. INTERVAL_JOINT per-event: D numeric only when event cashCapGainComplete && subtractionComparable (existing) — with strengthened comparable this yields D=unknown for partial/mixed events. Per-event multiplier numeric only when priceComparisonProven, else 'unknown'. Joint limitations: keep existing conflict sentence; when basis unproven without declared conflict add 'Undeclared currencies prevent proving a common pricing basis for amounts and prices.'
0019| 9. missingEvidence: keep existing 'Conflicting currencies (...) prevent comparing amounts with prices.' when currencyConflict. Add when basis unproven: a sentence naming undeclared amount rows (identity role:fileName:row) and/or undeclared price rows, e.g. 'The currency of amount row(s) actions:actions.csv:2 is not declared, so a common pricing basis with the EUR amounts and prices cannot be proven.' When conflict AND undeclared rows exist, append the naming sentence too. Wording must name row identities.
0020| 10. RETURN_OF_CAPITAL evidence trigger: present when any ROC amount row > 0 (instead of summed total >0), observed = category presentation.
0021| 11. Same-family scan: check every other place presenting cross-field arithmetic (MULTIPLIER_MATCH/MISMATCH already gated by multiplier presence; FIELD_SEMANTICS_CONTRADICTION gated by provenNegative; hypothesis expected multiplier gated). Note findings in code comments where relevant.
0022| 
0023| Split same-family (src/core/split-audit.ts + evidence.ts): price-window currency basis. Helper over window rows (pre+post): proven iff no declared currency, or single declared currency on every window row. In checkSplitWindow: if unproven, price side supported=undefined and observed/expected ratios withheld (undefined), expectedPostClose undefined, add counter-evidence SPLIT.CURRENCY_BASIS_UNPROVEN naming undeclared/conflicting rows and a missingEvidence sentence; conclusion becomes INDETERMINATE via existing price.supported===undefined path. Add SplitHypothesis.priceCurrencyBasisProven: boolean. buildRecordedHypothesis: set flag from its window; evidence.ts splitRecordHypothesisText: when unproven, do not present the numeric ratio as judged; state the window price currency basis is unproven so the median close ratio cannot be judged. buildMergedHypothesis: when unproven, conclusion INDETERMINATE (instead of SUSPECTED), replace SPLIT.HYPOTHESIS.PRICE_RATIO supporting evidence with a SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN counter-evidence naming rows, add missingEvidence sentence; evidence.ts splitNoRecordHypothesisText: when unproven, phrase as close ratio across an unproven currency basis (no 'split-like ratio' claim, no candidate claim... keep candidate mention only as unjudged? simplest: 'close ratio across the window cannot be judged as split-like because the price currency basis is unproven').
0024| 
0025| docs/DATA_DICTIONARY.md: add a "Currency basis contract (fix-8)" section near the CorporateAction/PriceRow tables: currency optional, NO inheritance assumption; four cases (all-undeclared common-basis assumption explicitly stated; partial undeclared = basis unproven -> INDETERMINATE, undeclared rows named; declared consistent; declared conflict); deterministic cross-field arithmetic (subtraction, category totals, multipliers, conclusions) only on a proven basis; category totals only within a proven same-currency group, otherwise per-currency breakdown; amount-to-price comparison requires declared equal currencies once any currency is declared; split window ratios require a proven window currency basis.
0026| 
0027| Tests: add tests/unit/fix8-regressions.test.ts with fix8-1 regressions (Worker-level like tests/unit/fix7-regressions.test.ts style): partial-undeclared three directions (no contradiction / INDETERMINATE not CONSISTENT / INDETERMINATE not CONFIRMED) with row naming; all-undeclared control still CONSISTENT-capable; declared-consistent control; cash USD2+EUR3 breakdown (not 5) incl ORDINARY_ONLY ordinary not computable; ROC mixed breakdown; capgain mixed breakdown; unknown-category mixed breakdown; price undeclared + amounts EUR -> INDETERMINATE; amounts EUR + price USD -> contradiction still provable, conclusion INDETERMINATE; split window partial currency -> INDETERMINATE with naming; split all-undeclared control unchanged. Keep assertions strong.
0028| 
0029| Verify: repro-r8 G-01 (3), G-02 (2), C2 must pass; C3 and other coordinator controls must still pass; G-03..G-07 may still fail (fix8-2). Full unit suite: npm test must pass except nothing (existing 462 must stay green; if an existing assertion conflicts with the new contract, stop and report it rather than editing the test). npm run typecheck and npm run build exit 0. Report: files changed, test counts, any existing-test conflicts.
````

## evidence/review/fix8_2_codex_prompt.md
SHA-256: 7122387d657f46a947d23ba74313d8a77c5f1c957d5cc8b09676f4ebd78c86be
Bytes: 8062
Lines: 34

````text
0001| Authorized defensive code repair on our own project (ActionAudit, a local audit tool we own and maintain). Ordinary software maintenance: fix correctness defects in our own repository files only, run the project's own tests. No third-party systems.
0002| 
0003| You are in ~/workspace/p048-establishment-fix8 (fix8-1 already committed). Implement fix8-2: G-03, G-04, G-05, G-06, G-07 from 05_code_review/REVIEW_REPORT_R8.md sections 5.3-5.7, then migrate the repro tests. Do NOT weaken or edit existing test assertions; if an existing assertion conflicts, stop and report it. Env for commands: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright. Repro: npx vitest run --config evidence/review/vitest.repro-r8.config.ts (currently 4 failed: G-03/04/05/07).
0004| 
0005| G-03 (core missing amount zero-substituted) in src/core/distribution-audit.ts:
0006| - presentCategory: when the category has missing-amount rows (usable row, cashAmount undefined), present 'unknown' when there are no amount rows, else `unknown (usable subtotal X)` where X is the plain sum when the category basis is comparable, else the per-currency breakdown of amount rows only. Never present a missing amount as 0 or as a definite total.
0007| - ordinaryComputable: basis comparable AND no missing-amount rows among involved categories (INCLUDES: cash+capitalGain; otherwise cash). Dropped-row incompleteness alone keeps the existing usable-subtotal presentation with its qualifier (do not change that contract). ordinaryAmount (and event.ordinary) is the 0 placeholder when not computable. ordinaryUncomputableReason priority: missing amount -> `not computable (missing amount for ${identities})` naming missing rows as sourceFile:sourceRow; then conflicting currencies (existing exact text); then undeclared currency (existing).
0008| - ACTION_RECORD explanation: add a sentence per category with missing-amount rows naming them, e.g. 'A usable cash_dividend record (actions:actions.csv:2) is missing its cash amount, so the cash total is unknown.' Wording/numbers must agree: capitalGain=3 stays numeric in the G-03 scenario while cashDividend and ordinary are unknown.
0009| - Hypothesis amounts line (evidence.ts) already uses categoryPresentations + ordinaryUncomputableReason; verify it shows unknown, not 0/-3.
0010| 
0011| G-04 (interpretations distributionAmount validity):
0012| - Extend computableKinds: a kind's distributionAmount is present only when, for EVERY cluster event, the categories it depends on are complete (complete = no dropped-row uncertainty for that category AND no missing-amount rows): ORDINARY_ONLY -> cash (+capitalGain under INCLUDES_CAPITAL_GAINS); TOTAL/DOUBLE_COUNT -> cash+capitalGain; UNKNOWN_COUNTED -> cash+capitalGain+unknown. Additionally provenNegativeDates.length must be 0 (a negated INCLUDES theory voids every kind's amount). Keep fix8-1 currency/price conditions. theoreticalMultiplier keeps its existing global theoryBroken gate. Update the DistributionInterpretation doc comment accordingly.
0013| - Dependency-scoped nuance to preserve: ROC-only incompleteness does NOT void TOTAL's distributionAmount (ROC is not a D component), though the multiplier stays undefined via theoryBroken.
0014| 
0015| G-05 (unknown-type dropped row -> split stripping):
0016| - In checkDistributionEvents, compute split-possible dropped rows: dropped action rows with !reliableActionType (type unknown, could be a split). Scope them like clusterSplitDropped: skip when droppedSymbolExcluded; reliable date -> must fall in (prevRow.date, exRow.date]; unreliable date -> include as possible. Pass to buildCheck as a new parameter.
0017| - buildCheck: splitFactorUnknown = reliable split dropped OR split-possible dropped present; mDistribution undefined when unknown (existing mechanism). When interval splits exist and mObserved is defined but mDistribution is undefined due to split-possible rows, still emit DIST.SPLIT_FACTOR_STRIPPED with observed 'unknown' and explanation: the known split factor product is not provably complete because dropped row(s) with unknown type (name identities) may be further split records, so the stripped multiplier is unknown. RowRefs include the possible rows.
0018| - missingEvidence: add a sentence naming the split-possible rows ('The split factor is unknown: dropped row(s) with unknown type (...) may be split records in the interval.'). Reliable cash-typed dropped rows must NOT trigger this. A split-possible row reliably dated outside the interval must NOT trigger it.
0019| - The hypothesis stripped text already requires mDistribution; verify no '1.96' definite text remains in the G-05 scenario. Cumulative observed chain already breaks on undefined mDistribution.
0020| 
0021| G-07 (singular/plural): in distribution-audit, make the six dropped-row templates number-aware: subject '1 dropped action row' / 'N dropped action rows' (likewise split record(s), price row(s)); certain coverage verb 'falls in the interval' (singular) / 'fall in the interval' (plural); possible coverage 'may fall in the interval (attribution unknown)' unchanged; dropped verb 'was dropped' / 'were dropped'. Sites: DIST.DROPPED_ACTION, DIST.DROPPED_SPLIT_ACTION, DIST.DROPPED_PRICE_ROW explanations and the three matching missingEvidence sentences. intervalCoverageText should take the count from the dropped set length. Same-family: split-audit droppedWindowEvidence has the same pattern ('N dropped row(s) fall in the judged window ... and were dropped') — apply the same number-aware treatment there (subject 'dropped row'/'dropped rows', 'falls'/'fall', 'was'/'were') only if the full test suite stays green without editing existing tests; otherwise revert that part and report.
0022| 
0023| G-06 (documentation): edit 05_code_review/FIX7_REPORT.md lines 20 and 40: '真实零组（现金=资本利得）保留 D=0' / '真实零组 D=0' are wrong. Correct wording: cash = capital gain gives ordinary=0 while TOTAL D = cash (non-zero); the genuine D=0 group is a pure return-of-capital group. Add a short correction note citing R8 G-06. Do not change program behavior for G-06 (it is already correct).
0024| 
0025| Migration: move evidence/review/repro-r8-astra.test.ts to tests/unit/repro-r8-astra.test.ts and evidence/review/repro-r8-coordinator.test.ts to tests/unit/repro-r8-coordinator.test.ts with byte-identical content (relative imports already resolve identically), and delete evidence/review/vitest.repro-r8.config.ts.
0026| 
0027| Regression tests: extend tests/unit/fix8-regressions.test.ts (append a fix8-2 describe block; do not alter fix8-1 tests):
0028| - G-03 core: cash missing + capgain 3 -> cashDividend unknown, ordinary not computable (missing amount, row named), capitalGain=3; capgain missing variant; ORDINARY_ONLY cash missing variant; cash 2 + cash missing -> 'unknown (usable subtotal 2)'.
0029| - G-04 core: dropped cash row -> all distributionAmounts undefined; negated theory (cash 2 < capgain 3, same currency) -> all undefined; unknown-type dropped row -> all undefined; ROC-only dropped -> TOTAL distributionAmount present (= cash) while theoreticalMultiplier undefined.
0030| - G-05 Worker: mistyped + known 2:1 split -> no definite 1.96 anywhere, SPLIT_FACTOR_STRIPPED observed 'unknown', missingEvidence names the mistyped row; control: mistyped reliably dated outside the interval (another ex-date in a later interval or before prevRow) -> stripped multiplier stays numeric; reliable cash-typed dropped row + known split -> stripped stays numeric (cash rows cannot be splits) — note conclusion still INDETERMINATE from the dropped cash row.
0031| - G-07: one dropped row -> '1 dropped action row falls in the interval and was dropped'; two dropped rows -> '2 dropped action rows fall in the interval and were dropped'.
0032| - G-06 core: cash 2 = capgain 2 -> ordinaryAmount 0 and TOTAL distributionAmount 2.
0033| 
0034| Verify: repro-r8 18/18 green (before migration), npm test all green (478 + migrated 18 + new regressions), typecheck/build exit 0. Report: files changed, counts, any existing-test conflicts (expected: none; list any assertion you believe must change instead of changing it).
````

## evidence/review/fix9_1_codex_prompt.md
SHA-256: a8b00e0fb7ab6628a3b27eaba4abd587e44442e846b35fb3433f03779a0f6233
Bytes: 7634
Lines: 41

````text
0001| Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.
0002| 
0003| You are implementing fix group fix9-1 of the T013 fix-9 round. Read first: 05_code_review/REVIEW_REPORT_R9.md sections 5.1 (F-01) and 5.2 (F-02), and the coordinator repro evidence/review/repro-r9-coordinator.test.ts (tests F-01, F-01b, F-02, F-02b must turn green; controls C1-C6 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r9.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline is 8 failed / 6 passed.
0004| 
0005| ## Fix F-01 (P1): merged split hypothesis currency gate must cover interior price rows
0006| 
0007| In src/core/split-audit.ts, buildMergedHypothesis computes the currency gate over [...pre, ...post] only (anchorWindows returns pre = rows[preStart:firstIndex], post = rows[lastIndex:postEnd]). The interior rows rows[firstIndex:lastIndex] participate in the single-day ratios (SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO evidence uses rows[anchor.index-1] and rows[anchor.index] for every anchor in the cluster) and in combinedJump, but are not gated. Fix: the gate row set passed to unprovenWindowCurrencyEvidence must be pre + interior + post, i.e. every price row participating in the window-median ratio, any single-day ratio, or combinedJump. The median row sets (pre/post) themselves stay unchanged. When an interior row is undeclared or in a conflicting currency, the existing machinery must then produce: conclusion INDETERMINATE, no SPLIT_LIKE_JUMP_NO_RECORD code (evidence.ts already gates the code on priceCurrencyBasisProven), no SINGLE_DAY_RATIO and no PRICE_RATIO evidence, and a SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN evidence item naming the interior row (file:row and its currency or "undeclared").
0008| 
0009| Also make the unprovenWindowCurrencyEvidence explanation accurate for the interior case: it currently says "so the median close ratio cannot be judged". Broaden it so it covers every ratio that uses the named rows (median and single-day ratios), e.g. "so the window price ratios that use these rows cannot be judged". Keep the recorded-window (checkSplitWindow) behavior otherwise identical; its gate set is already exactly its median rows. Check src/core/evidence.ts line ~89 for the parallel recorded-hypothesis wording and keep the two consistent if you change the phrasing.
0010| 
0011| Do not change hypothesis generation (the raw-close scan that locates candidate windows stays as is; an unproven basis still yields an INDETERMINATE hypothesis finding, matching the existing pre/post-unproven behavior and repro F-06's expectation that the finding exists).
0012| 
0013| ## Fix F-02 (P2): distributionAmount gated by real component dependency, currency dimension included
0014| 
0015| In src/core/distribution-audit.ts, computableKinds is currently wrapped in the precondition (priceComparisonProven || priceRows.length === 0), where priceComparisonProven is the currency basis over the whole universe (all amount rows + price rows). That makes an undeclared-currency return_of_capital or unknown_cash_distribution row void the TOTAL distributionAmount even though TOTAL does not depend on those components. Fix: remove the global priceComparisonProven precondition from computableKinds. Each interpretation's distributionAmount is gated only by (a) completeness of its real component categories across cluster events (existing checks) and (b) currencyBasis(...).comparable over exactly its component amount rows (existing per-kind row sets: ORDINARY_ONLY uses totalRows under INCLUDES_CAPITAL_GAINS else cashRows; TOTAL and DOUBLE_COUNT use totalRows; UNKNOWN_COUNTED uses unknownCountedRows). Keep the provenNegativeDates.length === 0 precondition (a negated INCLUDES theory still withholds every interpretation amount). Keep priceComparisonProven as the gate for theoretical multipliers (theoryBroken), for the conclusion (computable), and for INTERVAL_JOINT multiplier presentation — those are unchanged. Expected results: cash EUR 2 + ROC 3 undeclared + EUR prices => TOTAL distributionAmount "2", ROC presentation stays "undeclared 3", multipliers still withheld, conclusion still INDETERMINATE. Cash EUR 2 + unknown 3 undeclared => TOTAL "2", UNKNOWN_COUNTED amount undefined.
0016| 
0017| ## Data dictionary sync (docs/DATA_DICTIONARY.md, "Currency basis contract (fix-8)" section)
0018| 
0019| - F-01: the split-window sentence must state the basis is required across every price row participating in the judged ratios, including interior rows of a merged multi-anchor window that enter single-day ratios.
0020| - F-02: narrow the universe wording: an interpretation's distributionAmount requires a proven currency basis among its own component amount rows only; amount-to-price comparisons (theoretical multipliers and conclusions depending on them) require a proven basis over the participating amount rows and the endpoint price rows. ROC/unknown rows do not participate in TOTAL/ORDINARY_ONLY/DOUBLE_COUNT amounts.
0021| 
0022| ## Regression tests
0023| 
0024| Create tests/unit/fix9-regressions.test.ts (fix9-1 portion; more will be appended in fix9-2). Cover at least:
0025| - F-01: merged window (closes 100,100,100,50,25,25,25) with interior row (close 50) undeclared => INDETERMINATE, no code, no SINGLE_DAY_RATIO/PRICE_RATIO evidence, CURRENCY_BASIS_UNPROVEN names the interior row. Interior row in USD => same gating. Interior row in a third conflicting currency with pre/post split EUR/USD is covered by the USD variant; also add a clean merged control (all EUR) => SUSPECTED_ANOMALY with SPLIT_LIKE_JUMP_NO_RECORD and two SINGLE_DAY_RATIO items, proving the gate did not over-suppress. Add a single-anchor unproven control if cheap (existing fix8 regressions may already cover; do not duplicate needlessly).
0026| - F-02: ROC undeclared => TOTAL "2", ROC presentation "undeclared 3", TOTAL theoreticalMultiplier undefined, conclusion INDETERMINATE. Unknown undeclared => TOTAL "2", UNKNOWN_COUNTED undefined. ROC declared USD with EUR cash and EUR prices => TOTAL "2" still presented (ROC is not a TOTAL component), multipliers withheld. Cash undeclared with EUR ROC and EUR prices => TOTAL still withheld (cash is a real component; guards against over-relaxation).
0027| 
0028| Model the tests on evidence/review/repro-r9-coordinator.test.ts helpers (workerReport / corePrices / action) and tests/unit/fix8-regressions.test.ts style. Do not weaken or rewrite any existing assertion. If an existing test fails because it locked the old F-01/F-02 behavior, stop and report it instead of editing the assertion.
0029| 
0030| ## Gates (run all, report exit codes and counts)
0031| 
0032| export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
0033| 1. npx vitest run --config evidence/review/vitest.repro-r9.config.ts (expect F-01/F-01b/F-02/F-02b green, F-03..F-06 still red, C1-C6 green: 4 failed / 10 passed)
0034| 2. npm run typecheck
0035| 3. npm test
0036| 4. npm run build
0037| 5. npm run verify:fixtures
0038| 6. npm run test:e2e
0039| 7. node scripts/verify-privacy.mjs
0040| 
0041| Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ (spec originals) and do not change AA fixture expectations. In your final message, list every file you changed, the repro result, and each gate's exit code and test counts.
````

## evidence/review/fix9_2_codex_prompt.md
SHA-256: d50bd0e13b8885c8d5e53b10698116dabd6db4aa11b043c8b80f1bcbb3fd6b1f
Bytes: 13553
Lines: 78

````text
0001| Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.
0002| 
0003| You are implementing fix group fix9-2 of the T013 fix-9 round. fix9-1 (F-01, F-02) is already committed. Read first: 05_code_review/REVIEW_REPORT_R9.md sections 5.3-5.6 (F-03, F-04, F-05, F-06), the coordinator rulings in 00_control/BUILD_LOG.md last section, and evidence/review/repro-r9-coordinator.test.ts (tests F-03, F-04, F-05, F-06 must turn green; C1-C6 and F-01/F-02 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r9.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline after fix9-1: 4 failed / 10 passed.
0004| 
0005| ## Fix F-04 (P2): disclose the all-undeclared common currency basis assumption in the report, dynamically
0006| 
0007| Coordinator ruling: the assumption enters report limitations dynamically — when and only when this audit actually relied on it — and missingEvidence must not claim the inputs are complete while relying on it.
0008| 
0009| Implementation:
0010| - Add a boolean field `commonCurrencyBasisAssumed` to DistributionCheck (src/core/distribution-audit.ts), SplitEventCheck and SplitHypothesis (src/core/split-audit.ts).
0011|   - Distribution: true iff the comparison universe is entirely undeclared (universeUndeclared) AND the check actually used the assumed basis for a presented or computed result: any interpretation has distributionAmount or theoreticalMultiplier defined, OR a negative-ordinary contradiction was proven (provenNegativeDates non-empty), OR any category presentation sums two or more amount rows into a plain subtotal, OR the ordinary amount was derived by subtracting a non-empty capital-gain total from a non-empty cash total (INCLUDES_CAPITAL_GAINS with both categories having amount rows and ordinaryComputable). A check whose universe is all-undeclared but which produced none of these (e.g. every amount withheld for missing amounts and no multi-row subtotal) is false.
0012|   - SplitEventCheck: true iff every gate-set window price row (pre+post) is undeclared AND price.observedRatio is defined (the ratio was computed/presented under the assumption).
0013|   - SplitHypothesis (merged, buildMergedHypothesis): true iff every gate-set row (pre + interior + post) is undeclared (the hypothesis exists only because its window ratio matched a candidate, so the ratio was used). Recorded hypotheses (buildRecordedHypothesis) carry the flag from their SplitEventCheck.
0014| - src/core/audit.ts runAudit: capture the check/hypothesis arrays before building drafts; if any check or hypothesis has commonCurrencyBasisAssumed, append one limitation sentence, e.g.: "Where no currency is declared for any of the compared amount or price rows, the audit assumes a common currency basis for those rows; amounts, ratios, and conclusions in findings that depend on that assumption rely on it." When nothing relied on the assumption, limitations are byte-identical to today.
0015| - missingEvidence completeness sentences: when a check relied on the assumption, its fallback completeness sentence must be qualified instead of claiming completeness:
0016|   - Distribution (distribution-audit.ts fallback "The distribution inputs and semantics declarations are complete."): use "The distribution inputs and semantics declarations are complete apart from currency declarations: no currency is declared for the compared rows, so this check assumes a common currency basis."
0017|   - Split window (split-audit.ts fallback "The window and basis declarations are complete."): use "The window and basis declarations are complete apart from currency declarations: no currency is declared for the window price rows, so this check assumes a common currency basis."
0018|   - Merged hypothesis: when assumed, append to missingEvidence: "No currency is declared for the window price rows; the window price ratios assume a common currency basis."
0019|   - When not assumed, keep the original sentences byte-identical. The ensureStrings fallbacks in src/core/evidence.ts mirror these sentences; they are unreachable when checks supply their own missingEvidence, but keep them consistent where they duplicate the same claim.
0020| 
0021| ## Fix F-03 (P3): zero amounts are currency-invariant participants
0022| 
0023| A zero cash amount is zero in every currency, so a zero-amount row must not participate in currency-basis determination (core API only; the Worker path already drops zero cash rows in validation).
0024| - src/core/distribution-audit.ts currencyBasis: skip rows whose cashAmount is defined and zero (they contribute neither a declared currency nor an undeclared participant). Price rows have no cashAmount and are unaffected.
0025| - universeUndeclared must likewise be computed over participating rows only (non-zero amount rows + price rows), so a lone declared zero row does not defeat the common-basis assumption.
0026| - The missingEvidence undeclared-row naming (the "!priceComparisonProven" block listing amount row(s)/price row(s)) must not name zero-amount rows as basis blockers.
0027| - Category presentations follow from the basis: a category whose only blocker was a zero undeclared row now presents its plain subtotal (e.g. capital gain "0", cash "2"). currencyBreakdown still sums every row in its currency group when a category is genuinely incomparable.
0028| - Data dictionary: add the zero-amount exception to the participant definition in the currency contract section.
0029| 
0030| Expected: cash EUR 2 + capital gain 0 undeclared (INCLUDES) => ordinaryComputable true, ordinaryAmount "2". Cash EUR 2 + ROC 0 undeclared + EUR prices => price comparison proven (multiplier computable), because the zero ROC row does not block the basis.
0031| 
0032| ## Fix F-05 (P3): singular/plural agreement in session dropped-row templates
0033| 
0034| Sweep every count template of the form "N row(s) ... were dropped" and same-family templates, choosing subject and verb by the actual set size (1 => "1 intraday row ... was dropped", N>1 => "N intraday rows ... were dropped"):
0035| - src/core/session-audit.ts: the four sessionCoverageClauses call sites (certain and possible clauses for intraday and daily rows, in counterEvidence explanations and missingEvidence). The possible clause ("N dropped intraday row(s) may belong to this session date (attribution unknown) and were dropped...") becomes "1 dropped intraday row may belong ... and was dropped..." / "N dropped intraday rows may belong ... and were dropped...". Also the "N bar(s) labelled unknown" observed text and "N bar(s) carry the unknown session label" missingEvidence sentence ("1 bar carries...").
0036| - src/core/evidence.ts sessionHypothesisText: "N intraday row(s) were dropped before the audit." and "N daily price row(s) were dropped before the audit.", plus "N bar(s) carry the unknown session label." — same singular/plural treatment.
0037| - Same-family sweep in split-audit.ts and distribution-audit.ts where a count or a definite set drives "row(s)" with a plural verb: e.g. split-audit "The dropped row(s) with unresolved symbol attribution are reliably dated..." and "dropped action row(s) whose attribution is unknown (...) may include" observed texts, distribution "amount row(s) X" / "price row(s) Y" naming in the currency missingEvidence, and "dropped row(s) with unknown type" clauses. Apply singular/plural by set size wherever the set is known. Do not change any counts, row identities, or clause structure beyond number agreement.
0038| - One existing assertion locks the old session substring: tests/unit/fix4-regressions.test.ts expects 'intraday row(s) for this session date were dropped' for a scenario with exactly one certain dropped intraday row. Rewrite that one assertion to the singular form '1 intraday row for this session date was dropped' (same intent and strength: it still pins the certain-coverage clause, and the neighbouring 'may belong to this session date' assertion is untouched). Report this as the single assertion rewrite. No other existing assertion may be weakened; if another test fails only because it locked an old "row(s)" substring, rewrite it the same way (exact new substring, same strength) and list it in your report.
0039| 
0040| ## Fix F-06 (P3): no presupposed "suspected split" wording when the currency basis is unproven
0041| 
0042| In src/core/split-audit.ts buildMergedHypothesis, when priceCurrencyBasisProven is false, the record-existence evidence and missingEvidence must not presuppose that the observed price move has been judged split-like:
0043| - Replace "the suspected split" phrasing in the missingEvidence record sentences (absent / not-provided / unavailable / unknown branches) with neutral wording that states both facts: the record situation, and that whether the observed price move is split-like cannot be judged until the price currency basis is proven. Example for absent: "A corporate action record for this event is missing; whether the observed price move is split-like cannot be judged until the price currency basis is proven."
0044| - splitRecordNeeded: unproven variant: "A usable split record dated <date> would be needed to judge the observed price move as a split once the price currency basis is proven."
0045| - NO_ACTION_RECORD, DROPPED_ACTION_RECORD, and RECORD_EXISTENCE_UNKNOWN explanations: replace "the jump cannot be confirmed as a split" with "the observed price move cannot be confirmed as a split" when unproven (keep "the jump" when proven).
0046| - offDateSplitSentences ("whether it relates to this jump is unknown") and the OFF_DATE_DROPPED_SPLIT explanation ("they do not prove a split record for this jump"): use "this observed price move" / "for this event" when unproven.
0047| - src/core/evidence.ts: the ensureStrings fallback "A usable corporate action record for the suspected split is unavailable." becomes "A usable corporate action record for this event is unavailable." (neutral in both proven and unproven cases; it is a fallback only).
0048| - When the basis IS proven, keep today's wording byte-identical (including "A corporate action record for the suspected split is missing." — existing repro-r4 tests assert its absence only in dropped-record scenarios, which are unaffected).
0049| 
0050| ## Repro migration
0051| 
0052| After the repro turns fully green (14/14), migrate evidence/review/repro-r9-coordinator.test.ts into tests/unit/repro-r9-coordinator.test.ts byte-identically (relative import depth is the same), and delete evidence/review/vitest.repro-r9.config.ts (keep the run log). Verify with cmp that the migrated file is byte-identical to the evidence file before deleting the config. Do not weaken any assertion in the migrated file.
0053| 
0054| ## Regression tests
0055| 
0056| Append to tests/unit/fix9-regressions.test.ts (created in fix9-1):
0057| - F-04: all-undeclared CONSISTENT distribution report => limitations contain the common-basis sentence; finding missingEvidence does not contain the unqualified "are complete." claim. All-declared EUR report => limitations do NOT contain the assumption sentence (dynamic disclosure is off). All-undeclared split window with a judged ratio => limitation present. All-undeclared distribution where every amount is withheld for a missing amount and no multi-row subtotal is presented => limitation absent (assumption not relied on).
0058| - F-03: zero capital gain undeclared => ordinaryComputable true, ordinary "2". Zero cash undeclared + EUR capital gain => ordinary computable. Zero ROC undeclared + EUR cash/prices => TOTAL theoreticalMultiplier defined. Non-zero undeclared capital gain control => ordinary still not computable (guards over-relaxation).
0059| - F-05: single dropped intraday row => text contains "1 intraday row for this session date was dropped" and no "row(s)"; two dropped intraday rows => "2 intraday rows ... were dropped". Single dropped daily row singular likewise.
0060| - F-06: unproven-currency hypothesis (partial undeclared) => missingEvidence and counterEvidence explanations contain neither "suspected split" nor "the jump", and contain "cannot be judged until the price currency basis is proven". Conflict-currency variant likewise. Proven control => "A corporate action record for the suspected split is missing." still present.
0061| 
0062| ## Data dictionary sync (docs/DATA_DICTIONARY.md currency contract section)
0063| 
0064| - F-03 zero-amount exception (above).
0065| - F-04: state that when a finding's amounts, ratios, or conclusion rely on the all-undeclared common-basis assumption, the report discloses the assumption in its limitations and the finding's missing-evidence text is qualified accordingly.
0066| 
0067| ## Gates (run all, report exit codes and counts)
0068| 
0069| export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
0070| 1. npx vitest run --config evidence/review/vitest.repro-r9.config.ts (expect 14/14 before migration; after migration the same 14 run inside npm test)
0071| 2. npm run typecheck
0072| 3. npm test
0073| 4. npm run build
0074| 5. npm run verify:fixtures
0075| 6. npm run test:e2e
0076| 7. node scripts/verify-privacy.mjs
0077| 
0078| Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ and do not change AA fixture expectations. In your final message, list every file changed, the repro result before migration, each gate's exit code and test counts, and every assertion rewrite with its reason.
````

## evidence/review/gates_round10.txt
SHA-256: 1ac7c9fe0a82bf2e23a15c3c813781bf4af65fe6de7de81f606d7307d0730df5
Bytes: 3813
Lines: 87

````text
0001| 
0002| > actionaudit@0.1.0 build
0003| > vite build
0004| 
0005| vite v7.3.8 building client environment for production...
0006| transforming...
0007| ✓ 42 modules transformed.
0008| rendering chunks...
0009| computing gzip size...
0010| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0011| dist/assets/audit.worker-BNgitHz-.js  130.47 kB
0012| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0013| dist/assets/index-CxCoRt57.js         299.16 kB │ gzip: 97.16 kB
0014| ✓ built in 2.85s
0015| BUILD_EXIT=0
0016| 
0017| > actionaudit@0.1.0 verify:fixtures
0018| > node scripts/verify-fixtures.mjs
0019| 
0020| PASS AA-01 fixture.json id
0021| PASS AA-01 fixture.json config complete
0022| PASS AA-01 fixture.json expectedStatus in four states
0023| PASS AA-01 fixture.json derivation present
0024| PASS AA-01 expected.json == oracle (field for field)
0025| PASS AA-02 fixture.json id
0026| PASS AA-02 fixture.json config complete
0027| PASS AA-02 fixture.json expectedStatus in four states
0028| PASS AA-02 fixture.json derivation present
0029| PASS AA-02 expected.json == oracle (field for field)
0030| PASS AA-03 fixture.json id
0031| PASS AA-03 fixture.json config complete
0032| PASS AA-03 fixture.json expectedStatus in four states
0033| PASS AA-03 fixture.json derivation present
0034| PASS AA-03 expected.json == oracle (field for field)
0035| PASS AA-04 fixture.json id
0036| PASS AA-04 fixture.json config complete
0037| PASS AA-04 fixture.json expectedStatus in four states
0038| PASS AA-04 fixture.json derivation present
0039| PASS AA-04 expected.json == oracle (field for field)
0040| PASS AA-05 fixture.json id
0041| PASS AA-05 fixture.json config complete
0042| PASS AA-05 fixture.json expectedStatus in four states
0043| PASS AA-05 fixture.json derivation present
0044| PASS AA-05 expected.json == oracle (field for field)
0045| PASS AA-06 fixture.json id
0046| PASS AA-06 fixture.json config complete
0047| PASS AA-06 fixture.json expectedStatus in four states
0048| PASS AA-06 fixture.json derivation present
0049| PASS AA-06 expected.json == oracle (field for field)
0050| PASS AA-07 fixture.json id
0051| PASS AA-07 fixture.json config complete
0052| PASS AA-07 fixture.json expectedStatus in four states
0053| PASS AA-07 fixture.json derivation present
0054| PASS AA-07 expected.json == oracle (field for field)
0055| PASS AA-08 fixture.json id
0056| PASS AA-08 fixture.json config complete
0057| PASS AA-08 fixture.json expectedStatus in four states
0058| PASS AA-08 fixture.json derivation present
0059| PASS AA-08 expected.json == oracle (field for field)
0060| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0061| PASS audit.ts rawDataModified literal false
0062| PASS types.ts rawDataModified: false type literal
0063| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0064| PASS types.ts LIMITS maxSymbols 20
0065| PASS types.ts LIMITS maxPriceRows 100000
0066| PASS types.ts LIMITS maxActionRows 10000
0067| PASS types.ts LIMITS maxIntradayRows 250000
0068| PASS types.ts LIMITS maxFileBytes 25 MiB
0069| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0070| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0071| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0072| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0073| verify:fixtures OK (all checks passed)
0074| FIXTURES_EXIT=0
0075| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0076| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0077| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0078| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0079| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0080| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0081| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0082| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0083| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0084| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0085| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0086| verify-privacy OK (no storage/telemetry literals)
0087| PRIVACY_EXIT=0
````

## evidence/review/gates_round11.txt
SHA-256: b797a5d77c355b235204d05f6be35948526d57c3f0c728158e9fbc158308a181
Bytes: 4486
Lines: 105

````text
0001| === typecheck ===
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck exit=0
0007| === test ===
0008| [2m Test Files [22m [1m[32m52 passed[39m[22m[90m (52)[39m
0009| [2m      Tests [22m [1m[32m594 passed[39m[22m[90m (594)[39m
0010| [2m   Start at [22m 09:16:12
0011| [2m   Duration [22m 32.23s[2m (tests 76%, import 16%, transform 6%, worker 2%)[22m
0012| 
0013| [2m    Isolate [22m [33m52 workers spawned[39m[2m · ~783ms startup each (spawn + environment, per file)[22m
0014| [2m            [22m [2mat least ~12.79s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0015| 
0016| === build ===
0017| 
0018| > actionaudit@0.1.0 build
0019| > vite build
0020| 
0021| vite v7.3.8 building client environment for production...
0022| transforming...
0023| ✓ 42 modules transformed.
0024| rendering chunks...
0025| computing gzip size...
0026| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0027| dist/assets/audit.worker-D9LR8sSJ.js  133.42 kB
0028| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0029| dist/assets/index-CYDm3ACq.js         299.16 kB │ gzip: 97.17 kB
0030| ✓ built in 3.69s
0031| build exit=0
0032| === verify:fixtures ===
0033| 
0034| > actionaudit@0.1.0 verify:fixtures
0035| > node scripts/verify-fixtures.mjs
0036| 
0037| PASS AA-01 fixture.json id
0038| PASS AA-01 fixture.json config complete
0039| PASS AA-01 fixture.json expectedStatus in four states
0040| PASS AA-01 fixture.json derivation present
0041| PASS AA-01 expected.json == oracle (field for field)
0042| PASS AA-02 fixture.json id
0043| PASS AA-02 fixture.json config complete
0044| PASS AA-02 fixture.json expectedStatus in four states
0045| PASS AA-02 fixture.json derivation present
0046| PASS AA-02 expected.json == oracle (field for field)
0047| PASS AA-03 fixture.json id
0048| PASS AA-03 fixture.json config complete
0049| PASS AA-03 fixture.json expectedStatus in four states
0050| PASS AA-03 fixture.json derivation present
0051| PASS AA-03 expected.json == oracle (field for field)
0052| PASS AA-04 fixture.json id
0053| PASS AA-04 fixture.json config complete
0054| PASS AA-04 fixture.json expectedStatus in four states
0055| PASS AA-04 fixture.json derivation present
0056| PASS AA-04 expected.json == oracle (field for field)
0057| PASS AA-05 fixture.json id
0058| PASS AA-05 fixture.json config complete
0059| PASS AA-05 fixture.json expectedStatus in four states
0060| PASS AA-05 fixture.json derivation present
0061| PASS AA-05 expected.json == oracle (field for field)
0062| PASS AA-06 fixture.json id
0063| PASS AA-06 fixture.json config complete
0064| PASS AA-06 fixture.json expectedStatus in four states
0065| PASS AA-06 fixture.json derivation present
0066| PASS AA-06 expected.json == oracle (field for field)
0067| PASS AA-07 fixture.json id
0068| PASS AA-07 fixture.json config complete
0069| PASS AA-07 fixture.json expectedStatus in four states
0070| PASS AA-07 fixture.json derivation present
0071| PASS AA-07 expected.json == oracle (field for field)
0072| PASS AA-08 fixture.json id
0073| PASS AA-08 fixture.json config complete
0074| PASS AA-08 fixture.json expectedStatus in four states
0075| PASS AA-08 fixture.json derivation present
0076| PASS AA-08 expected.json == oracle (field for field)
0077| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0078| PASS audit.ts rawDataModified literal false
0079| PASS types.ts rawDataModified: false type literal
0080| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0081| PASS types.ts LIMITS maxSymbols 20
0082| PASS types.ts LIMITS maxPriceRows 100000
0083| PASS types.ts LIMITS maxActionRows 10000
0084| PASS types.ts LIMITS maxIntradayRows 250000
0085| PASS types.ts LIMITS maxFileBytes 25 MiB
0086| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0087| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0088| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0089| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0090| verify:fixtures OK (all checks passed)
0091| verify exit=0
0092| === verify-privacy ===
0093| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0094| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0095| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0096| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0097| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0098| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0099| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0100| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0101| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0102| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0103| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0104| verify-privacy OK (no storage/telemetry literals)
0105| privacy exit=0
````

## evidence/review/gates_round12.txt
SHA-256: 0825ea2972f9610eacf1d2516b5cad0edb01f2db18efc34d97b3703dea0c6e78
Bytes: 4335
Lines: 103

````text
0001| == typecheck ==
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck exit=0
0007| == test ==
0008| [2m   Start at [22m 09:53:35
0009| [2m   Duration [22m 30.67s[2m (tests 78%, import 15%, transform 4%, worker 2%)[22m
0010| 
0011| [2m    Isolate [22m [33m55 workers spawned[39m[2m · ~634ms startup each (spawn + environment, per file)[22m
0012| [2m            [22m [2mat least ~10.99s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0013| 
0014| == build ==
0015| 
0016| > actionaudit@0.1.0 build
0017| > vite build
0018| 
0019| vite v7.3.8 building client environment for production...
0020| transforming...
0021| ✓ 42 modules transformed.
0022| rendering chunks...
0023| computing gzip size...
0024| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0025| dist/assets/audit.worker-jexLkwHh.js  134.21 kB
0026| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0027| dist/assets/index-CGUHyOwU.js         299.16 kB │ gzip: 97.17 kB
0028| ✓ built in 3.56s
0029| build exit=0
0030| == verify:fixtures ==
0031| 
0032| > actionaudit@0.1.0 verify:fixtures
0033| > node scripts/verify-fixtures.mjs
0034| 
0035| PASS AA-01 fixture.json id
0036| PASS AA-01 fixture.json config complete
0037| PASS AA-01 fixture.json expectedStatus in four states
0038| PASS AA-01 fixture.json derivation present
0039| PASS AA-01 expected.json == oracle (field for field)
0040| PASS AA-02 fixture.json id
0041| PASS AA-02 fixture.json config complete
0042| PASS AA-02 fixture.json expectedStatus in four states
0043| PASS AA-02 fixture.json derivation present
0044| PASS AA-02 expected.json == oracle (field for field)
0045| PASS AA-03 fixture.json id
0046| PASS AA-03 fixture.json config complete
0047| PASS AA-03 fixture.json expectedStatus in four states
0048| PASS AA-03 fixture.json derivation present
0049| PASS AA-03 expected.json == oracle (field for field)
0050| PASS AA-04 fixture.json id
0051| PASS AA-04 fixture.json config complete
0052| PASS AA-04 fixture.json expectedStatus in four states
0053| PASS AA-04 fixture.json derivation present
0054| PASS AA-04 expected.json == oracle (field for field)
0055| PASS AA-05 fixture.json id
0056| PASS AA-05 fixture.json config complete
0057| PASS AA-05 fixture.json expectedStatus in four states
0058| PASS AA-05 fixture.json derivation present
0059| PASS AA-05 expected.json == oracle (field for field)
0060| PASS AA-06 fixture.json id
0061| PASS AA-06 fixture.json config complete
0062| PASS AA-06 fixture.json expectedStatus in four states
0063| PASS AA-06 fixture.json derivation present
0064| PASS AA-06 expected.json == oracle (field for field)
0065| PASS AA-07 fixture.json id
0066| PASS AA-07 fixture.json config complete
0067| PASS AA-07 fixture.json expectedStatus in four states
0068| PASS AA-07 fixture.json derivation present
0069| PASS AA-07 expected.json == oracle (field for field)
0070| PASS AA-08 fixture.json id
0071| PASS AA-08 fixture.json config complete
0072| PASS AA-08 fixture.json expectedStatus in four states
0073| PASS AA-08 fixture.json derivation present
0074| PASS AA-08 expected.json == oracle (field for field)
0075| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0076| PASS audit.ts rawDataModified literal false
0077| PASS types.ts rawDataModified: false type literal
0078| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0079| PASS types.ts LIMITS maxSymbols 20
0080| PASS types.ts LIMITS maxPriceRows 100000
0081| PASS types.ts LIMITS maxActionRows 10000
0082| PASS types.ts LIMITS maxIntradayRows 250000
0083| PASS types.ts LIMITS maxFileBytes 25 MiB
0084| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0085| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0086| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0087| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0088| verify:fixtures OK (all checks passed)
0089| verify exit=0
0090| == privacy ==
0091| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0092| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0093| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0094| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0095| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0096| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0097| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0098| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0099| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0100| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0101| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0102| verify-privacy OK (no storage/telemetry literals)
0103| privacy exit=0
````

## evidence/review/gates_round13.txt (part 1/2)
SHA-256: f03fae855173260ed60c0be6d7b567db8d61ab74b13fbed649743aabe2aa39b3
Bytes: 14946
Lines: 206
Part: 1/2, lines 1-131

````text
0001| == typecheck ==
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck EXIT=0
0007| == test ==
0008| [2m   Start at [22m 10:15:03
0009| [2m   Duration [22m 37.02s[2m (tests 83%, import 12%, transform 3%, worker 2%)[22m
0010| 
0011| [2m    Isolate [22m [33m58 workers spawned[39m[2m · ~693ms startup each (spawn + environment, per file)[22m
0012| [2m            [22m [2mat least ~12.71s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0013| 
0014| == build ==
0015| 
0016| > actionaudit@0.1.0 build
0017| > vite build
0018| 
0019| vite v7.3.8 building client environment for production...
0020| transforming...
0021| ✓ 42 modules transformed.
0022| rendering chunks...
0023| computing gzip size...
0024| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0025| dist/assets/audit.worker-Cs6o6fP-.js  134.94 kB
0026| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0027| dist/assets/index-CIc8N-pV.js         299.16 kB │ gzip: 97.17 kB
0028| ✓ built in 2.47s
0029| build EXIT=0
0030| == verify:fixtures ==
0031| 
0032| > actionaudit@0.1.0 verify:fixtures
0033| > node scripts/verify-fixtures.mjs
0034| 
0035| PASS AA-01 fixture.json id
0036| PASS AA-01 fixture.json config complete
0037| PASS AA-01 fixture.json expectedStatus in four states
0038| PASS AA-01 fixture.json derivation present
0039| PASS AA-01 expected.json == oracle (field for field)
0040| PASS AA-02 fixture.json id
0041| PASS AA-02 fixture.json config complete
0042| PASS AA-02 fixture.json expectedStatus in four states
0043| PASS AA-02 fixture.json derivation present
0044| PASS AA-02 expected.json == oracle (field for field)
0045| PASS AA-03 fixture.json id
0046| PASS AA-03 fixture.json config complete
0047| PASS AA-03 fixture.json expectedStatus in four states
0048| PASS AA-03 fixture.json derivation present
0049| PASS AA-03 expected.json == oracle (field for field)
0050| PASS AA-04 fixture.json id
0051| PASS AA-04 fixture.json config complete
0052| PASS AA-04 fixture.json expectedStatus in four states
0053| PASS AA-04 fixture.json derivation present
0054| PASS AA-04 expected.json == oracle (field for field)
0055| PASS AA-05 fixture.json id
0056| PASS AA-05 fixture.json config complete
0057| PASS AA-05 fixture.json expectedStatus in four states
0058| PASS AA-05 fixture.json derivation present
0059| PASS AA-05 expected.json == oracle (field for field)
0060| PASS AA-06 fixture.json id
0061| PASS AA-06 fixture.json config complete
0062| PASS AA-06 fixture.json expectedStatus in four states
0063| PASS AA-06 fixture.json derivation present
0064| PASS AA-06 expected.json == oracle (field for field)
0065| PASS AA-07 fixture.json id
0066| PASS AA-07 fixture.json config complete
0067| PASS AA-07 fixture.json expectedStatus in four states
0068| PASS AA-07 fixture.json derivation present
0069| PASS AA-07 expected.json == oracle (field for field)
0070| PASS AA-08 fixture.json id
0071| PASS AA-08 fixture.json config complete
0072| PASS AA-08 fixture.json expectedStatus in four states
0073| PASS AA-08 fixture.json derivation present
0074| PASS AA-08 expected.json == oracle (field for field)
0075| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0076| PASS audit.ts rawDataModified literal false
0077| PASS types.ts rawDataModified: false type literal
0078| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0079| PASS types.ts LIMITS maxSymbols 20
0080| PASS types.ts LIMITS maxPriceRows 100000
0081| PASS types.ts LIMITS maxActionRows 10000
0082| PASS types.ts LIMITS maxIntradayRows 250000
0083| PASS types.ts LIMITS maxFileBytes 25 MiB
0084| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0085| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0086| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0087| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0088| verify:fixtures OK (all checks passed)
0089| fixtures EXIT=0
0090| == verify-privacy ==
0091| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0092| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0093| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0094| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0095| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0096| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0097| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0098| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0099| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0100| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0101| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0102| verify-privacy OK (no storage/telemetry literals)
0103| privacy EXIT=0
0104| 
0105| > actionaudit@0.1.0 test
0106| > vitest run
0107| 
0108| 
0109| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r13[39m
0110| 
0111|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 3308[2mms[22m[39m
0112|    [32m✓[39m independent Python oracle parity (T003) [2m(19)[22m
0113|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 301[2mms[22m[39m
0114|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2184[2mms[22m[39m
0115|    [32m✓[39m validateIntradayRows [2m(3)[22m
0116|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2111[2mms[22m[39m
0117|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 7720[2mms[22m[39m
0118|    [32m✓[39m 1000-case perturbation sweep through the Worker (R-19, seed 20261213) [2m(1)[22m
0119|      [33m[2m✓[22m[39m never produces a CONFIRMED or CONSISTENT SPLIT finding[33m 7623[2mms[22m[39m
0120|  [32m✓[39m tests/unit/repro-r4-coordinator.test.ts [2m([22m[2m28 tests[22m[2m)[22m[33m 1288[2mms[22m[39m
0121|    [32m✓[39m R4 additional probes: file-unavailable split events and rowCount reconciliation [2m(4)[22m
0122|      [33m[2m✓[22m[39m Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)[33m 415[2mms[22m[39m
0123|  [32m✓[39m tests/unit/fix5-regressions.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 685[2mms[22m[39m
0124|  [32m✓[39m tests/unit/repro-r5-coordinator.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 1038[2mms[22m[39m
0125|    [32m✓[39m R5 coordinator: rowCount reconciliation [2m(2)[22m
0126|      [33m[2m✓[22m[39m Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped[33m 402[2mms[22m[39m
0127| [90mstdout[2m | tests/unit/repro-r12-astra.test.ts[2m > [22m[2mpre-ex gap
0128| [22m[39mSUSPECTED_ANOMALY X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (surviving-row ratio 4).
0129| 
0130|  [32m✓[39m tests/unit/repro-r4-astra.test.ts [2m([22m[2m12 tests[22m[2m)[22m[33m 478[2mms[22m[39m
0131| [90mstdout[2m | tests/unit/repro-r12-astra.test.ts[2m > [22m[2msingle date distinguishes median from anchor
````

