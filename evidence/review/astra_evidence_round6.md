# ActionAudit 0e2e141 · R6 本地行为测试原文

样本名对应 round6.test.ts 中的 go 参数。时间统一为 2026-12-13T00:00:00.000Z。此处列业务 finding，validation 全文见 r6.json。数组依次为拒绝码、计数、解析、删除。

## usable 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.

### F-0001 SPLIT CONSISTENT 

X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). 


**supportingEvidence**

- SPLIT.ACTION_RECORD · 2:1 · actions:a:2 · The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.
- SPLIT.PRICE_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median price ratio is within tolerance for the declared UNADJUSTED basis.
- SPLIT.VOLUME_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median volume ratio is within tolerance for the declared UNADJUSTED basis.

**counterEvidence**

- SPLIT.COUNTER_EVIDENCE_SCAN · none · actions:a:2 · The available factor comparisons yielded no counter-evidence.

**missingEvidence**

- The window and basis declarations are complete.

## dropped 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD · split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:2); the record was provided but dropped before the audit, so its ratio is unknown.
- 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.

## absent 

Manifest   prices 10, actions 0 

-  No intraday file was provided; session checks could not be performed.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

## unknown 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:2 · actions:a:2 · 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:2).
- 1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete.

## rejected 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: MULTI_LAYER_HEADER). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no usable split action record (actions file unavailable: MULTI_LAYER_HEADER) · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The actions file is unavailable, so no usable corporate action record can be consulted for this date and the jump cannot be confirmed as a split.

**missingEvidence**

- No usable corporate action record is available for the suspected split (the actions file is unavailable: MULTI_LAYER_HEADER); whether a split record exists cannot be determined.

## mix 

Manifest   prices 10, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD · split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:3; INVALID_SPLIT_RATIO at actions:a:2 · actions:a:3, actions:a:2 · 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.

**missingEvidence**

- A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:2); the record was provided but dropped before the audit, so its ratio is unknown.
- 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3) and were dropped before the audit (MISSING_SYMBOL, INVALID_SPLIT_RATIO); the window input is incomplete.

## off 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
- SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
- SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- A corporate action record for the suspected split is missing.
- A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
- 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.

## offU 

Manifest   prices 10, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:3) · actions:a:3 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
- SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:3; INVALID_SPLIT_RATIO at actions:a:2 · actions:a:3, actions:a:2 · 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:3).
- A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
- 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3) and were dropped before the audit (MISSING_SYMBOL, INVALID_SPLIT_RATIO); the window input is incomplete.

## offB 

Manifest   prices 10, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD · split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:3) · actions:a:3 · A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
- SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
- SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:2; INVALID_SPLIT_RATIO at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:3); the record was provided but dropped before the audit, so its ratio is unknown.
- A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
- 2 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO, INVALID_SPLIT_RATIO); the window input is incomplete.

## outside 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

## offSym 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:2 · actions:a:2 · 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:2).
- 1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete.

## offType 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
- 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-09: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2 · No usable cash distribution record is available for 2026-03-09; the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-09 and any amount is unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:5, prices:p:6 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE); whether they involve a cash distribution for this date, and any amount, is unknown.

## bounds 

Manifest   prices 10, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
- SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2; INVALID_SPLIT_RATIO at actions:a:3) · actions:a:2, actions:a:3 · A dropped split record dated 2026-03-03 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A dropped split record dated 2026-03-16 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
- SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:2; INVALID_SPLIT_RATIO at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- A corporate action record for the suspected split is missing.
- A dropped split record dated 2026-03-03 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A dropped split record dated 2026-03-16 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
- 2 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO, INVALID_SPLIT_RATIO); the window input is incomplete.

## recordOff 

Manifest   prices 10, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT INDETERMINATE 

X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). 


**supportingEvidence**

- SPLIT.ACTION_RECORD · 2:1 · actions:a:2 · The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.
- SPLIT.PRICE_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median price ratio is within tolerance for the declared UNADJUSTED basis.
- SPLIT.VOLUME_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median volume ratio is within tolerance for the declared UNADJUSTED basis.

**counterEvidence**

- SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:3 · actions:a:3 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.

## central 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
- 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2 · No usable cash distribution record is available for 2026-03-10; the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:6, prices:p:7 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE); whether they involve a cash distribution for this date, and any amount, is unknown.

## rich 

Manifest   prices 10, actions 4 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:5) · actions:a:5 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
- SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:5; INVALID_SPLIT_RATIO at actions:a:2 · actions:a:5, actions:a:2 · 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:5).
- A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
- 2 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_SPLIT_RATIO); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:3, actions:a:5, actions:a:4 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:6, prices:p:7 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:3; UNKNOWN_ACTION_TYPE at actions:a:5; INVALID_DATE at actions:a:4 · actions:a:3, actions:a:5, actions:a:4 · 3 dropped action row(s) falls in the interval (actions:a:3, actions:a:5) and may fall in the interval (attribution unknown) (actions:a:4) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 3 dropped action row(s) falls in the interval (actions:a:3, actions:a:5) and may fall in the interval (attribution unknown) (actions:a:4) and were dropped before the audit (INVALID_NUMBER, UNKNOWN_ACTION_TYPE, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown, and whether the unknown-type rows involve a cash distribution is unknown.

## none 

Manifest   prices 10 

-  No actions file was provided; corporate action records could not be consulted, so split and distribution checks that depend on them cannot confirm records.
-  No intraday file was provided; session checks could not be performed.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; no actions file was provided, so whether one exists cannot be determined. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no corporate action record can be consulted (no actions file was provided) · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined and the jump cannot be confirmed as a split.

**missingEvidence**

- Whether a corporate action record exists for the suspected split cannot be determined because no actions file was provided.

## cash 

Manifest   prices 2, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); their amounts are unknown.

## A 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
- 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; INVALID_DATE at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_DATE); whether they involve a cash distribution for this date, and any amount, is unknown.

## B 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; INVALID_DATE at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (INVALID_NUMBER, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.

## sym 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
- 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; MISSING_SYMBOL at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, MISSING_SYMBOL); whether they involve a cash distribution for this date, and any amount, is unknown.

## other 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
- 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; INVALID_NUMBER at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_NUMBER); whether they involve a cash distribution for this date, and any amount, is unknown.

### F-0003 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; INVALID_NUMBER at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_NUMBER); the dropped cash amounts are unknown, and whether the unknown-type rows involve a cash distribution is unknown.

## both 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; INVALID_NUMBER at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER, INVALID_NUMBER); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.

### F-0003 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-11; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; INVALID_NUMBER at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER, INVALID_NUMBER); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.

## triple 

Manifest   prices 2, actions 3 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:4) · actions:a:4 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:4 · actions:a:4 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:4).
- 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:4, actions:a:3 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; UNKNOWN_ACTION_TYPE at actions:a:4; INVALID_DATE at actions:a:3 · actions:a:2, actions:a:4, actions:a:3 · 3 dropped action row(s) falls in the interval (actions:a:2, actions:a:4) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 3 dropped action row(s) falls in the interval (actions:a:2, actions:a:4) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (INVALID_NUMBER, UNKNOWN_ACTION_TYPE, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown, and whether the unknown-type rows involve a cash distribution is unknown.

## live 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:2 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_DATE at actions:a:3 · actions:a:3 · 1 dropped action row(s) may fall in the interval (attribution unknown) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (INVALID_DATE); whether they involve a cash distribution for this date, and any amount, is unknown.

## sameCode 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; INVALID_DATE at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (INVALID_NUMBER, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.

## knownOnly 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:2 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1 · actions:a:2, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:3 · actions:a:3 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); whether they involve a cash distribution for this date, and any amount, is unknown.

### F-0003 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:3 · Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1 · actions:a:2, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:3 · actions:a:3 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); their amounts are unknown.

## edge 

Manifest   prices 10, actions 3 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
- SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:3) · actions:a:3 · A dropped split record dated 2026-03-11 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
- SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:3 · actions:a:3 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- A corporate action record for the suspected split is missing.
- A dropped split record dated 2026-03-11 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
- 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.

### F-0002 SPLIT SUSPECTED_ANOMALY 

X declares a 2:1 split ex-date 2026-03-12; the window-median close ratio is 2 (single-day ratio 2). 


**supportingEvidence**

- SPLIT.ACTION_RECORD · 2:1 · actions:a:2 · The corporate action record declares a stock_split ex-date 2026-03-12. The first trading day on or after the ex-date in the price data is 2026-03-12.
- SPLIT.PRICE_FACTOR · 2 · prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median price ratio is within tolerance for the declared UNADJUSTED basis.

**counterEvidence**

- SPLIT.VOLUME_FACTOR · 1 · prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median volume ratio falls outside tolerance for the declared UNADJUSTED basis.
- SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:3; INVALID_SPLIT_RATIO at actions:a:4 · actions:a:3, actions:a:4 · 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- 2 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO, INVALID_SPLIT_RATIO); the window input is incomplete.

## three 

Manifest   prices 10, actions 2, intraday 2 

-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
-  File intraday:i had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
-  File prices:p had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:6) · actions:a:6 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · INVALID_NUMBER at prices:p:6; MISSING_SYMBOL at actions:a:6 · prices:p:6, actions:a:6 · 2 dropped row(s) fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6), so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:6).
- 2 dropped row(s) fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6) and were dropped before the audit (INVALID_NUMBER, MISSING_SYMBOL); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1, total-distribution expectation 0.98 (ordinary 2, capital gain 0). 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 · actions:a:7 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged.
- DIST.ADJ_FACTOR · 1 · prices:p:5, prices:p:7 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_SPLIT_ACTION · MISSING_SYMBOL at actions:a:6 · actions:a:6 · 1 dropped split record(s) may fall in the interval (attribution unknown) and were dropped during parsing or validation, so the split factor in the observed multiplier is unknown and cannot be stripped.
- DIST.DROPPED_PRICE_ROW · INVALID_NUMBER at prices:p:6 · prices:p:6 · 1 dropped price row(s) falls in the interval and were dropped during parsing or validation, so the interval endpoints and factors rest on incomplete input.

**missingEvidence**

- 1 dropped split record(s) may fall in the interval (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the split factor is unknown.
- 1 dropped price row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the interval input is incomplete.

### F-0003 SESSION INDETERMINATE 

X session 2026-03-09: the regular-only aggregation could not be compared with the daily bar and the all-session aggregation could not be compared with the daily bar. 1 intraday row(s) were dropped before the audit. 1 daily price row(s) were dropped before the audit. 


**supportingEvidence**

- SESSION.REGULAR_AGGREGATE · open=100, high=100, low=100, close=100, volume=1 · intraday:i:2 · The regular-only aggregation of the labelled regular bars.

**counterEvidence**

- SESSION.DROPPED_ROWS · INVALID_NUMBER at intraday:i:6 · intraday:i:6 · 1 intraday row(s) for this session date were dropped during parsing or validation (for example a missing session label) (intraday:i:6), so the surviving bars cannot verify the regular-session reconstruction.
- SESSION.DROPPED_DAILY_BAR · INVALID_NUMBER at prices:p:6 · prices:p:6 · 1 daily price row(s) for this session date were dropped during parsing or validation (prices:p:6), so the daily bar identity is ambiguous or missing and the session comparison benchmark cannot be trusted.

**missingEvidence**

- No daily bar for 2026-03-09 is available for comparison.
- 1 daily price row(s) for this session date were dropped before the audit (INVALID_NUMBER) (prices:p:6); the daily bar identity is ambiguous or missing.
- 1 intraday row(s) for this session date were dropped before the audit (INVALID_NUMBER) (intraday:i:6); their session labels and values are unavailable.

## cross 

Manifest   prices 10, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
-  File prices:p had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · INVALID_NUMBER at prices:p:6 · prices:p:6 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- A corporate action record for the suspected split is missing.
- 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_NUMBER); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:7 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
- DIST.ADJ_FACTOR · 1 · prices:p:5, prices:p:7 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · MISSING_SYMBOL at actions:a:6 · actions:a:6 · 1 dropped action row(s) may fall in the interval (attribution unknown) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
- DIST.DROPPED_PRICE_ROW · INVALID_NUMBER at prices:p:6 · prices:p:6 · 1 dropped price row(s) falls in the interval and were dropped during parsing or validation, so the interval endpoints and factors rest on incomplete input.

**missingEvidence**

- 1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); whether they involve a cash distribution for this date, and any amount, is unknown.
- 1 dropped price row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the interval input is incomplete.

## symbols 

Manifest   prices 21, actions 0 

-  No intraday file was provided; session checks could not be performed.
-  File prices:p was unavailable (TOO_MANY_SYMBOLS); no usable rows could be read from it, so checks depending on it are indeterminate.

## cap 

Manifest   prices 10, actions 10001 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a was unavailable (TOO_MANY_ROWS); no usable rows could be read from it, so checks depending on it are indeterminate. The manifest rowCount is capped at the row limit plus one (limit rejection); the true encountered record count may be higher.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: TOO_MANY_ROWS). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no usable split action record (actions file unavailable: TOO_MANY_ROWS) · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The actions file is unavailable, so no usable corporate action record can be consulted for this date and the jump cannot be confirmed as a split.

**missingEvidence**

- No usable corporate action record is available for the suspected split (the actions file is unavailable: TOO_MANY_ROWS); whether a split record exists cannot be determined.

## multi 

Manifest   prices 10, actions 10005 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: MULTI_LAYER_HEADER). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no usable split action record (actions file unavailable: MULTI_LAYER_HEADER) · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The actions file is unavailable, so no usable corporate action record can be consulted for this date and the jump cannot be confirmed as a split.

**missingEvidence**

- No usable corporate action record is available for the suspected split (the actions file is unavailable: MULTI_LAYER_HEADER); whether a split record exists cannot be determined.

## symbol,action_type1 

['MISSING_REQUIRED_COLUMN', 1, 0, 0]

## symbol,action_type10005 

['TOO_MANY_ROWS', 10001, 0, 0]

## symbol,ex_date,action_type,cash_amount,split_num1 

[None, 1, 0, 1]

## symbol,ex_date,action_type,cash_amount,split_num10005 

['TOO_MANY_ROWS', 10001, 0, 0]

## "symbol"x,ex_date,action_type1 

['INVALID_CSV', 1, 0, 0]

## "symbol"x,ex_date,action_type10005 

['INVALID_CSV', 10005, 0, 0]

## "symbol1 

['PARSE_UNTERMINATED_QUOTE', 1, 0, 0]

## "symbol10005 

['PARSE_UNTERMINATED_QUOTE', 10005, 0, 0]

## EMPTY_FILE 

0

## INVALID_UTF8 

0

## FILE_TOO_LARGE 

0

## sameFile 

Manifest   prices 10, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD · split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:3; INVALID_SPLIT_RATIO at actions:a:2 · actions:a:3, actions:a:2 · 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.

**missingEvidence**

- A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:2); the record was provided but dropped before the audit, so its ratio is unknown.
- 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3) and were dropped before the audit (MISSING_SYMBOL, INVALID_SPLIT_RATIO); the window input is incomplete.

## usableMix 

Manifest   prices 10, actions 3 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT INDETERMINATE 

X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). 


**supportingEvidence**

- SPLIT.ACTION_RECORD · 2:1 · actions:a:2 · The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.
- SPLIT.PRICE_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median price ratio is within tolerance for the declared UNADJUSTED basis.
- SPLIT.VOLUME_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median volume ratio is within tolerance for the declared UNADJUSTED basis.

**counterEvidence**

- SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:4; INVALID_SPLIT_RATIO at actions:a:3 · actions:a:4, actions:a:3 · 2 dropped row(s) fall in the judged window (actions:a:3) and may fall in the judged window (attribution unknown) (actions:a:4), so the window medians were computed from incomplete input.

**missingEvidence**

- 2 dropped row(s) fall in the judged window (actions:a:3) and may fall in the judged window (attribution unknown) (actions:a:4) and were dropped before the audit (MISSING_SYMBOL, INVALID_SPLIT_RATIO); the window input is incomplete.

## partial 

Manifest   prices 2, actions 3 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:2 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:3; INVALID_DATE at actions:a:4 · actions:a:3, actions:a:4 · 2 dropped action row(s) falls in the interval (actions:a:3) and may fall in the interval (attribution unknown) (actions:a:4) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval (actions:a:3) and may fall in the interval (attribution unknown) (actions:a:4) and were dropped before the audit (INVALID_NUMBER, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.

## symOther 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
- 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; MISSING_SYMBOL at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, MISSING_SYMBOL); whether they involve a cash distribution for this date, and any amount, is unknown.

## dateSplit 

Manifest   prices 10, actions 1 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: INVALID_DATE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
- SPLIT.DROPPED_ROWS · INVALID_DATE at actions:a:2 · actions:a:2 · 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input.

**missingEvidence**

- Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: INVALID_DATE at actions:a:2).
- 1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (INVALID_DATE); the window input is incomplete.

## allBad 

Manifest   prices 1, actions 1, intraday 1 

-  File prices:p was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.
-  File actions:a was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.
-  File intraday:i was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.

## syntheticZero 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 


**supportingEvidence**

- DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · actions:a:3, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=0, capitalGain=0, derivedOrdinary=0 · actions:a:2 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); their amounts are unknown.
- Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.

### F-0003 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:3 · Cash distribution records declare distributions on 2026-03-11; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · actions:a:3, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=0, capitalGain=3, derivedOrdinary=-3 · actions:a:3 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); whether they involve a cash distribution for this date, and any amount, is unknown.
- Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.

## positive 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than the capital-gain total, so the derived ordinary amount would be negative: the records contradict the declared field semantics and the distribution cannot be judged. 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 · actions:a:2 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1 · actions:a:2, actions:a:3, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=2, capitalGain=0, derivedOrdinary=2 · actions:a:2 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.

**missingEvidence**

- Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.

### F-0003 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than the capital-gain total, so the derived ordinary amount would be negative: the records contradict the declared field semantics and the distribution cannot be judged. 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0 · actions:a:3 · Cash distribution records declare distributions on 2026-03-11; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
- DIST.INTERVAL_JOINT · 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1 · actions:a:2, actions:a:3, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.

**counterEvidence**

- DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=0, capitalGain=3, derivedOrdinary=-3 · actions:a:3 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.

**missingEvidence**

- Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.

## incomplete 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.
-  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION INDETERMINATE 

X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:3 · Cash distribution records declare distributions on 2026-03-11; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=0, capitalGain=3, derivedOrdinary=-3 · actions:a:3 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
- DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.

**missingEvidence**

- 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); their amounts are unknown.
- Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.

## fixed 

Manifest   prices 2, actions 2 

-  No intraday file was provided; session checks could not be performed.

### F-0001 SPLIT SUSPECTED_ANOMALY 

X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 


**supportingEvidence**

- SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
- SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.

**counterEvidence**

- SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

**missingEvidence**

- A corporate action record for the suspected split is missing.

### F-0002 DISTRIBUTION CONFIRMED_INCONSISTENCY 

X distribution ex-date 2026-03-11: observed Adj Close multiplier 1, total-distribution expectation 0.96 (ordinary 1, capital gain 3). 


**supportingEvidence**

- DIST.ACTION_RECORD · cashDividend=4, ordinary=1, capitalGain=3, returnOfCapital=0, unknown=0 · actions:a:2, actions:a:3 · Cash distribution records declare distributions on 2026-03-11; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total.
- DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.

**counterEvidence**

- DIST.MULTIPLIER_MISMATCH · 1 · prices:p:2, prices:p:3 · The observed multiplier does not match the ordinary cash dividends only interpretation (residual 0.01).
- DIST.MULTIPLIER_MISMATCH · 1 · prices:p:2, prices:p:3 · The observed multiplier does not match the ordinary dividends plus capital-gain distributions counted once interpretation (residual 0.04).
- DIST.MULTIPLIER_MISMATCH · 1 · prices:p:2, prices:p:3 · The observed multiplier does not match the capital-gain distributions counted twice interpretation (residual 0.07).
- DIST.MULTIPLIER_MISMATCH · 1 · prices:p:2, prices:p:3 · The observed multiplier does not match the ordinary, capital-gain, and unknown distributions counted once interpretation (residual 0.04).

**missingEvidence**

- The distribution inputs and semantics declarations are complete.
