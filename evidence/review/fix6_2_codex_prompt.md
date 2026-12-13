This is an authorized defensive code-repair task on the user's own project (ActionAudit, a local market-data audit tool) in this repository only. Read-only analysis plus targeted source edits in this repo; no live systems, no network targets, no exploit development. The goal is to make the audit tool's evidence statements provably accurate so its reports never overstate what the input data proves.

You are fixing round-6 review findings J-01, J-05 (src/core/distribution-audit.ts) and J-04 (src/core/split-audit.ts + src/core/evidence.ts). Work in the current directory. Do not modify test files (test migration is handled separately). Do not change conclusion statuses for any input; only evidence wording, tier assignment in the J-04 sub-case described below, and hypothesis text change. Tier change note: J-04 moves one sub-case from 'unknown' to 'absent' tier wording; the finding status stays SUSPECTED_ANOMALY either way (hard cap), so statuses are unchanged.

## Part A: distribution wording (J-01, J-05)

Current state after fix6-1: buildCheck classifies dropped rows into certainCashDropped, otherDateProvenCash (reliable cash type, reliableDate, exDate !== this exDate), attributionUnknownCash (reliable cash type, not certain, not other-date-proven), unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed. The syntheticExplanation and the dropped-rows missingEvidence item still use legacy combined wording via possibleCashDropped/unknownTypeDropped aliases. Replace that wording with per-subset scoped clauses. Use droppedRowIdentity(entry) (`role:fileName:row`) to scope clauses to rows.

### syntheticExplanation (used when amountsUnknown, i.e. no usable actions)

Branch 1 — certainCashDropped.length > 0:
- Start: `Every cash distribution record for ${exDate} was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.` (keep verbatim)
- If attributionUnknownCash.length > 0: append ` Additional dropped cash-type record(s) with attribution unknown may also involve ${exDate}; whether they belong to this symbol and date cannot be proven.`
- If otherDateProvenCash.length > 0: append one clause per distinct other date (sorted): for rows whose symbol attribution is certain (entry.certain true via the AffectingDroppedRow wrapper — note subsets currently hold AffectingDroppedRow items; use .entry and .certain): ` A dropped cash record dated <date> (<identities>) is proven to belong to another ex-date of the joint interval and is not a record for ${exDate}.` For rows with reliable date but unreliable symbol (certain false): ` A dropped cash-type record reliably dated <date> (<identities>) is not a record for ${exDate}, although whether it belongs to this symbol cannot be proven.`
- Unknown-type clauses, scoped by identity:
  - unknownTypeThisDate + unknownTypeUnattributed (may involve this date): ` Additional dropped row(s) with unknown type (<identities>) may also involve a cash distribution.`
  - unknownTypeOtherDate: per distinct date: ` A dropped row reliably dated <date> (<identities>) has unknown type and is not a record for ${exDate}.`
- If any additional subset is non-empty, end with ` All amounts are unknown.` (keep)
- Hard constraints for branch 1: when attributionUnknownCash is empty, the explanation must NOT contain `may also involve ${exDate}` and must NOT contain `attribution unknown`. (Other-date clauses above satisfy this; mind the substring `attribution unknown` — do not use it in other-date clauses.)

Branch 2 — certainCashDropped.length === 0:
- Start: `No usable cash distribution record is available for ${exDate}; `
- Clauses (joined with `, and ` / `; ` as grammar requires), each present only when its subset is non-empty:
  - attributionUnknownCash: `dropped cash-type record(s) with unreliable attribution exist (<identities>), but whether they belong to this symbol and date cannot be proven`
  - unknownTypeThisDate + unknownTypeUnattributed: `the dropped row(s) with unknown type (<identities>) may involve a cash distribution`
  - otherDateProvenCash: per distinct date, certain-symbol variant: `a dropped cash record dated <date> (<identities>) is proven to belong to another ex-date of the joint interval`; unreliable-symbol variant: `a dropped cash-type record reliably dated <date> (<identities>) is not a record for ${exDate}, although whether it belongs to this symbol cannot be proven`
  - unknownTypeOtherDate: per distinct date: `a dropped row reliably dated <date> (<identities>) has unknown type and is not a record for ${exDate}`
- End: `, so whether a cash distribution record exists cannot be determined for ${exDate} and any amount is unknown.` (adjust conjunctions so the sentence reads correctly with 1..n clauses; the tail must contain `cannot be determined`.)
- Hard constraints for branch 2: must NOT contain `their symbol or date cannot be proven`; must NOT contain `the dropped action row(s) cited have unknown type`; when attributionUnknownCash is empty must NOT contain `unreliable attribution`; must NOT contain `may also involve ${exDate}` for other-date rows (the attributionUnknownCash clause uses "whether they belong...", not "may also involve", so this holds).

Note: a synthetic group always has at least one this-date candidate (certainCash or unknownTypeThisDate), so branch 2's "cannot be determined" tail is always warranted. Keep a code comment stating this.

### dropped-rows missingEvidence item

Replace the current three-way tail with per-subset clauses:
- Prefix (keep): `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} and were dropped before the audit (${codes}); `
- Then clauses joined with `; `, ending with `.`:
  - certainCashDropped non-empty: `the dropped cash amounts for ${exDate} are unknown`
  - attributionUnknownCash non-empty: `whether the cash-type rows with attribution unknown belong to this symbol and date is unknown`
  - otherDateProvenCash non-empty: per distinct date: certain-symbol: `the dropped cash record(s) dated <date> belong to another ex-date of the interval and their amounts are unknown`; unreliable-symbol: `the dropped cash-type record(s) reliably dated <date> are not records for ${exDate}, and whether they belong to this symbol is unknown`
  - unknownTypeThisDate/unknownTypeUnattributed non-empty: `whether the unknown-type rows (<identities>) involve a cash distribution for ${exDate} is unknown`
  - unknownTypeOtherDate non-empty: per distinct date: `the dropped row(s) reliably dated <date> have unknown type and are not records for ${exDate}`
  - If certainCashDropped empty and no clause above covers this-date existence (i.e. only other-date clauses present — should not happen for synthetic groups, but usable groups reach here too): add `any cash distribution amount for ${exDate} beyond the usable records is unknown`. For usable groups with dropped rows, clauses above already state what is unknown; ensure at least one clause always renders when dropped.length > 0.
- Hard constraint: when attributionUnknownCash is empty, missingEvidence must NOT contain `attribution unknown belong to this symbol and date is unknown`.

Also remove the now-unused possibleCashDropped/unknownTypeDropped aliases if nothing else references them (check groupAmountsComplete usage from fix6-1 — keep subsets it needs).

## Part B: split unknown tier by reliable date (J-04)

Current code (buildMergedHypothesis in src/core/split-audit.ts): unknownActionRows = droppedActionRows not certain-split; recordExistence 'unknown' when unknownActionRows non-empty. Unknown-tier counterEvidence explanation says rows "may include a split record for this symbol"; missingEvidence says "Whether a usable corporate action record exists for the suspected split cannot be determined..."; evidence.ts splitNoRecordHypothesisText unknown note: "whether one exists cannot be determined (dropped rows with unknown attribution may include one)."

Changes:

1. Partition unknownActionRows by reliable date:
   - `offDateUnknownRows`: entry.reliableDate && entry.exDate !== current.date (already window-scoped by affectingDroppedRows).
   - `eventDateUnknownRows`: the rest (!reliableDate || exDate === current.date).

2. Tier assignment:
   - certainSplitDropped > 0 → 'dropped' (unchanged).
   - eventDateUnknownRows > 0 → 'unknown' (standard).
   - eventDateUnknownRows empty, offDateUnknownRows non-empty:
     - if every offDateUnknownRow has entry.reliableSymbol (affecting set already excludes reliable-other-symbol, so reliable symbol means this symbol): → 'absent' (all candidates proven this-symbol other-date; event-date existence is determined absent), plus off-date disclosure evidence (below).
     - else (some row's symbol unreliable): → 'unknown' with off-date-only wording variant (below).
   - otherwise 'absent' (unchanged).

3. Add fields to SplitHypothesis (src/core/split-audit.ts interface): `unknownOffDateOnly?: boolean` and `offDateUnknownDates?: string[]` (sorted distinct reliable dates of offDateUnknownRows when unknownOffDateOnly). Set them in buildMergedHypothesis return. evidence.ts uses them.

4. Wording:
   - Standard unknown (eventDateUnknownRows non-empty): counterEvidence explanation scoped to event-date candidates: `Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown (<identities of eventDateUnknownRows>) may include a split record for this symbol at this date, so the jump cannot be confirmed as a split.` observed text: keep `split record existence undetermined (dropped action rows: ...)` but list eventDateUnknownRows. rowRefs: eventDateUnknownRows refs.
   - Off-date disclosure evidence (whenever offDateUnknownRows non-empty, in both unknown variants and the absent sub-case): new counterEvidence item formulaId `SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION`, rowRefs = offDateUnknownRows refs, observed: `dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (<code at identity list>)`, explanation per row: for symbol-reliable rows: `A dropped record for this symbol dated <date> (<identity>) has unknown type and falls in the judged window; its reliable date excludes it as a record for the event date <current.date>.` for symbol-unreliable rows: `A dropped record reliably dated <date> (<identity>) falls in the judged window; its reliable date excludes it as a record for the event date <current.date>, although whether it belongs to this symbol cannot be proven.` Join per-row sentences. (Do NOT use formulaId SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT here — that is reserved for certain split records.)
   - Unknown off-date-only variant: counterEvidence main item (formulaId SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN): observed `split record existence undetermined (dropped action rows: <offDateUnknownRows list>)`; explanation: `No usable split record is available for this date. The only dropped candidate row(s) are reliably dated <dates joined>, which excludes them as records for the event date <current.date>; whether they belong to this symbol cannot be determined because their symbol attribution is unknown, so the window input is incomplete and the jump cannot be confirmed as a split.` rowRefs = offDateUnknownRows refs. (Plus the off-date disclosure item above.)
   - Absent sub-case (all off-date rows symbol-reliable): main counterEvidence stays NO_ACTION_RECORD with absent explanation `No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.` plus the off-date disclosure item.
   - missingEvidence:
     - standard unknown: `No usable corporate action record is available for the suspected split; whether an original record declaring a split at this date exists cannot be determined (dropped action rows with unknown attribution: <eventDateUnknownRows list>).` Must NOT contain `Whether a usable corporate action record exists`.
     - unknown off-date-only: `No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated <dates> and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: <list>). A usable split record dated <current.date> would be needed to confirm the jump as a split.`
     - absent sub-case: keep `A corporate action record for the suspected split is missing.` and append (as separate item or same item) the off-date sentences + `A usable split record dated <current.date> would be needed to confirm the jump as a split.` — mirror the existing offDateSplitDropped missingEvidence pattern.
     - standard unknown with offDateUnknownRows also present: append off-date disclosure sentences to missingEvidence as well (separate item).
   - evidence.ts splitNoRecordHypothesisText: when recordExistence === 'unknown' && hypothesis.unknownOffDateOnly: recordNote = `with no usable split action record; the only dropped candidate rows are reliably dated <offDateUnknownDates joined ', '> (not the event date), so they cannot be split records for this date, but their symbol attribution cannot be determined.` Standard unknown note unchanged. Absent note unchanged (`with no split action record.`).

5. Hard constraints (whole finding text):
   - Off-date-only cases (both variants): text must contain the reliable date(s) (e.g. 2026-03-09); must NOT contain `may include a split record for this symbol`; hypothesis must NOT contain `whether one exists cannot be determined`.
   - Symbol-unreliable off-date case: text must contain `cannot be determined`; must NOT contain `No corporate action record declares a split at this date`; must NOT contain `declares a split at this date, but it was dropped`; no evidence item with formulaId SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT.
   - Event-date unattributable case (standard unknown): missingEvidence must contain `cannot be determined` and must NOT contain `Whether a usable corporate action record exists`.
   - Existing behaviors to preserve: certain off-date split records still produce SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT with `dated <date>` sentences and missingEvidence `A usable split record dated <eventDate> would be needed`; ragged rows (all fields unreliable) stay standard unknown; other-symbol reliable rows stay silent/absent.

## Constraints

- Run npm run typecheck && npm test; existing tests must pass except any that assert the exact legacy strings this task intentionally changes — if a test fails ONLY because of an intended wording change above, do not edit the test; list it in your final report (test updates are handled separately with documented reasons).
- Keep deterministic ordering (sort distinct dates; row lists in droppedAffecting order).
- Comments: explain the fix-6 ruling (evidence inherits the main computation's constraints; reliable date excludes event-date candidacy independent of symbol/type reliability).

Report at the end: files changed, design points, typecheck/test results, any test failures caused solely by intended wording changes.
