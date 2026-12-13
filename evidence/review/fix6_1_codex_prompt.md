This is an authorized defensive code-repair task on the user's own project (ActionAudit, a local market-data audit tool) in this repository only. Read-only analysis plus targeted source edits in this repo; no live systems, no network targets, no exploit development. The goal is to make the audit tool's evidence statements provably accurate so its reports never overstate what the input data proves.

You are fixing round-6 review findings J-02 and J-03 in src/core/distribution-audit.ts, plus a comment correction in src/io/csv.ts. Work in the current directory. Do not modify any test files. Do not change conclusion logic outcomes (statuses must stay identical for all inputs); only evidence computation/wording and internal classification change.

## Background: current code (src/core/distribution-audit.ts, buildCheck)

- `clusterEvents` holds per-group usable amounts; empty action sets yield zero placeholders.
- `ordinaryNegative = clusterEvents.some(e => e.ordinary.lt(0))` is interval-level.
- `DIST.INTERVAL_JOINT` evidence (around line 595) renders `D=<total>, multiplier=<1-D/P_prev>` per group from clusterEvents with no computability constraint, and rowRefs exclude dropped rows.
- `DIST.FIELD_SEMANTICS_CONTRADICTION` (around line 638) fires on interval-level ordinaryNegative but fills the CURRENT group's amounts and refs.
- Cash dropped-row classification (around line 520): certainCashDropped / possibleCashDropped / unknownTypeDropped. `droppedAffecting` items have `certain: boolean` (reliable symbol matching + reliable date in interval scope) and `entry` with fields reliableSymbol, reliableDate, reliableActionType, symbol, exDate, actionType, code, file, row.
- `missingAmount = clusterActions.some(a => a.cashAmount === undefined) || dropped.length > 0` (interval-level, keep as is for conclusion computation).

## Required changes

### 1. Refine dropped-cash classification into subsets (internal; wording strings for group 1 stay byte-identical where noted)

Replace possibleCashDropped/unknownTypeDropped usage with these subsets (keep certainCashDropped as is):

- `otherDateProvenCash`: reliable cash type (isReliableCash) AND entry.reliableDate AND entry.exDate !== exDate. (Reliable date proves it is not a record for this ex-date, regardless of symbol reliability. Note: affecting set already excludes reliable-other-symbol rows.)
- `attributionUnknownCash`: reliable cash type AND NOT certainCash AND NOT otherDateProvenCash. (Date unreliable, or date == exDate with unreliable symbol: may involve this date.)
- `unknownTypeThisDate`: !reliableActionType AND reliableDate AND entry.exDate === exDate.
- `unknownTypeOtherDate`: !reliableActionType AND reliableDate AND entry.exDate !== exDate.
- `unknownTypeUnattributed`: !reliableActionType AND !reliableDate.

For THIS group (fix6-1), keep the existing syntheticExplanation and missingEvidence wording behavior equivalent: define `possibleCashDropped = [...attributionUnknownCash, ...otherDateProvenCash]` and `unknownTypeDropped = [...unknownTypeThisDate, ...unknownTypeOtherDate, ...unknownTypeUnattributed]` so existing strings produce identical output. (Wording split happens in fix6-2.)

### 2. Per-group amount completeness

Define for a cluster group (by its exDate `g`):
`groupAmountsComplete(g)`: no usable action of that group has cashAmount === undefined, AND no dropped row could add cash/capital-gain amounts to that group. Dropped rows that could add amounts to group g: certainCash for g; attributionUnknownCash (could belong to any group); unknownTypeThisDate for g; unknownTypeUnattributed. (otherDateProvenCash and unknownTypeOtherDate for other dates do not affect g.)

Compute per cluster group inside buildCheck (you have cluster.groups, droppedAffecting subsets, and each group's actions).

### 3. J-02: DIST.INTERVAL_JOINT respects per-group computability

- For each group: if groupAmountsComplete(group.exDate), render numeric `D=<total>, multiplier=<1-total/P_prev>` as today. Otherwise render `<exDate>: D=unknown, multiplier=unknown`.
- rowRefs: include usable cluster action refs, price evidence refs, AND dropped row refs (droppedCashRefs) so the rows causing unknown amounts are cited.
- Explanation: keep the joint-interval sentence; when any group is not complete, add that the joint comparison cannot be completed because the marked ex-date amounts are unknown (dropped records cited). When all complete, keep current explanation.
- Must not render `D=0` or `multiplier=1` for an incomplete group. A complete group with genuinely zero total may still render D=0 (that is proven).

### 4. J-03: field-semantics contradiction per group, proven only

- `provenNegativeDates`: cluster groups where dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS' (deriveOrdinary only subtracts then; ordinary lt 0 can only occur under INCLUDES anyway) AND groupAmountsComplete(group.exDate) AND that group's derived ordinary < 0.
- Emit DIST.FIELD_SEMANTICS_CONTRADICTION only on the finding whose own group is in provenNegativeDates, with that group's own cashDividend/capitalGain/derivedOrdinary values (current format `cashDividend=..., capitalGain=..., derivedOrdinary=...`) and its own actionRefs. Explanation: keep current sentences but name the ex-date (e.g. append `for ex-date <exDate>` phrasing naturally).
- theoryBroken: replace ordinaryNegative with provenNegativeDates.length > 0. (Equivalent for conclusions: usable-negative with incomplete amounts already implies missingAmount.) Keep variable naming clear.
- distributionConclusion: pass provenNegativeDates; its INDETERMINATE conditionalNote must name the ex-date(s) where the derived ordinary is negative instead of a blanket interval claim. Keep the rest of the note's meaning. Conclusion statuses unchanged.
- missingEvidence: the current ordinaryNegative item ('Records consistent with the INCLUDES_CAPITAL_GAINS declaration...') fires only when this finding's own group is proven negative. Additionally, when semantics is INCLUDES_CAPITAL_GAINS and this group is NOT amounts-complete, add a missing-evidence item stating that consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for this ex-date because dropped rows leave the cash and capital-gain totals unknown. Do not add it when the group is complete.

### 5. Same-family evidence constraints (distribution)

- DIST.RETURN_OF_CAPITAL: when dropped.length > 0, its explanation must state the amount sums usable records only and dropped rows may add unknown amounts (mirror the ACTION_RECORD usable-only qualifier style).
- src/core/evidence.ts distributionHypothesisText: when check.amountsUnknown is false but check.droppedActionRefs.length > 0, the amounts parenthetical must add a usable-records-only qualifier (dropped rows may add unknown amounts). Keep format otherwise.

### 6. csv.ts comment correction (comment only, no behavior change)

Around line 456-458 the comment says header structure errors report the full encountered count "even past the row limit". That is unreachable: resolveColumns (header structure) runs after the TOO_MANY_ROWS check, so a structure-invalid file past the limit is rejected as TOO_MANY_ROWS with the capped disclosed count. Rewrite that part of the comment to state the true precedence: header tokenizer errors and MULTI_LAYER_HEADER are judged before the row limit and report the full encountered count even past the limit; header structure errors are judged after the row limit, so past the limit the file is rejected as TOO_MANY_ROWS (capped, disclosed) and the structure defect is not separately reported; under the limit a structure rejection reports the full encountered count.

## Constraints

- Existing unit tests must keep passing (394 tests). Run: npm run typecheck && npm test. Fix any compile errors. Do not edit tests.
- Keep code style: comments explaining the fix-6 ruling (evidence inherits the main computation's constraints), similar density to surrounding fix-5 comments.
- Deterministic output: sort or preserve existing deterministic orders; subsets derive from droppedAffecting order.

Report at the end: files changed, key design points, typecheck/test results.
