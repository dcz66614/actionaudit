## evidence/review/gates_round13.txt (part 2/2)
SHA-256: f03fae855173260ed60c0be6d7b567db8d61ab74b13fbed649743aabe2aa39b3
Bytes: 14946
Lines: 206
Part: 2/2, lines 132-206

````text
0132| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 4.24 on 2026-03-11, a window-median ratio of 4 (window 2026-03-06 to 2026-03-14; candidate 4:1, window-median volume ratio 1) with no split action record. Dropped price data dated 2026-03-10 (prices:prices.csv:6) falls between the previous surviving row and 2026-03-11, so the first day of the move cannot be proven.
0133| 
0134| [90mstdout[2m | tests/unit/repro-r12-astra.test.ts[2m > [22m[2munscored leg
0135| [22m[39mSUSPECTED_ANOMALY X close moved by a close ratio of 0.9090909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11, a combined window ratio of 4 (window 2026-03-06 to 2026-03-14; candidate 4:1, window-median volume ratio 1) with no split action record.
0136| 
0137| [90mstdout[2m | tests/unit/repro-r12-astra.test.ts[2m > [22m[2mthree dates and leg observations
0138| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10, by a further split-like ratio of 2 on 2026-03-11, and by a further split-like ratio of 2.5 on 2026-03-12, a combined window ratio of 10 (window 2026-03-06 to 2026-03-15; candidate 10:1, window-median volume ratio 1) with no split action record.
0139| 
0140|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 11075[2mms[22m[39m
0141|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0142|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 10401[2mms[22m[39m
0143| [90mstdout[2m | tests/unit/repro-r12-astra.test.ts[2m > [22m[2mconflict first gap gates both legs
0144| [22m[39mINDETERMINATE For X on 2026-03-10, the close ratio across the window cannot be judged as split-like because the price currency basis is unproven. The event is reported with no split action record. The move is first observed on trading day 2026-03-11; the audit dropped price data dated in between, so the first day of the move cannot be proven.
0145| 
0146|  [32m✓[39m tests/unit/repro-r12-astra.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 799[2mms[22m[39m
0147|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 397[2mms[22m[39m
0148|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 324[2mms[22m[39m
0149|  [32m✓[39m tests/unit/repro-r6-coordinator.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 497[2mms[22m[39m
0150|  [32m✓[39m tests/unit/repro-r6-astra.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 507[2mms[22m[39m
0151|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 678[2mms[22m[39m
0152|  [32m✓[39m tests/unit/repro-r5-astra.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 398[2mms[22m[39m
0153|  [32m✓[39m tests/unit/repro-r10-coordinator.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 383[2mms[22m[39m
0154|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 681[2mms[22m[39m
0155|    [32m✓[39m prices parsing [2m(12)[22m
0156|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 530[2mms[22m[39m
0157|  [32m✓[39m tests/unit/repro-r11-coordinator.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 669[2mms[22m[39m
0158|  [32m✓[39m tests/unit/repro-r12-coordinator.test.ts [2m([22m[2m26 tests[22m[2m)[22m[33m 744[2mms[22m[39m
0159|  [32m✓[39m tests/unit/repro-r7-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 586[2mms[22m[39m
0160|  [32m✓[39m tests/unit/fix4-regressions.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 678[2mms[22m[39m
0161|  [32m✓[39m tests/unit/fix9-regressions.test.ts [2m([22m[2m27 tests[22m[2m)[22m[33m 481[2mms[22m[39m
0162|  [32m✓[39m tests/unit/fix8-regressions.test.ts [2m([22m[2m33 tests[22m[2m)[22m[33m 409[2mms[22m[39m
0163|  [32m✓[39m tests/unit/repro-r3-coordinator.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 435[2mms[22m[39m
0164|  [32m✓[39m tests/unit/fix10-regressions.test.ts [2m([22m[2m25 tests[22m[2m)[22m[33m 473[2mms[22m[39m
0165|  [32m✓[39m tests/unit/repro-r11-astra.test.ts [2m([22m[2m12 tests[22m[2m)[22m[33m 401[2mms[22m[39m
0166|  [32m✓[39m tests/unit/fix6-regressions.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 605[2mms[22m[39m
0167|  [32m✓[39m tests/unit/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 414[2mms[22m[39m
0168|  [32m✓[39m tests/unit/fix7-regressions.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 406[2mms[22m[39m
0169|  [32m✓[39m tests/unit/repro-r01-r13-r15-splits.test.ts [2m([22m[2m3 tests[22m[2m)[22m[33m 396[2mms[22m[39m
0170|  [32m✓[39m tests/unit/repro-r2-dropped.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 395[2mms[22m[39m
0171|  [32m✓[39m tests/unit/repro-r3-astra.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 402[2mms[22m[39m
0172|  [32m✓[39m tests/unit/repro-r9-coordinator.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 306[2mms[22m[39m
0173|  [32m✓[39m tests/unit/repro-r11-r12-r14-traceability.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 173[2mms[22m[39m
0174|  [32m✓[39m tests/unit/repro-r8-coordinator.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 402[2mms[22m[39m
0175|  [32m✓[39m tests/unit/fix12-regressions.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 311[2mms[22m[39m
0176|  [32m✓[39m tests/unit/fix11-regressions.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 205[2mms[22m[39m
0177|  [32m✓[39m tests/unit/repro-r02-r03-r05-r06-distributions.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 114[2mms[22m[39m
0178|  [32m✓[39m tests/unit/repro-export-matrix.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 113[2mms[22m[39m
0179|  [32m✓[39m tests/unit/fix3-regressions.test.ts [2m([22m[2m11 tests[22m[2m)[22m[32m 110[2mms[22m[39m
0180|  [32m✓[39m tests/unit/repro-hypothesis-duplicates.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 114[2mms[22m[39m
0181|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 183[2mms[22m[39m
0182|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 73[2mms[22m[39m
0183|  [32m✓[39m tests/unit/repro-r8-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 43[2mms[22m[39m
0184|  [32m✓[39m tests/unit/repro-r2-status.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 115[2mms[22m[39m
0185|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 36[2mms[22m[39m
0186|  [32m✓[39m tests/unit/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 88[2mms[22m[39m
0187|  [32m✓[39m tests/unit/repro-r2-csv.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 106[2mms[22m[39m
0188|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 80[2mms[22m[39m
0189|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 78[2mms[22m[39m
0190|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 80[2mms[22m[39m
0191|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 103[2mms[22m[39m
0192|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 53[2mms[22m[39m
0193|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 51[2mms[22m[39m
0194|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 29[2mms[22m[39m
0195|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 8[2mms[22m[39m
0196|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 6[2mms[22m[39m
0197|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0198| 
0199| [2m Test Files [22m [1m[32m58 passed[39m[22m[90m (58)[39m
0200| [2m      Tests [22m [1m[32m684 passed[39m[22m[90m (684)[39m
0201| [2m   Start at [22m 10:15:52
0202| [2m   Duration [22m 29.53s[2m (tests 81%, import 13%, transform 4%, worker 2%)[22m
0203| 
0204| [2m    Isolate [22m [33m58 workers spawned[39m[2m · ~577ms startup each (spawn + environment, per file)[22m
0205| [2m            [22m [2mat least ~10.57s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0206| 
````

## evidence/review/gates_round14.txt
SHA-256: c77a8103426bb0174ba39514d435ea86c3c36d33f515578ef8b6a7b5a0b901e7
Bytes: 3697
Lines: 82

````text
0001| 
0002| > actionaudit@0.1.0 typecheck
0003| > tsc --noEmit
0004| 
0005| typecheck EXIT=0
0006| 
0007| [2m    Isolate [22m [33m61 workers spawned[39m[2m · ~580ms startup each (spawn + environment, per file)[22m
0008| [2m            [22m [2mat least ~11.21s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0009| 
0010| build EXIT=0
0011| 
0012| > actionaudit@0.1.0 verify:fixtures
0013| > node scripts/verify-fixtures.mjs
0014| 
0015| PASS AA-01 fixture.json id
0016| PASS AA-01 fixture.json config complete
0017| PASS AA-01 fixture.json expectedStatus in four states
0018| PASS AA-01 fixture.json derivation present
0019| PASS AA-01 expected.json == oracle (field for field)
0020| PASS AA-02 fixture.json id
0021| PASS AA-02 fixture.json config complete
0022| PASS AA-02 fixture.json expectedStatus in four states
0023| PASS AA-02 fixture.json derivation present
0024| PASS AA-02 expected.json == oracle (field for field)
0025| PASS AA-03 fixture.json id
0026| PASS AA-03 fixture.json config complete
0027| PASS AA-03 fixture.json expectedStatus in four states
0028| PASS AA-03 fixture.json derivation present
0029| PASS AA-03 expected.json == oracle (field for field)
0030| PASS AA-04 fixture.json id
0031| PASS AA-04 fixture.json config complete
0032| PASS AA-04 fixture.json expectedStatus in four states
0033| PASS AA-04 fixture.json derivation present
0034| PASS AA-04 expected.json == oracle (field for field)
0035| PASS AA-05 fixture.json id
0036| PASS AA-05 fixture.json config complete
0037| PASS AA-05 fixture.json expectedStatus in four states
0038| PASS AA-05 fixture.json derivation present
0039| PASS AA-05 expected.json == oracle (field for field)
0040| PASS AA-06 fixture.json id
0041| PASS AA-06 fixture.json config complete
0042| PASS AA-06 fixture.json expectedStatus in four states
0043| PASS AA-06 fixture.json derivation present
0044| PASS AA-06 expected.json == oracle (field for field)
0045| PASS AA-07 fixture.json id
0046| PASS AA-07 fixture.json config complete
0047| PASS AA-07 fixture.json expectedStatus in four states
0048| PASS AA-07 fixture.json derivation present
0049| PASS AA-07 expected.json == oracle (field for field)
0050| PASS AA-08 fixture.json id
0051| PASS AA-08 fixture.json config complete
0052| PASS AA-08 fixture.json expectedStatus in four states
0053| PASS AA-08 fixture.json derivation present
0054| PASS AA-08 expected.json == oracle (field for field)
0055| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0056| PASS audit.ts rawDataModified literal false
0057| PASS types.ts rawDataModified: false type literal
0058| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0059| PASS types.ts LIMITS maxSymbols 20
0060| PASS types.ts LIMITS maxPriceRows 100000
0061| PASS types.ts LIMITS maxActionRows 10000
0062| PASS types.ts LIMITS maxIntradayRows 250000
0063| PASS types.ts LIMITS maxFileBytes 25 MiB
0064| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0065| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0066| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0067| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0068| verify:fixtures OK (all checks passed)
0069| verify:fixtures EXIT=0
0070| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0071| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0072| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0073| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0074| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0075| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0076| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0077| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0078| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0079| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0080| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0081| verify-privacy OK (no storage/telemetry literals)
0082| privacy EXIT=0
````

## evidence/review/gates_round2.txt
SHA-256: 7011ac947cc3b926055f46e083ba144c62bfae066905ee1e818d918d9637fcb3
Bytes: 2670
Lines: 46

````text
0001| == typecheck ==
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck EXIT=0
0007| == test ==
0008|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 93[2mms[22m[39m
0009|  [32m✓[39m tests/unit/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 163[2mms[22m[39m
0010|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 23[2mms[22m[39m
0011|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 74[2mms[22m[39m
0012|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 74[2mms[22m[39m
0013|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 98[2mms[22m[39m
0014|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 87[2mms[22m[39m
0015|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 57[2mms[22m[39m
0016|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 74[2mms[22m[39m
0017|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 48[2mms[22m[39m
0018|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 19[2mms[22m[39m
0019| 
0020| [2m Test Files [22m [1m[32m26 passed[39m[22m[90m (26)[39m
0021| [2m      Tests [22m [1m[32m224 passed[39m[22m[90m (224)[39m
0022| [2m   Start at [22m 04:16:52
0023| [2m   Duration [22m 16.82s[2m (tests 77%, transform 12%, import 9%, worker 1%)[22m
0024| 
0025| [2m    Isolate [22m [33m26 workers spawned[39m[2m · ~615ms startup each (spawn + environment, per file)[22m
0026| [2m            [22m [2mat least ~4.71s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0027| 
0028| == build ==
0029| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0030| dist/assets/audit.worker-DCs3jMkF.js   96.58 kB
0031| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0032| dist/assets/index-D7hQkSGj.js         298.34 kB │ gzip: 96.91 kB
0033| ✓ built in 3.93s
0034| build EXIT=0
0035| == verify:fixtures ==
0036| PASS types.ts LIMITS maxSymbols 20
0037| PASS types.ts LIMITS maxPriceRows 100000
0038| PASS types.ts LIMITS maxActionRows 10000
0039| PASS types.ts LIMITS maxIntradayRows 250000
0040| PASS types.ts LIMITS maxFileBytes 25 MiB
0041| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0042| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0043| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0044| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0045| verify:fixtures OK (all checks passed)
0046| verify EXIT=0
````

## evidence/review/gates_round3.txt
SHA-256: f2218ecb3114ff3f81ffd35a4f386fe4b4517d7c0776c2766b41442782d55983
Bytes: 1916
Lines: 36

````text
0001| == typecheck ==
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck EXIT=0
0007| == test ==
0008|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 87[2mms[22m[39m
0009|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 89[2mms[22m[39m
0010|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 118[2mms[22m[39m
0011|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 96[2mms[22m[39m
0012|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 103[2mms[22m[39m
0013|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 75[2mms[22m[39m
0014| 
0015| [2m Test Files [22m [1m[32m30 passed[39m[22m[90m (30)[39m
0016| [2m      Tests [22m [1m[32m262 passed[39m[22m[90m (262)[39m
0017| [2m   Start at [22m 04:47:11
0018| [2m   Duration [22m 34.92s[2m (tests 76%, import 17%, transform 4%, worker 3%)[22m
0019| 
0020| [2m    Isolate [22m [33m30 workers spawned[39m[2m · ~1.68s startup each (spawn + environment, per file)[22m
0021| [2m            [22m [2mat least ~15.08s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0022| 
0023| == build ==
0024| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0025| dist/assets/audit.worker-Bv3qqVce.js  101.76 kB
0026| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0027| dist/assets/index-wh-xoTDz.js         298.76 kB │ gzip: 97.05 kB
0028| ✓ built in 16.69s
0029| build EXIT=0
0030| == verify:fixtures ==
0031| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0032| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0033| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0034| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0035| verify:fixtures OK (all checks passed)
0036| verify EXIT=0
````

## evidence/review/gates_round4.txt
SHA-256: 58d629c67320027f37d4b58f23f590171978863adb9a2b3ccf707c6ad359abde
Bytes: 611
Lines: 15

````text
0001| 
0002| > actionaudit@0.1.0 typecheck
0003| > tsc --noEmit
0004| 
0005| TYPECHECK_EXIT=0
0006| [2m Test Files [22m [1m[32m33 passed[39m[22m[90m (33)[39m
0007| [2m      Tests [22m [1m[32m301 passed[39m[22m[90m (301)[39m
0008| [2m   Start at [22m 05:13:48
0009| [2m   Duration [22m 16.85s[2m (tests 83%, import 12%, transform 3%, worker 2%)[22m
0010| 
0011| [2m    Isolate [22m [33m33 workers spawned[39m[2m · ~601ms startup each (spawn + environment, per file)[22m
0012| [2m            [22m [2mat least ~6.01s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0013| 
0014| BUILD_EXIT=0
0015| FIXTURES_EXIT=0
````

## evidence/review/gates_round5.txt
SHA-256: 3139bea8becd6086233b1ba64f360e29b0a6911503ed5386e8cb86b06a9e492b
Bytes: 4334
Lines: 98

````text
0001| == typecheck ==
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck EXIT=0
0007| == test ==
0008|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 33[2mms[22m[39m
0009|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 67[2mms[22m[39m
0010|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 73[2mms[22m[39m
0011|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 66[2mms[22m[39m
0012|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 11[2mms[22m[39m
0013|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
0014| 
0015| [2m Test Files [22m [1m[32m36 passed[39m[22m[90m (36)[39m
0016| [2m      Tests [22m [1m[32m357 passed[39m[22m[90m (357)[39m
0017| [2m   Start at [22m 05:37:27
0018| [2m   Duration [22m 24.34s[2m (tests 75%, transform 12%, import 12%, worker 2%)[22m
0019| 
0020| [2m    Isolate [22m [33m36 workers spawned[39m[2m · ~693ms startup each (spawn + environment, per file)[22m
0021| [2m            [22m [2mat least ~7.62s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0022| 
0023| == build ==
0024| 
0025| > actionaudit@0.1.0 build
0026| > vite build
0027| 
0028| vite v7.3.8 building client environment for production...
0029| transforming...
0030| ✓ 42 modules transformed.
0031| rendering chunks...
0032| computing gzip size...
0033| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0034| dist/assets/audit.worker-CsvvMS8p.js  111.46 kB
0035| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0036| dist/assets/index-BiH8zT7z.js         299.16 kB │ gzip: 97.17 kB
0037| ✓ built in 2.99s
0038| build EXIT=0
0039| == verify:fixtures ==
0040| 
0041| > actionaudit@0.1.0 verify:fixtures
0042| > node scripts/verify-fixtures.mjs
0043| 
0044| PASS AA-01 fixture.json id
0045| PASS AA-01 fixture.json config complete
0046| PASS AA-01 fixture.json expectedStatus in four states
0047| PASS AA-01 fixture.json derivation present
0048| PASS AA-01 expected.json == oracle (field for field)
0049| PASS AA-02 fixture.json id
0050| PASS AA-02 fixture.json config complete
0051| PASS AA-02 fixture.json expectedStatus in four states
0052| PASS AA-02 fixture.json derivation present
0053| PASS AA-02 expected.json == oracle (field for field)
0054| PASS AA-03 fixture.json id
0055| PASS AA-03 fixture.json config complete
0056| PASS AA-03 fixture.json expectedStatus in four states
0057| PASS AA-03 fixture.json derivation present
0058| PASS AA-03 expected.json == oracle (field for field)
0059| PASS AA-04 fixture.json id
0060| PASS AA-04 fixture.json config complete
0061| PASS AA-04 fixture.json expectedStatus in four states
0062| PASS AA-04 fixture.json derivation present
0063| PASS AA-04 expected.json == oracle (field for field)
0064| PASS AA-05 fixture.json id
0065| PASS AA-05 fixture.json config complete
0066| PASS AA-05 fixture.json expectedStatus in four states
0067| PASS AA-05 fixture.json derivation present
0068| PASS AA-05 expected.json == oracle (field for field)
0069| PASS AA-06 fixture.json id
0070| PASS AA-06 fixture.json config complete
0071| PASS AA-06 fixture.json expectedStatus in four states
0072| PASS AA-06 fixture.json derivation present
0073| PASS AA-06 expected.json == oracle (field for field)
0074| PASS AA-07 fixture.json id
0075| PASS AA-07 fixture.json config complete
0076| PASS AA-07 fixture.json expectedStatus in four states
0077| PASS AA-07 fixture.json derivation present
0078| PASS AA-07 expected.json == oracle (field for field)
0079| PASS AA-08 fixture.json id
0080| PASS AA-08 fixture.json config complete
0081| PASS AA-08 fixture.json expectedStatus in four states
0082| PASS AA-08 fixture.json derivation present
0083| PASS AA-08 expected.json == oracle (field for field)
0084| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0085| PASS audit.ts rawDataModified literal false
0086| PASS types.ts rawDataModified: false type literal
0087| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0088| PASS types.ts LIMITS maxSymbols 20
0089| PASS types.ts LIMITS maxPriceRows 100000
0090| PASS types.ts LIMITS maxActionRows 10000
0091| PASS types.ts LIMITS maxIntradayRows 250000
0092| PASS types.ts LIMITS maxFileBytes 25 MiB
0093| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0094| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0095| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0096| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0097| verify:fixtures OK (all checks passed)
0098| verify EXIT=0
````

## evidence/review/gates_round6.txt
SHA-256: e7856d0cec739e3067d043759a49ff6c6092480ea3b5bb3ded112e218c003ddc
Bytes: 778
Lines: 18

````text
0001| 
0002| > actionaudit@0.1.0 typecheck
0003| > tsc --noEmit
0004| 
0005| typecheck EXIT=0
0006| [2m Test Files [22m [1m[32m39 passed[39m[22m[90m (39)[39m
0007| [2m      Tests [22m [1m[32m394 passed[39m[22m[90m (394)[39m
0008| [2m   Start at [22m 06:19:40
0009| [2m   Duration [22m 26.19s[2m (tests 73%, transform 13%, import 11%, worker 2%)[22m
0010| 
0011| [2m    Isolate [22m [33m39 workers spawned[39m[2m · ~782ms startup each (spawn + environment, per file)[22m
0012| [2m            [22m [2mat least ~9.38s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0013| 
0014| build EXIT=0
0015| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0016| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0017| verify:fixtures OK (all checks passed)
0018| verify EXIT=0
````

## evidence/review/gates_round7.txt
SHA-256: 400dcc6fefc8d04a54e6872d55186597dcc2e229161a012ed4204159f3912ca8
Bytes: 2124
Lines: 42

````text
0001| === typecheck ===
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck exit=0
0007| === test ===
0008|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 66[2mms[22m[39m
0009|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 16[2mms[22m[39m
0010|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 17[2mms[22m[39m
0011|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 16[2mms[22m[39m
0012|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 59[2mms[22m[39m
0013|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 7[2mms[22m[39m
0014| 
0015| [2m Test Files [22m [1m[32m42 passed[39m[22m[90m (42)[39m
0016| [2m      Tests [22m [1m[32m429 passed[39m[22m[90m (429)[39m
0017| [2m   Start at [22m 06:46:41
0018| [2m   Duration [22m 23.57s[2m (tests 72%, import 13%, transform 13%, worker 2%)[22m
0019| 
0020| [2m    Isolate [22m [33m42 workers spawned[39m[2m · ~632ms startup each (spawn + environment, per file)[22m
0021| [2m            [22m [2mat least ~8.21s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0022| 
0023| === build ===
0024| ✓ 42 modules transformed.
0025| rendering chunks...
0026| computing gzip size...
0027| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0028| dist/assets/audit.worker-D6YYwO1L.js  118.98 kB
0029| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0030| dist/assets/index-lsINGux2.js         299.16 kB │ gzip: 97.17 kB
0031| ✓ built in 2.59s
0032| build exit=0
0033| === verify:fixtures ===
0034| PASS types.ts LIMITS maxActionRows 10000
0035| PASS types.ts LIMITS maxIntradayRows 250000
0036| PASS types.ts LIMITS maxFileBytes 25 MiB
0037| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0038| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0039| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0040| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0041| verify:fixtures OK (all checks passed)
0042| verify exit=0
````

## evidence/review/gates_round8.txt
SHA-256: ccf64ca1af2840c1695e29e32da146baf1ee8291fc35ea9943d5d6dd91e60db1
Bytes: 5071
Lines: 107

````text
0001| 
0002| > actionaudit@0.1.0 typecheck
0003| > tsc --noEmit
0004| 
0005| TYPECHECK_EXIT:0
0006|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 12[2mms[22m[39m
0007|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 11[2mms[22m[39m
0008|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 64[2mms[22m[39m
0009|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 9[2mms[22m[39m
0010|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 53[2mms[22m[39m
0011|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
0012| 
0013| [2m Test Files [22m [1m[32m45 passed[39m[22m[90m (45)[39m
0014| [2m      Tests [22m [1m[32m462 passed[39m[22m[90m (462)[39m
0015| [2m   Start at [22m 07:30:41
0016| [2m   Duration [22m 20.45s[2m (tests 82%, import 12%, transform 4%, worker 2%)[22m
0017| 
0018| [2m    Isolate [22m [33m45 workers spawned[39m[2m · ~507ms startup each (spawn + environment, per file)[22m
0019| [2m            [22m [2mat least ~7.10s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0020| 
0021| 
0022| > actionaudit@0.1.0 build
0023| > vite build
0024| 
0025| vite v7.3.8 building client environment for production...
0026| transforming...
0027| ✓ 42 modules transformed.
0028| rendering chunks...
0029| computing gzip size...
0030| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0031| dist/assets/audit.worker-CalOdcGR.js  122.01 kB
0032| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0033| dist/assets/index-kS8aNpKv.js         299.16 kB │ gzip: 97.17 kB
0034| ✓ built in 3.17s
0035| BUILD_EXIT:0
0036| 
0037| > actionaudit@0.1.0 verify:fixtures
0038| > node scripts/verify-fixtures.mjs
0039| 
0040| PASS AA-01 fixture.json id
0041| PASS AA-01 fixture.json config complete
0042| PASS AA-01 fixture.json expectedStatus in four states
0043| PASS AA-01 fixture.json derivation present
0044| PASS AA-01 expected.json == oracle (field for field)
0045| PASS AA-02 fixture.json id
0046| PASS AA-02 fixture.json config complete
0047| PASS AA-02 fixture.json expectedStatus in four states
0048| PASS AA-02 fixture.json derivation present
0049| PASS AA-02 expected.json == oracle (field for field)
0050| PASS AA-03 fixture.json id
0051| PASS AA-03 fixture.json config complete
0052| PASS AA-03 fixture.json expectedStatus in four states
0053| PASS AA-03 fixture.json derivation present
0054| PASS AA-03 expected.json == oracle (field for field)
0055| PASS AA-04 fixture.json id
0056| PASS AA-04 fixture.json config complete
0057| PASS AA-04 fixture.json expectedStatus in four states
0058| PASS AA-04 fixture.json derivation present
0059| PASS AA-04 expected.json == oracle (field for field)
0060| PASS AA-05 fixture.json id
0061| PASS AA-05 fixture.json config complete
0062| PASS AA-05 fixture.json expectedStatus in four states
0063| PASS AA-05 fixture.json derivation present
0064| PASS AA-05 expected.json == oracle (field for field)
0065| PASS AA-06 fixture.json id
0066| PASS AA-06 fixture.json config complete
0067| PASS AA-06 fixture.json expectedStatus in four states
0068| PASS AA-06 fixture.json derivation present
0069| PASS AA-06 expected.json == oracle (field for field)
0070| PASS AA-07 fixture.json id
0071| PASS AA-07 fixture.json config complete
0072| PASS AA-07 fixture.json expectedStatus in four states
0073| PASS AA-07 fixture.json derivation present
0074| PASS AA-07 expected.json == oracle (field for field)
0075| PASS AA-08 fixture.json id
0076| PASS AA-08 fixture.json config complete
0077| PASS AA-08 fixture.json expectedStatus in four states
0078| PASS AA-08 fixture.json derivation present
0079| PASS AA-08 expected.json == oracle (field for field)
0080| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0081| PASS audit.ts rawDataModified literal false
0082| PASS types.ts rawDataModified: false type literal
0083| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0084| PASS types.ts LIMITS maxSymbols 20
0085| PASS types.ts LIMITS maxPriceRows 100000
0086| PASS types.ts LIMITS maxActionRows 10000
0087| PASS types.ts LIMITS maxIntradayRows 250000
0088| PASS types.ts LIMITS maxFileBytes 25 MiB
0089| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0090| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0091| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0092| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0093| verify:fixtures OK (all checks passed)
0094| VERIFY_EXIT:0
0095| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0096| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0097| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0098| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0099| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0100| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0101| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0102| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0103| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0104| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0105| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0106| verify-privacy OK (no storage/telemetry literals)
0107| PRIVACY_EXIT:0
````

## evidence/review/gates_round9.txt
SHA-256: 47f6c0b3e00e7b5d01c6bc5473df3234e725fa4fe59ccc8ab1086525b68b55be
Bytes: 1256
Lines: 25

````text
0001| P048 T013 round 9 baseline gates (coordinator run, commit cfb8296)
0002| Date: 2026-12-13
0003| 
0004| npm run typecheck -> exit 0
0005| npm run test -> 48 files / 513 tests: first run 512 passed + 1 failed
0006|   (validate.test.ts "rejects more than 250,000 intraday rows" timed out under
0007|   concurrent Codex load; the same test failed in Astra's sandbox run).
0008|   Idle rerun of tests/unit/validate.test.ts: 14/14 passed. Net: 513/513.
0009| npm run build -> exit 0
0010| npm run verify:fixtures -> exit 0
0011| node scripts/verify-privacy.mjs -> exit 0
0012| npm run test:e2e -> 18 passed (evidence/review/e2e_round9.txt; perf 50k and
0013|   250k within limits on first run)
0014| 
0015| Repro: npx vitest run --config evidence/review/vitest.repro-r9.config.ts
0016|   -> 8 defect assertions failed (F-01, F-01b, F-02, F-02b, F-03, F-04, F-05,
0017|      F-06 reproduced), 6 controls passed (C1-C6).
0018|   Log: evidence/review/repro_r9_coordinator_run.txt
0019| 
0020| Astra focused run (temp copy, before credit exhaustion):
0021|   repro-r8 migration + fix8 regressions: 3 files / 51 tests passed;
0022|   migration files byte-identical to R8 evidence (cmp identical x2).
0023|   Astra sandbox full-unit run showed oracle-subprocess failures of the
0024|   known sandbox class (split-audit oracle parity + 250k validate timeout);
0025|   coordinator host run above is authoritative.
````

## evidence/review/oracle_same_exdate_crash.txt
SHA-256: 0ec6d3f30ed5fa4ee2eabec21adc55708d50a4483f5509d45af081590a7155d9
Bytes: 1011
Lines: 16

````text
0001| Traceback (most recent call last):
0002|   File "/home/hatch/workspace/p048-establishment-r2/oracle/reference_math.py", line 412, in <module>
0003|     print(json.dumps(audit(Path(sys.argv[1])), indent=2, sort_keys=False))
0004|                      ^^^^^^^^^^^^^^^^^^^^^^^^
0005|   File "/home/hatch/workspace/p048-establishment-r2/oracle/reference_math.py", line 392, in audit
0006|     describe_splits(actions, prices_by_symbol)
0007|   File "/home/hatch/workspace/p048-establishment-r2/oracle/reference_math.py", line 129, in describe_splits
0008|     windows.append(split_window(
0009|                    ^^^^^^^^^^^^^
0010|   File "/home/hatch/workspace/p048-establishment-r2/oracle/reference_math.py", line 78, in split_window
0011|     post_close = median(row["close"] for row in after)
0012|                  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
0013|   File "/home/hatch/workspace/p048-establishment-r2/oracle/reference_math.py", line 54, in median
0014|     return (ordered[middle - 1] + ordered[middle]) / 2
0015|             ~~~~~~~^^^^^^^^^^^^
0016| IndexError: list index out of range
````

## evidence/review/perf_round3_rerun.txt
SHA-256: 3cdb3aafee22afa574089997e9002a265c4de409c6c95605186949bbc3856fc7
Bytes: 243
Lines: 7

````text
0001| 
0002| Running 2 tests using 1 worker
0003| 
0004|   ✓  1 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (27.7s)
0005|   ✓  2 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (34.3s)
0006| 
0007|   2 passed (1.3m)
````

## evidence/review/perf_round7_rerun.txt
SHA-256: 5279a1918e38b7fed3a30af1d12bbe728342c484971e93e047fd608ac605b7a9
Bytes: 243
Lines: 7

````text
0001| 
0002| Running 2 tests using 1 worker
0003| 
0004|   ✓  1 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (8.1s)
0005|   ✓  2 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (25.2s)
0006| 
0007|   2 passed (38.5s)
````

## evidence/review/privacy_round5.txt
SHA-256: bc9941f721c035219d88e729046e0966246490c350fa3c64b07c40eb8180ae14
Bytes: 792
Lines: 12

````text
0001| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0002| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0003| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0004| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0005| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0006| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0007| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0008| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0009| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0010| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0011| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0012| verify-privacy OK (no storage/telemetry literals)
````

## evidence/review/privacy_round6.txt
SHA-256: bc9941f721c035219d88e729046e0966246490c350fa3c64b07c40eb8180ae14
Bytes: 792
Lines: 12

````text
0001| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0002| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0003| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0004| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0005| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0006| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0007| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0008| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0009| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0010| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0011| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0012| verify-privacy OK (no storage/telemetry literals)
````

## evidence/review/privacy_round7.txt
SHA-256: bc9941f721c035219d88e729046e0966246490c350fa3c64b07c40eb8180ae14
Bytes: 792
Lines: 12

````text
0001| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0002| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0003| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0004| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0005| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0006| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0007| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0008| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0009| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0010| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0011| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0012| verify-privacy OK (no storage/telemetry literals)
````

## evidence/review/r10.config.ts
SHA-256: 85216982fa852debb79acb18eefc4fc61026b0e48374bd6241d618aa7e946595
Bytes: 64
Lines: 1

````text
0001| export default {test:{include:['evidence/review/r10.test.ts']}}
````

## evidence/review/r10.test.ts
SHA-256: 2653bd23e07cabd49f0690f2ec787d8ddb39d3df23ba424a971dd1b83bfc4590
Bytes: 9622
Lines: 191

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditInput, type AuditReport, type CorporateAction,
0007|   type DroppedRow, type IntradayBar, type PriceRow,
0008| } from '../../src/core/types';
0009| import { handleAuditRequest } from '../../src/worker/audit.worker';
0010| import type { WorkerResponse } from '../../src/worker/protocol';
0011| 
0012| const CONFIG: AuditConfig = {
0013|   ...DEFAULT_AUDIT_CONFIG,
0014|   priceBasis: 'UNADJUSTED',
0015|   volumeBasis: 'UNADJUSTED',
0016|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0017|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0018| };
0019| const EVENT_DATE = '2026-03-10';
0020| 
0021| async function workerReport(prices: PriceRow[], actionLines: string[] = []) {
0022|   const encoder = new TextEncoder();
0023|   const responses: WorkerResponse[] = [];
0024|   await handleAuditRequest({
0025|     type: 'AUDIT', requestId: 'fix9-currency', config: CONFIG,
0026|     files: [
0027|       {
0028|         role: 'prices', fileName: 'prices.csv',
0029|         bytes: encoder.encode([
0030|           'symbol,date,open,high,low,close,adj_close,volume,currency',
0031|           ...prices.map((p) => [p.symbol, p.date, p.open, p.high, p.low, p.close, p.adjClose, p.volume, p.currency].join(',')),
0032|         ].join('\n')).buffer,
0033|       },
0034|       {
0035|         role: 'actions', fileName: 'actions.csv',
0036|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actionLines].join('\n')).buffer,
0037|       },
0038|     ],
0039|   }, (response) => responses.push(response));
0040|   const result = responses.find((response) => response.type === 'RESULT');
0041|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0042|   return result.report;
0043| }
0044| 
0045| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0046|   const value = new Decimal(close);
0047|   return {
0048|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value, adjClose: value,
0049|     volume: BigInt(100 / close), sourceFile: 'prices:prices.csv', sourceRow,
0050|   };
0051| }
0052| 
0053| function mergedPrices(interiorCurrency: string | undefined): PriceRow[] {
0054|   return [100, 100, 100, 50, 25, 25, 25].map((close, index) =>
0055|     price(`2026-03-${String(index + 7).padStart(2, '0')}`, close, index + 2, index === 3 ? interiorCurrency : 'EUR'));
0056| }
0057| 
0058| function splitFinding(report: AuditReport) {
0059|   const findings = report.findings.filter((finding) => finding.category === 'SPLIT' && finding.eventDate === EVENT_DATE);
0060|   expect(findings).toHaveLength(1);
0061|   return findings[0]!;
0062| }
0063| 
0064| function corePrices(): PriceRow[] {
0065|   return [
0066|     { ...price('2026-03-09', 100, 2, 'EUR'), adjClose: new Decimal(98) },
0067|     price('2026-03-13', 100, 3, 'EUR'),
0068|   ];
0069| }
0070| 
0071| function action(
0072|   actionType: CorporateAction['actionType'], amount: number, sourceRow: number, currency: string | undefined,
0073| ): CorporateAction {
0074|   return {
0075|     symbol: 'X', exDate: EVENT_DATE, actionType, currency, cashAmount: new Decimal(amount),
0076|     sourceFile: 'actions:actions.csv', sourceRow,
0077|   };
0078| }
0079| 
0080| function coreReport(input: Partial<AuditInput>): AuditReport {
0081|   return runAudit(
0082|     { prices: [], actions: [], intraday: [], manifest: [], ...input },
0083|     CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' },
0084|   );
0085| }
0086| 
0087| const currencyAssumption = 'the audit assumes a common currency basis for those rows';
0088| 
0089| const cash=action('cash_dividend',2,2,'EUR')
0090| const second={...cash,sourceRow:3,exDate:'2026-03-11'}
0091| const split={symbol:'X',actionType:'stock_split' as const,exDate:EVENT_DATE,splitNum:2n,splitDen:1n,sourceFile:'actions:actions.csv',sourceRow:4}
0092| const blank=corePrices().map(p=>({...p,currency:undefined}))
0093| const conflict:DroppedRow={role:'prices',file:'prices:prices.csv',row:5,date:EVENT_DATE,code:'CURRENCY_CONFLICT',symbol:'X',reliableDate:true,reliableSymbol:true,reliableActionType:false}
0094| it('joint partial reliance',()=>{
0095|  const r=coreReport({prices:blank,actions:[{...cash,currency:undefined},{...second,currency:undefined,cashAmount:undefined}]})
0096|  expect(r.findings.filter(f=>f.category==='DISTRIBUTION')).toHaveLength(2)
0097|  for(const f of r.findings.filter(f=>f.category==='DISTRIBUTION')){
0098|  expect(JSON.stringify(f)).toContain('multiplier=0.98')
0099|  expect(JSON.stringify(f.missingEvidence)).not.toContain('common currency basis')
0100|  }
0101|  expect(r.limitations.join()).not.toContain(currencyAssumption)
0102| })
0103| it('single incomplete disclosure control',()=>{
0104|  const r=coreReport({prices:blank,actions:[{...cash,currency:undefined},action('unknown_cash_distribution',1,3,undefined)]})
0105|  expect(r.limitations.join()).toContain(currencyAssumption)
0106|  expect(JSON.stringify(r.findings)).not.toContain('declarations are complete')
0107| })
0108| it('negative sibling fallback',()=>{
0109|  const r=coreReport({prices:corePrices(),actions:[cash,second,{...action('capital_gain_distribution',3,4,'EUR'),exDate:second.exDate}]})
0110|  expect(r.findings.find(f=>f.eventDate===EVENT_DATE)!.missingEvidence.join()).toContain('declarations are complete')
0111| })
0112| for(const currency of [undefined,'USD']){
0113|  for(const i of [1,5])it('recorded median '+i+currency,()=>{
0114|  const prices=mergedPrices('EUR').map((p,i)=>i<3?p:price(p.date,50,p.sourceRow,'EUR'));prices[i]!.currency=currency
0115|  const f=splitFinding(coreReport({prices,actions:[split]}))
0116|  expect(f.status).toBe('INDETERMINATE')
0117|  expect(f.missingEvidence.join()).toContain('prices.csv:'+(i+2))
0118|  })
0119|  it('joint and strip '+currency,()=>{
0120|  for(const endpoint of [true,false]){
0121|  const prices=corePrices();if(endpoint)prices[1]!.currency=currency
0122|  const actions=[cash,endpoint?second:{...second,currency},split]
0123|  const checks=checkDistributionEvents(prices,actions,CONFIG)
0124|  expect(checks).toHaveLength(2)
0125|  for(const c of checks){
0126|  expect(c.conclusion).toBe('INDETERMINATE')
0127|  expect(c.mDistribution?.toString()).toBe('1.96')
0128|  expect(c.interpretations.every(i=>!i.theoreticalMultiplier)).toBe(true)
0129|  if(currency===undefined)expect(c.missingEvidence.join()).toContain(endpoint?'prices.csv:3':'actions.csv:3')
0130|  else expect(c.missingEvidence.join()).toContain('EUR, USD')
0131|  }
0132|  }
0133|  })
0134| }
0135| it('bad numeric gap',async()=>{
0136|  const prices=mergedPrices('EUR'); prices[3]!.close='bad' as unknown as Decimal
0137|  const f=(await workerReport(prices)).findings.find(f=>f.category==='SPLIT')!
0138|  expect(f.eventDate).toBe('2026-03-11')
0139|  expect(JSON.stringify(f)).toContain('prices.csv:5')
0140| })
0141| it('session and interval drops',()=>{
0142|  const daily=price(EVENT_DATE,50,5,'USD')
0143|  const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:daily.volume,sourceFile:'intraday:i.csv',sourceRow:2}
0144|  const r=coreReport({prices:corePrices(),actions:[cash,split],intraday:[bar],droppedPrices:[conflict]})
0145|  for(const cat of ['SESSION','DISTRIBUTION','SPLIT']){
0146|  const f=r.findings.find(f=>f.category===cat)!
0147|  expect(['INDETERMINATE','SUSPECTED_ANOMALY']).toContain(f.status)
0148|  expect(JSON.stringify(f)).toContain('prices.csv:5')
0149|  }
0150| })
0151| it('recorded gap',async()=>{
0152|  const f=splitFinding(await workerReport(mergedPrices('USD'),['X,2026-03-10,stock_split,,4,1,EUR']))
0153|  expect(f.status).toBe('INDETERMINATE')
0154|  expect(JSON.stringify(f)).toContain('prices.csv:5')
0155|  expect(JSON.stringify(f)).toContain('first trading day on or after the ex-date in the price data is 2026-03-11')
0156| })
0157| it('unknown sibling fallback',async()=>{
0158|  const r=await workerReport(corePrices(),['X,2026-03-10,cash_dividend,2,,,EUR','X,2026-03-11,unknown_cash_distribution,1,,,EUR'])
0159|  const f=r.findings.find(f=>f.category==='DISTRIBUTION'&&f.eventDate===EVENT_DATE)!
0160|  expect(f.status).toBe('INDETERMINATE')
0161|  expect(f.hypothesis).toContain('unknown cash distribution')
0162|  expect(f.missingEvidence.join()).toContain('declarations are complete')
0163| })
0164| it('zero only',()=>{
0165|  const r=coreReport({prices:blank,actions:[action('cash_dividend',0,2,'EUR')]})
0166|  expect(r.limitations.join()).toContain(currencyAssumption)
0167| })
0168| it('mixed session basis',()=>{
0169|  const daily=price(EVENT_DATE,50,5,'EUR')
0170|  const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:daily.volume,sourceFile:'intraday:i.csv',sourceRow:2}
0171|  for(const currency of ['EUR',undefined]){
0172|  const r=coreReport({prices:[{...daily,currency}],intraday:[bar]})
0173|  expect(r.findings.find(f=>f.category==='SESSION')!.status).toBe('CONSISTENT')
0174|  }
0175| })
0176| it('session missing middle bar and currency-conflict daily drop',()=>{
0177|  const daily=price(EVENT_DATE,50,5,'EUR')
0178|  const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:1n,sourceFile:'intraday:i.csv',sourceRow:2}
0179|  const intraday=[bar,{...bar,timestamp:EVENT_DATE+'T15:32:00Z',sourceRow:4}]
0180|  const droppedIntraday:DroppedRow[]=[{...conflict,role:'intraday',sessionDate:EVENT_DATE,file:bar.sourceFile,row:3,code:'INVALID_NUMBER'}]
0181|  for(const input of [{prices:[daily],droppedIntraday},{prices:[],droppedPrices:[conflict]}]){
0182|  const f=coreReport({...input,intraday}).findings.find(f=>f.category==='SESSION')!
0183|  expect(f.status).toBe('INDETERMINATE')
0184|  expect(JSON.stringify(f)).toContain(input.prices.length?'i.csv:3':'prices.csv:5')
0185|  }
0186| })
0187| it('conflicting price versus action cannot be located from the finding',()=>{
0188|  const a=coreReport({prices:corePrices(),actions:[{...cash,currency:'USD'}]})
0189|  const b=coreReport({prices:corePrices().map((p,i)=>i?{...p,currency:'USD'}:p),actions:[cash]})
0190|  expect(a.findings).toEqual(b.findings)
0191| })
````

## evidence/review/r11.test.ts
SHA-256: fe17052cff37106234bb30471d1093ac328dcc57a6e8880d6cf423efa1c86eb2
Bytes: 8331
Lines: 173

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { checkSplitEvent } from '../../src/core/split-audit';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
0007|   type DroppedRow, type PriceRow,
0008| } from '../../src/core/types';
0009| import { handleAuditRequest } from '../../src/worker/audit.worker';
0010| import type { WorkerResponse } from '../../src/worker/protocol';
0011| 
0012| const CONFIG: AuditConfig = {
0013|   ...DEFAULT_AUDIT_CONFIG,
0014|   priceBasis: 'UNADJUSTED',
0015|   volumeBasis: 'UNADJUSTED',
0016|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0017|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0018| };
0019| const EVENT_DATE = '2026-03-10';
0020| const SIBLING_DATE = '2026-03-11';
0021| const PRICE_FILE = 'prices:prices.csv';
0022| const ACTION_FILE = 'actions:actions.csv';
0023| const OWN_UNKNOWN = 'The type of the unknown cash distribution is undeclared.';
0024| const COMPLETE = 'The distribution inputs and semantics declarations are complete.';
0025| 
0026| async function workerReport(prices: string[], actions: string[]) {
0027|   const encoder = new TextEncoder();
0028|   const responses: WorkerResponse[] = [];
0029|   await handleAuditRequest({
0030|     type: 'AUDIT', requestId: 'fix10-evidence', config: CONFIG,
0031|     files: [
0032|       {
0033|         role: 'prices', fileName: 'prices.csv',
0034|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0035|       },
0036|       {
0037|         role: 'actions', fileName: 'actions.csv',
0038|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0039|       },
0040|     ],
0041|   }, (response) => responses.push(response));
0042|   const result = responses.find((response) => response.type === 'RESULT');
0043|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0044|   return result.report;
0045| }
0046| 
0047| function price(date: string, close: number, sourceRow: number, adjClose = close): PriceRow {
0048|   const value = new Decimal(close);
0049|   return {
0050|     symbol: 'X', date, currency: 'EUR', open: value, high: value, low: value, close: value,
0051|     adjClose: new Decimal(adjClose), volume: BigInt(10_000 / close), sourceFile: PRICE_FILE, sourceRow,
0052|   };
0053| }
0054| 
0055| function action(
0056|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, exDate = EVENT_DATE,
0057| ): CorporateAction {
0058|   return {
0059|     symbol: 'X', exDate, actionType, currency: 'EUR',
0060|     cashAmount: amount === undefined ? undefined : new Decimal(amount), sourceFile: ACTION_FILE, sourceRow,
0061|   };
0062| }
0063| 
0064| function coreReport(prices: PriceRow[], actions: CorporateAction[]): AuditReport {
0065|   return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
0066| }
0067| 
0068| function finding(report: AuditReport, category: 'SPLIT' | 'DISTRIBUTION', date = EVENT_DATE) {
0069|   const matches = report.findings.filter((entry) => entry.category === category && entry.eventDate === date);
0070|   expect(matches).toHaveLength(1);
0071|   return matches[0]!;
0072| }
0073| 
0074| function splitPrices(exDateRow: string) {
0075|   return [
0076|     'X,2026-03-07,100,100,100,100,100,100,EUR',
0077|     'X,2026-03-08,100,100,100,100,100,100,EUR',
0078|     'X,2026-03-09,100,100,100,100,100,100,EUR',
0079|     exDateRow,
0080|     'X,2026-03-11,25,25,25,25,25,400,EUR',
0081|     'X,2026-03-12,25,25,25,25,25,400,EUR',
0082|     'X,2026-03-13,25,25,25,25,25,400,EUR',
0083|   ];
0084| }
0085| 
0086| const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
0087| const splitRecord: CorporateAction = { ...action('stock_split', undefined, 2), splitNum: 4n, splitDen: 1n };
0088| const droppedPrice: DroppedRow = {
0089|   role: 'prices', file: PRICE_FILE, row: 5, code: 'INVALID_NUMBER', symbol: 'X', date: EVENT_DATE,
0090|   reliableSymbol: true, reliableDate: true, reliableActionType: false,
0091| };
0092| 
0093| function actionRecord({ supportingEvidence }: Pick<ReturnType<typeof checkSplitEvent>, 'supportingEvidence'>) {
0094|   const evidence = supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.ACTION_RECORD');
0095|   expect(evidence).toBeDefined();
0096|   return evidence!;
0097| }
0098| 
0099| const distributionPrices = [price('2026-03-09', 100, 2, 98), price('2026-03-13', 100, 3)];
0100| import { serializeReport } from '../../src/io/export'
0101| const day=(n:number)=>'2026-03-'+String(n).padStart(2,'0')
0102| const series=(values:number[])=>values.map((v,i)=>({...price(day(i+7),100,i+2),close:new Decimal(v),currency:undefined}))
0103| const rows=[7,8,9,11,12,13,14].map((n,i)=>price(day(n),n<10?100:n===11?50:25,n-5))
0104| function audit(actions:CorporateAction[],drops:DroppedRow[]){
0105|  return runAudit({prices:rows,actions,droppedPrices:drops,intraday:[],manifest:[]},CONFIG,[],{createdAt:'2026-01-01T00:00:00Z'})
0106| }
0107| const mixed=[droppedPrice,{...droppedPrice,row:20,reliableSymbol:false,symbol:undefined},{...droppedPrice,row:21,reliableDate:false,date:undefined}]
0108| it('zero pre evidence agrees',()=>{
0109|  const f=finding(coreReport(series([0,0,100,50,50,50]),[{...splitRecord,splitNum:2n}]),'SPLIT')
0110|  expect(f.status).toBe('INDETERMINATE')
0111|  expect(f.hypothesis).toContain('window-median close ratio is 0')
0112|  expect(f.missingEvidence.join(' ')).not.toContain('prevents computing the price ratio')
0113| })
0114| it('recorded gap avoids single-day claim',()=>{
0115|  const f=finding(audit([splitRecord],mixed),'SPLIT')
0116|  expect(f.hypothesis).toContain('may fall')
0117|  expect(f.hypothesis).not.toContain('single-day ratio')
0118| })
0119| it('mixed merged gap explains possible too',()=>{
0120|  const f=finding(audit([],mixed),'SPLIT',day(11))
0121|  const e=f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))!
0122|  expect(e.rowRefs.map(r=>r.row)).toEqual(expect.arrayContaining([20,21]))
0123|  expect(e.explanation).toContain('may fall')
0124| })
0125| it('mixed gap deterministic',()=>{
0126|  for(const a of [[],[splitRecord]])expect(serializeReport(audit(a,mixed))).toBe(serializeReport(audit(a,mixed)))
0127| })
0128| it('before and action excluded',()=>{
0129|  const e=actionRecord(checkSplitEvent(rows,splitRecord,CONFIG,[{...droppedPrice,date:day(8)}],[{...droppedPrice,role:'actions',file:ACTION_FILE,exDate:EVENT_DATE}]))
0130|  expect(e.rowRefs).toHaveLength(1)
0131| })
0132| const endpoints=[price(day(9),100,2,98),price(day(13),100,3)]
0133| const cash=(n:number,r:number,d=10)=>action('cash_dividend',n,r,day(d))
0134| it('middle unknown',()=>{
0135|  const report=coreReport(endpoints,[cash(1,2),action('unknown_cash_distribution',1,3,day(11)),cash(1,4,12)])
0136|  for(const n of [10,11,12]){
0137|  const f=finding(report,'DISTRIBUTION',day(n))
0138|  expect(f.missingEvidence).not.toContain(COMPLETE)
0139|  expect(f.status).toBe('INDETERMINATE')
0140|  if(n!==11)expect(f.missingEvidence.join(' ')).toContain(day(11)+' (actions:actions.csv:3)')
0141|  }
0142| })
0143| it('ordinary excludes zero',()=>{
0144|  const f=finding(coreReport(endpoints,[cash(2,2),{...cash(1,3),currency:'USD'},{...cash(0,4),currency:'GBP'}]),'DISTRIBUTION')
0145|  expect(f.missingEvidence.join(' ')).not.toContain('GBP')
0146|  expect(f.hypothesis).not.toContain('GBP')
0147| })
0148| it('undeclared zeros listed',()=>{
0149|  const f=finding(coreReport(endpoints,[cash(2,2),...[3,0,1].map((v,i)=>({...cash(v,i+3),currency:undefined}))]),'DISTRIBUTION')
0150|  expect(JSON.stringify(f)).toContain('EUR 2 + undeclared 3 + undeclared 0 + undeclared 1')
0151| })
0152| it('zero previous close suppresses joint',()=>{
0153|  const f=finding(coreReport([{...endpoints[0],close:new Decimal(0)},endpoints[1]],[cash(2,2),cash(1,3,11)]),'DISTRIBUTION')
0154|  expect(JSON.stringify(f)).not.toContain('INTERVAL_JOINT')
0155| })
0156| it('D without multiplier and endpoint scope',()=>{
0157|  const f=finding(coreReport([{...price(day(8),100,5),currency:'GBP'},...endpoints],[cash(2,2),{...cash(1,3,11),currency:'USD'}]),'DISTRIBUTION')
0158|  const e=f.supportingEvidence.find(e=>e.formulaId==='DIST.INTERVAL_JOINT')!
0159|  expect(e.observed).toContain('D=2, multiplier=unknown')
0160|  expect(e.explanation).not.toContain('GBP')
0161| })
0162| it('pre-only expected median discloses basis',()=>{
0163|  const report=coreReport(series([80,100,120]),[splitRecord])
0164|  const f=finding(report,'SPLIT')
0165|  expect(f.status).toBe('INDETERMINATE')
0166|  expect(f.hypothesis).toContain('expected post-split median close 25')
0167|  expect([...report.limitations,...f.missingEvidence].join(' ')).toContain('common currency basis')
0168| })
0169| it('combined move is not dated to first leg',()=>{
0170|  const f=finding(audit([],[]),'SPLIT',day(11))
0171|  expect(f.supportingEvidence.filter(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')).map(e=>e.observed)).toEqual(['2','2'])
0172|  expect(f.hypothesis).not.toContain('ratio of 4 on 2026-03-11')
0173| })
````

## evidence/review/r11_astra_run.txt
SHA-256: 73c505cd50a9a302fdce54940a5b40b2964c148cdea5f71f7a19dfd41937889b
Bytes: 9396
Lines: 122

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r11[39m
0003| 
0004|  [32m✓[39m tests/unit/repro-r10-coordinator.test.ts [2m([22m[2m15 tests[22m[2m)[22m[32m 197[2mms[22m[39m
0005|  [31m❯[39m evidence/review/r11.test.ts [2m([22m[2m12 tests[22m[2m | [22m[31m6 failed[39m[2m)[22m[32m 281[2mms[22m[39m
0006| [31m   [31m×[31m zero pre evidence agrees[39m[32m 18[2mms[22m[39m
0007| [31m   [31m×[31m recorded gap avoids single-day claim[39m[32m 60[2mms[22m[39m
0008| [31m   [31m×[31m mixed merged gap explains possible too[39m[32m 7[2mms[22m[39m
0009|    [32m✓[39m mixed gap deterministic[32m 95[2mms[22m[39m
0010|    [32m✓[39m before and action excluded[32m 3[2mms[22m[39m
0011|    [32m✓[39m middle unknown[32m 10[2mms[22m[39m
0012| [31m   [31m×[31m ordinary excludes zero[39m[32m 2[2mms[22m[39m
0013|    [32m✓[39m undeclared zeros listed[32m 2[2mms[22m[39m
0014|    [32m✓[39m zero previous close suppresses joint[32m 5[2mms[22m[39m
0015|    [32m✓[39m D without multiplier and endpoint scope[32m 2[2mms[22m[39m
0016| [31m   [31m×[31m pre-only expected median discloses basis[39m[32m 67[2mms[22m[39m
0017| [31m   [31m×[31m combined move is not dated to first leg[39m[32m 5[2mms[22m[39m
0018| 
0019| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 6 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0020| 
0021| [41m[1m FAIL [22m[49m evidence/review/r11.test.ts[2m > [22mzero pre evidence agrees
0022| [31m[1mAssertionError[22m: expected 'A zero pre-split median close prevent…' not to contain 'prevents computing the price ratio'[39m
0023| 
0024| Expected: [32m"prevents computing the price ratio"[39m
0025| Received: [31m"[7mA zero pre-split median close [27mprevents computing the price ratio[7m.[27m"[39m
0026| 
0027| [36m [2m❯[22m evidence/review/r11.test.ts:[2m112:42[22m[39m
0028|     [90m110|[39m  [34mexpect[39m(f[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)
0029|     [90m111|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'window-median close ratio is 0'[39m)
0030|     [90m112|[39m  expect(f.missingEvidence.join(' ')).not.toContain('prevents computing…
0031|     [90m   |[39m                                          [31m^[39m
0032|     [90m113|[39m })
0033|     [90m114|[39m [34mit[39m([32m'recorded gap avoids single-day claim'[39m[33m,[39m()[33m=>[39m{
0034| 
0035| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/6]⎯[22m[39m
0036| 
0037| [41m[1m FAIL [22m[49m evidence/review/r11.test.ts[2m > [22mrecorded gap avoids single-day claim
0038| [31m[1mAssertionError[22m: expected 'X declares a 4:1 split ex-date 2026-0…' not to contain 'single-day ratio'[39m
0039| 
0040| Expected: [32m"single-day ratio"[39m
0041| Received: [31m"[7mX declares a 4:1 split ex-date 2026-03-10, first observed in the surviving price rows on trading day 2026-03-11; dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row, and dropped price data with unknown attribution (prices:prices.csv:20, prices:prices.csv:21) may fall between the ex-date and that row; the window-median close ratio is 2 ([27msingle-day ratio[7m 2).[27m"[39m
0042| 
0043| [36m [2m❯[22m evidence/review/r11.test.ts:[2m117:27[22m[39m
0044|     [90m115|[39m  [35mconst[39m f[33m=[39m[34mfinding[39m([34maudit[39m([splitRecord][33m,[39mmixed)[33m,[39m[32m'SPLIT'[39m)
0045|     [90m116|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'may fall'[39m)
0046|     [90m117|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'single-day ratio'[39m)
0047|     [90m   |[39m                           [31m^[39m
0048|     [90m118|[39m })
0049|     [90m119|[39m [34mit[39m([32m'mixed merged gap explains possible too'[39m[33m,[39m()[33m=>[39m{
0050| 
0051| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/6]⎯[22m[39m
0052| 
0053| [41m[1m FAIL [22m[49m evidence/review/r11.test.ts[2m > [22mmixed merged gap explains possible too
0054| [31m[1mAssertionError[22m: expected 'Close ratio into 2026-03-11 from the …' to contain 'may fall'[39m
0055| 
0056| Expected: [32m"may fall"[39m
0057| Received: [31m"Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."[39m
0058| 
0059| [36m [2m❯[22m evidence/review/r11.test.ts:[2m123:24[22m[39m
0060|     [90m121|[39m  const e=f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY…
0061|     [90m122|[39m  expect(e.rowRefs.map(r=>r.row)).toEqual(expect.arrayContaining([20,21…
0062|     [90m123|[39m  [34mexpect[39m(e[33m.[39mexplanation)[33m.[39m[34mtoContain[39m([32m'may fall'[39m)
0063|     [90m   |[39m                        [31m^[39m
0064|     [90m124|[39m })
0065|     [90m125|[39m [34mit[39m([32m'mixed gap deterministic'[39m[33m,[39m()[33m=>[39m{
0066| 
0067| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/6]⎯[22m[39m
0068| 
0069| [41m[1m FAIL [22m[49m evidence/review/r11.test.ts[2m > [22mordinary excludes zero
0070| [31m[1mAssertionError[22m: expected 'X distribution ex-date 2026-03-10: ob…' not to contain 'GBP'[39m
0071| 
0072| Expected: [32m"GBP"[39m
0073| Received: [31m"X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary not computable (conflicting currencies: actions:actions.csv:2 (EUR), actions:actions.csv:3 (USD), actions:actions.csv:4 (GBP)), capital gain 0)."[39m
0074| 
0075| [36m [2m❯[22m evidence/review/r11.test.ts:[2m146:27[22m[39m
0076|     [90m144|[39m  const f=finding(coreReport(endpoints,[cash(2,2),{...cash(1,3),currenc…
0077|     [90m145|[39m  [34mexpect[39m(f[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m' '[39m))[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'GBP'[39m)
0078|     [90m146|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'GBP'[39m)
0079|     [90m   |[39m                           [31m^[39m
0080|     [90m147|[39m })
0081|     [90m148|[39m [34mit[39m([32m'undeclared zeros listed'[39m[33m,[39m()[33m=>[39m{
0082| 
0083| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/6]⎯[22m[39m
0084| 
0085| [41m[1m FAIL [22m[49m evidence/review/r11.test.ts[2m > [22mpre-only expected median discloses basis
0086| [31m[1mAssertionError[22m: expected 'Session labels are taken as given in …' to contain 'common currency basis'[39m
0087| 
0088| Expected: [32m"common currency basis"[39m
0089| Received: [31m"Session labels are taken as given in the input and are never inferred. Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split. Distribution multiplier matching uses a fixed 0.1% relative tolerance. Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified. No external data is fetched; the audit uses only the supplied files. Raw input data is not modified; the report only describes the supplied rows. The price window needs rows both before and on or after the ex-date."[39m
0090| 
0091| [36m [2m❯[22m evidence/review/r11.test.ts:[2m167:65[22m[39m
0092|     [90m165|[39m  [34mexpect[39m(f[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)
0093|     [90m166|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'expected post-split median close 25'[39m)
0094|     [90m167|[39m  expect([...report.limitations,...f.missingEvidence].join(' ')).toCont…
0095|     [90m   |[39m                                                                 [31m^[39m
0096|     [90m168|[39m })
0097|     [90m169|[39m [34mit[39m([32m'combined move is not dated to first leg'[39m[33m,[39m()[33m=>[39m{
0098| 
0099| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/6]⎯[22m[39m
0100| 
0101| [41m[1m FAIL [22m[49m evidence/review/r11.test.ts[2m > [22mcombined move is not dated to first leg
0102| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'ratio of 4 on 2026-03-11'[39m
0103| 
0104| Expected: [32m"ratio of 4 on 2026-03-11"[39m
0105| Received: [31m"X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 4) with no split action record."[39m
0106| 
0107| [36m [2m❯[22m evidence/review/r11.test.ts:[2m172:27[22m[39m
0108|     [90m170|[39m  [35mconst[39m f[33m=[39m[34mfinding[39m([34maudit[39m([][33m,[39m[])[33m,[39m[32m'SPLIT'[39m[33m,[39m[34mday[39m([34m11[39m))
0109|     [90m171|[39m  expect(f.supportingEvidence.filter(e=>e.formulaId.endsWith('SINGLE_DA…
0110|     [90m172|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'ratio of 4 on 2026-03-11'[39m)
0111|     [90m   |[39m                           [31m^[39m
0112|     [90m173|[39m })
0113|     [90m174|[39m
0114| 
0115| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/6]⎯[22m[39m
0116| 
0117| 
0118| [2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m1 passed[39m[22m[90m (2)[39m
0119| [2m      Tests [22m [1m[31m6 failed[39m[22m[2m | [22m[1m[32m21 passed[39m[22m[90m (27)[39m
0120| [2m   Start at [22m 09:17:43
0121| [2m   Duration [22m 1.78s[2m (transform 69%, tests 24%, import 6%, worker 1%)[22m
0122| 
````

## evidence/review/r12.test.ts
SHA-256: 9fd6769961f5c8f6ed71b503d07efa2b01fb30372d11de549b4a4b63aaa81655
Bytes: 6832
Lines: 137

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { serializeReport } from '../../src/io/export';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0007| } from '../../src/core/types';
0008| import { handleAuditRequest } from '../../src/worker/audit.worker';
0009| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0010| 
0011| const CONFIG: AuditConfig = {
0012|   ...DEFAULT_AUDIT_CONFIG,
0013|   priceBasis: 'UNADJUSTED',
0014|   volumeBasis: 'UNADJUSTED',
0015|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0016|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0017| };
0018| const EVENT_DATE = '2026-03-10';
0019| const ASSUMPTION = 'assumes a common currency basis';
0020| 
0021| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0022|   const encoder = new TextEncoder();
0023|   const files: WorkerRequest['files'] = [
0024|     {
0025|       role: 'prices', fileName: 'prices.csv',
0026|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0027|     },
0028|     {
0029|       role: 'actions', fileName: 'actions.csv',
0030|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0031|     },
0032|   ];
0033|   const responses: WorkerResponse[] = [];
0034|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
0035|   const result = responses.find((r) => r.type === 'RESULT');
0036|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0037|   return result.report;
0038| }
0039| 
0040| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0041|   const value = new Decimal(close);
0042|   return {
0043|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0044|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0045|   };
0046| }
0047| 
0048| function action(
0049|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0050|   currency: string | undefined, exDate = EVENT_DATE,
0051| ): CorporateAction {
0052|   return {
0053|     symbol: 'X', exDate, actionType, currency,
0054|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0055|     sourceFile: 'actions:actions.csv', sourceRow,
0056|   };
0057| }
0058| 
0059| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0060|   return runAudit(
0061|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0062|   );
0063| }
0064| 
0065| const p=(d:number,c:number)=>`X,2026-03-${String(d).padStart(2,'0')},${c},${c},${c},${c},${c},100,EUR`
0066| const bad=(d:number)=>p(d,50).replace(',50,',',bad,')
0067| const possible=p(8,50).replace('2026-03-08','invalid')
0068| const record=['X,2026-03-10,stock_split,,4,1,EUR']
0069| const pre=[p(6,100),p(7,100),p(8,100)]
0070| const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
0071| async function get(rows:string[],acts:string[]=[]){
0072|  const f=(await workerReport(rows,acts)).findings.find(x=>x.category==='SPLIT')!
0073|  console.log(f.status,f.hypothesis)
0074|  expect(f.status).not.toBe('CONFIRMED')
0075|  return f
0076| }
0077| it('pre-ex gap',async()=>{
0078|  const f=await get([...pre,bad(9),p(10,25),...post],record)
0079|  expect(f.supportingEvidence.find(x=>x.formulaId==='SPLIT.ACTION_RECORD')!.explanation).toContain('is 2026-03-10')
0080|  expect(f.hypothesis).toContain('surviving-row ratio 4')
0081| })
0082| it('zero and gap',async()=>{
0083|  const prices=[0,0,100,25,25,25].map((c,i)=>price('2026-03-'+String(i+7+Number(i>=3)).padStart(2,'0'),c,i+2,'EUR'))
0084|  const f=runAudit({prices,actions:[{...action('stock_split',undefined,2,'EUR'),splitNum:4n,splitDen:1n}],manifest:[],intraday:[],droppedPrices:[{role:'prices',file:'prices:prices.csv',row:8,code:'INVALID_NUMBER',symbol:'X',date:EVENT_DATE,reliableSymbol:true,reliableDate:true,reliableActionType:false}]},CONFIG,[],{createdAt:'T'}).findings.find(x=>x.category==='SPLIT')!
0085|  expect(f.status).toBe('INDETERMINATE')
0086|  expect(f.hypothesis).toMatch(/ratio is 0 \(surviving-row ratio 4\).*cannot be judged/)
0087| })
0088| for(const multi of [false,true])for(const shape of [0,1,2,3])it('gap '+multi+' '+shape,async()=>{
0089|  const rows=[...pre,p(9,100),...(shape&1?[bad(10)]:[]),...(shape&2?[possible]:[]),...(multi?[p(11,50)]:[]),...post.slice(+multi)]
0090|  const r=await workerReport(rows,[])
0091|  const f=r.findings.find(x=>x.category==='SPLIT')!
0092|  const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))
0093|  expect(legs.map(x=>x.observed)).toEqual(multi?['2','2']:shape?['4']:[])
0094|  if(shape){
0095|  const l=legs[0]!
0096|  expect(l.explanation.includes('spanning')).toBe(Boolean(shape&1))
0097|  expect(l.explanation.includes('may fall')).toBe(Boolean(shape&2))
0098|  expect(l.rowRefs.map(x=>x.row)).toEqual(expect.arrayContaining(shape===3?[6,7]:[6]))
0099|  expect(f.status).not.toBe('CONFIRMED')
0100|  }
0101|  expect(serializeReport({...r,createdAt:'T'})).toEqual(serializeReport({...await workerReport(rows,[]),createdAt:'T'}))
0102| })
0103| it('single date distinguishes median from anchor',async()=>{
0104|  const f=await get([...pre,p(9,106),bad(10),...post])
0105|  expect(f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))!.observed).toBe('4.24')
0106|  expect(f.hypothesis).not.toContain('ratio of 4 on')
0107| })
0108| it('joint zero',()=>{
0109|  const r=coreReport([price('2026-03-09',0,2,'USD'),price('2026-03-12',98,3,'EUR')],[action('cash_dividend',2,2,'EUR'),action('return_of_capital',0,3,'GBP'),action('cash_dividend',1,4,'USD','2026-03-11'),action('return_of_capital',0,5,undefined)])
0110|  const fs=r.findings.filter(x=>x.category==='DISTRIBUTION')
0111|  expect(fs).toHaveLength(2)
0112|  for(const f of fs){
0113|  expect(f.missingEvidence.join(' ')).toContain('prices:prices.csv:2 (USD)')
0114|  expect(JSON.stringify(f)).not.toContain('actions:actions.csv:3 (GBP)')
0115|  }
0116| })
0117| it('unscored leg',async()=>{
0118|  const f=await get([...pre,p(9,100),p(10,110),...post])
0119|  expect(f.hypothesis).not.toContain('split-like ratio of 0.909')
0120| })
0121| it('three dates and leg observations',async()=>{
0122|  const f=await get([...pre,p(9,100),p(10,50),p(11,25),p(12,10),p(13,10),p(14,10),p(15,10)])
0123|  const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))
0124|  expect(legs.map(x=>x.observed)).toEqual(['2','2','2.5'])
0125|  legs.forEach((l,i)=>{
0126|  expect(l.explanation).toContain('into 2026-03-'+(10+i))
0127|  expect(f.hypothesis).toContain('ratio of '+l.observed+' on 2026-03-'+(10+i))
0128|  })
0129|  expect(f.hypothesis).toContain('combined window ratio of 10 (')
0130| })
0131| it('conflict first gap gates both legs',async()=>{
0132|  const f=await get([...pre,p(9,100),p(10,60).replace('EUR','USD'),p(11,50),...post.slice(1)])
0133|  expect(f.eventDate).toBe(EVENT_DATE)
0134|  expect(f.status).toBe('INDETERMINATE')
0135|  expect(f.hypothesis).toContain('cannot be judged')
0136|  expect(f.supportingEvidence.some(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))).toBe(false)
0137| })
````

## evidence/review/r12_astra_run.txt
SHA-256: 8e897eca4c8c117be3ab8a4fe4c9693a4cfe3bde77f2393cbcc5743b5762b10f
Bytes: 7283
Lines: 91

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r12[39m
0003| 
0004| [90mstdout[2m | evidence/review/r12.test.ts[2m > [22m[2mpre-ex gap
0005| [22m[39mSUSPECTED_ANOMALY X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day ratio 4).
0006| 
0007| [90mstdout[2m | evidence/review/r12.test.ts[2m > [22m[2msingle date distinguishes median from anchor
0008| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 1) with no split action record. Dropped price data dated 2026-03-10 (prices:prices.csv:6) falls between the previous surviving row and 2026-03-11, so the first day of the move cannot be proven.
0009| 
0010| [90mstdout[2m | evidence/review/r12.test.ts[2m > [22m[2munscored leg
0011| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 0.9090909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11, a combined window ratio of 4 (candidate 4:1, window-median volume ratio 1) with no split action record.
0012| 
0013| [90mstdout[2m | evidence/review/r12.test.ts[2m > [22m[2mthree dates and leg observations
0014| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10, by a further split-like ratio of 2 on 2026-03-11, and by a further split-like ratio of 2.5 on 2026-03-12, a combined window ratio of 10 (candidate 10:1, window-median volume ratio 1) with no split action record.
0015| 
0016| [90mstdout[2m | evidence/review/r12.test.ts[2m > [22m[2mconflict first gap gates both legs
0017| [22m[39mINDETERMINATE For X on 2026-03-10, the close ratio across the window cannot be judged as split-like because the price currency basis is unproven. The event is reported with no split action record. The move is first observed on trading day 2026-03-11; the audit dropped price data dated in between, so the first day of the move cannot be proven.
0018| 
0019|  [31m❯[39m evidence/review/r12.test.ts [2m([22m[2m15 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[32m 158[2mms[22m[39m
0020| [31m   [31m×[31m pre-ex gap[39m[32m 34[2mms[22m[39m
0021|    [32m✓[39m zero and gap[32m 2[2mms[22m[39m
0022|    [32m✓[39m gap false 0[32m 16[2mms[22m[39m
0023|    [32m✓[39m gap false 1[32m 13[2mms[22m[39m
0024|    [32m✓[39m gap false 2[32m 6[2mms[22m[39m
0025|    [32m✓[39m gap false 3[32m 7[2mms[22m[39m
0026|    [32m✓[39m gap true 0[32m 6[2mms[22m[39m
0027|    [32m✓[39m gap true 1[32m 7[2mms[22m[39m
0028|    [32m✓[39m gap true 2[32m 7[2mms[22m[39m
0029|    [32m✓[39m gap true 3[32m 34[2mms[22m[39m
0030| [31m   [31m×[31m single date distinguishes median from anchor[39m[32m 5[2mms[22m[39m
0031|    [32m✓[39m joint zero[32m 5[2mms[22m[39m
0032| [31m   [31m×[31m unscored leg[39m[32m 5[2mms[22m[39m
0033|    [32m✓[39m three dates and leg observations[32m 4[2mms[22m[39m
0034|    [32m✓[39m conflict first gap gates both legs[32m 5[2mms[22m[39m
0035| 
0036| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 3 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0037| 
0038| [41m[1m FAIL [22m[49m evidence/review/r12.test.ts[2m > [22mpre-ex gap
0039| [31m[1mAssertionError[22m: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'surviving-row ratio 4'[39m
0040| 
0041| Expected: [32m"[7msurviving-row[27m ratio 4"[39m
0042| Received: [31m"[7mX declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day[27m ratio 4[7m).[27m"[39m
0043| 
0044| [36m [2m❯[22m evidence/review/r12.test.ts:[2m80:23[22m[39m
0045|     [90m 78|[39m  [35mconst[39m f[33m=[39m[35mawait[39m [35mget[39m([[33m...[39mpre[33m,[39m[34mbad[39m([34m9[39m)[33m,[39m[34mp[39m([34m10[39m[33m,[39m[34m25[39m)[33m,[39m[33m...[39mpost][33m,[39mrecord)
0046|     [90m 79|[39m  expect(f.supportingEvidence.find(x=>x.formulaId==='SPLIT.ACTION_RECOR…
0047|     [90m 80|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'surviving-row ratio 4'[39m)
0048|     [90m   |[39m                       [31m^[39m
0049|     [90m 81|[39m })
0050|     [90m 82|[39m [34mit[39m([32m'zero and gap'[39m[33m,[39m[35masync[39m()[33m=>[39m{
0051| 
0052| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯[22m[39m
0053| 
0054| [41m[1m FAIL [22m[49m evidence/review/r12.test.ts[2m > [22msingle date distinguishes median from anchor
0055| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'ratio of 4 on'[39m
0056| 
0057| Expected: [32m"ratio of 4 on"[39m
0058| Received: [31m"X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 1) with no split action record. Dropped price data dated 2026-03-10 (prices:prices.csv:6) falls between the previous surviving row and 2026-03-11, so the first day of the move cannot be proven."[39m
0059| 
0060| [36m [2m❯[22m evidence/review/r12.test.ts:[2m106:27[22m[39m
0061|     [90m104|[39m  [35mconst[39m f[33m=[39m[35mawait[39m [35mget[39m([[33m...[39mpre[33m,[39m[34mp[39m([34m9[39m[33m,[39m[34m106[39m)[33m,[39m[34mbad[39m([34m10[39m)[33m,[39m[33m...[39mpost])
0062|     [90m105|[39m  expect(f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_…
0063|     [90m106|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'ratio of 4 on'[39m)
0064|     [90m   |[39m                           [31m^[39m
0065|     [90m107|[39m })
0066|     [90m108|[39m [34mit[39m([32m'joint zero'[39m[33m,[39m()[33m=>[39m{
0067| 
0068| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯[22m[39m
0069| 
0070| [41m[1m FAIL [22m[49m evidence/review/r12.test.ts[2m > [22munscored leg
0071| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'split-like ratio of 0.909'[39m
0072| 
0073| Expected: [32m"split-like ratio of 0.909"[39m
0074| Received: [31m"[7mX close moved by a [27msplit-like ratio of 0.909[7m0909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11, a combined window ratio of 4 (candidate 4:1, window-median volume ratio 1) with no split action record.[27m"[39m
0075| 
0076| [36m [2m❯[22m evidence/review/r12.test.ts:[2m119:27[22m[39m
0077|     [90m117|[39m [34mit[39m([32m'unscored leg'[39m[33m,[39m[35masync[39m()[33m=>[39m{
0078|     [90m118|[39m  [35mconst[39m f[33m=[39m[35mawait[39m [35mget[39m([[33m...[39mpre[33m,[39m[34mp[39m([34m9[39m[33m,[39m[34m100[39m)[33m,[39m[34mp[39m([34m10[39m[33m,[39m[34m110[39m)[33m,[39m[33m...[39mpost])
0079|     [90m119|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'split-like ratio of 0.909'[39m)
0080|     [90m   |[39m                           [31m^[39m
0081|     [90m120|[39m })
0082|     [90m121|[39m [34mit[39m([32m'three dates and leg observations'[39m[33m,[39m[35masync[39m()[33m=>[39m{
0083| 
0084| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯[22m[39m
0085| 
0086| 
0087| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0088| [2m      Tests [22m [1m[31m3 failed[39m[22m[2m | [22m[1m[32m12 passed[39m[22m[90m (15)[39m
0089| [2m   Start at [22m 09:55:44
0090| [2m   Duration [22m 579ms[2m (tests 48%, transform 34%, import 16%, worker 2%)[22m
0091| 
````

## evidence/review/r13.test.ts
SHA-256: 6e563d45b4d0d264e36c95c995eba333d38128f0f1b6274d6d55a3d01cba806e
Bytes: 6296
Lines: 126

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { serializeReport } from '../../src/io/export';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0007| } from '../../src/core/types';
0008| import { handleAuditRequest } from '../../src/worker/audit.worker';
0009| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0010| 
0011| const CONFIG: AuditConfig = {
0012|   ...DEFAULT_AUDIT_CONFIG,
0013|   priceBasis: 'UNADJUSTED',
0014|   volumeBasis: 'UNADJUSTED',
0015|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0016|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0017| };
0018| const EVENT_DATE = '2026-03-10';
0019| const ASSUMPTION = 'assumes a common currency basis';
0020| 
0021| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0022|   const encoder = new TextEncoder();
0023|   const files: WorkerRequest['files'] = [
0024|     {
0025|       role: 'prices', fileName: 'prices.csv',
0026|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0027|     },
0028|     {
0029|       role: 'actions', fileName: 'actions.csv',
0030|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0031|     },
0032|   ];
0033|   const responses: WorkerResponse[] = [];
0034|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
0035|   const result = responses.find((r) => r.type === 'RESULT');
0036|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0037|   return result.report;
0038| }
0039| 
0040| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0041|   const value = new Decimal(close);
0042|   return {
0043|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0044|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0045|   };
0046| }
0047| 
0048| function action(
0049|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0050|   currency: string | undefined, exDate = EVENT_DATE,
0051| ): CorporateAction {
0052|   return {
0053|     symbol: 'X', exDate, actionType, currency,
0054|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0055|     sourceFile: 'actions:actions.csv', sourceRow,
0056|   };
0057| }
0058| 
0059| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0060|   return runAudit(
0061|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0062|   );
0063| }
0064| 
0065| const p=(d:number,c:number)=>`X,2026-03-${String(d).padStart(2,'0')},${c},${c},${c},${c},${c},100,EUR`
0066| const bad=(d:number)=>p(d,50).replace(',50,',',bad,')
0067| const possible=p(8,50).replace('2026-03-08','invalid')
0068| const record=['X,2026-03-10,stock_split,,4,1,EUR']
0069| const pre=[p(6,100),p(7,100),p(8,100)]
0070| const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
0071| import { detectSplitHypotheses, checkSplitEvent } from '../../src/core/split-audit'
0072| const day=(i:number)=>'2026-03-'+String(i).padStart(2,'0')
0073| const rows=(cs:number[])=>cs.map((c,i)=>price(day(i+5),c,i+2,'EUR'))
0074| const split=(d=10)=>({...action('stock_split',undefined,d,'EUR',day(d)),splitNum:4n,splitDen:1n})
0075| const finding=(r:AuditReport)=>r.findings.find(f=>f.category==='SPLIT')!
0076| for(const x of [1.2,1.42,1.5,2.5,7.07,.65,.909,2,1.84,2.16]){
0077|  for(const merged of [true,false])it((merged?'merged ':'single ')+x,()=>{
0078|  const a=Math.round(x*1000)
0079|  const k=x<1?.94:x===2.5?1.045:x===2||x===1.84||x===2.16?1:1.078
0080|  const cs=merged?[a,a,a,a,a,1000,a/4,a/4,a/4,a/4,a/4]:
0081|  [a*k*k,a*k*k,a*k*k,a*k,a,1000,1000/k,1000/k/k,1000/k/k,1000/k/k]
0082|  const f=finding(coreReport(rows(cs),[]))
0083|  if(!merged && [1.2,.909].includes(x)){expect(f).toBeUndefined();return}
0084|  console.log(f?.status,f?.hypothesis)
0085|  expect(f.status).toMatch(/SUSPECTED|INDETERMINATE/)
0086|  expect(f.hypothesis).toContain('window '+day(5)+' to '+day(cs.length+4))
0087|  expect(f.hypothesis).toContain('ratio of '+x+' on '+day(10))
0088|  expect(f.hypothesis.includes('split-like ratio of '+x+' on')).toBe([2,1.84,2.16].includes(x))
0089|  })
0090| }
0091| for(const d of [8,9,10,11,0])it('drop '+d,async()=>{
0092|  const f=finding(await workerReport([...pre,d?bad(d):possible,...post],record))
0093|  expect(f.hypothesis).toContain(([8,11].includes(d)?'single-day':'surviving-row')+' ratio 4')
0094|  expect(f.supportingEvidence.find(e=>e.formulaId==='SPLIT.ACTION_RECORD')!.explanation.includes('cannot be proven')).toBe(!d||d===10)
0095| })
0096| it('same date cannot bind record',()=>{
0097|  const rs=rows([100,25]);rs[1]!.date=rs[0]!.date
0098|  expect(detectSplitHypotheses(rs,[split(5)],CONFIG).some(h=>h.declaredExDate)).toBe(false)
0099| })
0100| it('neighbors',()=>{
0101|  const h=detectSplitHypotheses(rows([100,100,100,100,100,25,25,25,25,25]),[split(7),split(),split(13)],CONFIG).find(h=>h.eventDate===EVENT_DATE)!
0102|  expect([h.windowStartDate,h.windowEndDate]).toEqual([day(7),day(12)])
0103| })
0104| for(const side of ['pre','post'])it('volume '+side,()=>{
0105|  const rs=rows([100,100,100,100,100,25,25,25])
0106|  rs.forEach((r,i)=>{if((i<5)===(side==='pre'))r.volume=0n})
0107|  const c=checkSplitEvent(rs,split(),CONFIG)
0108|  console.log(c.volume,c.missingEvidence,finding(coreReport(rs,[])).hypothesis)
0109|  expect(c.volume.observedRatio?.toString()).toBe(side==='pre'?undefined:'0')
0110| })
0111| it('stable mixed gap',async()=>{
0112|  const run=async()=>serializeReport({...await workerReport([...pre,bad(10),possible,bad(9),p(11,50),...post.slice(1)],[]),createdAt:'T'})
0113|  expect(await run()).toEqual(await run())
0114| })
0115| for(const anchored of [true,false])it('range '+anchored,()=>{
0116|  const f=finding(coreReport(rows([100,100,100,100,100,...Array(5).fill(anchored?25:100)]),[split()]))
0117|  expect(f.hypothesis).toContain('window-median close ratio is '+(anchored?4:1))
0118|  expect([...f.supportingEvidence,...f.counterEvidence].some(e=>e.formulaId.includes('PRICE')&&e.rowRefs.length===10)).toBe(true)
0119|  expect(f.hypothesis).toContain('window 2026-03-05 to 2026-03-14')
0120| })
0121| it('neutral merge explanation',()=>{
0122|  const f=finding(coreReport(rows([120,120,120,120,120,100,30,30,30,30]),[]))
0123|  expect(f.hypothesis).toContain('close ratio of 1.2')
0124|  const e=f.supportingEvidence.find(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')&&e.observed==='1.2')!
0125|  expect(e.explanation).not.toContain('adjacent split-like jumps')
0126| })
````

## evidence/review/r13_astra_run.txt
SHA-256: 0bbc7e41ca629e445fcbe4ace3108c1f790c6087a30b45ef1cec44f72d2df804
Bytes: 14347
Lines: 190

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r13[39m
0003| 
0004| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 1.2
0005| [22m[39mSUSPECTED_ANOMALY X close moved by a close ratio of 1.2 on 2026-03-10 and by a further split-like ratio of 3.333333333333333333333333333 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0006| 
0007| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 1.42
0008| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 1.42 on 2026-03-10 and by a further split-like ratio of 2.816901408450704225352112676 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0009| 
0010| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2msingle 1.42
0011| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 1.42 on 2026-03-10, a window-median ratio of 1.917623696739520331783416762 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
0012| 
0013| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 1.5
0014| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 1.5 on 2026-03-10 and by a further split-like ratio of 2.666666666666666666666666667 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0015| 
0016| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2msingle 1.5
0017| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 1.5 on 2026-03-10, a window-median ratio of 2.025658834584000582892240242 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
0018| 
0019| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 2.5
0020| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 2.5 on 2026-03-10 and by a further split-like ratio of 1.6 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0021| 
0022| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2msingle 2.5
0023| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 2.5 on 2026-03-10, a window-median ratio of 2.981296501562499663396718491 (window 2026-03-05 to 2026-03-14; candidate 3:1, window-median volume ratio 1) with no split action record.
0024| 
0025| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 7.07
0026| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 7.07 on 2026-03-10 and by a further split-like ratio of 0.5657708628005657708628005658 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0027| 
0028| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2msingle 7.07
0029| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 7.07 on 2026-03-10, a window-median ratio of 9.547605307005921651907575008 (window 2026-03-05 to 2026-03-14; candidate 10:1, window-median volume ratio 1) with no split action record.
0030| 
0031| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 0.65
0032| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 0.65 on 2026-03-10 and by a further split-like ratio of 6.153846153846153846153846154 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0033| 
0034| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2msingle 0.65
0035| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 0.65 on 2026-03-10, a window-median ratio of 0.5074868239999998435149687462 (window 2026-03-05 to 2026-03-14; candidate 1:2, window-median volume ratio 1) with no split action record.
0036| 
0037| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 0.909
0038| [22m[39mSUSPECTED_ANOMALY X close moved by a close ratio of 0.909 on 2026-03-10 and by a further split-like ratio of 4.4004400440044004400440044 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0039| 
0040| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 2
0041| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 and by a further split-like ratio of 2 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0042| 
0043| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2msingle 2
0044| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10, a window-median ratio of 2 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
0045| 
0046| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 1.84
0047| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 1.84 on 2026-03-10 and by a further split-like ratio of 2.173913043478260869565217391 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0048| 
0049| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2msingle 1.84
0050| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 1.84 on 2026-03-10, a window-median ratio of 1.84 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
0051| 
0052| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mmerged 2.16
0053| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 2.16 on 2026-03-10 and by a further split-like ratio of 1.851851851851851851851851852 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0054| 
0055| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2msingle 2.16
0056| [22m[39mSUSPECTED_ANOMALY X close moved by a split-like ratio of 2.16 on 2026-03-10, a window-median ratio of 2.16 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
0057| 
0058| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mvolume pre
0059| [22m[39m{ basis: [32m'UNADJUSTED'[39m, expectedRatio: 4 } [
0060|   [32m'A zero pre-split median volume prevents computing the volume ratio.'[39m
0061| ] X close moved by a split-like ratio of 4 on 2026-03-10, a window-median ratio of 4 (window 2026-03-05 to 2026-03-12; candidate 4:1) with no split action record.
0062| 
0063| [90mstdout[2m | evidence/review/r13.test.ts[2m > [22m[2mvolume post
0064| [22m[39m{
0065|   basis: [32m'UNADJUSTED'[39m,
0066|   expectedRatio: 4,
0067|   observedRatio: 0,
0068|   relativeResidual: 1,
0069|   supported: [33mfalse[39m
0070| } [ [32m'The window and basis declarations are complete.'[39m ] X close moved by a split-like ratio of 4 on 2026-03-10, a window-median ratio of 4 (window 2026-03-05 to 2026-03-12; candidate 4:1, window-median volume ratio 0) with no split action record.
0071| 
0072|  [31m❯[39m evidence/review/r13.test.ts [2m([22m[2m33 tests[22m[2m | [22m[31m13 failed[39m[2m)[22m[33m 499[2mms[22m[39m
0073|    [32m✓[39m merged 1.2[32m 31[2mms[22m[39m
0074|    [32m✓[39m single 1.2[32m 13[2mms[22m[39m
0075| [31m   [31m×[31m merged 1.42[39m[32m 45[2mms[22m[39m
0076| [31m   [31m×[31m single 1.42[39m[32m 10[2mms[22m[39m
0077| [31m   [31m×[31m merged 1.5[39m[32m 12[2mms[22m[39m
0078| [31m   [31m×[31m single 1.5[39m[32m 8[2mms[22m[39m
0079| [31m   [31m×[31m merged 2.5[39m[32m 9[2mms[22m[39m
0080| [31m   [31m×[31m single 2.5[39m[32m 5[2mms[22m[39m
0081| [31m   [31m×[31m merged 7.07[39m[32m 38[2mms[22m[39m
0082| [31m   [31m×[31m single 7.07[39m[32m 7[2mms[22m[39m
0083| [31m   [31m×[31m merged 0.65[39m[32m 8[2mms[22m[39m
0084| [31m   [31m×[31m single 0.65[39m[32m 8[2mms[22m[39m
0085|    [32m✓[39m merged 0.909[32m 7[2mms[22m[39m
0086|    [32m✓[39m single 0.909[32m 2[2mms[22m[39m
0087|    [32m✓[39m merged 2[32m 6[2mms[22m[39m
0088|    [32m✓[39m single 2[32m 5[2mms[22m[39m
0089|    [32m✓[39m merged 1.84[32m 6[2mms[22m[39m
0090|    [32m✓[39m single 1.84[32m 13[2mms[22m[39m
0091|    [32m✓[39m merged 2.16[32m 34[2mms[22m[39m
0092|    [32m✓[39m single 2.16[32m 5[2mms[22m[39m
0093|    [32m✓[39m drop 8[32m 31[2mms[22m[39m
0094|    [32m✓[39m drop 9[32m 70[2mms[22m[39m
0095|    [32m✓[39m drop 10[32m 8[2mms[22m[39m
0096|    [32m✓[39m drop 11[32m 6[2mms[22m[39m
0097|    [32m✓[39m drop 0[32m 5[2mms[22m[39m
0098|    [32m✓[39m same date cannot bind record[32m 4[2mms[22m[39m
0099|    [32m✓[39m neighbors[32m 4[2mms[22m[39m
0100|    [32m✓[39m volume pre[32m 18[2mms[22m[39m
0101|    [32m✓[39m volume post[32m 44[2mms[22m[39m
0102|    [32m✓[39m stable mixed gap[32m 16[2mms[22m[39m
0103| [31m   [31m×[31m range true[39m[32m 10[2mms[22m[39m
0104| [31m   [31m×[31m range false[39m[32m 2[2mms[22m[39m
0105| [31m   [31m×[31m neutral merge explanation[39m[32m 7[2mms[22m[39m
0106| 
0107| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 13 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0108| 
0109| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22mmerged 1.42
0110| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22msingle 1.42
0111| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22mmerged 1.5
0112| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22msingle 1.5
0113| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22mmerged 2.5
0114| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22msingle 2.5
0115| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22mmerged 7.07
0116| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22msingle 7.07
0117| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22mmerged 0.65
0118| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22msingle 0.65
0119| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0120| 
0121| [32m- Expected[39m
0122| [31m+ Received[39m
0123| 
0124| [32m- false[39m
0125| [31m+ true[39m
0126| 
0127| [36m [2m❯[22m evidence/review/r13.test.ts:[2m88:64[22m[39m
0128|     [90m 86|[39m  expect(f.hypothesis).toContain('window '+day(5)+' to '+day(cs.length+…
0129|     [90m 87|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'ratio of '[39m[33m+[39mx[33m+[39m[32m' on '[39m[33m+[39m[34mday[39m([34m10[39m))
0130|     [90m 88|[39m  expect(f.hypothesis.includes('split-like ratio of '+x+' on')).toBe([2…
0131|     [90m   |[39m                                                                [31m^[39m
0132|     [90m 89|[39m  })
0133|     [90m 90|[39m }
0134| 
0135| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯[22m[39m
0136| 
0137| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22mrange true
0138| [31m[1mAssertionError[22m: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'window 2026-03-05 to 2026-03-14'[39m
0139| 
0140| Expected: [32m"window 2026-03-05 to 2026-03-14"[39m
0141| Received: [31m"X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day ratio 4)."[39m
0142| 
0143| [36m [2m❯[22m evidence/review/r13.test.ts:[2m119:23[22m[39m
0144|     [90m117|[39m  expect(f.hypothesis).toContain('window-median close ratio is '+(ancho…
0145|     [90m118|[39m  expect([...f.supportingEvidence,...f.counterEvidence].some(e=>e.formu…
0146|     [90m119|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'window 2026-03-05 to 2026-03-14'[39m)
0147|     [90m   |[39m                       [31m^[39m
0148|     [90m120|[39m })
0149|     [90m121|[39m [34mit[39m([32m'neutral merge explanation'[39m[33m,[39m()[33m=>[39m{
0150| 
0151| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯[22m[39m
0152| 
0153| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22mrange false
0154| [31m[1mAssertionError[22m: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'window 2026-03-05 to 2026-03-14'[39m
0155| 
0156| Expected: [32m"window 2026-03-05 to 2026-03-14"[39m
0157| Received: [31m"X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 1, expected post-split median close 25."[39m
0158| 
0159| [36m [2m❯[22m evidence/review/r13.test.ts:[2m119:23[22m[39m
0160|     [90m117|[39m  expect(f.hypothesis).toContain('window-median close ratio is '+(ancho…
0161|     [90m118|[39m  expect([...f.supportingEvidence,...f.counterEvidence].some(e=>e.formu…
0162|     [90m119|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'window 2026-03-05 to 2026-03-14'[39m)
0163|     [90m   |[39m                       [31m^[39m
0164|     [90m120|[39m })
0165|     [90m121|[39m [34mit[39m([32m'neutral merge explanation'[39m[33m,[39m()[33m=>[39m{
0166| 
0167| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯[22m[39m
0168| 
0169| [41m[1m FAIL [22m[49m evidence/review/r13.test.ts[2m > [22mneutral merge explanation
0170| [31m[1mAssertionError[22m: expected 'Single-day close ratio into 2026-03-1…' not to contain 'adjacent split-like jumps'[39m
0171| 
0172| Expected: [32m"adjacent split-like jumps"[39m
0173| Received: [31m"Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."[39m
0174| 
0175| [36m [2m❯[22m evidence/review/r13.test.ts:[2m125:28[22m[39m
0176|     [90m123|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'close ratio of 1.2'[39m)
0177|     [90m124|[39m  const e=f.supportingEvidence.find(e=>e.formulaId.endsWith('SINGLE_DAY…
0178|     [90m125|[39m  [34mexpect[39m(e[33m.[39mexplanation)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'adjacent split-like jumps'[39m)
0179|     [90m   |[39m                            [31m^[39m
0180|     [90m126|[39m })
0181|     [90m127|[39m
0182| 
0183| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯[22m[39m
0184| 
0185| 
0186| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0187| [2m      Tests [22m [1m[31m13 failed[39m[22m[2m | [22m[1m[32m20 passed[39m[22m[90m (33)[39m
0188| [2m   Start at [22m 10:16:41
0189| [2m   Duration [22m 936ms[2m (tests 75%, transform 16%, import 7%, worker 1%)[22m
0190| 
````

## evidence/review/repro-r11-coordinator.test.ts (part 1/2)
SHA-256: 7888c0225ada38f62ab38ddab7bc7af957e1e12a9923ada03c33a0d378d99a70
Bytes: 18871
Lines: 398
Part: 1/2, lines 1-182

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { serializeReport } from '../../src/io/export';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0007| } from '../../src/core/types';
0008| import { handleAuditRequest } from '../../src/worker/audit.worker';
0009| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0010| 
0011| const CONFIG: AuditConfig = {
0012|   ...DEFAULT_AUDIT_CONFIG,
0013|   priceBasis: 'UNADJUSTED',
0014|   volumeBasis: 'UNADJUSTED',
0015|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0016|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0017| };
0018| const EVENT_DATE = '2026-03-10';
0019| const ASSUMPTION = 'assumes a common currency basis';
0020| 
0021| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0022|   const encoder = new TextEncoder();
0023|   const files: WorkerRequest['files'] = [
0024|     {
0025|       role: 'prices', fileName: 'prices.csv',
0026|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0027|     },
0028|     {
0029|       role: 'actions', fileName: 'actions.csv',
0030|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0031|     },
0032|   ];
0033|   const responses: WorkerResponse[] = [];
0034|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
0035|   const result = responses.find((r) => r.type === 'RESULT');
0036|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0037|   return result.report;
0038| }
0039| 
0040| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0041|   const value = new Decimal(close);
0042|   return {
0043|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0044|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0045|   };
0046| }
0047| 
0048| function action(
0049|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0050|   currency: string | undefined, exDate = EVENT_DATE,
0051| ): CorporateAction {
0052|   return {
0053|     symbol: 'X', exDate, actionType, currency,
0054|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0055|     sourceFile: 'actions:actions.csv', sourceRow,
0056|   };
0057| }
0058| 
0059| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0060|   return runAudit(
0061|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0062|   );
0063| }
0064| 
0065| function distFinding(report: AuditReport, exDate = EVENT_DATE) {
0066|   const finding = report.findings.find((f) => f.category === 'DISTRIBUTION' && f.eventDate === exDate);
0067|   expect(finding).toBeDefined();
0068|   return finding!;
0069| }
0070| 
0071| function splitFinding(report: AuditReport, exDate = EVENT_DATE) {
0072|   const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === exDate);
0073|   expect(finding).toBeDefined();
0074|   return finding!;
0075| }
0076| 
0077| // Recorded 4:1 split, ex-date 03-10, surviving row ON ex-date, plus one
0078| // price row whose date field is unusable (unreliable date -> possible set).
0079| const ON_DATE_PRICES = [
0080|   'X,2026-03-07,100,100,100,100,100,100,EUR',
0081|   'X,2026-03-08,100,100,100,100,100,100,EUR',
0082|   'X,2026-03-09,100,100,100,100,100,100,EUR',
0083|   'X,2026-03-10,25,25,25,25,25,400,EUR',
0084|   'X,2026-03-11,25,25,25,25,25,400,EUR',
0085|   'X,2026-03-12,25,25,25,25,25,400,EUR',
0086|   'X,2026-03-13,25,25,25,25,25,400,EUR',
0087|   'X,not-a-date,50,50,50,50,50,200,EUR',
0088| ];
0089| const SPLIT_ACTION = 'X,2026-03-10,stock_split,,4,1,EUR';
0090| 
0091| describe('R11 coordinator probes: candidate defects (failure = defect reproduced)', () => {
0092|   it('D-cand-1 ACTION_RECORD does not claim the first trading day is unprovable when a surviving row sits on the ex-date', async () => {
0093|     const report = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
0094|     const finding = splitFinding(report);
0095|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0096|     // A surviving price row exists on the ex-date itself, so the first
0097|     // trading day on/after the ex-date IS provable (= ex-date).
0098|     expect(record.explanation).not.toContain('cannot be proven');
0099|   });
0100| 
0101|   it('D-cand-2 zero pre-median: hypothesis text and missingEvidence do not contradict on computability', () => {
0102|     const prices = [
0103|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0104|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
0105|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0106|     ];
0107|     const split: CorporateAction = {
0108|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
0109|       splitNum: 2n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0110|     };
0111|     const report = coreReport(prices, [split]);
0112|     const finding = splitFinding(report);
0113|     expect(finding.status).toBe('INDETERMINATE');
0114|     expect(finding.missingEvidence.join(' ')).toContain('zero pre-split median');
0115|     // The hypothesis text presents a computed window-median ratio; the
0116|     // missing-evidence sentence must not simultaneously say the ratio
0117|     // cannot be computed.
0118|     const presentsRatio = /window-median close ratio is/.test(finding.hypothesis);
0119|     const saysUncomputable = /prevents computing the price ratio/.test(finding.missingEvidence.join(' '));
0120|     expect(presentsRatio && saysUncomputable).toBe(false);
0121|   });
0122| 
0123|   it('D-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg', async () => {
0124|     const report = await workerReport([
0125|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0126|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0127|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0128|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0129|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0130|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0131|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0132|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0133|     ], []);
0134|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0135|     // On 2026-03-11 the close moved 100 -> 50 (ratio 2); the ratio-4 move
0136|     // completed on 2026-03-12. The hypothesis must not date ratio 4 to 03-11.
0137|     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-11');
0138|   });
0139| 
0140|   it('D-cand-4 (Astra D-03) pre-only expected median presentation discloses the basis assumption', () => {
0141|     const split: CorporateAction = {
0142|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
0143|       splitNum: 4n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0144|     };
0145|     const report = coreReport([
0146|       price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
0147|       price('2026-03-09', 120, 4, undefined),
0148|     ], [split]);
0149|     const finding = splitFinding(report);
0150|     expect(finding.hypothesis).toContain('expected post-split median close 25');
0151|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0152|   });
0153| 
0154|   it('D-cand-5 (Astra D-04) ordinary conflict reason does not name a zero-amount row', () => {
0155|     const report = coreReport(
0156|       [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-10', 97, 3, 'EUR')],
0157|       [
0158|         action('cash_dividend', 2, 2, 'EUR'),
0159|         action('cash_dividend', 1, 3, 'USD'),
0160|         action('cash_dividend', 0, 4, 'GBP'),
0161|       ],
0162|     );
0163|     const finding = distFinding(report);
0164|     expect(finding.hypothesis).toContain('conflicting currencies:');
0165|     expect(finding.hypothesis).not.toContain('(GBP)');
0166|   });
0167| 
0168|   it('D-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day', async () => {
0169|     const report = await workerReport([
0170|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0171|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0172|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0173|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0174|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0175|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0176|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0177|     ], [SPLIT_ACTION]);
0178|     const finding = splitFinding(report);
0179|     expect(finding.hypothesis).toContain('first observed in the surviving price rows');
0180|     expect(finding.hypothesis).not.toContain('single-day ratio');
0181|   });
0182| 
````

