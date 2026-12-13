## evidence/review/repro_r5_astra_run.txt (part 2/2)
SHA-256: f5ab50ec838c58ebad74e0d945f5b0ff7082909dc03819465dd70e2f5d6b3020
Bytes: 14179
Lines: 129
Part: 2/2, lines 93-129

````text
0093| [31m+ Received[39m
0094| 
0095| [32m- 10005[39m
0096| [31m+ 10001[39m
0097| 
0098| [36m [2m❯[22m evidence/review/repro-r5-astra.test.ts:[2m182:33[22m[39m
0099|     [90m180|[39m     [90m// 10005 data records encountered (limit 10000). Only a[39m
0100|     [90m181|[39m     [90m// row-limit rejection may cap at limit+1, with disclosure.[39m
0101|     [90m182|[39m     [34mexpect[39m(parsed[33m.[39mdataRowCount)[33m.[39m[34mtoBe[39m([34m10005[39m)[33m;[39m
0102|     [90m   |[39m                                 [31m^[39m
0103|     [90m183|[39m   })[33m;[39m
0104|     [90m184|[39m })[33m;[39m
0105| 
0106| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/6]⎯[22m[39m
0107| 
0108| [41m[1m FAIL [22m[49m evidence/review/repro-r5-astra.test.ts[2m > [22mL-05 actions file not provided stated as definite no-record[2m > [22mno actions file must not produce the absent-tier definite wording
0109| [31m[1mAssertionError[22m: expected '{"id":"F-0001","category":"SPLIT","co…' not to contain 'No corporate action record declares a…'[39m
0110| 
0111| Expected: [32m"No corporate action record declares a split at this date"[39m
0112| Received: [31m"{"id":"F-0001","category":"SPLIT","code":"SPLIT_LIKE_JUMP_NO_RECORD","status":"SUSPECTED_ANOMALY","severity":"MEDIUM","symbol":"X","eventDate":"2026-03-10","hypothesis":"X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record.","supportingEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.PRICE_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split."},{"formulaId":"SPLIT.HYPOTHESIS.VOLUME_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split."}],"counterEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.NO_ACTION_RECORD","observed":"no split action record","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"No corporate action record declares a split at this date, so the jump cannot be confirmed as a split."}],"alternatives":["A genuine market price shock can move the price by a split-like ratio.","A currency or unit change in the source data can mimic a split ratio.","A provider basis change (adjusted vs unadjusted history) can mimic a split ratio."],"missingEvidence":["A corporate action record for the suspected split is missing."]}"[39m
0113| 
0114| [36m [2m❯[22m evidence/review/repro-r5-astra.test.ts:[2m194:25[22m[39m
0115|     [90m192|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'SUSPECTED_ANOMALY'[39m)[33m;[39m
0116|     [90m193|[39m     [35mconst[39m allText [33m=[39m [33mJSON[39m[33m.[39m[34mstringify[39m(finding)[33m;[39m
0117|     [90m194|[39m     expect(allText).not.toContain('No corporate action record declares…
0118|     [90m   |[39m                         [31m^[39m
0119|     [90m195|[39m     [34mexpect[39m(allText)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'is missing'[39m)[33m;[39m
0120|     [90m196|[39m   })[33m;[39m
0121| 
0122| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/6]⎯[22m[39m
0123| 
0124| 
0125| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0126| [2m      Tests [22m [1m[31m6 failed[39m[22m[90m (6)[39m
0127| [2m   Start at [22m 05:49:43
0128| [2m   Duration [22m 911ms[2m (tests 42%, transform 41%, import 15%, worker 2%)[22m
0129| 
````

## evidence/review/repro_r5_coordinator_run.txt
SHA-256: 53e023e11e8d83566bdb812972557bda81e99215a3b3d452a7196394e8f24d67
Bytes: 6162
Lines: 91

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r5[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r5-coordinator.test.ts [2m([22m[2m17 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[33m 614[2mms[22m[39m
0005|    [32m✓[39m R5 coordinator: alignment provability matrix [2m(9)[22m
0006|      [32m✓[39m Q1 last-column quote, cells==header: prefix adopted, only X downgrades[32m 37[2mms[22m[39m
0007|      [32m✓[39m Q2 cells>header with quote in final present column: count unprovable, both downgrade[32m 15[2mms[22m[39m
0008|      [32m✓[39m Q3 malformed trailing quote in volume only, cells==header: precise X downgrade[32m 37[2mms[22m[39m
0009|      [32m✓[39m Q4 malformed symbol quote, reliable date outside windows: no downgrade[32m 15[2mms[22m[39m
0010|      [32m✓[39m Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade[32m 7[2mms[22m[39m
0011|      [32m✓[39m Q11 permuted header, quote in symbol column (last): symbol unreliable, date scopes cross-symbol[32m 7[2mms[22m[39m
0012|      [32m✓[39m Q12 properly quoted symbol + last-column quote: symbol reliable, X only[32m 15[2mms[22m[39m
0013|      [32m✓[39m Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only[32m 6[2mms[22m[39m
0014|      [32m✓[39m Q18 session: last-column quote intraday row scoped to its session date and symbol[32m 21[2mms[22m[39m
0015|    [32m✓[39m R5 coordinator: five-tier evidence [2m(4)[22m
0016|      [32m✓[39m Q5 dropped tier with an additional unknown row: definite no-record text absent[32m 47[2mms[22m[39m
0017|      [32m✓[39m Q6 unknown tier, symbol reliable + date unreliable split row: existence undetermined[32m 8[2mms[22m[39m
0018|      [32m✓[39m Q13 synthetic group, mistyped type only: amounts unknown, no cash identity claim[32m 4[2mms[22m[39m
0019|      [32m✓[39m Q7 synthetic mixed: certain cash dropped + unattributable cash dropped[32m 3[2mms[22m[39m
0020|    [31m❯[39m R5 coordinator: evidence precision edges [2m(2)[22m
0021| [31m     [31m×[31m Q7b synthetic branch-1 references must not present an unattributable row as a record for the ex-date[39m[32m 11[2mms[22m[39m
0022| [31m     [31m×[31m Q8 mixed coverage row lists must distinguish files when row numbers collide[39m[32m 75[2mms[22m[39m
0023|    [31m❯[39m R5 coordinator: rowCount reconciliation [2m(2)[22m
0024|      [32m✓[39m Q14 usable file with swallowed lines: rowCount == parsed + dropped[32m 1[2mms[22m[39m
0025| [31m     [31m×[31m Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped[39m[32m 295[2mms[22m[39m
0026| 
0027| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 3 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0028| 
0029| [41m[1m FAIL [22m[49m evidence/review/repro-r5-coordinator.test.ts[2m > [22mR5 coordinator: evidence precision edges[2m > [22mQ7b synthetic branch-1 references must not present an unattributable row as a record for the ex-date
0030| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0031| 
0032| [32m- Expected[39m
0033| [31m+ Received[39m
0034| 
0035| [32m- false[39m
0036| [31m+ true[39m
0037| 
0038| [36m [2m❯[22m evidence/review/repro-r5-coordinator.test.ts:[2m291:37[22m[39m
0039|     [90m289|[39m     const qualifies = record.explanation.includes('attribution unknown…
0040|     [90m290|[39m       [33m||[39m record[33m.[39mexplanation[33m.[39m[34mincludes[39m([32m'may also'[39m)[33m;[39m
0041|     [90m291|[39m     [34mexpect[39m(citesRow3 [33m&&[39m [33m![39mqualifies)[33m.[39m[34mtoBe[39m([35mfalse[39m)[33m;[39m
0042|     [90m   |[39m                                     [31m^[39m
0043|     [90m292|[39m   })[33m;[39m
0044|     [90m293|[39m
0045| 
0046| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯[22m[39m
0047| 
0048| [41m[1m FAIL [22m[49m evidence/review/repro-r5-coordinator.test.ts[2m > [22mR5 coordinator: evidence precision edges[2m > [22mQ8 mixed coverage row lists must distinguish files when row numbers collide
0049| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0050| 
0051| [32m- Expected[39m
0052| [31m+ Received[39m
0053| 
0054| [32m- true[39m
0055| [31m+ false[39m
0056| 
0057| [36m [2m❯[22m evidence/review/repro-r5-coordinator.test.ts:[2m328:27[22m[39m
0058|     [90m326|[39m     const mentionsFiles = droppedEvidence.explanation.includes('prices…
0059|     [90m327|[39m       [33m||[39m droppedEvidence[33m.[39mexplanation[33m.[39m[34mincludes[39m([32m'actions:actions.csv'[39m)[33m;[39m
0060|     [90m328|[39m     [34mexpect[39m(mentionsFiles)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0061|     [90m   |[39m                           [31m^[39m
0062|     [90m329|[39m   })[33m;[39m
0063|     [90m330|[39m })[33m;[39m
0064| 
0065| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯[22m[39m
0066| 
0067| [41m[1m FAIL [22m[49m evidence/review/repro-r5-coordinator.test.ts[2m > [22mR5 coordinator: rowCount reconciliation[2m > [22mQ9 multi-layer rejection beyond the row limit: encountered count is not silently capped
0068| [31m[1mAssertionError[22m: expected 100001 to be 100002 // Object.is equality[39m
0069| 
0070| [32m- Expected[39m
0071| [31m+ Received[39m
0072| 
0073| [32m- 100002[39m
0074| [31m+ 100001[39m
0075| 
0076| [36m [2m❯[22m evidence/review/repro-r5-coordinator.test.ts:[2m353:33[22m[39m
0077|     [90m351|[39m     [90m// multi-layer rejection must report every encountered record,[39m
0078|     [90m352|[39m     [90m// or state the cap; 100002 records were encountered.[39m
0079|     [90m353|[39m     [34mexpect[39m(parsed[33m.[39mdataRowCount)[33m.[39m[34mtoBe[39m([34m100002[39m)[33m;[39m
0080|     [90m   |[39m                                 [31m^[39m
0081|     [90m354|[39m   })[33m;[39m
0082|     [90m355|[39m })[33m;[39m
0083| 
0084| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯[22m[39m
0085| 
0086| 
0087| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0088| [2m      Tests [22m [1m[31m3 failed[39m[22m[2m | [22m[1m[32m14 passed[39m[22m[90m (17)[39m
0089| [2m   Start at [22m 05:39:14
0090| [2m   Duration [22m 1.21s[2m (tests 69%, transform 23%, import 7%, worker 1%)[22m
0091| 
````

## evidence/review/repro_r6_astra_run.txt
SHA-256: 25b564957b2398dd89576b6d81b3e1600f9a4f7f88befbc30a62b0d7c90eee07
Bytes: 22158
Lines: 206

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r6[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r6-astra.test.ts [2m([22m[2m11 tests[22m[2m | [22m[31m10 failed[39m[2m)[22m[32m 139[2mms[22m[39m
0005|    [31m❯[39m J-01 reliably other-dated cash row described as attribution unknown [2m(2)[22m
0006| [31m     [31m×[31m A: mistyped 03-10 + certain cash 03-11 — 03-10 text must not call the 03-11 row unprovable[39m[32m 34[2mms[22m[39m
0007| [31m     [31m×[31m B: certain cash both days — neither finding may say the other-date row may involve its date[39m[32m 9[2mms[22m[39m
0008|    [31m❯[39m J-02 joint-interval evidence renders unknown amounts as D=0 [2m(2)[22m
0009| [31m     [31m×[31m both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed[39m[32m 7[2mms[22m[39m
0010| [31m     [31m×[31m one group usable, one unknown: only the usable group may show a numeric D[39m[32m 8[2mms[22m[39m
0011|    [31m❯[39m J-03 field-semantics contradiction evidence misattributed / from missing amounts [2m(3)[22m
0012| [31m     [31m×[31m A: a positive group must not carry a negative-derivation contradiction[39m[32m 10[2mms[22m[39m
0013| [31m     [31m×[31m B: a dropped cash amount must not prove a semantics contradiction[39m[32m 4[2mms[22m[39m
0014|      [32m✓[39m B control: the same input with a usable cash amount of 4 derives positive and states no contradiction[32m 29[2mms[22m[39m
0015|    [31m❯[39m J-04 split unknown tier treats reliably off-date rows as event-date candidates [2m(3)[22m
0016| [31m     [31m×[31m A1: symbol-unreliable split row reliably dated 03-09 must not be implied to be a 03-10 candidate[39m[32m 10[2mms[22m[39m
0017| [31m     [31m×[31m A2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability[39m[32m 10[2mms[22m[39m
0018| [31m     [31m×[31m B: event-date unattributable row — missing evidence must distinguish usable from existing[39m[32m 11[2mms[22m[39m
0019|    [31m❯[39m J-05 mixed-type citation wording labels the whole cited set unknown-type [2m(1)[22m
0020| [31m     [31m×[31m the unknown-type clause must be scoped to the type-unknown row only[39m[32m 2[2mms[22m[39m
0021| 
0022| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 10 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0023| 
0024| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-01 reliably other-dated cash row described as attribution unknown[2m > [22mA: mistyped 03-10 + certain cash 03-11 — 03-10 text must not call the 03-11 row unprovable
0025| [31m[1mAssertionError[22m: expected 'No usable cash distribution record is…' not to contain 'their symbol or date cannot be proven'[39m
0026| 
0027| Expected: [32m"their symbol or date cannot be proven"[39m
0028| Received: [31m"No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown."[39m
0029| 
0030| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m89:36[22m[39m
0031|     [90m 87|[39m     [35mconst[39m record [33m=[39m march10[33m.[39msupportingEvidence
0032|     [90m 88|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0033|     [90m 89|[39m     expect(record.explanation).not.toContain('their symbol or date can…
0034|     [90m   |[39m                                    [31m^[39m
0035|     [90m 90|[39m     [34mexpect[39m(record[33m.[39mexplanation)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'unreliable attribution'[39m)[33m;[39m
0036|     [90m 91|[39m   })[33m;[39m
0037| 
0038| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/10]⎯[22m[39m
0039| 
0040| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-01 reliably other-dated cash row described as attribution unknown[2m > [22mB: certain cash both days — neither finding may say the other-date row may involve its date
0041| [31m[1mAssertionError[22m: expected 'Every cash distribution record for 20…' not to contain 'may also involve 2026-03-10'[39m
0042| 
0043| Expected: [32m"may also involve 2026-03-10"[39m
0044| Received: [31m"Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown."[39m
0045| 
0046| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m109:38[22m[39m
0047|     [90m107|[39m         [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0048|     [90m108|[39m       expect(record.explanation).toContain(`Every cash distribution re…
0049|     [90m109|[39m       expect(record.explanation).not.toContain(`may also involve ${dat…
0050|     [90m   |[39m                                      [31m^[39m
0051|     [90m110|[39m       [34mexpect[39m(record[33m.[39mexplanation)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'attribution unknown'[39m)[33m;[39m
0052|     [90m111|[39m       [35mvoid[39m other[33m;[39m
0053| 
0054| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/10]⎯[22m[39m
0055| 
0056| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-02 joint-interval evidence renders unknown amounts as D=0[2m > [22mboth groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed
0057| [31m[1mAssertionError[22m: expected '2026-03-10: D=0, multiplier=1; 2026-0…' not to contain 'D=0'[39m
0058| 
0059| Expected: [32m"D=0"[39m
0060| Received: [31m"2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1"[39m
0061| 
0062| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m133:34[22m[39m
0063|     [90m131|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.INTERVAL_JOINT'[39m)[33m;[39m
0064|     [90m132|[39m     [35mif[39m (joint [33m!==[39m undefined) {
0065|     [90m133|[39m       [34mexpect[39m(joint[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'D=0'[39m)[33m;[39m
0066|     [90m   |[39m                                  [31m^[39m
0067|     [90m134|[39m       [34mexpect[39m(joint[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'multiplier=1'[39m)[33m;[39m
0068|     [90m135|[39m       [90m// The dropped rows that make the amounts unknown must be cited.[39m
0069| 
0070| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/10]⎯[22m[39m
0071| 
0072| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-02 joint-interval evidence renders unknown amounts as D=0[2m > [22mone group usable, one unknown: only the usable group may show a numeric D
0073| [31m[1mAssertionError[22m: expected '2026-03-10: D=2, multiplier=0.98; 202…' not to contain '2026-03-11: D=0'[39m
0074| 
0075| Expected: [32m"2026-03-1[7m1: D=0[27m"[39m
0076| Received: [31m"2026-03-1[7m0: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1[27m"[39m
0077| 
0078| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m156:34[22m[39m
0079|     [90m154|[39m     [35mif[39m (joint [33m!==[39m undefined) {
0080|     [90m155|[39m       [34mexpect[39m(joint[33m.[39mobserved)[33m.[39m[34mtoContain[39m([32m'2026-03-10: D=2'[39m)[33m;[39m
0081|     [90m156|[39m       [34mexpect[39m(joint[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'2026-03-11: D=0'[39m)[33m;[39m
0082|     [90m   |[39m                                  [31m^[39m
0083|     [90m157|[39m     }
0084|     [90m158|[39m   })[33m;[39m
0085| 
0086| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯[22m[39m
0087| 
0088| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-03 field-semantics contradiction evidence misattributed / from missing amounts[2m > [22mA: a positive group must not carry a negative-derivation contradiction
0089| [31m[1mAssertionError[22m: expected 'cashDividend=2, capitalGain=0, derive…' not to contain 'derivedOrdinary=2'[39m
0090| 
0091| Expected: [32m"derivedOrdinary=2"[39m
0092| Received: [31m"[7mcashDividend=2, capitalGain=0, [27mderivedOrdinary=2"[39m
0093| 
0094| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m182:42[22m[39m
0095|     [90m180|[39m       [90m// 2026-03-11 group that actually derives negative, with[39m
0096|     [90m181|[39m       [90m// that group's numbers.[39m
0097|     [90m182|[39m       expect(contradiction.observed).not.toContain('derivedOrdinary=2'…
0098|     [90m   |[39m                                          [31m^[39m
0099|     [90m183|[39m       expect(contradiction.rowRefs.some((r) => r.file === 'actions:act…
0100|     [90m184|[39m     }
0101| 
0102| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯[22m[39m
0103| 
0104| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-03 field-semantics contradiction evidence misattributed / from missing amounts[2m > [22mB: a dropped cash amount must not prove a semantics contradiction
0105| [31m[1mAssertionError[22m: expected { …(4) } to be undefined[39m
0106| 
0107| [32m- Expected:[39m
0108| undefined
0109| 
0110| [31m+ Received:[39m
0111| {
0112|   "explanation": "The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.",
0113|   "formulaId": "DIST.FIELD_SEMANTICS_CONTRADICTION",
0114|   "observed": "cashDividend=0, capitalGain=3, derivedOrdinary=-3",
0115|   "rowRefs": [
0116|     {
0117|       "file": "actions:actions.csv",
0118|       "row": 3,
0119|     },
0120|   ],
0121| }
0122| 
0123| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m211:27[22m[39m
0124|     [90m209|[39m     [90m// The cash total is unknown (its only record was dropped);[39m
0125|     [90m210|[39m     [90m// 0 - 3 = -3 must not be presented as a proven contradiction.[39m
0126|     [90m211|[39m     [34mexpect[39m(contradiction)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0127|     [90m   |[39m                           [31m^[39m
0128|     [90m212|[39m   })[33m;[39m
0129|     [90m213|[39m
0130| 
0131| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯[22m[39m
0132| 
0133| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-04 split unknown tier treats reliably off-date rows as event-date candidates[2m > [22mA1: symbol-unreliable split row reliably dated 03-09 must not be implied to be a 03-10 candidate
0134| [31m[1mAssertionError[22m: expected '{"id":"F-0001","category":"SPLIT","co…' to contain '2026-03-09'[39m
0135| 
0136| Expected: [32m"2026-03-09"[39m
0137| Received: [31m"{"id":"F-0001","category":"SPLIT","code":"SPLIT_LIKE_JUMP_NO_RECORD","status":"SUSPECTED_ANOMALY","severity":"MEDIUM","symbol":"X","eventDate":"2026-03-10","hypothesis":"X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one).","supportingEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.PRICE_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split."},{"formulaId":"SPLIT.HYPOTHESIS.VOLUME_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split."}],"counterEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN","observed":"split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:actions.csv:2)","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split."},{"formulaId":"SPLIT.DROPPED_ROWS","observed":"MISSING_SYMBOL at actions:actions.csv:2","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input."}],"alternatives":["A genuine market price shock can move the price by a split-like ratio.","A currency or unit change in the source data can mimic a split ratio.","A provider basis change (adjusted vs unadjusted history) can mimic a split ratio."],"missingEvidence":["Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:actions.csv:2).","1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete."]}"[39m
0138| 
0139| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m248:18[22m[39m
0140|     [90m246|[39m     [90m// event-date existence is undeterminable because of this row.[39m
0141|     [90m247|[39m     [35mconst[39m text [33m=[39m [33mJSON[39m[33m.[39m[34mstringify[39m(finding)[33m;[39m
0142|     [90m248|[39m     [34mexpect[39m(text)[33m.[39m[34mtoContain[39m([32m'2026-03-09'[39m)[33m;[39m
0143|     [90m   |[39m                  [31m^[39m
0144|     [90m249|[39m     expect(text).not.toContain('may include a split record for this sy…
0145|     [90m250|[39m     expect(finding.hypothesis).not.toContain('whether one exists canno…
0146| 
0147| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯[22m[39m
0148| 
0149| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-04 split unknown tier treats reliably off-date rows as event-date candidates[2m > [22mA2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability
0150| [31m[1mAssertionError[22m: expected '{"id":"F-0001","category":"SPLIT","co…' to contain '2026-03-09'[39m
0151| 
0152| Expected: [32m"2026-03-09"[39m
0153| Received: [31m"{"id":"F-0001","category":"SPLIT","code":"SPLIT_LIKE_JUMP_NO_RECORD","status":"SUSPECTED_ANOMALY","severity":"MEDIUM","symbol":"X","eventDate":"2026-03-10","hypothesis":"X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one).","supportingEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.PRICE_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split."},{"formulaId":"SPLIT.HYPOTHESIS.VOLUME_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split."}],"counterEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN","observed":"split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:actions.csv:2)","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split."},{"formulaId":"SPLIT.DROPPED_ROWS","observed":"UNKNOWN_ACTION_TYPE at actions:actions.csv:2","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input."}],"alternatives":["A genuine market price shock can move the price by a split-like ratio.","A currency or unit change in the source data can mimic a split ratio.","A provider basis change (adjusted vs unadjusted history) can mimic a split ratio."],"missingEvidence":["Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:actions.csv:2).","1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete."]}"[39m
0154| 
0155| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m263:18[22m[39m
0156|     [90m261|[39m     [35mconst[39m finding [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m![39m[33m;[39m
0157|     [90m262|[39m     [35mconst[39m text [33m=[39m [33mJSON[39m[33m.[39m[34mstringify[39m(finding)[33m;[39m
0158|     [90m263|[39m     [34mexpect[39m(text)[33m.[39m[34mtoContain[39m([32m'2026-03-09'[39m)[33m;[39m
0159|     [90m   |[39m                  [31m^[39m
0160|     [90m264|[39m     expect(text).not.toContain('may include a split record for this sy…
0161|     [90m265|[39m     expect(finding.hypothesis).not.toContain('whether one exists canno…
0162| 
0163| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯[22m[39m
0164| 
0165| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-04 split unknown tier treats reliably off-date rows as event-date candidates[2m > [22mB: event-date unattributable row — missing evidence must distinguish usable from existing
0166| [31m[1mAssertionError[22m: expected 'Whether a usable corporate action rec…' not to contain 'Whether a usable corporate action rec…'[39m
0167| 
0168| [32m- Expected[39m
0169| [31m+ Received[39m
0170| 
0171| [32m- Whether a usable corporate action record exists[39m
0172| [31m+ Whether a usable corporate action record exists[7m for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:actions.csv:2).[27m[39m
0173| [31m+ 1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete.[39m
0174| 
0175| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m280:25[22m[39m
0176|     [90m278|[39m     [90m// No usable record is a known fact; only the dropped row's[39m
0177|     [90m279|[39m     [90m// original existence is undeterminable.[39m
0178|     [90m280|[39m     expect(missing).not.toContain('Whether a usable corporate action r…
0179|     [90m   |[39m                         [31m^[39m
0180|     [90m281|[39m     [34mexpect[39m(missing)[33m.[39m[34mtoContain[39m([32m'cannot be determined'[39m)[33m;[39m
0181|     [90m282|[39m   })[33m;[39m
0182| 
0183| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯[22m[39m
0184| 
0185| [41m[1m FAIL [22m[49m evidence/review/repro-r6-astra.test.ts[2m > [22mJ-05 mixed-type citation wording labels the whole cited set unknown-type[2m > [22mthe unknown-type clause must be scoped to the type-unknown row only
0186| [31m[1mAssertionError[22m: expected 'No usable cash distribution record is…' not to contain 'the dropped action row(s) cited have …'[39m
0187| 
0188| Expected: [32m"the dropped action row(s) cited have unknown type"[39m
0189| Received: [31m"No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown."[39m
0190| 
0191| [36m [2m❯[22m evidence/review/repro-r6-astra.test.ts:[2m307:36[22m[39m
0192|     [90m305|[39m     [90m// describe the cited rows collectively as unknown-type[39m
0193|     [90m306|[39m     [90m// without scoping to row 2.[39m
0194|     [90m307|[39m     expect(record.explanation).not.toContain('the dropped action row(s…
0195|     [90m   |[39m                                    [31m^[39m
0196|     [90m308|[39m   })[33m;[39m
0197|     [90m309|[39m })[33m;[39m
0198| 
0199| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯[22m[39m
0200| 
0201| 
0202| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0203| [2m      Tests [22m [1m[31m10 failed[39m[22m[2m | [22m[1m[32m1 passed[39m[22m[90m (11)[39m
0204| [2m   Start at [22m 06:26:12
0205| [2m   Duration [22m 662ms[2m (transform 43%, tests 40%, import 14%, worker 4%)[22m
0206| 
````

## evidence/review/repro_r6_coordinator_run.txt
SHA-256: 1bd94ea5f99c42d456ca02c69f6596a5ad2d8abc2f23db043641b3b5b736597f
Bytes: 6659
Lines: 73

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r6[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r6-coordinator.test.ts [2m([22m[2m16 tests[22m[2m | [22m[31m2 failed[39m[2m)[22m[32m 297[2mms[22m[39m
0005|    [32m✓[39m R6-Q1 merged two-day jump with dropped split record at the second leg [2m(1)[22m
0006|      [32m✓[39m a split record dated at leg 2 must not be dismissed as unrelated to the combined jump[32m 33[2mms[22m[39m
0007|    [31m❯[39m R6-Q2 joint interval: other-date certain cash row wording [2m(2)[22m
0008| [31m     [31m×[31m a reliably other-dated cash row must not be described as unprovable attribution[39m[32m 19[2mms[22m[39m
0009| [31m     [31m×[31m certain branch: an other-date certain cash row must not be said to possibly involve this date[39m[32m 5[2mms[22m[39m
0010|    [32m✓[39m R6-Q3 off-date split row with unreliable symbol [2m(1)[22m
0011|      [32m✓[39m symbol-unreliable off-date split row forces unknown, never absent or off-date certainty[32m 20[2mms[22m[39m
0012|    [32m✓[39m R6-Q4 off-date split row for another symbol [2m(1)[22m
0013|      [32m✓[39m a reliably other-symbol split row does not touch the absent tier[32m 19[2mms[22m[39m
0014|    [32m✓[39m R6-Q5 ragged split row at the event date [2m(1)[22m
0015|      [32m✓[39m a ragged split-typed row at the event date proves neither existence nor absence[32m 27[2mms[22m[39m
0016|    [32m✓[39m R6-Q6 off-date split record at window boundaries [2m(2)[22m
0017|      [32m✓[39m records dated at the first pre-window date and last post-window date are off-date evidence[32m 26[2mms[22m[39m
0018|      [32m✓[39m a record dated one day before the full pre-window is outside and silent[32m 10[2mms[22m[39m
0019|    [32m✓[39m R6-Q7 session wording with cross-file row-number collision [2m(1)[22m
0020|      [32m✓[39m prices row 6 and intraday row 6 stay distinguishable in session evidence[32m 14[2mms[22m[39m
0021|    [32m✓[39m R6-Q8 usable cash record plus attribution-unreliable dropped cash row [2m(1)[22m
0022|      [32m✓[39m amounts are labelled usable-only and the dropped row is not asserted as a record for the date[32m 4[2mms[22m[39m
0023|    [32m✓[39m R6-Q9 usable split record plus same-date dropped split record [2m(1)[22m
0024|      [32m✓[39m the recorded check is downgraded and cites the dropped row with its identity[32m 15[2mms[22m[39m
0025|    [32m✓[39m R6-Q10 header structure rejection and the row limit [2m(2)[22m
0026|      [32m✓[39m under the limit: a missing required column reports the structure code and the full count[32m 2[2mms[22m[39m
0027|      [32m✓[39m past the limit: the limit rejection fires first; its cap must be disclosed[32m 46[2mms[22m[39m
0028|    [32m✓[39m R6-Q11 normal-file rowCount reconciliation [2m(1)[22m
0029|      [32m✓[39m parsed + dropped equals the manifest rowCount, blank lines excluded[32m 0[2mms[22m[39m
0030|    [32m✓[39m R6-Q12 determinism with fix-5 evidence text [2m(2)[22m
0031|      [32m✓[39m two runs over the same rich input serialize byte-identically[32m 50[2mms[22m[39m
0032|      [32m✓[39m core runAudit with an injected clock is byte-identical across runs[32m 1[2mms[22m[39m
0033| 
0034| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 2 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0035| 
0036| [41m[1m FAIL [22m[49m evidence/review/repro-r6-coordinator.test.ts[2m > [22mR6-Q2 joint interval: other-date certain cash row wording[2m > [22ma reliably other-dated cash row must not be described as unprovable attribution
0037| [31m[1mAssertionError[22m: expected 'No usable cash distribution record is…' not to contain 'their symbol or date cannot be proven'[39m
0038| 
0039| Expected: [32m"their symbol or date cannot be proven"[39m
0040| Received: [31m"No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown."[39m
0041| 
0042| [36m [2m❯[22m evidence/review/repro-r6-coordinator.test.ts:[2m147:36[22m[39m
0043|     [90m145|[39m     [90m// explanation must not claim its symbol or date cannot be[39m
0044|     [90m146|[39m     [90m// proven, nor that it may involve 2026-03-10.[39m
0045|     [90m147|[39m     expect(record.explanation).not.toContain('their symbol or date can…
0046|     [90m   |[39m                                    [31m^[39m
0047|     [90m148|[39m     expect(record.explanation).not.toContain('may also involve 2026-03…
0048|     [90m149|[39m   })[33m;[39m
0049| 
0050| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m
0051| 
0052| [41m[1m FAIL [22m[49m evidence/review/repro-r6-coordinator.test.ts[2m > [22mR6-Q2 joint interval: other-date certain cash row wording[2m > [22mcertain branch: an other-date certain cash row must not be said to possibly involve this date
0053| [31m[1mAssertionError[22m: expected 'Every cash distribution record for 20…' not to contain 'may also involve 2026-03-10'[39m
0054| 
0055| Expected: [32m"may also involve 2026-03-10"[39m
0056| Received: [31m"Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown."[39m
0057| 
0058| [36m [2m❯[22m evidence/review/repro-r6-coordinator.test.ts:[2m172:36[22m[39m
0059|     [90m170|[39m     [90m// cannot "also involve" 2026-03-10, and its belonging is not[39m
0060|     [90m171|[39m     [90m// unknown.[39m
0061|     [90m172|[39m     expect(record.explanation).not.toContain('may also involve 2026-03…
0062|     [90m   |[39m                                    [31m^[39m
0063|     [90m173|[39m     [34mexpect[39m(record[33m.[39mexplanation)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'attribution unknown'[39m)[33m;[39m
0064|     [90m174|[39m     [35mconst[39m missing [33m=[39m march10[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m'\n'[39m)[33m;[39m
0065| 
0066| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m
0067| 
0068| 
0069| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0070| [2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m14 passed[39m[22m[90m (16)[39m
0071| [2m   Start at [22m 06:26:19
0072| [2m   Duration [22m 710ms[2m (tests 73%, import 14%, transform 12%, worker 2%)[22m
0073| 
````

## evidence/review/repro_r7_astra_run.txt
SHA-256: 5a7f44d18192e0bffb4f595492eea631846b64ab64084d35d0150cb802397a87
Bytes: 22082
Lines: 251

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r7[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[33m 1139[2mms[22m[39m
0005|    [31m❯[39m R7 coordinator probes: complete-group qualifiers [2m(3)[22m
0006| [31m     [31m×[31m R7-C1 joint: complete 03-10 group is not described as possibly incomplete[39m[33m 426[2mms[22m[39m
0007| [31m     [31m×[31m R7-C2 single group: symbol-unreliable other-date row does not make ex-date amount unknown[39m[32m 107[2mms[22m[39m
0008| [31m     [31m×[31m R7-C5 return-of-capital note is scoped to rows that could add to this ex-date[39m[32m 183[2mms[22m[39m
0009|    [32m✓[39m R7 coordinator controls [2m(3)[22m
0010|      [32m✓[39m R7-C3 certain cash row dropped at split event date stays absent tier[32m 182[2mms[22m[39m
0011|      [32m✓[39m R7-C4 complete joint interval carries no dropped-row qualifiers[32m 117[2mms[22m[39m
0012|      [32m✓[39m R7-C6 incomplete group keeps its usable-only qualifier[32m 98[2mms[22m[39m
0013|  [31m❯[39m evidence/review/repro-r7-astra.test.ts [2m([22m[2m10 tests[22m[2m | [22m[31m9 failed[39m[2m)[22m[33m 1814[2mms[22m[39m
0014|    [31m❯[39m R7 Astra H-01 currency conflict [2m(1)[22m
0015| [31m     [31m×[31m cross-currency amounts do not prove a negative ordinary amount or numeric multipliers[39m[33m 583[2mms[22m[39m
0016|    [31m❯[39m R7 Astra H-02 negated theory in joint evidence [2m(1)[22m
0017| [31m     [31m×[31m a proven-negative group is not presented as a valid multiplier-1 event[39m[32m 100[2mms[22m[39m
0018|    [31m❯[39m R7 Astra H-03 dropped-split qualifier [2m(1)[22m
0019| [31m     [31m×[31m a dropped split row does not make cash amounts possibly incomplete[39m[33m 372[2mms[22m[39m
0020|    [31m❯[39m R7 Astra H-04 off-date unknown variant scope [2m(2)[22m
0021| [31m     [31m×[31m A1: observed scopes the unknown to symbol attribution, event date excluded[39m[32m 207[2mms[22m[39m
0022| [31m     [31m×[31m B: hypothesis does not call one off-date set the only dropped candidates[39m[32m 132[2mms[22m[39m
0023|    [31m❯[39m R7 Astra H-05 median-input claim [2m(2)[22m
0024| [31m     [31m×[31m a dropped action row does not make price/volume medians incomplete[39m[32m 97[2mms[22m[39m
0025|      [32m✓[39m control: a dropped price row in the window does support the median claim[32m 88[2mms[22m[39m
0026|    [31m❯[39m R7 Astra H-06 reliable ROC dropped row [2m(1)[22m
0027| [31m     [31m×[31m cash and capital-gain totals stay provable when only the ROC amount is missing[39m[32m 96[2mms[22m[39m
0028|    [31m❯[39m R7 Astra H-07/H-08 traceability and number agreement [2m(2)[22m
0029| [31m     [31m×[31m H-07: certain-branch attribution-unknown clause names its rows[39m[32m 89[2mms[22m[39m
0030| [31m     [31m×[31m H-08: two same-date other-date records are not described in the singular[39m[32m 22[2mms[22m[39m
0031| 
0032| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 12 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0033| 
0034| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-01 currency conflict[2m > [22mcross-currency amounts do not prove a negative ordinary amount or numeric multipliers
0035| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0036| 
0037| [32m- Expected[39m
0038| [31m+ Received[39m
0039| 
0040| [32m- false[39m
0041| [31m+ true[39m
0042| 
0043| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m101:75[22m[39m
0044|     [90m 99|[39m     [90m// Spec-correct: USD 2 minus EUR 3 proves nothing.[39m
0045|     [90m100|[39m     [34mexpect[39m(finding[33m.[39mcounterEvidence
0046|     [90m101|[39m       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION…
0047|     [90m   |[39m                                                                           [31m^[39m
0048|     [90m102|[39m     [34mexpect[39m([34mallText[39m(finding))[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'derivedOrdinary=-1'[39m)[33m;[39m
0049|     [90m103|[39m     [35mconst[39m joint [33m=[39m finding[33m.[39msupportingEvidence
0050| 
0051| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/12]⎯[22m[39m
0052| 
0053| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-02 negated theory in joint evidence[2m > [22ma proven-negative group is not presented as a valid multiplier-1 event
0054| [31m[1mAssertionError[22m: expected '2026-03-10: D=2, multiplier=0.98; 202…' not to contain '2026-03-11: D=0, multiplier=1'[39m
0055| 
0056| Expected: [32m"2026-03-11: D=0, multiplier=1"[39m
0057| Received: [31m"[7m2026-03-10: D=2, multiplier=0.98; [27m2026-03-11: D=0, multiplier=1"[39m
0058| 
0059| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m128:32[22m[39m
0060|     [90m126|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.INTERVAL_JOINT'[39m)[33m![39m[33m;[39m
0061|     [90m127|[39m     // Spec-correct: the negated group carries no valid theoretical mu…
0062|     [90m128|[39m     expect(joint.observed).not.toContain('2026-03-11: D=0, multiplier=…
0063|     [90m   |[39m                                [31m^[39m
0064|     [90m129|[39m     expect(joint.explanation).not.toContain('multiplied together and c…
0065|     [90m130|[39m   })[33m;[39m
0066| 
0067| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/12]⎯[22m[39m
0068| 
0069| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-03 dropped-split qualifier[2m > [22ma dropped split row does not make cash amounts possibly incomplete
0070| [31m[1mAssertionError[22m: expected 'X distribution ex-date 2026-03-10: ob…' not to contain 'dropped rows may add unknown amounts'[39m
0071| 
0072| Expected: [32m"dropped rows may add unknown amounts"[39m
0073| Received: [31m"[7mX distribution ex-date 2026-03-10: observed Adj Close multiplier 1, total-distribution expectation 0.98 (ordinary 2, capital gain 0, usable records only ([27mdropped rows may add unknown amounts[7m)).[27m"[39m
0074| 
0075| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m147:36[22m[39m
0076|     [90m145|[39m       [33m.[39m[34mfind[39m((f) [33m=>[39m f[33m.[39meventDate [33m===[39m [32m'2026-03-10'[39m)[33m![39m[33m;[39m
0077|     [90m146|[39m     [34mexpect[39m([34mallText[39m(finding))[33m.[39m[34mtoContain[39m([32m'the split factor is unknown'[39m)[33m;[39m
0078|     [90m147|[39m     expect(finding.hypothesis).not.toContain('dropped rows may add unk…
0079|     [90m   |[39m                                    [31m^[39m
0080|     [90m148|[39m     [35mconst[39m record [33m=[39m finding[33m.[39msupportingEvidence
0081|     [90m149|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0082| 
0083| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/12]⎯[22m[39m
0084| 
0085| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-04 off-date unknown variant scope[2m > [22mA1: observed scopes the unknown to symbol attribution, event date excluded
0086| [31m[1mAssertionError[22m: expected 'split record existence undetermined (…' not to contain 'split record existence undetermined'[39m
0087| 
0088| Expected: [32m"split record existence undetermined"[39m
0089| Received: [31m"split record existence undetermined[7m (dropped action rows: MISSING_SYMBOL at actions:actions.csv:2)[27m"[39m
0090| 
0091| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m169:34[22m[39m
0092|     [90m167|[39m     // Explanation correctly excludes the event date; observed must to…
0093|     [90m168|[39m     expect(unknown.explanation).toContain('excludes them as records fo…
0094|     [90m169|[39m     expect(unknown.observed).not.toContain('split record existence und…
0095|     [90m   |[39m                                  [31m^[39m
0096|     [90m170|[39m     expect(allText(finding)).not.toContain('falls in the judged window…
0097|     [90m171|[39m   })[33m;[39m
0098| 
0099| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/12]⎯[22m[39m
0100| 
0101| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-04 off-date unknown variant scope[2m > [22mB: hypothesis does not call one off-date set the only dropped candidates
0102| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'the only dropped candidate rows are r…'[39m
0103| 
0104| Expected: [32m"the only dropped candidate rows are reliably dated 2026-03-06"[39m
0105| Received: [31m"X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; the only dropped candidate rows are reliably dated 2026-03-06 (not the event date), so they cannot be split records for this date, but whether they all belong to this symbol cannot be determined."[39m
0106| 
0107| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m187:36[22m[39m
0108|     [90m185|[39m     [34mexpect[39m(finding[33m.[39mcounterEvidence
0109|     [90m186|[39m       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_…
0110|     [90m187|[39m     expect(finding.hypothesis).not.toContain('the only dropped candida…
0111|     [90m   |[39m                                    [31m^[39m
0112|     [90m188|[39m   })[33m;[39m
0113|     [90m189|[39m })[33m;[39m
0114| 
0115| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/12]⎯[22m[39m
0116| 
0117| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-05 median-input claim[2m > [22ma dropped action row does not make price/volume medians incomplete
0118| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'window medians were computed from inc…'[39m
0119| 
0120| [32m- Expected[39m
0121| [31m+ Received[39m
0122| 
0123| [32m- window medians were computed from incomplete input[39m
0124| [31m+ X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used.[39m
0125| [31m+ 2 The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.[39m
0126| [31m+ 2 The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.[39m
0127| [31m+ split action record provided but dropped (INVALID_SPLIT_RATIO at actions:actions.csv:2) A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.[39m
0128| [31m+ INVALID_SPLIT_RATIO at actions:actions.csv:2 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.[39m
0129| [31m+ A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:actions.csv:2); the record was provided but dropped before the audit, so its ratio is unknown.[39m
0130| [31m+ 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.[39m
0131| 
0132| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m203:34[22m[39m
0133|     [90m201|[39m       [33m.[39m[34mfind[39m((f) [33m=>[39m f[33m.[39meventDate [33m===[39m [32m'2026-03-10'[39m)[33m![39m[33m;[39m
0134|     [90m202|[39m     [34mexpect[39m([34mallText[39m(finding))[33m.[39m[34mtoContain[39m([32m'INVALID_SPLIT_RATIO'[39m)[33m;[39m
0135|     [90m203|[39m     expect(allText(finding)).not.toContain('window medians were comput…
0136|     [90m   |[39m                                  [31m^[39m
0137|     [90m204|[39m   })[33m;[39m
0138|     [90m205|[39m
0139| 
0140| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/12]⎯[22m[39m
0141| 
0142| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-06 reliable ROC dropped row[2m > [22mcash and capital-gain totals stay provable when only the ROC amount is missing
0143| [31m[1mAssertionError[22m: expected 'X distribution ex-date 2026-03-10: ob…' not to contain 'dropped rows leave the cash and capit…'[39m
0144| 
0145| [32m- Expected[39m
0146| [31m+ Received[39m
0147| 
0148| [32m- dropped rows leave the cash and capital-gain totals unknown[39m
0149| [31m+ X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary -1, capital gain 3, usable records only (dropped rows may add unknown amounts)).[39m
0150| [31m+ cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.[39m
0151| [31m+ 1 F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex.[39m
0152| [31m+ INVALID_CASH_AMOUNT at actions:actions.csv:4 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.[39m
0153| [31m+ 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash amounts for 2026-03-10 are unknown.[39m
0154| [31m+ Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.[39m
0155| 
0156| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m238:12[22m[39m
0157|     [90m236|[39m     [90m// Cash 2 and capital gain 3 are complete: derived -1 is proven.[39m
0158|     [90m237|[39m     [34mexpect[39m([34mallText[39m(finding))
0159|     [90m238|[39m       .not.toContain('dropped rows leave the cash and capital-gain tot…
0160|     [90m   |[39m            [31m^[39m
0161|     [90m239|[39m     [34mexpect[39m(finding[33m.[39mcounterEvidence
0162|     [90m240|[39m       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION…
0163| 
0164| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/12]⎯[22m[39m
0165| 
0166| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-07/H-08 traceability and number agreement[2m > [22mH-07: certain-branch attribution-unknown clause names its rows
0167| [31m[1mAssertionError[22m: expected 'Every cash distribution record for 20…' to contain 'attribution unknown (actions:actions.…'[39m
0168| 
0169| Expected: [32m"attribution unknown (actions:actions.csv:4)"[39m
0170| Received: [31m"Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. Additional dropped row(s) with unknown type (actions:actions.csv:3, actions:actions.csv:5) may also involve a cash distribution. All amounts are unknown."[39m
0171| 
0172| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m261:32[22m[39m
0173|     [90m259|[39m     [35mconst[39m record [33m=[39m finding[33m.[39msupportingEvidence
0174|     [90m260|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0175|     [90m261|[39m     expect(record.explanation).toContain('attribution unknown (actions…
0176|     [90m   |[39m                                [31m^[39m
0177|     [90m262|[39m   })[33m;[39m
0178|     [90m263|[39m
0179| 
0180| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/12]⎯[22m[39m
0181| 
0182| [41m[1m FAIL [22m[49m evidence/review/repro-r7-astra.test.ts[2m > [22mR7 Astra H-07/H-08 traceability and number agreement[2m > [22mH-08: two same-date other-date records are not described in the singular
0183| [31m[1mAssertionError[22m: expected 'Every cash distribution record for 20…' not to contain 'A dropped cash record dated 2026-03-1…'[39m
0184| 
0185| Expected: [32m"A dropped cash record dated 2026-03-11 (actions:actions.csv:3, actions:actions.csv:4) is proven"[39m
0186| Received: [31m"Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. A dropped cash record dated 2026-03-11 (actions:actions.csv:3, actions:actions.csv:4) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. All amounts are unknown."[39m
0187| 
0188| [36m [2m❯[22m evidence/review/repro-r7-astra.test.ts:[2m279:36[22m[39m
0189|     [90m277|[39m     [35mconst[39m record [33m=[39m finding[33m.[39msupportingEvidence
0190|     [90m278|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0191|     [90m279|[39m     expect(record.explanation).not.toContain('A dropped cash record da…
0192|     [90m   |[39m                                    [31m^[39m
0193|     [90m280|[39m   })[33m;[39m
0194|     [90m281|[39m })[33m;[39m
0195| 
0196| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/12]⎯[22m[39m
0197| 
0198| [41m[1m FAIL [22m[49m evidence/review/repro-r7-coordinator.test.ts[2m > [22mR7 coordinator probes: complete-group qualifiers[2m > [22mR7-C1 joint: complete 03-10 group is not described as possibly incomplete
0199| [31m[1mAssertionError[22m: expected 'cashDividend=2, ordinary=2, capitalGa…' not to contain 'dropped rows may add unknown amounts'[39m
0200| 
0201| Expected: [32m"dropped rows may add unknown amounts"[39m
0202| Received: [31m"[7mcashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; [27mdropped rows may add unknown amounts[7m)[27m"[39m
0203| 
0204| [36m [2m❯[22m evidence/review/repro-r7-coordinator.test.ts:[2m87:33[22m[39m
0205|     [90m 85|[39m     [35mconst[39m record [33m=[39m finding[33m.[39msupportingEvidence
0206|     [90m 86|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0207|     [90m 87|[39m     expect(record.observed).not.toContain('dropped rows may add unknow…
0208|     [90m   |[39m                                 [31m^[39m
0209|     [90m 88|[39m     expect(record.explanation).not.toContain('dropped rows may add unk…
0210|     [90m 89|[39m     [34mexpect[39m(finding[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m'\n'[39m))
0211| 
0212| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/12]⎯[22m[39m
0213| 
0214| [41m[1m FAIL [22m[49m evidence/review/repro-r7-coordinator.test.ts[2m > [22mR7 coordinator probes: complete-group qualifiers[2m > [22mR7-C2 single group: symbol-unreliable other-date row does not make ex-date amount unknown
0215| [31m[1mAssertionError[22m: expected '1 dropped action row(s) may fall in t…' not to contain 'any cash distribution amount for 2026…'[39m
0216| 
0217| Expected: [32m"any cash distribution amount for 2026-03-10 beyond the usable records is unknown"[39m
0218| Received: [31m"[7m1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the dropped cash-type record(s) reliably dated 2026-03-11 are not records for 2026-03-10, and whether they belong to this symbol is unknown; [27many cash distribution amount for 2026-03-10 beyond the usable records is unknown[7m.[27m"[39m
0219| 
0220| [36m [2m❯[22m evidence/review/repro-r7-coordinator.test.ts:[2m113:12[22m[39m
0221|     [90m111|[39m     [90m// amount beyond usable records is known to be none.[39m
0222|     [90m112|[39m     [34mexpect[39m(finding[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m'\n'[39m))
0223|     [90m113|[39m       .not.toContain('any cash distribution amount for 2026-03-10 beyo…
0224|     [90m   |[39m            [31m^[39m
0225|     [90m114|[39m     [35mconst[39m record [33m=[39m finding[33m.[39msupportingEvidence
0226|     [90m115|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0227| 
0228| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/12]⎯[22m[39m
0229| 
0230| [41m[1m FAIL [22m[49m evidence/review/repro-r7-coordinator.test.ts[2m > [22mR7 coordinator probes: complete-group qualifiers[2m > [22mR7-C5 return-of-capital note is scoped to rows that could add to this ex-date
0231| [31m[1mAssertionError[22m: expected 'The return of capital is reported sep…' not to contain 'dropped rows may add unknown amounts'[39m
0232| 
0233| Expected: [32m"dropped rows may add unknown amounts"[39m
0234| Received: [31m"[7mThe return of capital is reported separately and is not counted as an ordinary dividend in any multiplier interpretation. The amount sums only the usable records; [27mdropped rows may add unknown amounts[7m.[27m"[39m
0235| 
0236| [36m [2m❯[22m evidence/review/repro-r7-coordinator.test.ts:[2m137:33[22m[39m
0237|     [90m135|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.RETURN_OF_CAPITAL'[39m)[33m![39m[33m;[39m
0238|     [90m136|[39m     // The dropped 03-11 cash row cannot add return of capital to 03-1…
0239|     [90m137|[39m     expect(roc.explanation).not.toContain('dropped rows may add unknow…
0240|     [90m   |[39m                                 [31m^[39m
0241|     [90m138|[39m   })[33m;[39m
0242|     [90m139|[39m })[33m;[39m
0243| 
0244| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/12]⎯[22m[39m
0245| 
0246| 
0247| [2m Test Files [22m [1m[31m2 failed[39m[22m[90m (2)[39m
0248| [2m      Tests [22m [1m[31m12 failed[39m[22m[2m | [22m[1m[32m4 passed[39m[22m[90m (16)[39m
0249| [2m   Start at [22m 06:58:11
0250| [2m   Duration [22m 7.35s[2m (transform 42%, tests 36%, import 18%, worker 4%)[22m
0251| 
````

## evidence/review/repro_r7_coordinator_run.txt
SHA-256: 407e5a70783421af8b4d6b73ff158118ea0c59af3fac982eca60a59cbd946fe3
Bytes: 5860
Lines: 69

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r7[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[32m 84[2mms[22m[39m
0005|    [31m❯[39m R7 coordinator probes: complete-group qualifiers [2m(3)[22m
0006| [31m     [31m×[31m R7-C1 joint: complete 03-10 group is not described as possibly incomplete[39m[32m 34[2mms[22m[39m
0007| [31m     [31m×[31m R7-C2 single group: symbol-unreliable other-date row does not make ex-date amount unknown[39m[32m 9[2mms[22m[39m
0008| [31m     [31m×[31m R7-C5 return-of-capital note is scoped to rows that could add to this ex-date[39m[32m 6[2mms[22m[39m
0009|    [32m✓[39m R7 coordinator controls [2m(3)[22m
0010|      [32m✓[39m R7-C3 certain cash row dropped at split event date stays absent tier[32m 15[2mms[22m[39m
0011|      [32m✓[39m R7-C4 complete joint interval carries no dropped-row qualifiers[32m 13[2mms[22m[39m
0012|      [32m✓[39m R7-C6 incomplete group keeps its usable-only qualifier[32m 5[2mms[22m[39m
0013| 
0014| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 3 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0015| 
0016| [41m[1m FAIL [22m[49m evidence/review/repro-r7-coordinator.test.ts[2m > [22mR7 coordinator probes: complete-group qualifiers[2m > [22mR7-C1 joint: complete 03-10 group is not described as possibly incomplete
0017| [31m[1mAssertionError[22m: expected 'cashDividend=2, ordinary=2, capitalGa…' not to contain 'dropped rows may add unknown amounts'[39m
0018| 
0019| Expected: [32m"dropped rows may add unknown amounts"[39m
0020| Received: [31m"[7mcashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; [27mdropped rows may add unknown amounts[7m)[27m"[39m
0021| 
0022| [36m [2m❯[22m evidence/review/repro-r7-coordinator.test.ts:[2m87:33[22m[39m
0023|     [90m 85|[39m     [35mconst[39m record [33m=[39m finding[33m.[39msupportingEvidence
0024|     [90m 86|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0025|     [90m 87|[39m     expect(record.observed).not.toContain('dropped rows may add unknow…
0026|     [90m   |[39m                                 [31m^[39m
0027|     [90m 88|[39m     expect(record.explanation).not.toContain('dropped rows may add unk…
0028|     [90m 89|[39m     [34mexpect[39m(finding[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m'\n'[39m))
0029| 
0030| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯[22m[39m
0031| 
0032| [41m[1m FAIL [22m[49m evidence/review/repro-r7-coordinator.test.ts[2m > [22mR7 coordinator probes: complete-group qualifiers[2m > [22mR7-C2 single group: symbol-unreliable other-date row does not make ex-date amount unknown
0033| [31m[1mAssertionError[22m: expected '1 dropped action row(s) may fall in t…' not to contain 'any cash distribution amount for 2026…'[39m
0034| 
0035| Expected: [32m"any cash distribution amount for 2026-03-10 beyond the usable records is unknown"[39m
0036| Received: [31m"[7m1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the dropped cash-type record(s) reliably dated 2026-03-11 are not records for 2026-03-10, and whether they belong to this symbol is unknown; [27many cash distribution amount for 2026-03-10 beyond the usable records is unknown[7m.[27m"[39m
0037| 
0038| [36m [2m❯[22m evidence/review/repro-r7-coordinator.test.ts:[2m113:12[22m[39m
0039|     [90m111|[39m     [90m// amount beyond usable records is known to be none.[39m
0040|     [90m112|[39m     [34mexpect[39m(finding[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m'\n'[39m))
0041|     [90m113|[39m       .not.toContain('any cash distribution amount for 2026-03-10 beyo…
0042|     [90m   |[39m            [31m^[39m
0043|     [90m114|[39m     [35mconst[39m record [33m=[39m finding[33m.[39msupportingEvidence
0044|     [90m115|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.ACTION_RECORD'[39m)[33m![39m[33m;[39m
0045| 
0046| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯[22m[39m
0047| 
0048| [41m[1m FAIL [22m[49m evidence/review/repro-r7-coordinator.test.ts[2m > [22mR7 coordinator probes: complete-group qualifiers[2m > [22mR7-C5 return-of-capital note is scoped to rows that could add to this ex-date
0049| [31m[1mAssertionError[22m: expected 'The return of capital is reported sep…' not to contain 'dropped rows may add unknown amounts'[39m
0050| 
0051| Expected: [32m"dropped rows may add unknown amounts"[39m
0052| Received: [31m"[7mThe return of capital is reported separately and is not counted as an ordinary dividend in any multiplier interpretation. The amount sums only the usable records; [27mdropped rows may add unknown amounts[7m.[27m"[39m
0053| 
0054| [36m [2m❯[22m evidence/review/repro-r7-coordinator.test.ts:[2m137:33[22m[39m
0055|     [90m135|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.RETURN_OF_CAPITAL'[39m)[33m![39m[33m;[39m
0056|     [90m136|[39m     // The dropped 03-11 cash row cannot add return of capital to 03-1…
0057|     [90m137|[39m     expect(roc.explanation).not.toContain('dropped rows may add unknow…
0058|     [90m   |[39m                                 [31m^[39m
0059|     [90m138|[39m   })[33m;[39m
0060|     [90m139|[39m })[33m;[39m
0061| 
0062| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯[22m[39m
0063| 
0064| 
0065| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0066| [2m      Tests [22m [1m[31m3 failed[39m[22m[2m | [22m[1m[32m3 passed[39m[22m[90m (6)[39m
0067| [2m   Start at [22m 06:50:50
0068| [2m   Duration [22m 594ms[2m (tests 36%, transform 35%, import 19%, worker 10%)[22m
0069| 
````

## evidence/review/repro_r8_astra_run.txt
SHA-256: d70b0e84cc2b46ef8b7d0cb942d9a71fa59a83567beda8c9238705c864695e74
Bytes: 15798
Lines: 200

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r8[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r8-astra.test.ts [2m([22m[2m10 tests[22m[2m | [22m[31m9 failed[39m[2m)[22m[32m 60[2mms[22m[39m
0005|    [31m❯[39m R8 Astra G-01 unstated currency in deterministic formulas [2m(3)[22m
0006| [31m     [31m×[31m unstated cash 2 minus EUR capital gain 3 proves no contradiction[39m[32m 25[2mms[22m[39m
0007| [31m     [31m×[31m unstated cash 2 with EUR capital gain 1 does not yield CONSISTENT[39m[32m 5[2mms[22m[39m
0008| [31m     [31m×[31m unstated cash 4 with EUR capital gain 1 does not yield CONFIRMED[39m[32m 2[2mms[22m[39m
0009|    [31m❯[39m R8 Astra G-02 category totals summed across currencies [2m(2)[22m
0010| [31m     [31m×[31m USD 2 + EUR 3 cash is not presented as a single definite total 5[39m[32m 2[2mms[22m[39m
0011| [31m     [31m×[31m USD 2 + EUR 3 ROC is not presented as a single definite total 5[39m[32m 2[2mms[22m[39m
0012|    [31m❯[39m R8 Astra G-03 core API missing amount zero-substituted [2m(1)[22m
0013| [31m     [31m×[31m a usable cash record without an amount is not presented as cashDividend=0, ordinary=-3[39m[32m 1[2mms[22m[39m
0014|    [31m❯[39m R8 Astra G-04 core interpretations expose unprovable distributionAmount [2m(1)[22m
0015| [31m     [31m×[31m a dropped cash row leaves interpretation amounts undefined, not usable subtotals[39m[32m 3[2mms[22m[39m
0016|    [31m❯[39m R8 Astra G-05 unknown-type dropped row and split stripping [2m(1)[22m
0017| [31m     [31m×[31m a possibly-split dropped row leaves the stripped multiplier unknown[39m[32m 10[2mms[22m[39m
0018|    [32m✓[39m R8 Astra G-06 zero-group definition (program behaviour) [2m(1)[22m
0019|      [32m✓[39m cash = capital gain gives ordinary=0 but TOTAL D = cash, not D=0[32m 3[2mms[22m[39m
0020|    [31m❯[39m R8 Astra G-07 singular/plural in dropped-row templates [2m(1)[22m
0021| [31m     [31m×[31m one dropped row is not described with mixed singular/plural verbs[39m[32m 5[2mms[22m[39m
0022| 
0023| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 9 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0024| 
0025| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-01 unstated currency in deterministic formulas[2m > [22munstated cash 2 minus EUR capital gain 3 proves no contradiction
0026| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0027| 
0028| [32m- Expected[39m
0029| [31m+ Received[39m
0030| 
0031| [32m- false[39m
0032| [31m+ true[39m
0033| 
0034| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m82:75[22m[39m
0035|     [90m 80|[39m     [35mconst[39m finding [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'DISTRIBUTION'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m![39m[33m;[39m
0036|     [90m 81|[39m     [34mexpect[39m(finding[33m.[39mcounterEvidence
0037|     [90m 82|[39m       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION…
0038|     [90m   |[39m                                                                           [31m^[39m
0039|     [90m 83|[39m     [34mexpect[39m([34mallText[39m(finding))[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'derivedOrdinary=-1'[39m)[33m;[39m
0040|     [90m 84|[39m   })[33m;[39m
0041| 
0042| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/9]⎯[22m[39m
0043| 
0044| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-01 unstated currency in deterministic formulas[2m > [22munstated cash 2 with EUR capital gain 1 does not yield CONSISTENT
0045| [31m[1mAssertionError[22m: expected 'CONSISTENT' to be 'INDETERMINATE' // Object.is equality[39m
0046| 
0047| Expected: [32m"INDETERMINATE"[39m
0048| Received: [31m"CONSISTENT"[39m
0049| 
0050| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m99:28[22m[39m
0051|     [90m 97|[39m     [90m// Without a proven common currency basis the 0.98 match[39m
0052|     [90m 98|[39m     [90m// proves nothing; the conclusion must stay indeterminate.[39m
0053|     [90m 99|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0054|     [90m   |[39m                            [31m^[39m
0055|     [90m100|[39m   })[33m;[39m
0056|     [90m101|[39m
0057| 
0058| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/9]⎯[22m[39m
0059| 
0060| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-01 unstated currency in deterministic formulas[2m > [22munstated cash 4 with EUR capital gain 1 does not yield CONFIRMED
0061| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' to be 'INDETERMINATE' // Object.is equality[39m
0062| 
0063| Expected: [32m"INDETERMINATE"[39m
0064| Received: [31m"CONFIRMED_INCONSISTENCY"[39m
0065| 
0066| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m113:28[22m[39m
0067|     [90m111|[39m     ][33m,[39m [33mINCLUDES[39m)[33m;[39m
0068|     [90m112|[39m     [35mconst[39m finding [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'DISTRIBUTION'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m![39m[33m;[39m
0069|     [90m113|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0070|     [90m   |[39m                            [31m^[39m
0071|     [90m114|[39m   })[33m;[39m
0072|     [90m115|[39m })[33m;[39m
0073| 
0074| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/9]⎯[22m[39m
0075| 
0076| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-02 category totals summed across currencies[2m > [22mUSD 2 + EUR 3 cash is not presented as a single definite total 5
0077| [31m[1mAssertionError[22m: expected 'cashDividend=5, ordinary=not computab…' not to contain 'cashDividend=5'[39m
0078| 
0079| Expected: [32m"cashDividend=5"[39m
0080| Received: [31m"cashDividend=5[7m, ordinary=not computable (conflicting currencies), capitalGain=1, returnOfCapital=0, unknown=0[27m"[39m
0081| 
0082| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m131:33[22m[39m
0083|     [90m129|[39m     [35mconst[39m finding [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'DISTRIBUTION'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m![39m[33m;[39m
0084|     [90m130|[39m     const record = finding.supportingEvidence.find((e) => e.formulaId …
0085|     [90m131|[39m     [34mexpect[39m(record[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'cashDividend=5'[39m)[33m;[39m
0086|     [90m   |[39m                                 [31m^[39m
0087|     [90m132|[39m   })[33m;[39m
0088|     [90m133|[39m
0089| 
0090| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/9]⎯[22m[39m
0091| 
0092| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-02 category totals summed across currencies[2m > [22mUSD 2 + EUR 3 ROC is not presented as a single definite total 5
0093| [31m[1mAssertionError[22m: expected '5' not to be '5' // Object.is equality[39m
0094| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m147:30[22m[39m
0095|     [90m145|[39m     [35mconst[39m finding [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'DISTRIBUTION'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m![39m[33m;[39m
0096|     [90m146|[39m     const roc = finding.supportingEvidence.find((e) => e.formulaId ===…
0097|     [90m147|[39m     [34mexpect[39m(roc[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'5'[39m)[33m;[39m
0098|     [90m   |[39m                              [31m^[39m
0099|     [90m148|[39m   })[33m;[39m
0100|     [90m149|[39m })[33m;[39m
0101| 
0102| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/9]⎯[22m[39m
0103| 
0104| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-03 core API missing amount zero-substituted[2m > [22ma usable cash record without an amount is not presented as cashDividend=0, ordinary=-3
0105| [31m[1mAssertionError[22m: expected 'cashDividend=0, ordinary=-3, capitalG…' not to contain 'cashDividend=0'[39m
0106| 
0107| Expected: [32m"cashDividend=0"[39m
0108| Received: [31m"cashDividend=0[7m, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0[27m"[39m
0109| 
0110| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m179:33[22m[39m
0111|     [90m177|[39m     [35mconst[39m check [33m=[39m checks[[34m0[39m][33m![39m[33m;[39m
0112|     [90m178|[39m     const record = check.supportingEvidence.find((e) => e.formulaId ==…
0113|     [90m179|[39m     [34mexpect[39m(record[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'cashDividend=0'[39m)[33m;[39m
0114|     [90m   |[39m                                 [31m^[39m
0115|     [90m180|[39m     [34mexpect[39m(record[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'ordinary=-3'[39m)[33m;[39m
0116|     [90m181|[39m   })[33m;[39m
0117| 
0118| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/9]⎯[22m[39m
0119| 
0120| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-04 core interpretations expose unprovable distributionAmount[2m > [22ma dropped cash row leaves interpretation amounts undefined, not usable subtotals
0121| [31m[1mAssertionError[22m: expected 1 to be undefined[39m
0122| 
0123| [32m- Expected:[39m
0124| undefined
0125| 
0126| [31m+ Received:[39m
0127| Decimal {
0128|   "constructor": [Function Decimal],
0129|   "d": [
0130|     1,
0131|   ],
0132|   "e": 0,
0133|   "s": 1,
0134| }
0135| 
0136| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m198:49[22m[39m
0137|     [90m196|[39m     [35mconst[39m check [33m=[39m checks[[34m0[39m][33m![39m[33m;[39m
0138|     [90m197|[39m     [35mfor[39m ([35mconst[39m interpretation [35mof[39m check[33m.[39minterpretations) {
0139|     [90m198|[39m       [34mexpect[39m(interpretation[33m.[39mdistributionAmount)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0140|     [90m   |[39m                                                 [31m^[39m
0141|     [90m199|[39m     }
0142|     [90m200|[39m   })[33m;[39m
0143| 
0144| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯[22m[39m
0145| 
0146| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-05 unknown-type dropped row and split stripping[2m > [22ma possibly-split dropped row leaves the stripped multiplier unknown
0147| [31m[1mAssertionError[22m: expected 'X distribution ex-date 2026-03-10: ob…' not to contain 'after stripping the in-interval split…'[39m
0148| 
0149| [32m- Expected[39m
0150| [31m+ Received[39m
0151| 
0152| [32m- after stripping the in-interval split factor 1.96[39m
0153| [31m+ X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98, distribution multiplier after stripping the in-interval split factor 1.96 (ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)).[39m
0154| [31m+ cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains. The ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.[39m
0155| [31m+ 0.98 F_prev = AdjClose/Close = 0.98 and F_ex = 1, so m_observed = F_prev/F_ex.[39m
0156| [31m+ 1.96 Split(s) in the observation interval contribute a factor of 1/2 to m_observed; stripping it gives m_dist = m_observed × 2 = 1.96.[39m
0157| [31m+ UNKNOWN_ACTION_TYPE at actions:actions.csv:3 1 dropped action row(s) falls in the interval and were dropped during parsing or validation, so the total distribution amount across the observation interval is unknown and the interval comparison cannot be completed.[39m
0158| [31m+ 1 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE); whether the unknown-type rows (actions:actions.csv:3) involve a cash distribution for 2026-03-10 is unknown.[39m
0159| [31m+ Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash and capital-gain totals are unknown because dropped rows may add to the cash and capital-gain totals.[39m
0160| 
0161| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m218:34[22m[39m
0162|     [90m216|[39m     [90m// The mistyped row may be a further split record, so the[39m
0163|     [90m217|[39m     [90m// known 2:1 factor is not provably the complete factor.[39m
0164|     [90m218|[39m     expect(allText(finding)).not.toContain('after stripping the in-int…
0165|     [90m   |[39m                                  [31m^[39m
0166|     [90m219|[39m     [35mconst[39m stripped [33m=[39m finding[33m.[39msupportingEvidence
0167|     [90m220|[39m       [33m.[39m[34mfind[39m((e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'DIST.SPLIT_FACTOR_STRIPPED'[39m)[33m;[39m
0168| 
0169| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯[22m[39m
0170| 
0171| [41m[1m FAIL [22m[49m evidence/review/repro-r8-astra.test.ts[2m > [22mR8 Astra G-07 singular/plural in dropped-row templates[2m > [22mone dropped row is not described with mixed singular/plural verbs
0172| [31m[1mAssertionError[22m: expected 'X distribution ex-date 2026-03-10: ob…' not to contain 'row(s) falls in the interval and were…'[39m
0173| 
0174| [32m- Expected[39m
0175| [31m+ Received[39m
0176| 
0177| [32m- [7mrow(s) falls [27min the [7minterval and were dropped[27m[39m
0178| [31m+ X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)).[39m
0179| [31m+ [7mcashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains. The ordinary amount is derived by subtract[27min[7mg[27m the [7mcapital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.[27m[39m
0180| [31m+ 0.98 F_prev = AdjClose/Close = 0.98 and F_ex = 1, so m_observed = F_prev/F_ex.[39m
0181| [31m+ INVALID_NUMBER at actions:actions.csv:3 1 dropped action row(s) falls in the interval and were dropped during parsing or validation, so the total distribution amount across the observation interval is unknown and the interval comparison cannot be completed.[39m
0182| [31m+ 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-10 are unknown.[39m
0183| [31m+ Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash total is unknown because dropped rows may add to the cash total.[39m
0184| 
0185| [36m [2m❯[22m evidence/review/repro-r8-astra.test.ts:[2m264:34[22m[39m
0186|     [90m262|[39m     ][33m,[39m [33mINCLUDES[39m)[33m;[39m
0187|     [90m263|[39m     [35mconst[39m finding [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'DISTRIBUTION'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m![39m[33m;[39m
0188|     [90m264|[39m     expect(allText(finding)).not.toContain('row(s) falls in the interv…
0189|     [90m   |[39m                                  [31m^[39m
0190|     [90m265|[39m   })[33m;[39m
0191|     [90m266|[39m })[33m;[39m
0192| 
0193| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯[22m[39m
0194| 
0195| 
0196| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0197| [2m      Tests [22m [1m[31m9 failed[39m[22m[2m | [22m[1m[32m1 passed[39m[22m[90m (10)[39m
0198| [2m   Start at [22m 07:36:46
0199| [2m   Duration [22m 717ms[2m (transform 58%, tests 20%, import 17%, worker 4%)[22m
0200| 
````

## evidence/review/repro_r8_coordinator_run.txt
SHA-256: 88692496d68ec22a7787c50d092aba1e9956f1ae9cfc01bc7ca947e2b6c631dd
Bytes: 2881
Lines: 41

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r8[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r8-coordinator.test.ts [2m([22m[2m8 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[32m 94[2mms[22m[39m
0005|    [31m❯[39m R8 coordinator probes [2m(8)[22m
0006|      [32m✓[39m C1 missing-amount cash row: presented totals carry an incompleteness qualifier[32m 33[2mms[22m[39m
0007| [31m     [31m×[31m C2 unstated cash currency vs stated EUR capital gain and USD price: no proven contradiction[39m[32m 18[2mms[22m[39m
0008|      [32m✓[39m C3 internally comparable EUR group vs USD price: contradiction is provable, joint D unknown[32m 8[2mms[22m[39m
0009|      [32m✓[39m C4 ROC-only incompleteness in a joint group keeps numeric D and names other amounts unknown[32m 8[2mms[22m[39m
0010|      [32m✓[39m C5 dropped price row older than the median window does not make medians incomplete[32m 10[2mms[22m[39m
0011|      [32m✓[39m C6 dropped price row inside the median window does make medians incomplete (control)[32m 5[2mms[22m[39m
0012|      [32m✓[39m C7 off-date unknown variant with a usable event-date cash record still proves no event-date split record[32m 4[2mms[22m[39m
0013|      [32m✓[39m C8 unknown-type dropped row makes every category unknown but keeps per-category naming complete[32m 4[2mms[22m[39m
0014| 
0015| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0016| 
0017| [41m[1m FAIL [22m[49m evidence/review/repro-r8-coordinator.test.ts[2m > [22mR8 coordinator probes[2m > [22mC2 unstated cash currency vs stated EUR capital gain and USD price: no proven contradiction
0018| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0019| 
0020| [32m- Expected[39m
0021| [31m+ Received[39m
0022| 
0023| [32m- false[39m
0024| [31m+ true[39m
0025| 
0026| [36m [2m❯[22m evidence/review/repro-r8-coordinator.test.ts:[2m106:75[22m[39m
0027|     [90m104|[39m     [90m// capital gain from it proves no negative ordinary amount.[39m
0028|     [90m105|[39m     [34mexpect[39m(finding[33m.[39mcounterEvidence
0029|     [90m106|[39m       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION…
0030|     [90m   |[39m                                                                           [31m^[39m
0031|     [90m107|[39m     [34mexpect[39m([34mallText[39m(finding))[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'derivedOrdinary=-1'[39m)[33m;[39m
0032|     [90m108|[39m   })[33m;[39m
0033| 
0034| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0035| 
0036| 
0037| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0038| [2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m7 passed[39m[22m[90m (8)[39m
0039| [2m   Start at [22m 07:31:32
0040| [2m   Duration [22m 991ms[2m (transform 76%, tests 15%, import 8%, worker 1%)[22m
0041| 
````

## evidence/review/repro_r9_coordinator_run.txt
SHA-256: 1ee87555f104d7790c74312ddc8f4315ca6f399768c4c68ea2d7024608f3f976
Bytes: 13345
Lines: 168

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r9[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r9-coordinator.test.ts [2m([22m[2m14 tests[22m[2m | [22m[31m8 failed[39m[2m)[22m[33m 620[2mms[22m[39m
0005|    [31m❯[39m R9 coordinator repro: candidate defects (failure = defect reproduced) [2m(8)[22m
0006| [31m     [31m×[31m F-01 merged-jump interior price row with undeclared currency gates the hypothesis[39m[32m 216[2mms[22m[39m
0007| [31m     [31m×[31m F-01b merged-jump interior price row in USD gates the hypothesis[39m[32m 93[2mms[22m[39m
0008| [31m     [31m×[31m F-02 an undeclared-currency ROC row does not void the TOTAL amount (no dependency)[39m[32m 12[2mms[22m[39m
0009| [31m     [31m×[31m F-02b an undeclared-currency unknown-distribution row does not void the TOTAL amount[39m[32m 7[2mms[22m[39m
0010| [31m     [31m×[31m F-03 a zero capital-gain amount is currency-invariant for subtraction[39m[32m 61[2mms[22m[39m
0011| [31m     [31m×[31m F-04 the all-undeclared common-basis assumption is disclosed in the report[39m[32m 16[2mms[22m[39m
0012| [31m     [31m×[31m F-05 a single dropped intraday row uses singular wording in session evidence[39m[32m 7[2mms[22m[39m
0013| [31m     [31m×[31m F-06 an unproven-currency hypothesis does not presuppose a suspected split[39m[32m 178[2mms[22m[39m
0014|    [32m✓[39m R9 coordinator controls (expected to pass) [2m(6)[22m
0015|      [32m✓[39m C1 undeclared prices gate the comparison but keep the internal subtraction[32m 12[2mms[22m[39m
0016|      [32m✓[39m C2 internally comparable EUR amounts vs USD prices prove the contradiction only[32m 2[2mms[22m[39m
0017|      [32m✓[39m C3 a symbol-unreliable row reliably dated in-interval retains this-date amounts[32m 4[2mms[22m[39m
0018|      [32m✓[39m C4 serialization is byte-identical across runs with mixed-currency breakdowns[32m 2[2mms[22m[39m
0019|      [32m✓[39m C5 a reliable cash dropped row does not make the stripped factor unknown[32m 1[2mms[22m[39m
0020|      [32m✓[39m C6 a missing ROC amount retains the TOTAL amount but withholds the multiplier[32m 6[2mms[22m[39m
0021| 
0022| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 8 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0023| 
0024| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-01 merged-jump interior price row with undeclared currency gates the hypothesis
0025| [31m[1mAssertionError[22m: expected 'SUSPECTED_ANOMALY' to be 'INDETERMINATE' // Object.is equality[39m
0026| 
0027| Expected: [32m"INDETERMINATE"[39m
0028| Received: [31m"SUSPECTED_ANOMALY"[39m
0029| 
0030| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m75:28[22m[39m
0031|     [90m 73|[39m     [35mconst[39m report [33m=[39m [35mawait[39m [34mworkerReport[39m(prices[33m,[39m [])[33m;[39m
0032|     [90m 74|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0033|     [90m 75|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0034|     [90m   |[39m                            [31m^[39m
0035|     [90m 76|[39m     [34mexpect[39m(finding[33m.[39mcode)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0036|     [90m 77|[39m     const all = [...finding.supportingEvidence, ...finding.counterEvid…
0037| 
0038| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/8]⎯[22m[39m
0039| 
0040| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-01b merged-jump interior price row in USD gates the hypothesis
0041| [31m[1mTypeError[22m: Cannot read properties of undefined (reading 'status')[39m
0042| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m88:20[22m[39m
0043|     [90m 86|[39m     [35mconst[39m report [33m=[39m [35mawait[39m [34mworkerReport[39m(prices[33m,[39m [])[33m;[39m
0044|     [90m 87|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0045|     [90m 88|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0046|     [90m   |[39m                    [31m^[39m
0047|     [90m 89|[39m     [34mexpect[39m(finding[33m.[39mcode)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0048|     [90m 90|[39m     const all = [...finding.supportingEvidence, ...finding.counterEvid…
0049| 
0050| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/8]⎯[22m[39m
0051| 
0052| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-02 an undeclared-currency ROC row does not void the TOTAL amount (no dependency)
0053| [31m[1mAssertionError[22m: expected undefined to be '2' // Object.is equality[39m
0054| 
0055| [32m- Expected:[39m
0056| "2"
0057| 
0058| [31m+ Received:[39m
0059| undefined
0060| 
0061| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m99:50[22m[39m
0062|     [90m 97|[39m     ][33m,[39m [33mCONFIG[39m)[[34m0[39m][33m![39m[33m;[39m
0063|     [90m 98|[39m     const total = check.interpretations.find((i) => i.kind === 'TOTAL'…
0064|     [90m 99|[39m     [34mexpect[39m(total[33m.[39mdistributionAmount[33m?.[39m[34mtoString[39m())[33m.[39m[34mtoBe[39m([32m'2'[39m)[33m;[39m
0065|     [90m   |[39m                                                  [31m^[39m
0066|     [90m100|[39m     expect(check.categoryPresentations.returnOfCapital).toBe('undeclar…
0067|     [90m101|[39m   })[33m;[39m
0068| 
0069| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/8]⎯[22m[39m
0070| 
0071| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-02b an undeclared-currency unknown-distribution row does not void the TOTAL amount
0072| [31m[1mAssertionError[22m: expected undefined to be '2' // Object.is equality[39m
0073| 
0074| [32m- Expected:[39m
0075| "2"
0076| 
0077| [31m+ Received:[39m
0078| undefined
0079| 
0080| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m108:50[22m[39m
0081|     [90m106|[39m     ][33m,[39m [33mCONFIG[39m)[[34m0[39m][33m![39m[33m;[39m
0082|     [90m107|[39m     const total = check.interpretations.find((i) => i.kind === 'TOTAL'…
0083|     [90m108|[39m     [34mexpect[39m(total[33m.[39mdistributionAmount[33m?.[39m[34mtoString[39m())[33m.[39m[34mtoBe[39m([32m'2'[39m)[33m;[39m
0084|     [90m   |[39m                                                  [31m^[39m
0085|     [90m109|[39m     const counted = check.interpretations.find((i) => i.kind === 'UNKN…
0086|     [90m110|[39m     [34mexpect[39m(counted[33m.[39mdistributionAmount)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0087| 
0088| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/8]⎯[22m[39m
0089| 
0090| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-03 a zero capital-gain amount is currency-invariant for subtraction
0091| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0092| 
0093| [32m- Expected[39m
0094| [31m+ Received[39m
0095| 
0096| [32m- true[39m
0097| [31m+ false[39m
0098| 
0099| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m117:38[22m[39m
0100|     [90m115|[39m       action('cash_dividend', 2, 2), action('capital_gain_distribution…
0101|     [90m116|[39m     ][33m,[39m [33mCONFIG[39m)[[34m0[39m][33m![39m[33m;[39m
0102|     [90m117|[39m     [34mexpect[39m(check[33m.[39mordinaryComputable)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0103|     [90m   |[39m                                      [31m^[39m
0104|     [90m118|[39m     [34mexpect[39m(check[33m.[39mordinaryAmount[33m.[39m[34mtoString[39m())[33m.[39m[34mtoBe[39m([32m'2'[39m)[33m;[39m
0105|     [90m119|[39m   })[33m;[39m
0106| 
0107| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/8]⎯[22m[39m
0108| 
0109| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-04 the all-undeclared common-basis assumption is disclosed in the report
0110| [31m[1mAssertionError[22m: expected 'Session labels are taken as given in …' to match /undeclared currenc|common.*currency …/i[39m
0111| 
0112| [32m- Expected:[39m
0113| /undeclared currenc|common.*currency basis|currency.*assum/i
0114| 
0115| [31m+ Received:[39m
0116| "Session labels are taken as given in the input and are never inferred. Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split. Distribution multiplier matching uses a fixed 0.1% relative tolerance. Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified. No external data is fetched; the audit uses only the supplied files. Raw input data is not modified; the report only describes the supplied rows. No intraday file was provided; session checks could not be performed. The distribution inputs and semantics declarations are complete."
0117| 
0118| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m133:24[22m[39m
0119|     [90m131|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0120|     [90m132|[39m     const disclosure = [...report.limitations, ...finding.missingEvide…
0121|     [90m133|[39m     expect(disclosure).toMatch(/undeclared currenc|common.*currency ba…
0122|     [90m   |[39m                        [31m^[39m
0123|     [90m134|[39m   })[33m;[39m
0124|     [90m135|[39m
0125| 
0126| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/8]⎯[22m[39m
0127| 
0128| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-05 a single dropped intraday row uses singular wording in session evidence
0129| [31m[1mAssertionError[22m: expected 'open=101, high=103, low=100, close=10…' not to match /1 (dropped )?intraday row\(s\)[^.]*we…/[39m
0130| 
0131| [32m- Expected:[39m
0132| /1 (dropped )?intraday row\(s\)[^.]*were dropped/
0133| 
0134| [31m+ Received:[39m
0135| "open=101, high=103, low=100, close=102, volume=50000 The regular-only aggregation of the labelled regular bars. open=100, high=103, low=99, close=102, volume=50000 The daily bar the session aggregations are compared against. INVALID_NUMBER at intraday:intraday.csv:3 1 intraday row(s) for this session date were dropped during parsing or validation (for example a missing session label) (intraday:intraday.csv:3), so the surviving bars cannot verify the regular-session reconstruction. open, low The daily bar matches neither the regular-only nor the all-session aggregation; differing fields: open, low.1 intraday row(s) for this session date were dropped before the audit (INVALID_NUMBER) (intraday:intraday.csv:3); their session labels and values are unavailable."
0136| 
0137| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m155:22[22m[39m
0138|     [90m153|[39m     const text = [...check.supportingEvidence, ...check.counterEvidenc…
0139|     [90m154|[39m       .map((e) => `${e.observed} ${e.explanation}`).join(' ') + check.…
0140|     [90m155|[39m     expect(text).not.toMatch(/1 (dropped )?intraday row\(s\)[^.]*were …
0141|     [90m   |[39m                      [31m^[39m
0142|     [90m156|[39m     expect(text).not.toMatch(/1 (dropped )?daily price row\(s\)[^.]*we…
0143|     [90m157|[39m   })[33m;[39m
0144| 
0145| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/8]⎯[22m[39m
0146| 
0147| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-06 an unproven-currency hypothesis does not presuppose a suspected split
0148| [31m[1mAssertionError[22m: expected 'A corporate action record for the sus…' not to contain 'suspected split'[39m
0149| 
0150| Expected: [32m"suspected split"[39m
0151| Received: [31m"A corporate action record for the suspected split is missing. The window price currency basis is unproven for prices:prices.csv:3 (undeclared), so the median close ratio cannot be judged."[39m
0152| 
0153| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m168:51[22m[39m
0154|     [90m166|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0155|     [90m167|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0156|     [90m168|[39m     expect(finding.missingEvidence.join(' ')).not.toContain('suspected…
0157|     [90m   |[39m                                                   [31m^[39m
0158|     [90m169|[39m   })[33m;[39m
0159|     [90m170|[39m })[33m;[39m
0160| 
0161| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/8]⎯[22m[39m
0162| 
0163| 
0164| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0165| [2m      Tests [22m [1m[31m8 failed[39m[22m[2m | [22m[1m[32m6 passed[39m[22m[90m (14)[39m
0166| [2m   Start at [22m 08:08:00
0167| [2m   Duration [22m 3.80s[2m (transform 48%, tests 28%, import 24%)[22m
0168| 
````

## evidence/review/repro_run_r1.txt (part 1/2)
SHA-256: 06f6553711877c5b726051c4ddc7d81574094cd0a51756176d301b3676de42d2
Bytes: 46769
Lines: 637
Part: 1/2, lines 1-110

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t013[39m
0003| 
0004| [90mstdout[2m | evidence/review/repro-r04-r08-r10-r17-sessions.test.ts[2m > [22m[2mR-04 missing session label row is dropped before session check[2m > [22m[2msession is not consistent when a same-day bar has no label
0005| [22m[39mR-04 SESSION CONSISTENT 
0006| R-04 VALIDATION CONFIRMED_INCONSISTENCY SESSION_LABEL_MISSING
0007| 
0008| [90mstdout[2m | evidence/review/repro-r04-r08-r10-r17-sessions.test.ts[2m > [22m[2mR-08 UNKNOWN price/volume bases still yield session CONSISTENT[2m > [22m[2mdefault UNKNOWN config keeps the session conclusion conditional
0009| [22m[39mR-08 session=CONSISTENT
0010| 
0011| [90mstdout[2m | evidence/review/repro-r04-r08-r10-r17-sessions.test.ts[2m > [22m[2mR-10 sub-millisecond timestamps lose ordering precision[2m > [22m[2mearlier sub-ms bar provides the open
0012| [22m[39mR-10 Date.parse .0001=1773144000000 .0002=1773144000000
0013| R-10 conclusion=CONFIRMED_INCONSISTENCY open=110 close=100
0014| 
0015| [90mstdout[2m | evidence/review/repro-r11-r12-r14-traceability.test.ts[2m > [22m[2mR-11 identical file names make RowRefs ambiguous[2m > [22m[2mevery row ref resolves to exactly one manifest hash
0016| [22m[39mR-11 manifest=["prices:same.csv:f542c359","actions:same.csv:a59aafb6"]
0017| R-11 refs=["SPLIT.ACTION_RECORD same.csv:2","SPLIT.PRICE_FACTOR same.csv:2","SPLIT.PRICE_FACTOR same.csv:3","SPLIT.VOLUME_FACTOR same.csv:2","SPLIT.VOLUME_FACTOR same.csv:3","SPLIT.COUNTER_EVIDENCE_SCAN same.csv:2"]
0018| 
0019| [90mstdout[2m | evidence/review/repro-r04-r08-r10-r17-sessions.test.ts[2m > [22m[2mR-17 session evidence text contradicts the comparison result[2m > [22m[2mall-aggregate evidence does not claim regular differs when both match
0020| [22m[39mR-17 conclusion=CONSISTENT regularMatches=true allMatches=true text=The all-session aggregation matches the daily bar, while the regular-only aggregation differs.
0021| 
0022|  [31m❯[39m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m | [22m[31m4 failed[39m[2m)[22m[32m 99[2mms[22m[39m
0023|    [31m❯[39m R-04 missing session label row is dropped before session check [2m(1)[22m
0024| [31m     [31m×[31m session is not consistent when a same-day bar has no label[39m[32m 24[2mms[22m[39m
0025|    [31m❯[39m R-08 UNKNOWN price/volume bases still yield session CONSISTENT [2m(1)[22m
0026| [31m     [31m×[31m default UNKNOWN config keeps the session conclusion conditional[39m[32m 5[2mms[22m[39m
0027|    [31m❯[39m R-10 sub-millisecond timestamps lose ordering precision [2m(1)[22m
0028| [31m     [31m×[31m earlier sub-ms bar provides the open[39m[32m 59[2mms[22m[39m
0029|    [31m❯[39m R-17 session evidence text contradicts the comparison result [2m(1)[22m
0030| [31m     [31m×[31m all-aggregate evidence does not claim regular differs when both match[39m[32m 7[2mms[22m[39m
0031| [90mstdout[2m | evidence/review/repro-r11-r12-r14-traceability.test.ts[2m > [22m[2mR-12 session finding omits daily and unknown-bar row refs[2m > [22m[2mindeterminate session evidence cites the daily row and the unknown bar
0032| [22m[39mR-12 status=INDETERMINATE refs=["intraday.csv:2","intraday.csv:2"]
0033| 
0034| [90mstdout[2m | evidence/review/repro-r11-r12-r14-traceability.test.ts[2m > [22m[2mR-14 input-insufficiency errors become confirmed inconsistencies[2m > [22m[2ma missing session label alone does not confirm an inconsistency
0035| [22m[39mR-14 summary={"CONFIRMED_INCONSISTENCY":1,"SUSPECTED_ANOMALY":0,"CONSISTENT":1,"INDETERMINATE":0}
0036| R-14 SESSION_LABEL_MISSING CONFIRMED_INCONSISTENCY
0037| 
0038| [90mstdout[2m | evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22m[2mR-02 split and cash distribution on the same ex-date[2m > [22m[2mcombined split+dividend factor 0.49 is not a confirmed inconsistency
0039| [22m[39mR-02 SPLIT CONSISTENT 
0040| R-02 DISTRIBUTION CONFIRMED_INCONSISTENCY 
0041| 
0042| [90mstdout[2m | evidence/review/repro-r11-r12-r14-traceability.test.ts[2m > [22m[2mR-14 input-insufficiency errors become confirmed inconsistencies[2m > [22m[2man oversized-file error is indeterminate, not a formula violation
0043| [22m[39mR-14 FILE_TOO_LARGE status=CONFIRMED_INCONSISTENCY
0044| 
0045|  [31m❯[39m evidence/review/repro-r11-r12-r14-traceability.test.ts [2m([22m[2m4 tests[22m[2m | [22m[31m4 failed[39m[2m)[22m[32m 206[2mms[22m[39m
0046|    [31m❯[39m R-11 identical file names make RowRefs ambiguous [2m(1)[22m
0047| [31m     [31m×[31m every row ref resolves to exactly one manifest hash[39m[32m 110[2mms[22m[39m
0048|    [31m❯[39m R-12 session finding omits daily and unknown-bar row refs [2m(1)[22m
0049| [31m     [31m×[31m indeterminate session evidence cites the daily row and the unknown bar[39m[32m 13[2mms[22m[39m
0050|    [31m❯[39m R-14 input-insufficiency errors become confirmed inconsistencies [2m(2)[22m
0051| [31m     [31m×[31m a missing session label alone does not confirm an inconsistency[39m[32m 69[2mms[22m[39m
0052| [31m     [31m×[31m an oversized-file error is indeterminate, not a formula violation[39m[32m 9[2mms[22m[39m
0053| [90mstdout[2m | evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22m[2mR-03 two ex-dates reuse one observation interval[2m > [22m[2mtwo weekend distributions of 2 are not both consistent on one 0.98 move
0054| [22m[39mR-03 exDate=2026-03-07 mObserved=0.98 cumulative=0.98 conclusion=CONSISTENT
0055| R-03 exDate=2026-03-08 mObserved=0.98 cumulative=0.9604 conclusion=CONSISTENT
0056| 
0057| [90mstdout[2m | evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22m[2mR-05 same-day distribution with a missing amount[2m > [22m[2mdistribution stays indeterminate when a same-day amount is missing
0058| [22m[39mR-05 DISTRIBUTION CONSISTENT 
0059| R-05 VALIDATION CONFIRMED_INCONSISTENCY MISSING_ACTION_FIELD
0060| 
0061| [90mstdout[2m | evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22m[2mR-06 INCLUDES_CAPITAL_GAINS source field counted once[2m > [22m[2mcorrect total-once factor 0.958 is consistent
0062| [22m[39mR-06a mObserved=0.958 conclusion=CONFIRMED_INCONSISTENCY code=CAPITAL_GAIN_NOT_ADJUSTED
0063| 
0064| [90mstdout[2m | evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22m[2mR-06 INCLUDES_CAPITAL_GAINS source field counted once[2m > [22m[2mdouble-counted factor 0.928 is a confirmed double count
0065| [22m[39mR-06b mObserved=0.928 conclusion=CONSISTENT code=
0066| 
0067| [90mstdout[2m | evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22m[2mR-09 UNKNOWN price basis still yields distribution CONSISTENT[2m > [22m[2munknown price basis keeps the distribution conclusion conditional
0068| [22m[39mR-09 conclusion=CONSISTENT
0069| 
0070| [90mstdout[2m | evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22m[2mR-16 cumulative theoretical chain restarts after a gap[2m > [22m[2ma broken cumulative chain stays uncomputable
0071| [22m[39mR-16 cumulativeObserved=undefined cumulativeTheoretical=0.98
0072| 
0073|  [31m❯[39m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts [2m([22m[2m7 tests[22m[2m | [22m[31m7 failed[39m[2m)[22m[32m 273[2mms[22m[39m
0074|    [31m❯[39m R-02 split and cash distribution on the same ex-date [2m(1)[22m
0075| [31m     [31m×[31m combined split+dividend factor 0.49 is not a confirmed inconsistency[39m[32m 174[2mms[22m[39m
0076|    [31m❯[39m R-03 two ex-dates reuse one observation interval [2m(1)[22m
0077| [31m     [31m×[31m two weekend distributions of 2 are not both consistent on one 0.98 move[39m[32m 6[2mms[22m[39m
0078|    [31m❯[39m R-05 same-day distribution with a missing amount [2m(1)[22m
0079| [31m     [31m×[31m distribution stays indeterminate when a same-day amount is missing[39m[32m 7[2mms[22m[39m
0080|    [31m❯[39m R-06 INCLUDES_CAPITAL_GAINS source field counted once [2m(2)[22m
0081| [31m     [31m×[31m correct total-once factor 0.958 is consistent[39m[32m 3[2mms[22m[39m
0082| [31m     [31m×[31m double-counted factor 0.928 is a confirmed double count[39m[32m 5[2mms[22m[39m
0083|    [31m❯[39m R-09 UNKNOWN price basis still yields distribution CONSISTENT [2m(1)[22m
0084| [31m     [31m×[31m unknown price basis keeps the distribution conclusion conditional[39m[32m 61[2mms[22m[39m
0085|    [31m❯[39m R-16 cumulative theoretical chain restarts after a gap [2m(1)[22m
0086| [31m     [31m×[31m a broken cumulative chain stays uncomputable[39m[32m 7[2mms[22m[39m
0087| [90mstdout[2m | evidence/review/repro-r01-r13-r15-splits.test.ts[2m > [22m[2mR-01 adjacent splits contaminate median windows[2m > [22m[2mtwo correct consecutive 2:1 splits produce no confirmed inconsistency
0088| [22m[39mR-01 2026-03-11 CONFIRMED_INCONSISTENCY SPLIT_FACTOR_MISMATCH :: X declares a 2:1 split effective 2026-03-11; the window-median close ratio is 2.666666666666666666666666667 (single-day ratio 2).
0089| R-01 2026-03-12 CONFIRMED_INCONSISTENCY SPLIT_FACTOR_MISMATCH :: X declares a 2:1 split effective 2026-03-12; the window-median close ratio is 3 (single-day ratio 2).
0090| 
0091| [90mstdout[2m | evidence/review/repro-r01-r13-r15-splits.test.ts[2m > [22m[2mR-15 non-trading-day split exDate is replaced in the finding[2m > [22m[2mfinding eventDate keeps the declared exDate 2026-03-07
0092| [22m[39mR-15 eventDate=2026-03-09 :: X declares a 2:1 split effective 2026-03-09; the window-median close ratio is 2 (single-day ratio 2).
0093| 
0094| [90mstdout[2m | evidence/review/repro-r01-r13-r15-splits.test.ts[2m > [22m[2mR-13 UNKNOWN bases drop price row references from split evidence[2m > [22m[2mobserved ratio evidence cites the price rows it was computed from
0095| [22m[39mR-13 status=INDETERMINATE refs=["actions.csv:2","actions.csv:2"] :: X declares a 2:1 split effective 2026-03-09; the window-median close ratio is 2 (single-day ratio 2).
0096| 
0097|  [31m❯[39m evidence/review/repro-r01-r13-r15-splits.test.ts [2m([22m[2m3 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[33m 428[2mms[22m[39m
0098|    [31m❯[39m R-01 adjacent splits contaminate median windows [2m(1)[22m
0099| [31m     [31m×[31m two correct consecutive 2:1 splits produce no confirmed inconsistency[39m[33m 352[2mms[22m[39m
0100|    [31m❯[39m R-15 non-trading-day split exDate is replaced in the finding [2m(1)[22m
0101| [31m     [31m×[31m finding eventDate keeps the declared exDate 2026-03-07[39m[32m 55[2mms[22m[39m
0102|    [31m❯[39m R-13 UNKNOWN bases drop price row references from split evidence [2m(1)[22m
0103| [31m     [31m×[31m observed ratio evidence cites the price rows it was computed from[39m[32m 17[2mms[22m[39m
0104| [90mstdout[2m | evidence/review/repro-r22-r23-r24-input.test.ts[2m > [22m[2mR-22 unmapped optional field is still auto-matched[2m > [22m[2ma field the user unmapped contributes no values
0105| [22m[39mR-22 rows=2 adjClose=98 issues=[]
0106| 
0107| [90mstdout[2m | evidence/review/repro-r22-r23-r24-input.test.ts[2m > [22m[2mR-23 header preview disagrees with the real parser[2m > [22m[2mpreview keeps a quoted comma header as one column
0108| [22m[39mR-23 preview=["symbol","date","open","high","low","Closing","Price","volume"] parserHeader=["symbol","date","open","high","low","Closing, Price","volume"]
0109| 
0110| [90mstdout[2m | evidence/review/repro-r22-r23-r24-input.test.ts[2m > [22m[2mR-24 invalid first row occupies the dedupe key[2m > [22m[2mthe valid second row for the same symbol+date survives validation
````

