## evidence/review/astra_evidence_round6.md (part 2/2)
SHA-256: 7613384a9c5b3de63e87d36481fb125d067e89ffe1161c4c1daf08783ee1b55e
Bytes: 117665
Lines: 1672
Part: 2/2, lines 287-1672

````text
0287| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0288| 
0289| **counterEvidence**
0290| 
0291| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0292| - SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:2 · actions:a:2 · 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input.
0293| 
0294| **missingEvidence**
0295| 
0296| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:2).
0297| - 1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete.
0298| 
0299| ## offType 
0300| 
0301| Manifest   prices 10, actions 1 
0302| 
0303| -  No intraday file was provided; session checks could not be performed.
0304| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0305| 
0306| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0307| 
0308| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0309| 
0310| 
0311| **supportingEvidence**
0312| 
0313| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0314| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0315| 
0316| **counterEvidence**
0317| 
0318| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0319| - SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0320| 
0321| **missingEvidence**
0322| 
0323| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
0324| - 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.
0325| 
0326| ### F-0002 DISTRIBUTION INDETERMINATE 
0327| 
0328| X distribution ex-date 2026-03-09: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0329| 
0330| 
0331| **supportingEvidence**
0332| 
0333| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2 · No usable cash distribution record is available for 2026-03-09; the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-09 and any amount is unknown.
0334| - DIST.ADJ_FACTOR · 1 · prices:p:5, prices:p:6 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0335| 
0336| **counterEvidence**
0337| 
0338| - DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0339| 
0340| **missingEvidence**
0341| 
0342| - 1 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE); whether they involve a cash distribution for this date, and any amount, is unknown.
0343| 
0344| ## bounds 
0345| 
0346| Manifest   prices 10, actions 2 
0347| 
0348| -  No intraday file was provided; session checks could not be performed.
0349| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0350| 
0351| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0352| 
0353| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0354| 
0355| 
0356| **supportingEvidence**
0357| 
0358| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0359| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0360| 
0361| **counterEvidence**
0362| 
0363| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0364| - SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2; INVALID_SPLIT_RATIO at actions:a:3) · actions:a:2, actions:a:3 · A dropped split record dated 2026-03-03 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A dropped split record dated 2026-03-16 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
0365| - SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:2; INVALID_SPLIT_RATIO at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0366| 
0367| **missingEvidence**
0368| 
0369| - A corporate action record for the suspected split is missing.
0370| - A dropped split record dated 2026-03-03 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A dropped split record dated 2026-03-16 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
0371| - 2 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO, INVALID_SPLIT_RATIO); the window input is incomplete.
0372| 
0373| ## recordOff 
0374| 
0375| Manifest   prices 10, actions 2 
0376| 
0377| -  No intraday file was provided; session checks could not be performed.
0378| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0379| 
0380| ### F-0001 SPLIT INDETERMINATE 
0381| 
0382| X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). 
0383| 
0384| 
0385| **supportingEvidence**
0386| 
0387| - SPLIT.ACTION_RECORD · 2:1 · actions:a:2 · The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.
0388| - SPLIT.PRICE_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median price ratio is within tolerance for the declared UNADJUSTED basis.
0389| - SPLIT.VOLUME_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median volume ratio is within tolerance for the declared UNADJUSTED basis.
0390| 
0391| **counterEvidence**
0392| 
0393| - SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:3 · actions:a:3 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0394| 
0395| **missingEvidence**
0396| 
0397| - 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.
0398| 
0399| ## central 
0400| 
0401| Manifest   prices 10, actions 1 
0402| 
0403| -  No intraday file was provided; session checks could not be performed.
0404| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0405| 
0406| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0407| 
0408| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0409| 
0410| 
0411| **supportingEvidence**
0412| 
0413| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0414| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0415| 
0416| **counterEvidence**
0417| 
0418| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0419| - SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0420| 
0421| **missingEvidence**
0422| 
0423| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
0424| - 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.
0425| 
0426| ### F-0002 DISTRIBUTION INDETERMINATE 
0427| 
0428| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0429| 
0430| 
0431| **supportingEvidence**
0432| 
0433| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2 · No usable cash distribution record is available for 2026-03-10; the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
0434| - DIST.ADJ_FACTOR · 1 · prices:p:6, prices:p:7 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0435| 
0436| **counterEvidence**
0437| 
0438| - DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0439| 
0440| **missingEvidence**
0441| 
0442| - 1 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE); whether they involve a cash distribution for this date, and any amount, is unknown.
0443| 
0444| ## rich 
0445| 
0446| Manifest   prices 10, actions 4 
0447| 
0448| -  No intraday file was provided; session checks could not be performed.
0449| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0450| 
0451| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0452| 
0453| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0454| 
0455| 
0456| **supportingEvidence**
0457| 
0458| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0459| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0460| 
0461| **counterEvidence**
0462| 
0463| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:5) · actions:a:5 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0464| - SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
0465| - SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:5; INVALID_SPLIT_RATIO at actions:a:2 · actions:a:5, actions:a:2 · 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0466| 
0467| **missingEvidence**
0468| 
0469| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:5).
0470| - A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
0471| - 2 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_SPLIT_RATIO); the window input is incomplete.
0472| 
0473| ### F-0002 DISTRIBUTION INDETERMINATE 
0474| 
0475| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0476| 
0477| 
0478| **supportingEvidence**
0479| 
0480| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:3, actions:a:5, actions:a:4 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.
0481| - DIST.ADJ_FACTOR · 1 · prices:p:6, prices:p:7 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0482| 
0483| **counterEvidence**
0484| 
0485| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:3; UNKNOWN_ACTION_TYPE at actions:a:5; INVALID_DATE at actions:a:4 · actions:a:3, actions:a:5, actions:a:4 · 3 dropped action row(s) falls in the interval (actions:a:3, actions:a:5) and may fall in the interval (attribution unknown) (actions:a:4) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0486| 
0487| **missingEvidence**
0488| 
0489| - 3 dropped action row(s) falls in the interval (actions:a:3, actions:a:5) and may fall in the interval (attribution unknown) (actions:a:4) and were dropped before the audit (INVALID_NUMBER, UNKNOWN_ACTION_TYPE, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown, and whether the unknown-type rows involve a cash distribution is unknown.
0490| 
0491| ## none 
0492| 
0493| Manifest   prices 10 
0494| 
0495| -  No actions file was provided; corporate action records could not be consulted, so split and distribution checks that depend on them cannot confirm records.
0496| -  No intraday file was provided; session checks could not be performed.
0497| 
0498| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0499| 
0500| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; no actions file was provided, so whether one exists cannot be determined. 
0501| 
0502| 
0503| **supportingEvidence**
0504| 
0505| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0506| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0507| 
0508| **counterEvidence**
0509| 
0510| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no corporate action record can be consulted (no actions file was provided) · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined and the jump cannot be confirmed as a split.
0511| 
0512| **missingEvidence**
0513| 
0514| - Whether a corporate action record exists for the suspected split cannot be determined because no actions file was provided.
0515| 
0516| ## cash 
0517| 
0518| Manifest   prices 2, actions 1 
0519| 
0520| -  No intraday file was provided; session checks could not be performed.
0521| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0522| 
0523| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0524| 
0525| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0526| 
0527| 
0528| **supportingEvidence**
0529| 
0530| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0531| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0532| 
0533| **counterEvidence**
0534| 
0535| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0536| 
0537| **missingEvidence**
0538| 
0539| - A corporate action record for the suspected split is missing.
0540| 
0541| ### F-0002 DISTRIBUTION INDETERMINATE 
0542| 
0543| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0544| 
0545| 
0546| **supportingEvidence**
0547| 
0548| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
0549| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0550| 
0551| **counterEvidence**
0552| 
0553| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0554| 
0555| **missingEvidence**
0556| 
0557| - 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); their amounts are unknown.
0558| 
0559| ## A 
0560| 
0561| Manifest   prices 2, actions 2 
0562| 
0563| -  No intraday file was provided; session checks could not be performed.
0564| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0565| 
0566| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0567| 
0568| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0569| 
0570| 
0571| **supportingEvidence**
0572| 
0573| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0574| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0575| 
0576| **counterEvidence**
0577| 
0578| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0579| - SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0580| 
0581| **missingEvidence**
0582| 
0583| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
0584| - 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.
0585| 
0586| ### F-0002 DISTRIBUTION INDETERMINATE 
0587| 
0588| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0589| 
0590| 
0591| **supportingEvidence**
0592| 
0593| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
0594| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0595| 
0596| **counterEvidence**
0597| 
0598| - DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; INVALID_DATE at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0599| 
0600| **missingEvidence**
0601| 
0602| - 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_DATE); whether they involve a cash distribution for this date, and any amount, is unknown.
0603| 
0604| ## B 
0605| 
0606| Manifest   prices 2, actions 2 
0607| 
0608| -  No intraday file was provided; session checks could not be performed.
0609| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0610| 
0611| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0612| 
0613| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0614| 
0615| 
0616| **supportingEvidence**
0617| 
0618| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0619| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0620| 
0621| **counterEvidence**
0622| 
0623| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0624| 
0625| **missingEvidence**
0626| 
0627| - A corporate action record for the suspected split is missing.
0628| 
0629| ### F-0002 DISTRIBUTION INDETERMINATE 
0630| 
0631| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0632| 
0633| 
0634| **supportingEvidence**
0635| 
0636| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
0637| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0638| 
0639| **counterEvidence**
0640| 
0641| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; INVALID_DATE at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0642| 
0643| **missingEvidence**
0644| 
0645| - 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (INVALID_NUMBER, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.
0646| 
0647| ## sym 
0648| 
0649| Manifest   prices 2, actions 2 
0650| 
0651| -  No intraday file was provided; session checks could not be performed.
0652| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0653| 
0654| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0655| 
0656| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0657| 
0658| 
0659| **supportingEvidence**
0660| 
0661| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0662| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0663| 
0664| **counterEvidence**
0665| 
0666| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0667| - SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0668| 
0669| **missingEvidence**
0670| 
0671| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
0672| - 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.
0673| 
0674| ### F-0002 DISTRIBUTION INDETERMINATE 
0675| 
0676| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0677| 
0678| 
0679| **supportingEvidence**
0680| 
0681| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
0682| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0683| 
0684| **counterEvidence**
0685| 
0686| - DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; MISSING_SYMBOL at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0687| 
0688| **missingEvidence**
0689| 
0690| - 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, MISSING_SYMBOL); whether they involve a cash distribution for this date, and any amount, is unknown.
0691| 
0692| ## other 
0693| 
0694| Manifest   prices 2, actions 2 
0695| 
0696| -  No intraday file was provided; session checks could not be performed.
0697| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0698| 
0699| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0700| 
0701| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0702| 
0703| 
0704| **supportingEvidence**
0705| 
0706| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0707| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0708| 
0709| **counterEvidence**
0710| 
0711| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0712| - SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0713| 
0714| **missingEvidence**
0715| 
0716| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
0717| - 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.
0718| 
0719| ### F-0002 DISTRIBUTION INDETERMINATE 
0720| 
0721| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 
0722| 
0723| 
0724| **supportingEvidence**
0725| 
0726| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
0727| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0728| - DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
0729| 
0730| **counterEvidence**
0731| 
0732| - DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; INVALID_NUMBER at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0733| 
0734| **missingEvidence**
0735| 
0736| - 2 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_NUMBER); whether they involve a cash distribution for this date, and any amount, is unknown.
0737| 
0738| ### F-0003 DISTRIBUTION INDETERMINATE 
0739| 
0740| X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 
0741| 
0742| 
0743| **supportingEvidence**
0744| 
0745| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.
0746| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0747| - DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
0748| 
0749| **counterEvidence**
0750| 
0751| - DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; INVALID_NUMBER at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0752| 
0753| **missingEvidence**
0754| 
0755| - 2 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_NUMBER); the dropped cash amounts are unknown, and whether the unknown-type rows involve a cash distribution is unknown.
0756| 
0757| ## both 
0758| 
0759| Manifest   prices 2, actions 2 
0760| 
0761| -  No intraday file was provided; session checks could not be performed.
0762| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0763| 
0764| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0765| 
0766| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0767| 
0768| 
0769| **supportingEvidence**
0770| 
0771| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0772| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0773| 
0774| **counterEvidence**
0775| 
0776| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0777| 
0778| **missingEvidence**
0779| 
0780| - A corporate action record for the suspected split is missing.
0781| 
0782| ### F-0002 DISTRIBUTION INDETERMINATE 
0783| 
0784| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 
0785| 
0786| 
0787| **supportingEvidence**
0788| 
0789| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
0790| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0791| - DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
0792| 
0793| **counterEvidence**
0794| 
0795| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; INVALID_NUMBER at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0796| 
0797| **missingEvidence**
0798| 
0799| - 2 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER, INVALID_NUMBER); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.
0800| 
0801| ### F-0003 DISTRIBUTION INDETERMINATE 
0802| 
0803| X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 
0804| 
0805| 
0806| **supportingEvidence**
0807| 
0808| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-11; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
0809| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0810| - DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
0811| 
0812| **counterEvidence**
0813| 
0814| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; INVALID_NUMBER at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0815| 
0816| **missingEvidence**
0817| 
0818| - 2 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER, INVALID_NUMBER); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.
0819| 
0820| ## triple 
0821| 
0822| Manifest   prices 2, actions 3 
0823| 
0824| -  No intraday file was provided; session checks could not be performed.
0825| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0826| 
0827| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0828| 
0829| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0830| 
0831| 
0832| **supportingEvidence**
0833| 
0834| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0835| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0836| 
0837| **counterEvidence**
0838| 
0839| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:4) · actions:a:4 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0840| - SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:4 · actions:a:4 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0841| 
0842| **missingEvidence**
0843| 
0844| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:4).
0845| - 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.
0846| 
0847| ### F-0002 DISTRIBUTION INDETERMINATE 
0848| 
0849| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0850| 
0851| 
0852| **supportingEvidence**
0853| 
0854| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:4, actions:a:3 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.
0855| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0856| 
0857| **counterEvidence**
0858| 
0859| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; UNKNOWN_ACTION_TYPE at actions:a:4; INVALID_DATE at actions:a:3 · actions:a:2, actions:a:4, actions:a:3 · 3 dropped action row(s) falls in the interval (actions:a:2, actions:a:4) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0860| 
0861| **missingEvidence**
0862| 
0863| - 3 dropped action row(s) falls in the interval (actions:a:2, actions:a:4) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (INVALID_NUMBER, UNKNOWN_ACTION_TYPE, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown, and whether the unknown-type rows involve a cash distribution is unknown.
0864| 
0865| ## live 
0866| 
0867| Manifest   prices 2, actions 2 
0868| 
0869| -  No intraday file was provided; session checks could not be performed.
0870| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0871| 
0872| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0873| 
0874| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0875| 
0876| 
0877| **supportingEvidence**
0878| 
0879| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0880| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0881| 
0882| **counterEvidence**
0883| 
0884| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0885| 
0886| **missingEvidence**
0887| 
0888| - A corporate action record for the suspected split is missing.
0889| 
0890| ### F-0002 DISTRIBUTION INDETERMINATE 
0891| 
0892| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). 
0893| 
0894| 
0895| **supportingEvidence**
0896| 
0897| - DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:2 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
0898| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0899| 
0900| **counterEvidence**
0901| 
0902| - DIST.DROPPED_ACTION · INVALID_DATE at actions:a:3 · actions:a:3 · 1 dropped action row(s) may fall in the interval (attribution unknown) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0903| 
0904| **missingEvidence**
0905| 
0906| - 1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (INVALID_DATE); whether they involve a cash distribution for this date, and any amount, is unknown.
0907| 
0908| ## sameCode 
0909| 
0910| Manifest   prices 2, actions 2 
0911| 
0912| -  No intraday file was provided; session checks could not be performed.
0913| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0914| 
0915| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0916| 
0917| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0918| 
0919| 
0920| **supportingEvidence**
0921| 
0922| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0923| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0924| 
0925| **counterEvidence**
0926| 
0927| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0928| 
0929| **missingEvidence**
0930| 
0931| - A corporate action record for the suspected split is missing.
0932| 
0933| ### F-0002 DISTRIBUTION INDETERMINATE 
0934| 
0935| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
0936| 
0937| 
0938| **supportingEvidence**
0939| 
0940| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
0941| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0942| 
0943| **counterEvidence**
0944| 
0945| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2; INVALID_DATE at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0946| 
0947| **missingEvidence**
0948| 
0949| - 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (INVALID_NUMBER, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.
0950| 
0951| ## knownOnly 
0952| 
0953| Manifest   prices 2, actions 2 
0954| 
0955| -  No intraday file was provided; session checks could not be performed.
0956| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0957| 
0958| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0959| 
0960| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0961| 
0962| 
0963| **supportingEvidence**
0964| 
0965| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0966| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0967| 
0968| **counterEvidence**
0969| 
0970| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0971| 
0972| **missingEvidence**
0973| 
0974| - A corporate action record for the suspected split is missing.
0975| 
0976| ### F-0002 DISTRIBUTION INDETERMINATE 
0977| 
0978| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 
0979| 
0980| 
0981| **supportingEvidence**
0982| 
0983| - DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:2 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
0984| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
0985| - DIST.INTERVAL_JOINT · 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1 · actions:a:2, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
0986| 
0987| **counterEvidence**
0988| 
0989| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:3 · actions:a:3 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
0990| 
0991| **missingEvidence**
0992| 
0993| - 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); whether they involve a cash distribution for this date, and any amount, is unknown.
0994| 
0995| ### F-0003 DISTRIBUTION INDETERMINATE 
0996| 
0997| X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 
0998| 
0999| 
1000| **supportingEvidence**
1001| 
1002| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:3 · Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
1003| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1004| - DIST.INTERVAL_JOINT · 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1 · actions:a:2, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
1005| 
1006| **counterEvidence**
1007| 
1008| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:3 · actions:a:3 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
1009| 
1010| **missingEvidence**
1011| 
1012| - 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); their amounts are unknown.
1013| 
1014| ## edge 
1015| 
1016| Manifest   prices 10, actions 3 
1017| 
1018| -  No intraday file was provided; session checks could not be performed.
1019| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1020| 
1021| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1022| 
1023| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 
1024| 
1025| 
1026| **supportingEvidence**
1027| 
1028| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1029| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1030| 
1031| **counterEvidence**
1032| 
1033| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
1034| - SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:3) · actions:a:3 · A dropped split record dated 2026-03-11 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
1035| - SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:3 · actions:a:3 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
1036| 
1037| **missingEvidence**
1038| 
1039| - A corporate action record for the suspected split is missing.
1040| - A dropped split record dated 2026-03-11 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
1041| - 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.
1042| 
1043| ### F-0002 SPLIT SUSPECTED_ANOMALY 
1044| 
1045| X declares a 2:1 split ex-date 2026-03-12; the window-median close ratio is 2 (single-day ratio 2). 
1046| 
1047| 
1048| **supportingEvidence**
1049| 
1050| - SPLIT.ACTION_RECORD · 2:1 · actions:a:2 · The corporate action record declares a stock_split ex-date 2026-03-12. The first trading day on or after the ex-date in the price data is 2026-03-12.
1051| - SPLIT.PRICE_FACTOR · 2 · prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median price ratio is within tolerance for the declared UNADJUSTED basis.
1052| 
1053| **counterEvidence**
1054| 
1055| - SPLIT.VOLUME_FACTOR · 1 · prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median volume ratio falls outside tolerance for the declared UNADJUSTED basis.
1056| - SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:3; INVALID_SPLIT_RATIO at actions:a:4 · actions:a:3, actions:a:4 · 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
1057| 
1058| **missingEvidence**
1059| 
1060| - 2 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO, INVALID_SPLIT_RATIO); the window input is incomplete.
1061| 
1062| ## three 
1063| 
1064| Manifest   prices 10, actions 2, intraday 2 
1065| 
1066| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1067| -  File intraday:i had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1068| -  File prices:p had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1069| 
1070| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1071| 
1072| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
1073| 
1074| 
1075| **supportingEvidence**
1076| 
1077| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1078| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1079| 
1080| **counterEvidence**
1081| 
1082| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:6) · actions:a:6 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
1083| - SPLIT.DROPPED_ROWS · INVALID_NUMBER at prices:p:6; MISSING_SYMBOL at actions:a:6 · prices:p:6, actions:a:6 · 2 dropped row(s) fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6), so the window medians were computed from incomplete input.
1084| 
1085| **missingEvidence**
1086| 
1087| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:6).
1088| - 2 dropped row(s) fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6) and were dropped before the audit (INVALID_NUMBER, MISSING_SYMBOL); the window input is incomplete.
1089| 
1090| ### F-0002 DISTRIBUTION INDETERMINATE 
1091| 
1092| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1, total-distribution expectation 0.98 (ordinary 2, capital gain 0). 
1093| 
1094| 
1095| **supportingEvidence**
1096| 
1097| - DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 · actions:a:7 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged.
1098| - DIST.ADJ_FACTOR · 1 · prices:p:5, prices:p:7 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1099| 
1100| **counterEvidence**
1101| 
1102| - DIST.DROPPED_SPLIT_ACTION · MISSING_SYMBOL at actions:a:6 · actions:a:6 · 1 dropped split record(s) may fall in the interval (attribution unknown) and were dropped during parsing or validation, so the split factor in the observed multiplier is unknown and cannot be stripped.
1103| - DIST.DROPPED_PRICE_ROW · INVALID_NUMBER at prices:p:6 · prices:p:6 · 1 dropped price row(s) falls in the interval and were dropped during parsing or validation, so the interval endpoints and factors rest on incomplete input.
1104| 
1105| **missingEvidence**
1106| 
1107| - 1 dropped split record(s) may fall in the interval (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the split factor is unknown.
1108| - 1 dropped price row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the interval input is incomplete.
1109| 
1110| ### F-0003 SESSION INDETERMINATE 
1111| 
1112| X session 2026-03-09: the regular-only aggregation could not be compared with the daily bar and the all-session aggregation could not be compared with the daily bar. 1 intraday row(s) were dropped before the audit. 1 daily price row(s) were dropped before the audit. 
1113| 
1114| 
1115| **supportingEvidence**
1116| 
1117| - SESSION.REGULAR_AGGREGATE · open=100, high=100, low=100, close=100, volume=1 · intraday:i:2 · The regular-only aggregation of the labelled regular bars.
1118| 
1119| **counterEvidence**
1120| 
1121| - SESSION.DROPPED_ROWS · INVALID_NUMBER at intraday:i:6 · intraday:i:6 · 1 intraday row(s) for this session date were dropped during parsing or validation (for example a missing session label) (intraday:i:6), so the surviving bars cannot verify the regular-session reconstruction.
1122| - SESSION.DROPPED_DAILY_BAR · INVALID_NUMBER at prices:p:6 · prices:p:6 · 1 daily price row(s) for this session date were dropped during parsing or validation (prices:p:6), so the daily bar identity is ambiguous or missing and the session comparison benchmark cannot be trusted.
1123| 
1124| **missingEvidence**
1125| 
1126| - No daily bar for 2026-03-09 is available for comparison.
1127| - 1 daily price row(s) for this session date were dropped before the audit (INVALID_NUMBER) (prices:p:6); the daily bar identity is ambiguous or missing.
1128| - 1 intraday row(s) for this session date were dropped before the audit (INVALID_NUMBER) (intraday:i:6); their session labels and values are unavailable.
1129| 
1130| ## cross 
1131| 
1132| Manifest   prices 10, actions 2 
1133| 
1134| -  No intraday file was provided; session checks could not be performed.
1135| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1136| -  File prices:p had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1137| 
1138| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1139| 
1140| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 
1141| 
1142| 
1143| **supportingEvidence**
1144| 
1145| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1146| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1147| 
1148| **counterEvidence**
1149| 
1150| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
1151| - SPLIT.DROPPED_ROWS · INVALID_NUMBER at prices:p:6 · prices:p:6 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
1152| 
1153| **missingEvidence**
1154| 
1155| - A corporate action record for the suspected split is missing.
1156| - 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_NUMBER); the window input is incomplete.
1157| 
1158| ### F-0002 DISTRIBUTION INDETERMINATE 
1159| 
1160| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). 
1161| 
1162| 
1163| **supportingEvidence**
1164| 
1165| - DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:7 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
1166| - DIST.ADJ_FACTOR · 1 · prices:p:5, prices:p:7 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1167| 
1168| **counterEvidence**
1169| 
1170| - DIST.DROPPED_ACTION · MISSING_SYMBOL at actions:a:6 · actions:a:6 · 1 dropped action row(s) may fall in the interval (attribution unknown) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
1171| - DIST.DROPPED_PRICE_ROW · INVALID_NUMBER at prices:p:6 · prices:p:6 · 1 dropped price row(s) falls in the interval and were dropped during parsing or validation, so the interval endpoints and factors rest on incomplete input.
1172| 
1173| **missingEvidence**
1174| 
1175| - 1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); whether they involve a cash distribution for this date, and any amount, is unknown.
1176| - 1 dropped price row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the interval input is incomplete.
1177| 
1178| ## symbols 
1179| 
1180| Manifest   prices 21, actions 0 
1181| 
1182| -  No intraday file was provided; session checks could not be performed.
1183| -  File prices:p was unavailable (TOO_MANY_SYMBOLS); no usable rows could be read from it, so checks depending on it are indeterminate.
1184| 
1185| ## cap 
1186| 
1187| Manifest   prices 10, actions 10001 
1188| 
1189| -  No intraday file was provided; session checks could not be performed.
1190| -  File actions:a was unavailable (TOO_MANY_ROWS); no usable rows could be read from it, so checks depending on it are indeterminate. The manifest rowCount is capped at the row limit plus one (limit rejection); the true encountered record count may be higher.
1191| 
1192| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1193| 
1194| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: TOO_MANY_ROWS). 
1195| 
1196| 
1197| **supportingEvidence**
1198| 
1199| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1200| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1201| 
1202| **counterEvidence**
1203| 
1204| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no usable split action record (actions file unavailable: TOO_MANY_ROWS) · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The actions file is unavailable, so no usable corporate action record can be consulted for this date and the jump cannot be confirmed as a split.
1205| 
1206| **missingEvidence**
1207| 
1208| - No usable corporate action record is available for the suspected split (the actions file is unavailable: TOO_MANY_ROWS); whether a split record exists cannot be determined.
1209| 
1210| ## multi 
1211| 
1212| Manifest   prices 10, actions 10005 
1213| 
1214| -  No intraday file was provided; session checks could not be performed.
1215| -  File actions:a was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.
1216| 
1217| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1218| 
1219| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: MULTI_LAYER_HEADER). 
1220| 
1221| 
1222| **supportingEvidence**
1223| 
1224| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1225| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1226| 
1227| **counterEvidence**
1228| 
1229| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no usable split action record (actions file unavailable: MULTI_LAYER_HEADER) · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The actions file is unavailable, so no usable corporate action record can be consulted for this date and the jump cannot be confirmed as a split.
1230| 
1231| **missingEvidence**
1232| 
1233| - No usable corporate action record is available for the suspected split (the actions file is unavailable: MULTI_LAYER_HEADER); whether a split record exists cannot be determined.
1234| 
1235| ## symbol,action_type1 
1236| 
1237| ['MISSING_REQUIRED_COLUMN', 1, 0, 0]
1238| 
1239| ## symbol,action_type10005 
1240| 
1241| ['TOO_MANY_ROWS', 10001, 0, 0]
1242| 
1243| ## symbol,ex_date,action_type,cash_amount,split_num1 
1244| 
1245| [None, 1, 0, 1]
1246| 
1247| ## symbol,ex_date,action_type,cash_amount,split_num10005 
1248| 
1249| ['TOO_MANY_ROWS', 10001, 0, 0]
1250| 
1251| ## "symbol"x,ex_date,action_type1 
1252| 
1253| ['INVALID_CSV', 1, 0, 0]
1254| 
1255| ## "symbol"x,ex_date,action_type10005 
1256| 
1257| ['INVALID_CSV', 10005, 0, 0]
1258| 
1259| ## "symbol1 
1260| 
1261| ['PARSE_UNTERMINATED_QUOTE', 1, 0, 0]
1262| 
1263| ## "symbol10005 
1264| 
1265| ['PARSE_UNTERMINATED_QUOTE', 10005, 0, 0]
1266| 
1267| ## EMPTY_FILE 
1268| 
1269| 0
1270| 
1271| ## INVALID_UTF8 
1272| 
1273| 0
1274| 
1275| ## FILE_TOO_LARGE 
1276| 
1277| 0
1278| 
1279| ## sameFile 
1280| 
1281| Manifest   prices 10, actions 2 
1282| 
1283| -  No intraday file was provided; session checks could not be performed.
1284| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1285| 
1286| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1287| 
1288| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 
1289| 
1290| 
1291| **supportingEvidence**
1292| 
1293| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1294| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1295| 
1296| **counterEvidence**
1297| 
1298| - SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD · split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
1299| - SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:3; INVALID_SPLIT_RATIO at actions:a:2 · actions:a:3, actions:a:2 · 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.
1300| 
1301| **missingEvidence**
1302| 
1303| - A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:2); the record was provided but dropped before the audit, so its ratio is unknown.
1304| - 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3) and were dropped before the audit (MISSING_SYMBOL, INVALID_SPLIT_RATIO); the window input is incomplete.
1305| 
1306| ## usableMix 
1307| 
1308| Manifest   prices 10, actions 3 
1309| 
1310| -  No intraday file was provided; session checks could not be performed.
1311| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1312| 
1313| ### F-0001 SPLIT INDETERMINATE 
1314| 
1315| X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). 
1316| 
1317| 
1318| **supportingEvidence**
1319| 
1320| - SPLIT.ACTION_RECORD · 2:1 · actions:a:2 · The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.
1321| - SPLIT.PRICE_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median price ratio is within tolerance for the declared UNADJUSTED basis.
1322| - SPLIT.VOLUME_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median volume ratio is within tolerance for the declared UNADJUSTED basis.
1323| 
1324| **counterEvidence**
1325| 
1326| - SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:4; INVALID_SPLIT_RATIO at actions:a:3 · actions:a:4, actions:a:3 · 2 dropped row(s) fall in the judged window (actions:a:3) and may fall in the judged window (attribution unknown) (actions:a:4), so the window medians were computed from incomplete input.
1327| 
1328| **missingEvidence**
1329| 
1330| - 2 dropped row(s) fall in the judged window (actions:a:3) and may fall in the judged window (attribution unknown) (actions:a:4) and were dropped before the audit (MISSING_SYMBOL, INVALID_SPLIT_RATIO); the window input is incomplete.
1331| 
1332| ## partial 
1333| 
1334| Manifest   prices 2, actions 3 
1335| 
1336| -  No intraday file was provided; session checks could not be performed.
1337| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1338| 
1339| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1340| 
1341| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
1342| 
1343| 
1344| **supportingEvidence**
1345| 
1346| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1347| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1348| 
1349| **counterEvidence**
1350| 
1351| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
1352| 
1353| **missingEvidence**
1354| 
1355| - A corporate action record for the suspected split is missing.
1356| 
1357| ### F-0002 DISTRIBUTION INDETERMINATE 
1358| 
1359| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). 
1360| 
1361| 
1362| **supportingEvidence**
1363| 
1364| - DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:2 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
1365| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1366| 
1367| **counterEvidence**
1368| 
1369| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:3; INVALID_DATE at actions:a:4 · actions:a:3, actions:a:4 · 2 dropped action row(s) falls in the interval (actions:a:3) and may fall in the interval (attribution unknown) (actions:a:4) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
1370| 
1371| **missingEvidence**
1372| 
1373| - 2 dropped action row(s) falls in the interval (actions:a:3) and may fall in the interval (attribution unknown) (actions:a:4) and were dropped before the audit (INVALID_NUMBER, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.
1374| 
1375| ## symOther 
1376| 
1377| Manifest   prices 2, actions 2 
1378| 
1379| -  No intraday file was provided; session checks could not be performed.
1380| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1381| 
1382| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1383| 
1384| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
1385| 
1386| 
1387| **supportingEvidence**
1388| 
1389| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1390| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1391| 
1392| **counterEvidence**
1393| 
1394| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
1395| - SPLIT.DROPPED_ROWS · UNKNOWN_ACTION_TYPE at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
1396| 
1397| **missingEvidence**
1398| 
1399| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).
1400| - 1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.
1401| 
1402| ### F-0002 DISTRIBUTION INDETERMINATE 
1403| 
1404| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). 
1405| 
1406| 
1407| **supportingEvidence**
1408| 
1409| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2, actions:a:3 · No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
1410| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1411| 
1412| **counterEvidence**
1413| 
1414| - DIST.DROPPED_ACTION · UNKNOWN_ACTION_TYPE at actions:a:2; MISSING_SYMBOL at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
1415| 
1416| **missingEvidence**
1417| 
1418| - 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, MISSING_SYMBOL); whether they involve a cash distribution for this date, and any amount, is unknown.
1419| 
1420| ## dateSplit 
1421| 
1422| Manifest   prices 10, actions 1 
1423| 
1424| -  No intraday file was provided; session checks could not be performed.
1425| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1426| 
1427| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1428| 
1429| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
1430| 
1431| 
1432| **supportingEvidence**
1433| 
1434| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1435| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1436| 
1437| **counterEvidence**
1438| 
1439| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: INVALID_DATE at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
1440| - SPLIT.DROPPED_ROWS · INVALID_DATE at actions:a:2 · actions:a:2 · 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input.
1441| 
1442| **missingEvidence**
1443| 
1444| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: INVALID_DATE at actions:a:2).
1445| - 1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (INVALID_DATE); the window input is incomplete.
1446| 
1447| ## allBad 
1448| 
1449| Manifest   prices 1, actions 1, intraday 1 
1450| 
1451| -  File prices:p was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.
1452| -  File actions:a was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.
1453| -  File intraday:i was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.
1454| 
1455| ## syntheticZero 
1456| 
1457| Manifest   prices 2, actions 2 
1458| 
1459| -  No intraday file was provided; session checks could not be performed.
1460| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1461| 
1462| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1463| 
1464| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
1465| 
1466| 
1467| **supportingEvidence**
1468| 
1469| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1470| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1471| 
1472| **counterEvidence**
1473| 
1474| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
1475| 
1476| **missingEvidence**
1477| 
1478| - A corporate action record for the suspected split is missing.
1479| 
1480| ### F-0002 DISTRIBUTION INDETERMINATE 
1481| 
1482| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 
1483| 
1484| 
1485| **supportingEvidence**
1486| 
1487| - DIST.ACTION_RECORD · amounts unknown (no usable cash distribution record) · actions:a:2 · Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
1488| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1489| - DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · actions:a:3, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
1490| 
1491| **counterEvidence**
1492| 
1493| - DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=0, capitalGain=0, derivedOrdinary=0 · actions:a:2 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
1494| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
1495| 
1496| **missingEvidence**
1497| 
1498| - 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); their amounts are unknown.
1499| - Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
1500| 
1501| ### F-0003 DISTRIBUTION INDETERMINATE 
1502| 
1503| X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. 
1504| 
1505| 
1506| **supportingEvidence**
1507| 
1508| - DIST.ACTION_RECORD · cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:3 · Cash distribution records declare distributions on 2026-03-11; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.
1509| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1510| - DIST.INTERVAL_JOINT · 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1 · actions:a:3, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
1511| 
1512| **counterEvidence**
1513| 
1514| - DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=0, capitalGain=3, derivedOrdinary=-3 · actions:a:3 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
1515| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
1516| 
1517| **missingEvidence**
1518| 
1519| - 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); whether they involve a cash distribution for this date, and any amount, is unknown.
1520| - Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
1521| 
1522| ## positive 
1523| 
1524| Manifest   prices 2, actions 2 
1525| 
1526| -  No intraday file was provided; session checks could not be performed.
1527| 
1528| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1529| 
1530| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
1531| 
1532| 
1533| **supportingEvidence**
1534| 
1535| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1536| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1537| 
1538| **counterEvidence**
1539| 
1540| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
1541| 
1542| **missingEvidence**
1543| 
1544| - A corporate action record for the suspected split is missing.
1545| 
1546| ### F-0002 DISTRIBUTION INDETERMINATE 
1547| 
1548| X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than the capital-gain total, so the derived ordinary amount would be negative: the records contradict the declared field semantics and the distribution cannot be judged. 
1549| 
1550| 
1551| **supportingEvidence**
1552| 
1553| - DIST.ACTION_RECORD · cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 · actions:a:2 · Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total.
1554| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1555| - DIST.INTERVAL_JOINT · 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1 · actions:a:2, actions:a:3, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
1556| 
1557| **counterEvidence**
1558| 
1559| - DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=2, capitalGain=0, derivedOrdinary=2 · actions:a:2 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
1560| 
1561| **missingEvidence**
1562| 
1563| - Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
1564| 
1565| ### F-0003 DISTRIBUTION INDETERMINATE 
1566| 
1567| X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than the capital-gain total, so the derived ordinary amount would be negative: the records contradict the declared field semantics and the distribution cannot be judged. 
1568| 
1569| 
1570| **supportingEvidence**
1571| 
1572| - DIST.ACTION_RECORD · cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0 · actions:a:3 · Cash distribution records declare distributions on 2026-03-11; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total.
1573| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1574| - DIST.INTERVAL_JOINT · 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1 · actions:a:2, actions:a:3, prices:p:2, prices:p:3 · Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.
1575| 
1576| **counterEvidence**
1577| 
1578| - DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=0, capitalGain=3, derivedOrdinary=-3 · actions:a:3 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
1579| 
1580| **missingEvidence**
1581| 
1582| - Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
1583| 
1584| ## incomplete 
1585| 
1586| Manifest   prices 2, actions 2 
1587| 
1588| -  No intraday file was provided; session checks could not be performed.
1589| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
1590| 
1591| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1592| 
1593| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
1594| 
1595| 
1596| **supportingEvidence**
1597| 
1598| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1599| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1600| 
1601| **counterEvidence**
1602| 
1603| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
1604| 
1605| **missingEvidence**
1606| 
1607| - A corporate action record for the suspected split is missing.
1608| 
1609| ### F-0002 DISTRIBUTION INDETERMINATE 
1610| 
1611| X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). 
1612| 
1613| 
1614| **supportingEvidence**
1615| 
1616| - DIST.ACTION_RECORD · cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) · actions:a:3 · Cash distribution records declare distributions on 2026-03-11; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.
1617| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1618| 
1619| **counterEvidence**
1620| 
1621| - DIST.FIELD_SEMANTICS_CONTRADICTION · cashDividend=0, capitalGain=3, derivedOrdinary=-3 · actions:a:3 · The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
1622| - DIST.DROPPED_ACTION · INVALID_NUMBER at actions:a:2 · actions:a:2 · 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
1623| 
1624| **missingEvidence**
1625| 
1626| - 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); their amounts are unknown.
1627| - Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
1628| 
1629| ## fixed 
1630| 
1631| Manifest   prices 2, actions 2 
1632| 
1633| -  No intraday file was provided; session checks could not be performed.
1634| 
1635| ### F-0001 SPLIT SUSPECTED_ANOMALY 
1636| 
1637| X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record. 
1638| 
1639| 
1640| **supportingEvidence**
1641| 
1642| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
1643| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
1644| 
1645| **counterEvidence**
1646| 
1647| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
1648| 
1649| **missingEvidence**
1650| 
1651| - A corporate action record for the suspected split is missing.
1652| 
1653| ### F-0002 DISTRIBUTION CONFIRMED_INCONSISTENCY 
1654| 
1655| X distribution ex-date 2026-03-11: observed Adj Close multiplier 1, total-distribution expectation 0.96 (ordinary 1, capital gain 3). 
1656| 
1657| 
1658| **supportingEvidence**
1659| 
1660| - DIST.ACTION_RECORD · cashDividend=4, ordinary=1, capitalGain=3, returnOfCapital=0, unknown=0 · actions:a:2, actions:a:3 · Cash distribution records declare distributions on 2026-03-11; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total.
1661| - DIST.ADJ_FACTOR · 1 · prices:p:2, prices:p:3 · F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.
1662| 
1663| **counterEvidence**
1664| 
1665| - DIST.MULTIPLIER_MISMATCH · 1 · prices:p:2, prices:p:3 · The observed multiplier does not match the ordinary cash dividends only interpretation (residual 0.01).
1666| - DIST.MULTIPLIER_MISMATCH · 1 · prices:p:2, prices:p:3 · The observed multiplier does not match the ordinary dividends plus capital-gain distributions counted once interpretation (residual 0.04).
1667| - DIST.MULTIPLIER_MISMATCH · 1 · prices:p:2, prices:p:3 · The observed multiplier does not match the capital-gain distributions counted twice interpretation (residual 0.07).
1668| - DIST.MULTIPLIER_MISMATCH · 1 · prices:p:2, prices:p:3 · The observed multiplier does not match the ordinary, capital-gain, and unknown distributions counted once interpretation (residual 0.04).
1669| 
1670| **missingEvidence**
1671| 
1672| - The distribution inputs and semantics declarations are complete.
````

## evidence/review/astra_final_r1.md (part 1/2)
SHA-256: 88da93a9bc9ea2df717d56e73231ac6b9811af6c78b0d30041de7fc942e997c0
Bytes: 53639
Lines: 1738
Part: 1/2, lines 1-384

````text
0001| # 覆盖声明
0002| 
0003| **审查对象为 ActionAudit 冻结候选提交 `00e73fc`，审查结论为不可进入发布冻结。**
0004| 
0005| 本次审查对照了指定的项目书章节和实施计划约束。已核对仓库 HEAD，读取指定文件，并对部分数学、状态、解析、追溯及 Worker 处理路径进行了本地合成输入行为验证。
0006| 
0007| 全程未修改仓库文件，未创建或删除测试文件，未连接线上系统。
0008| 
0009| ## 一、实际读完的文件清单
0010| 
0011| ### 核心计算及报告组装
0012| 
0013| - `src/core/types.ts`
0014| - `src/core/decimal.ts`
0015| - `src/core/split-audit.ts`
0016| - `src/core/distribution-audit.ts`
0017| - `src/core/session-audit.ts`
0018| - `src/core/validate.ts`
0019| - `src/core/evidence.ts`
0020| - `src/core/audit.ts`
0021| 
0022| ### 输入输出及 Worker
0023| 
0024| - `src/io/csv.ts`
0025| - `src/io/export.ts`
0026| - `src/worker/protocol.ts`
0027| - `src/worker/audit.worker.ts`
0028| 
0029| ### 用户界面
0030| 
0031| - `src/ui/App.tsx`
0032| - `src/ui/ImportWizard.tsx`
0033| - `src/ui/ProfilePanel.tsx`
0034| - `src/ui/Overview.tsx`
0035| - `src/ui/Findings.tsx`
0036| - `src/ui/EvidenceInspector.tsx`
0037| - `src/ui/Timeline.tsx`
0038| - `src/ui/ExportPanel.tsx`
0039| - `src/ui/styles.css`
0040| - `src/main.tsx`
0041| 
0042| 仓库实际入口是 `src/main.tsx`，不存在 `src/ui/main.tsx`。
0043| 
0044| ### 数学 oracle
0045| 
0046| - `oracle/reference_math.py`
0047| 
0048| ### 单元测试及辅助文件
0049| 
0050| - `tests/unit/audit.test.ts`
0051| - `tests/unit/csv-parse.test.ts`
0052| - `tests/unit/decimal.test.ts`
0053| - `tests/unit/distribution-audit.test.ts`
0054| - `tests/unit/export-render.test.ts`
0055| - `tests/unit/export.test.ts`
0056| - `tests/unit/oracle-parity.test.ts`
0057| - `tests/unit/session-audit.test.ts`
0058| - `tests/unit/smoke.test.ts`
0059| - `tests/unit/split-audit.test.ts`
0060| - `tests/unit/split-hypothesis.test.ts`
0061| - `tests/unit/types-schema.test.ts`
0062| - `tests/unit/validate.test.ts`
0063| - `tests/unit/worker.test.ts`
0064| - `tests/unit/fixture-helpers.ts`
0065| 
0066| ### E2E 与隐私测试
0067| 
0068| - `tests/e2e/audit-flow.spec.ts`
0069| - `tests/e2e/helpers.ts`
0070| - `tests/privacy/network.spec.ts`
0071| - `tests/privacy/storage.spec.ts`
0072| - `tests/privacy/perf.spec.ts`
0073| 
0074| ### 固定 fixture 期望文件
0075| 
0076| - `tests/fixtures/AA-01/expected.json`
0077| - `tests/fixtures/AA-02/expected.json`
0078| - `tests/fixtures/AA-03/expected.json`
0079| - `tests/fixtures/AA-04/expected.json`
0080| - `tests/fixtures/AA-05/expected.json`
0081| - `tests/fixtures/AA-06/expected.json`
0082| - `tests/fixtures/AA-07/expected.json`
0083| - `tests/fixtures/AA-08/expected.json`
0084| 
0085| ### 验收脚本及构建配置
0086| 
0087| - `scripts/verify-fixtures.mjs`
0088| - `scripts/verify-privacy.mjs`
0089| - `vite.config.ts`
0090| - `index.html`
0091| - `package.json`
0092| 
0093| 另读取了 `tests/fixtures/AA-05/fixture.json` 的完整内容，并通过本地程序读取八组 fixture 的 CSV 和配置进行计算验证。
0094| 
0095| ## 二、未覆盖部分及原因
0096| 
0097| - 当前工作区没有 `dist/`。构建会生成文件，因此没有重新构建生产包。
0098| - 没有执行会生成截图、日志、导出样本或临时目录的完整 Vitest、Playwright 测试套件。
0099| - 对已安装的主要运行时依赖进行了针对网络和存储 API 的静态检索，没有逐行审阅全部第三方依赖及传递依赖。
0100| - 第六项完成了导出实现阅读、正常 HTML/CSV 格式和 CSV 往返检查。未开展注入漏洞挖掘、绕过测试或构造注入复现。
0101| - Worker 验证通过内存调用 `handleAuditRequest` 完成，没有启动真实浏览器 Worker。
0102| - 未实际测量浏览器端 50,000 日线和 250,000 intraday 的端到端耗时。
0103| 
0104| ## 三、七个重点覆盖结论
0105| 
0106| | 编号 | 审查重点 | 结论 | 主要发现 |
0107| |---|---|---|---|
0108| | 1 | 拆股价格及成交量因子方向 | 有发现 | 单事件方向正确，相邻事件窗口互相污染 |
0109| | 2 | 分红及资本利得双计 | 有发现 | 含资本利得的原始金额存在语义歧义，同一观察区间可重复累计 |
0110| | 3 | 真实价格冲击错误确认 | 有发现 | 无记录路径封顶正确，有记录路径把窗口偏差直接确认为矛盾 |
0111| | 4 | UNKNOWN 错误升级 | 有发现 | 缺失标签或金额被过滤后，剩余数据可能得到一致结论 |
0112| | 5 | RowRef、SHA-256 与 manifest | 有发现 | 原始字节哈希正确，存在文件身份歧义和关键证据行丢失 |
0113| | 6 | HTML/CSV 导出 | 部分覆盖，正常格式无发现 | 转义及序列化实现已读，注入安全性未作完整验证 |
0114| | 7 | 外部网络及持久化 | 产品源码静态检查无发现，验收覆盖有发现 | 未见产品主动外联或持久化，现有测试不足以证明全部隐私要求 |
0115| 
0116| ## 四、实际执行的只读行为验证
0117| 
0118| 使用本地已安装的 TypeScript 编译器在内存中转换源码，直接调用原有计算函数和 Worker 处理函数，没有生成编译产物。
0119| 
0120| ### 固定 fixture
0121| 
0122| | Fixture | 实际 finding 状态 | Python oracle 与 expected.json | 两次 findings 序列化 |
0123| |---|---|---|---|
0124| | AA-01 | CONSISTENT | 一致 | 字节一致 |
0125| | AA-02 | CONSISTENT | 一致 | 字节一致 |
0126| | AA-03 | SUSPECTED_ANOMALY | 一致 | 字节一致 |
0127| | AA-04 | CONSISTENT | 一致 | 字节一致 |
0128| | AA-05 | INDETERMINATE | 一致 | 字节一致 |
0129| | AA-06 | INDETERMINATE | 一致 | 字节一致 |
0130| | AA-07 | SUSPECTED_ANOMALY | 一致 | 字节一致 |
0131| | AA-08 | INDETERMINATE | 一致 | 字节一致 |
0132| 
0133| `verify-fixtures.mjs` 直接执行时，当前环境拒绝 Node 子进程调用 Python，产生八次 `spawnSync python3 EPERM`。随后直接运行 Python oracle，并逐一比较八份 JSON，全部一致。该环境问题没有计入产品缺陷。
0134| 
0135| ### 其他实测
0136| 
0137| - 使用现有测试中的种子 `20261213` 和生成器执行 1000 个扰动案例，两次均检出 507 个候选，全部为 `SUSPECTED_ANOMALY`。
0138| - 8% 相对容差下，期望值 100、观察值 107.99、108、108.01 的支持结果依次为 `true、true、false`。
0139| - BOM、CRLF、引号内换行、中文、空行及尾随换行组合输入中，价格记录物理起始行为 2、4，行动记录为 2、5，均符合预期。
0140| - 两份上述合成文件的 Worker manifest 字节数为 122、154，数据记录数均为 2，SHA-256 均与独立 Node 哈希计算一致。
0141| - 普通包含中文、逗号、双引号和换行的 CSV 字段可以正确往返。
0142| 
0143| 以下发现中，**实测**表示已执行对应的内存行为测试，**静态确认**表示由已读代码直接确定，**未证实**表示尚缺必要的运行环境或输入契约证据。
0144| 
0145| ---
0146| 
0147| # 审查发现
0148| 
0149| 为减少重复，以下合成 CSV 如未特别说明，均使用这些表头。
0150| 
0151| ```csv
0152| symbol,date,open,high,low,close,adj_close,volume
0153| ```
0154| 
0155| ```csv
0156| symbol,ex_date,action_type,cash_amount,split_num,split_den
0157| ```
0158| 
0159| ```csv
0160| symbol,session_date,timestamp,session,open,high,low,close,volume
0161| ```
0162| 
0163| 默认已声明配置使用 `UNADJUSTED` 价格及成交量、`TOTAL_RETURN_ADJUSTED`、`ORDINARY_ONLY`，其余使用项目默认容差。所有示例均为合成数据。
0164| 
0165| ## R-01　相邻拆股互相污染中位数窗口，正确数据被确认不一致
0166| 
0167| **严重度　P0｜实测**
0168| 
0169| **位置**
0170| 
0171| - `src/core/split-audit.ts:48-61`
0172| - `src/core/split-audit.ts:129-137`
0173| - `src/core/split-audit.ts:158-177`
0174| - `src/core/split-audit.ts:227-240`
0175| - `tests/unit/split-audit.test.ts:191-236`
0176| 
0177| **问题描述**
0178| 
0179| 每个拆股独立使用原始前后五行计算中位数，没有隔离窗口内其他拆股，也没有先统一价格和成交量口径。
0180| 
0181| **触发条件**
0182| 
0183| 价格文件：
0184| 
0185| ```csv
0186| X,2026-03-10,100,100,100,100,100,1
0187| X,2026-03-11,50,50,50,50,50,2
0188| X,2026-03-12,25,25,25,25,25,4
0189| ```
0190| 
0191| 行动文件：
0192| 
0193| ```csv
0194| X,2026-03-11,stock_split,,2,1
0195| X,2026-03-12,stock_split,,2,1
0196| ```
0197| 
0198| **期望行为**
0199| 
0200| 依据项目书 §6.2、§6.5、§11，两次拆股累计价格因子为 `1/4`，成交量因子为 `4`。两个相邻交易日的转换均完全正确，不应产生确定性矛盾。
0201| 
0202| **实际行为**
0203| 
0204| 第一个事件的后窗中位数为 37.5，观察比例为 `100/37.5 = 2.666666…`。
0205| 
0206| 第二个事件的前窗中位数为 75，观察比例为 `75/25 = 3`。
0207| 
0208| 第 132 行将两次价格不支持都升级为 `CONFIRMED_INCONSISTENCY`。
0209| 
0210| 虽然第 27–36 行实现了正确的累计因子函数，但产品其他路径没有调用它。
0211| 
0212| **复现方式**
0213| 
0214| 将上述两份 CSV 以字节载荷传入 `handleAuditRequest`。实测得到两个 `SPLIT_FACTOR_MISMATCH`，两者均为 `CONFIRMED_INCONSISTENCY`，而两个单日比例均为 2。
0215| 
0216| 现有多事件测试第 192 行明确安排每段五行数据，使窗口不会相互覆盖，没有覆盖本反例。
0217| 
0218| **类别　1、额外反例**
0219| 
0220| ---
0221| 
0222| ## R-02　拆股与现金分配同日发生，分配公式未剥离拆股因素
0223| 
0224| **严重度　P0｜实测**
0225| 
0226| **位置**
0227| 
0228| - `src/core/distribution-audit.ts:97-107`
0229| - `src/core/distribution-audit.ts:252-293`
0230| - `src/core/distribution-audit.ts:230-241`
0231| - `src/core/audit.ts:136-143`
0232| 
0233| **问题描述**
0234| 
0235| 分配检查只接收现金类事件组，没有处理相同观察区间内拆股对 `AdjClose/Close` 比率造成的变化。
0236| 
0237| **触发条件**
0238| 
0239| 价格文件：
0240| 
0241| ```csv
0242| X,2026-03-10,100,100,100,100,49,1
0243| X,2026-03-11,49,49,49,49,49,2
0244| ```
0245| 
0246| 行动文件：
0247| 
0248| ```csv
0249| X,2026-03-11,stock_split,,2,1
0250| X,2026-03-11,cash_dividend,2,,
0251| ```
0252| 
0253| 现金额按拆股前每股口径声明。
0254| 
0255| **期望行为**
0256| 
0257| 依据项目书 §6.2、§6.3、§6.5，拆股价格因子为 0.5，现金分配因子为 0.98，组合因子为：
0258| 
0259| \[
0260| 0.5\times0.98=0.49
0261| \]
0262| 
0263| 如果产品无法确认同日分配的每股口径，应返回 `INDETERMINATE`。
0264| 
0265| **实际行为**
0266| 
0267| 第 275–281 行得到 `mObserved=0.49`，第 141 行仅计算现金分配预期 `0.98`，第 241 行确认不一致。
0268| 
0269| **复现方式**
0270| 
0271| 调用 Worker 处理上述输入。实测同一报告出现：
0272| 
0273| - `SPLIT = CONSISTENT`
0274| - `DISTRIBUTION = CONFIRMED_INCONSISTENCY`
0275| 
0276| 没有证据表明分配算法考虑了已知拆股因子。
0277| 
0278| **类别　1、2、额外反例**
0279| 
0280| ---
0281| 
0282| ## R-03　不同除息日期复用同一观察区间，累计乘数被重复应用
0283| 
0284| **严重度　P0｜实测**
0285| 
0286| **位置**
0287| 
0288| - `src/core/distribution-audit.ts:97-107`
0289| - `src/core/distribution-audit.ts:252-253`
0290| - `src/core/distribution-audit.ts:479-505`
0291| - `oracle/reference_math.py:155-167`
0292| 
0293| **问题描述**
0294| 
0295| 多个不同 exDate 如果落在同一对价格记录之间，每个日期都会复用同一个 `F_prev/F_ex`，然后再次连乘。
0296| 
0297| **触发条件**
0298| 
0299| 价格文件：
0300| 
0301| ```csv
0302| X,2026-03-06,100,100,100,100,98,1
0303| X,2026-03-09,100,100,100,100,100,1
0304| ```
0305| 
0306| 行动文件：
0307| 
0308| ```csv
0309| X,2026-03-07,cash_dividend,2,,
0310| X,2026-03-08,cash_dividend,2,,
0311| ```
0312| 
0313| 3 月 7 日和 8 日为周末，输入只有周五和周一的观察值。
0314| 
0315| **期望行为**
0316| 
0317| 依据项目书 §6.3、§6.5，同一观察区间只能使用一次。若无法独立分辨两次事件的贡献，应当进行区间联合检查或保持 `INDETERMINATE`。
0318| 
0319| **实际行为**
0320| 
0321| 两个事件都得到：
0322| 
0323| ```text
0324| mObserved = 0.98
0325| TOTAL = 0.98
0326| conclusion = CONSISTENT
0327| ```
0328| 
0329| 第二个事件累计观察乘数变为：
0330| 
0331| \[
0332| 0.98^2=0.9604
0333| \]
0334| 
0335| 实际输入只提供了一次 0.98 的变化。
0336| 
0337| **复现方式**
0338| 
0339| 调用 `checkDistributionEvents`，断言第二项 `cumulativeObservedMultiplier`。实测第一项为 `0.98`，第二项为 `0.9604`，两个事件均被判一致。
0340| 
0341| Python oracle 同样使用相同的价格区间搜索逻辑，因此单纯核对 oracle 不能排除此问题。
0342| 
0343| **类别　2、额外反例**
0344| 
0345| ---
0346| 
0347| ## R-04　缺失 session 标签的记录被删除，剩余记录仍可获得一致结论
0348| 
0349| **严重度　P0｜实测**
0350| 
0351| **位置**
0352| 
0353| - `src/io/csv.ts:351-365`
0354| - `src/io/csv.ts:422-434`
0355| - `src/worker/audit.worker.ts:111-119`
0356| - `src/worker/audit.worker.ts:135-142`
0357| - `src/core/session-audit.ts:164-188`
0358| - `tests/unit/csv-parse.test.ts:199-213`
0359| 
0360| **问题描述**
0361| 
0362| 空标签和非法标签在解析阶段被过滤，session 检查无法得知同一日期存在被删除的未知时段记录。
0363| 
0364| **触发条件**
0365| 
0366| 日线：
0367| 
0368| ```csv
0369| X,2026-03-10,100,100,100,100,100,1
0370| ```
0371| 
0372| Intraday：
0373| 
0374| ```csv
0375| X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
0376| X,2026-03-10,2026-03-10T13:00:00Z,,100,100,100,100,1
0377| ```
0378| 
0379| **期望行为**
0380| 
0381| 项目书 §6.4、§6.5、§11 和实施计划 §0 第5条明确要求缺失 session 标签时不得给出 regular-session 已验证结论。
0382| 
0383| **实际行为**
0384| 
````

