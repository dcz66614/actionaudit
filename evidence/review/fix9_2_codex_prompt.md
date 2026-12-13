Authorized defensive code repair on my own project (P048 ActionAudit, a local data-audit tool I own). This is a correctness fix to my own repository only: modify only files inside this repository, no network access to live systems, no exploit development. The goal is to make the audit tool's evidence statements provable from its inputs, for responsible, accurate reporting.

You are implementing fix group fix9-2 of the T013 fix-9 round. fix9-1 (F-01, F-02) is already committed. Read first: 05_code_review/REVIEW_REPORT_R9.md sections 5.3-5.6 (F-03, F-04, F-05, F-06), the coordinator rulings in 00_control/BUILD_LOG.md last section, and evidence/review/repro-r9-coordinator.test.ts (tests F-03, F-04, F-05, F-06 must turn green; C1-C6 and F-01/F-02 must stay green). Run the repro with: npx vitest run --config evidence/review/vitest.repro-r9.config.ts (env: npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright). Baseline after fix9-1: 4 failed / 10 passed.

## Fix F-04 (P2): disclose the all-undeclared common currency basis assumption in the report, dynamically

Coordinator ruling: the assumption enters report limitations dynamically — when and only when this audit actually relied on it — and missingEvidence must not claim the inputs are complete while relying on it.

Implementation:
- Add a boolean field `commonCurrencyBasisAssumed` to DistributionCheck (src/core/distribution-audit.ts), SplitEventCheck and SplitHypothesis (src/core/split-audit.ts).
  - Distribution: true iff the comparison universe is entirely undeclared (universeUndeclared) AND the check actually used the assumed basis for a presented or computed result: any interpretation has distributionAmount or theoreticalMultiplier defined, OR a negative-ordinary contradiction was proven (provenNegativeDates non-empty), OR any category presentation sums two or more amount rows into a plain subtotal, OR the ordinary amount was derived by subtracting a non-empty capital-gain total from a non-empty cash total (INCLUDES_CAPITAL_GAINS with both categories having amount rows and ordinaryComputable). A check whose universe is all-undeclared but which produced none of these (e.g. every amount withheld for missing amounts and no multi-row subtotal) is false.
  - SplitEventCheck: true iff every gate-set window price row (pre+post) is undeclared AND price.observedRatio is defined (the ratio was computed/presented under the assumption).
  - SplitHypothesis (merged, buildMergedHypothesis): true iff every gate-set row (pre + interior + post) is undeclared (the hypothesis exists only because its window ratio matched a candidate, so the ratio was used). Recorded hypotheses (buildRecordedHypothesis) carry the flag from their SplitEventCheck.
- src/core/audit.ts runAudit: capture the check/hypothesis arrays before building drafts; if any check or hypothesis has commonCurrencyBasisAssumed, append one limitation sentence, e.g.: "Where no currency is declared for any of the compared amount or price rows, the audit assumes a common currency basis for those rows; amounts, ratios, and conclusions in findings that depend on that assumption rely on it." When nothing relied on the assumption, limitations are byte-identical to today.
- missingEvidence completeness sentences: when a check relied on the assumption, its fallback completeness sentence must be qualified instead of claiming completeness:
  - Distribution (distribution-audit.ts fallback "The distribution inputs and semantics declarations are complete."): use "The distribution inputs and semantics declarations are complete apart from currency declarations: no currency is declared for the compared rows, so this check assumes a common currency basis."
  - Split window (split-audit.ts fallback "The window and basis declarations are complete."): use "The window and basis declarations are complete apart from currency declarations: no currency is declared for the window price rows, so this check assumes a common currency basis."
  - Merged hypothesis: when assumed, append to missingEvidence: "No currency is declared for the window price rows; the window price ratios assume a common currency basis."
  - When not assumed, keep the original sentences byte-identical. The ensureStrings fallbacks in src/core/evidence.ts mirror these sentences; they are unreachable when checks supply their own missingEvidence, but keep them consistent where they duplicate the same claim.

## Fix F-03 (P3): zero amounts are currency-invariant participants

A zero cash amount is zero in every currency, so a zero-amount row must not participate in currency-basis determination (core API only; the Worker path already drops zero cash rows in validation).
- src/core/distribution-audit.ts currencyBasis: skip rows whose cashAmount is defined and zero (they contribute neither a declared currency nor an undeclared participant). Price rows have no cashAmount and are unaffected.
- universeUndeclared must likewise be computed over participating rows only (non-zero amount rows + price rows), so a lone declared zero row does not defeat the common-basis assumption.
- The missingEvidence undeclared-row naming (the "!priceComparisonProven" block listing amount row(s)/price row(s)) must not name zero-amount rows as basis blockers.
- Category presentations follow from the basis: a category whose only blocker was a zero undeclared row now presents its plain subtotal (e.g. capital gain "0", cash "2"). currencyBreakdown still sums every row in its currency group when a category is genuinely incomparable.
- Data dictionary: add the zero-amount exception to the participant definition in the currency contract section.

Expected: cash EUR 2 + capital gain 0 undeclared (INCLUDES) => ordinaryComputable true, ordinaryAmount "2". Cash EUR 2 + ROC 0 undeclared + EUR prices => price comparison proven (multiplier computable), because the zero ROC row does not block the basis.

## Fix F-05 (P3): singular/plural agreement in session dropped-row templates

Sweep every count template of the form "N row(s) ... were dropped" and same-family templates, choosing subject and verb by the actual set size (1 => "1 intraday row ... was dropped", N>1 => "N intraday rows ... were dropped"):
- src/core/session-audit.ts: the four sessionCoverageClauses call sites (certain and possible clauses for intraday and daily rows, in counterEvidence explanations and missingEvidence). The possible clause ("N dropped intraday row(s) may belong to this session date (attribution unknown) and were dropped...") becomes "1 dropped intraday row may belong ... and was dropped..." / "N dropped intraday rows may belong ... and were dropped...". Also the "N bar(s) labelled unknown" observed text and "N bar(s) carry the unknown session label" missingEvidence sentence ("1 bar carries...").
- src/core/evidence.ts sessionHypothesisText: "N intraday row(s) were dropped before the audit." and "N daily price row(s) were dropped before the audit.", plus "N bar(s) carry the unknown session label." — same singular/plural treatment.
- Same-family sweep in split-audit.ts and distribution-audit.ts where a count or a definite set drives "row(s)" with a plural verb: e.g. split-audit "The dropped row(s) with unresolved symbol attribution are reliably dated..." and "dropped action row(s) whose attribution is unknown (...) may include" observed texts, distribution "amount row(s) X" / "price row(s) Y" naming in the currency missingEvidence, and "dropped row(s) with unknown type" clauses. Apply singular/plural by set size wherever the set is known. Do not change any counts, row identities, or clause structure beyond number agreement.
- One existing assertion locks the old session substring: tests/unit/fix4-regressions.test.ts expects 'intraday row(s) for this session date were dropped' for a scenario with exactly one certain dropped intraday row. Rewrite that one assertion to the singular form '1 intraday row for this session date was dropped' (same intent and strength: it still pins the certain-coverage clause, and the neighbouring 'may belong to this session date' assertion is untouched). Report this as the single assertion rewrite. No other existing assertion may be weakened; if another test fails only because it locked an old "row(s)" substring, rewrite it the same way (exact new substring, same strength) and list it in your report.

## Fix F-06 (P3): no presupposed "suspected split" wording when the currency basis is unproven

In src/core/split-audit.ts buildMergedHypothesis, when priceCurrencyBasisProven is false, the record-existence evidence and missingEvidence must not presuppose that the observed price move has been judged split-like:
- Replace "the suspected split" phrasing in the missingEvidence record sentences (absent / not-provided / unavailable / unknown branches) with neutral wording that states both facts: the record situation, and that whether the observed price move is split-like cannot be judged until the price currency basis is proven. Example for absent: "A corporate action record for this event is missing; whether the observed price move is split-like cannot be judged until the price currency basis is proven."
- splitRecordNeeded: unproven variant: "A usable split record dated <date> would be needed to judge the observed price move as a split once the price currency basis is proven."
- NO_ACTION_RECORD, DROPPED_ACTION_RECORD, and RECORD_EXISTENCE_UNKNOWN explanations: replace "the jump cannot be confirmed as a split" with "the observed price move cannot be confirmed as a split" when unproven (keep "the jump" when proven).
- offDateSplitSentences ("whether it relates to this jump is unknown") and the OFF_DATE_DROPPED_SPLIT explanation ("they do not prove a split record for this jump"): use "this observed price move" / "for this event" when unproven.
- src/core/evidence.ts: the ensureStrings fallback "A usable corporate action record for the suspected split is unavailable." becomes "A usable corporate action record for this event is unavailable." (neutral in both proven and unproven cases; it is a fallback only).
- When the basis IS proven, keep today's wording byte-identical (including "A corporate action record for the suspected split is missing." — existing repro-r4 tests assert its absence only in dropped-record scenarios, which are unaffected).

## Repro migration

After the repro turns fully green (14/14), migrate evidence/review/repro-r9-coordinator.test.ts into tests/unit/repro-r9-coordinator.test.ts byte-identically (relative import depth is the same), and delete evidence/review/vitest.repro-r9.config.ts (keep the run log). Verify with cmp that the migrated file is byte-identical to the evidence file before deleting the config. Do not weaken any assertion in the migrated file.

## Regression tests

Append to tests/unit/fix9-regressions.test.ts (created in fix9-1):
- F-04: all-undeclared CONSISTENT distribution report => limitations contain the common-basis sentence; finding missingEvidence does not contain the unqualified "are complete." claim. All-declared EUR report => limitations do NOT contain the assumption sentence (dynamic disclosure is off). All-undeclared split window with a judged ratio => limitation present. All-undeclared distribution where every amount is withheld for a missing amount and no multi-row subtotal is presented => limitation absent (assumption not relied on).
- F-03: zero capital gain undeclared => ordinaryComputable true, ordinary "2". Zero cash undeclared + EUR capital gain => ordinary computable. Zero ROC undeclared + EUR cash/prices => TOTAL theoreticalMultiplier defined. Non-zero undeclared capital gain control => ordinary still not computable (guards over-relaxation).
- F-05: single dropped intraday row => text contains "1 intraday row for this session date was dropped" and no "row(s)"; two dropped intraday rows => "2 intraday rows ... were dropped". Single dropped daily row singular likewise.
- F-06: unproven-currency hypothesis (partial undeclared) => missingEvidence and counterEvidence explanations contain neither "suspected split" nor "the jump", and contain "cannot be judged until the price currency basis is proven". Conflict-currency variant likewise. Proven control => "A corporate action record for the suspected split is missing." still present.

## Data dictionary sync (docs/DATA_DICTIONARY.md currency contract section)

- F-03 zero-amount exception (above).
- F-04: state that when a finding's amounts, ratios, or conclusion rely on the all-undeclared common-basis assumption, the report discloses the assumption in its limitations and the finding's missing-evidence text is qualified accordingly.

## Gates (run all, report exit codes and counts)

export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
1. npx vitest run --config evidence/review/vitest.repro-r9.config.ts (expect 14/14 before migration; after migration the same 14 run inside npm test)
2. npm run typecheck
3. npm test
4. npm run build
5. npm run verify:fixtures
6. npm run test:e2e
7. node scripts/verify-privacy.mjs

Do not commit; leave the working tree changes for my review. Do not touch anything under ~/workspace/verify/p048/ and do not change AA fixture expectations. In your final message, list every file changed, the repro result before migration, each gate's exit code and test counts, and every assertion rewrite with its reason.
