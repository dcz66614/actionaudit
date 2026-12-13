## evidence/test_logs/FIX12-2-gates.txt (part 2/2)
SHA-256: 964af402b60ad405d5c78e145cf710520c89d3926e693c7c32e62822b80059b3
Bytes: 3185
Lines: 71
Part: 2/2, lines 56-71

````text
0056| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0057| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0058| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0059| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0060| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0061| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0062| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0063| verify-privacy OK (no storage/telemetry literals)
0064| privacy exit:0
0065| --- test:e2e ---
0066|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (3.8s)
0067|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (17.4s)
0068|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (2.0s)
0069|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (316ms)
0070| 
0071|   18 passed (50.0s)
````

## evidence/test_logs/FIX13-gates.txt
SHA-256: 428e4a675568cb59e107fbe1e7aa00159b7e2963b21423f7a40dcccd28375ba8
Bytes: 7970
Lines: 139

````text
0001| === npm run typecheck ===
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| EXIT typecheck: 0
0007| === npm test ===
0008|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 62[2mms[22m[39m
0009|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 20[2mms[22m[39m
0010|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 8[2mms[22m[39m
0011|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 17[2mms[22m[39m
0012|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 7[2mms[22m[39m
0013|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0014| 
0015| [2m Test Files [22m [1m[32m61 passed[39m[22m[90m (61)[39m
0016| [2m      Tests [22m [1m[32m737 passed[39m[22m[90m (737)[39m
0017| [2m   Start at [22m 10:22:18
0018| [2m   Duration [22m 37.22s[2m (tests 78%, import 12%, transform 7%, worker 2%)[22m
0019| 
0020| [2m    Isolate [22m [33m61 workers spawned[39m[2m · ~622ms startup each (spawn + environment, per file)[22m
0021| [2m            [22m [2mat least ~12.03s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0022| 
0023| === npm run build ===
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
0034| dist/assets/audit.worker-m2v7o_aM.js  135.41 kB
0035| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0036| dist/assets/index-BnvdNt3o.js         299.16 kB │ gzip: 97.17 kB
0037| ✓ built in 3.87s
0038| EXIT build: 0
0039| === npm run verify:fixtures ===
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
0098| EXIT verify:fixtures: 0
0099| === node scripts/verify-privacy.mjs ===
0100| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0101| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0102| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0103| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0104| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0105| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0106| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0107| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0108| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0109| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0110| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0111| verify-privacy OK (no storage/telemetry literals)
0112| EXIT verify-privacy: 0
0113| === npm run test:e2e ===
0114| > playwright test
0115| 
0116| 
0117| Running 18 tests using 1 worker
0118| 
0119|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (1.4s)
0120|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (873ms)
0121|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (1.4s)
0122|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (1.4s)
0123|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.2s)
0124|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (1.2s)
0125|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (1.1s)
0126|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (1.1s)
0127|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (3.0s)
0128|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (1.8s)
0129|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.5s)
0130|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.2s)
0131|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.0s)
0132|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (1.8s)
0133|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (3.9s)
0134|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (15.3s)
0135|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.0s)
0136|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (176ms)
0137| 
0138|   18 passed (47.9s)
0139| EXIT test:e2e: 0 (18 passed, first run)
````

## evidence/test_logs/FIX2-1-gates.txt
SHA-256: 112dd15ee511ef1fa070a8a3dbb510500d0a34e820640b24784ce6f81f1c88a5
Bytes: 1009
Lines: 24

````text
0001| === typecheck ===
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| exit=0
0007| === test ===
0008| [2m   Start at [22m 04:29:35
0009| [2m   Duration [22m 15.80s[2m (tests 86%, import 9%, transform 4%, worker 1%)[22m
0010| 
0011| [2m    Isolate [22m [33m27 workers spawned[39m[2m · ~626ms startup each (spawn + environment, per file)[22m
0012| [2m            [22m [2mat least ~5.00s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0013| 
0014| === build ===
0015| dist/assets/audit.worker-DQMwysX0.js  101.51 kB
0016| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0017| dist/assets/index-CXQV2rRQ.js         298.34 kB │ gzip: 96.91 kB
0018| ✓ built in 2.35s
0019| === verify:fixtures ===
0020| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0021| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0022| verify:fixtures OK (all checks passed)
0023| [2m Test Files [22m [1m[32m27 passed[39m[22m[90m (27)[39m
0024| [2m      Tests [22m [1m[32m239 passed[39m[22m[90m (239)[39m
````

## evidence/test_logs/FIX2-2-gates.txt
SHA-256: 10c51faae91f36565097177abf8832ab9554203015aa025c19d4009e6d10d41b
Bytes: 447
Lines: 15

````text
0001| === typecheck ===
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| exit=0
0007| === test ===
0008| [2m Test Files [22m [1m[32m29 passed[39m[22m[90m (29)[39m
0009| [2m      Tests [22m [1m[32m251 passed[39m[22m[90m (251)[39m
0010| === build ===
0011| dist/assets/index-Dpj0IjOw.js         298.34 kB │ gzip: 96.91 kB
0012| ✓ built in 2.88s
0013| === verify:fixtures ===
0014| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0015| verify:fixtures OK (all checks passed)
````

## evidence/test_logs/FIX2-3-gates.txt
SHA-256: 0e01eac8a1de84fdc8d4c8ef94fe36c6e2e6ca383e1a56e299c826ee96c01dbc
Bytes: 447
Lines: 15

````text
0001| === typecheck ===
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| exit=0
0007| === test ===
0008| [2m Test Files [22m [1m[32m30 passed[39m[22m[90m (30)[39m
0009| [2m      Tests [22m [1m[32m262 passed[39m[22m[90m (262)[39m
0010| === build ===
0011| dist/assets/index-KoI1QxFP.js         298.34 kB │ gzip: 96.89 kB
0012| ✓ built in 2.45s
0013| === verify:fixtures ===
0014| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0015| verify:fixtures OK (all checks passed)
````

## evidence/test_logs/FIX2-4-gates.txt
SHA-256: a688320227be10a585cfca20b86df58caba5c6740632da115c1b7fd510cab41e
Bytes: 1130
Lines: 24

````text
0001| === typecheck ===
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| exit=0
0007| === test ===
0008| [2m Test Files [22m [1m[32m30 passed[39m[22m[90m (30)[39m
0009| [2m      Tests [22m [1m[32m262 passed[39m[22m[90m (262)[39m
0010| === build ===
0011| dist/assets/index-wh-xoTDz.js         298.76 kB │ gzip: 97.05 kB
0012| ✓ built in 2.47s
0013| === verify:fixtures ===
0014| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0015| verify:fixtures OK (all checks passed)
0016| === test:e2e ===
0017|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (987ms)
0018|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (1.8s)
0019|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (3.8s)
0020|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (16.5s)
0021|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (827ms)
0022|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (231ms)
0023| 
0024|   18 passed (46.0s)
````

## evidence/test_logs/FIX3-1-gates.txt
SHA-256: 9f953bf32fb7c8488b0be6f3bd10bec556f5111692ef9afbb51c23c6266ca7b9
Bytes: 1378
Lines: 32

````text
0001| == FIX3-1 gates 2026-12-13T05:00:47Z ==
0002| $ npm run typecheck
0003| exit=0
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| $ npm run test
0009| exit=0
0010| [2m   Duration [22m 16.50s[2m (tests 77%, transform 12%, import 9%, worker 2%)[22m
0011| 
0012| [2m    Isolate [22m [33m30 workers spawned[39m[2m · ~565ms startup each (spawn + environment, per file)[22m
0013| [2m            [22m [2mat least ~5.08s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0014| 
0015| $ npm run build
0016| exit=0
0017| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0018| dist/assets/audit.worker-D0QkUJht.js  103.70 kB
0019| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0020| dist/assets/index-CLQIrTFc.js         299.05 kB │ gzip: 97.14 kB
0021| ✓ built in 3.02s
0022| $ npm run verify:fixtures
0023| exit=0
0024| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0025| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0026| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0027| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0028| verify:fixtures OK (all checks passed)
0029| $ npx vitest run --config evidence/review/vitest.repro-r3.config.ts
0030| exit=1
0031| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 5 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0032| [2m      Tests [22m [1m[31m5 failed[39m[22m[2m | [22m[1m[32m23 passed[39m[22m[90m (28)[39m
````

## evidence/test_logs/FIX3-2-gates.txt
SHA-256: 9d1d728ed94d83e88dd9c35d56ec89ddb9b68de197b04b7bbcf9ec876b51236c
Bytes: 1736
Lines: 39

````text
0001| == FIX3-2 gates 2026-12-13T05:02:57Z ==
0002| $ npm run typecheck
0003| exit=0
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| $ npm run test
0009| exit=0
0010| [2m   Duration [22m 16.18s[2m (tests 79%, transform 10%, import 10%, worker 1%)[22m
0011| 
0012| [2m    Isolate [22m [33m30 workers spawned[39m[2m · ~578ms startup each (spawn + environment, per file)[22m
0013| [2m            [22m [2mat least ~5.20s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0014| 
0015| $ npm run build
0016| exit=0
0017| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0018| dist/assets/audit.worker-JbkowrmE.js  106.94 kB
0019| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0020| dist/assets/index-BHalvyRJ.js         299.05 kB │ gzip: 97.14 kB
0021| ✓ built in 2.57s
0022| $ npm run verify:fixtures
0023| exit=0
0024| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0025| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0026| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0027| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0028| verify:fixtures OK (all checks passed)
0029| $ npm run test:e2e
0030| exit=0
0031|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (14.8s)
0032|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.0s)
0033|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (387ms)
0034| 
0035|   18 passed (45.8s)
0036| $ npx vitest run --config evidence/review/vitest.repro-r3.config.ts
0037| exit=1
0038| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 2 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0039| [2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m26 passed[39m[22m[90m (28)[39m
````

## evidence/test_logs/FIX3-3-gates.txt
SHA-256: a5afedc8da017a4ab77627e39fe150a868b451f30b1253f1722a9cb721cb9f26
Bytes: 2076
Lines: 47

````text
0001| == FIX3-3 gates 2026-12-13T05:05:57Z ==
0002| $ npm run typecheck
0003| exit=0
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| $ npm run test
0009| exit=0
0010| [2m   Start at [22m 05:06:11
0011| [2m   Duration [22m 16.09s[2m (tests 83%, import 11%, transform 4%, worker 2%)[22m
0012| 
0013| [2m    Isolate [22m [33m33 workers spawned[39m[2m · ~571ms startup each (spawn + environment, per file)[22m
0014| [2m            [22m [2mat least ~5.71s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0015| 
0016| $ npm run build
0017| exit=0
0018| computing gzip size...
0019| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0020| dist/assets/audit.worker-CvfEOGSm.js  107.09 kB
0021| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0022| dist/assets/index-pQ1rFtUh.js         299.05 kB │ gzip: 97.14 kB
0023| ✓ built in 2.83s
0024| $ npm run verify:fixtures
0025| exit=0
0026| PASS types.ts LIMITS maxFileBytes 25 MiB
0027| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0028| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0029| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0030| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0031| verify:fixtures OK (all checks passed)
0032| $ npm run test:e2e
0033| exit=0
0034|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (4.6s)
0035|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (16.9s)
0036|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.2s)
0037|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (225ms)
0038| 
0039|   18 passed (50.8s)
0040| $ node scripts/verify-privacy.mjs
0041| exit=0
0042| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0043| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0044| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0045| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0046| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0047| verify-privacy OK (no storage/telemetry literals)
````

## evidence/test_logs/FIX4-1-gates.txt
SHA-256: 2d3a7be34c0a14faf8b6ffd68c6ce51ccaef786bb91f09354612b2d7f287473b
Bytes: 1443
Lines: 35

````text
0001| == repro K-01 (red baseline: 6 failed) ==
0002| 
0003| [2m Test Files [22m [1m[32m1 passed[39m[22m[2m | [22m[33m1 skipped[39m[90m (2)[39m
0004| [2m      Tests [22m [1m[32m6 passed[39m[22m[2m | [22m[33m34 skipped[39m[90m (40)[39m
0005| [2m   Start at [22m 05:23:24
0006| [2m   Duration [22m 677ms[2m (import 41%, tests 35%, transform 19%, worker 5%)[22m
0007| 
0008| repro exit:0
0009| == npm run typecheck ==
0010| exit:0
0011| 
0012| > actionaudit@0.1.0 typecheck
0013| > tsc --noEmit
0014| 
0015| == npm run test ==
0016| exit:0
0017| [2m   Duration [22m 21.15s[2m (tests 84%, import 11%, transform 3%, worker 2%)[22m
0018| 
0019| [2m    Isolate [22m [33m34 workers spawned[39m[2m · ~686ms startup each (spawn + environment, per file)[22m
0020| [2m            [22m [2mat least ~7.09s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0021| 
0022| == npm run build ==
0023| exit:0
0024| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0025| dist/assets/audit.worker-CdoRRYle.js  107.18 kB
0026| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0027| dist/assets/index-BTx02W2D.js         299.16 kB │ gzip: 97.17 kB
0028| ✓ built in 2.66s
0029| == npm run verify:fixtures ==
0030| exit:0
0031| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0032| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0033| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0034| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0035| verify:fixtures OK (all checks passed)
````

## evidence/test_logs/FIX4-2-gates.txt
SHA-256: ab8fa447437acac22749f14defeb87d49c4c8fc3a3a03777c08cb5d16bc37a34
Bytes: 1490
Lines: 37

````text
0001| == repro K-02/K-03/K-05/K-06 (red baseline: 5 failed) ==
0002| 
0003| [2m Test Files [22m [1m[32m1 passed[39m[22m[2m | [22m[33m1 skipped[39m[90m (2)[39m
0004| [2m      Tests [22m [1m[32m5 passed[39m[22m[2m | [22m[33m35 skipped[39m[90m (40)[39m
0005| [2m   Start at [22m 05:25:52
0006| [2m   Duration [22m 647ms[2m (import 51%, transform 29%, tests 15%, worker 4%)[22m
0007| 
0008| repro exit:0
0009| == npm run typecheck ==
0010| exit:0
0011| > actionaudit@0.1.0 typecheck
0012| > tsc --noEmit
0013| 
0014| == npm run test ==
0015| exit:0
0016| [2m Test Files [22m [1m[32m34 passed[39m[22m[90m (34)[39m
0017| [2m      Tests [22m [1m[32m312 passed[39m[22m[90m (312)[39m
0018| [2m    Isolate [22m [33m34 workers spawned[39m[2m · ~589ms startup each (spawn + environment, per file)[22m
0019| [2m            [22m [2mat least ~6.08s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0020| 
0021| == npm run build ==
0022| exit:0
0023| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0024| dist/assets/index-Dq_H20_4.js         299.16 kB │ gzip: 97.17 kB
0025| ✓ built in 2.51s
0026| == npm run verify:fixtures ==
0027| exit:0
0028| verify:fixtures OK (all checks passed)
0029| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0030| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0031| verify:fixtures OK (all checks passed)
0032| == npm run test:e2e ==
0033| exit:0
0034|   18 passed (56.2s)
0035|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (223ms)
0036| 
0037|   18 passed (56.2s)
````

## evidence/test_logs/FIX4-3-gates.txt
SHA-256: 091583d90cf7991fa44204b3e260d0fe3224e105e88b39ab14b4c385d7812950
Bytes: 1661
Lines: 42

````text
0001| == repro-r4 migrated (red baseline: astra 12 failed, coordinator 1 failed) ==
0002| 
0003| [2m Test Files [22m [1m[32m2 passed[39m[22m[90m (2)[39m
0004| [2m      Tests [22m [1m[32m40 passed[39m[22m[90m (40)[39m
0005| [2m   Start at [22m 05:28:43
0006| [2m   Duration [22m 1.28s[2m (tests 82%, import 10%, transform 7%, worker 1%)[22m
0007| 
0008| repro exit:0
0009| == npm run typecheck ==
0010| exit:0
0011| > actionaudit@0.1.0 typecheck
0012| > tsc --noEmit
0013| 
0014| == npm run test ==
0015| exit:0
0016| [2m Test Files [22m [1m[32m36 passed[39m[22m[90m (36)[39m
0017| [2m      Tests [22m [1m[32m357 passed[39m[22m[90m (357)[39m
0018| [2m    Isolate [22m [33m36 workers spawned[39m[2m · ~614ms startup each (spawn + environment, per file)[22m
0019| [2m            [22m [2mat least ~6.75s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0020| 
0021| == npm run build ==
0022| exit:0
0023| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0024| dist/assets/index-BiH8zT7z.js         299.16 kB │ gzip: 97.17 kB
0025| ✓ built in 3.04s
0026| == npm run verify:fixtures ==
0027| exit:0
0028| verify:fixtures OK (all checks passed)
0029| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0030| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0031| verify:fixtures OK (all checks passed)
0032| == npm run test:e2e ==
0033| exit:0
0034|   18 passed (45.5s)
0035|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (312ms)
0036| 
0037|   18 passed (45.5s)
0038| == verify:privacy ==
0039| exit:0
0040| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0041| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0042| verify-privacy OK (no storage/telemetry literals)
````

## evidence/test_logs/FIX5-1-gates.txt
SHA-256: ee5697c096f8378fdf7c5395eca480fccd5406e7473d0e72cdc61581a6775556
Bytes: 2989
Lines: 53

````text
0001| == FIX5-1 gates 2026-12-13T05:55:25Z ==
0002| $ npm run typecheck
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| exit=0
0008| $ npm run test
0009| [2m   Start at [22m 05:55:40
0010| [2m   Duration [22m 19.24s[2m (tests 84%, import 12%, transform 2%, worker 2%)[22m
0011| 
0012| [2m    Isolate [22m [33m37 workers spawned[39m[2m · ~606ms startup each (spawn + environment, per file)[22m
0013| [2m            [22m [2mat least ~6.87s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0014| 
0015| exit=0
0016| $ npm run build
0017| computing gzip size...
0018| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0019| dist/assets/audit.worker-Bd2TOzsL.js  113.84 kB
0020| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0021| dist/assets/index-CG01CZmi.js         299.16 kB │ gzip: 97.16 kB
0022| ✓ built in 2.59s
0023| exit=0
0024| $ npm run verify:fixtures
0025| PASS types.ts LIMITS maxFileBytes 25 MiB
0026| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0027| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0028| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0029| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0030| verify:fixtures OK (all checks passed)
0031| exit=0
0032| $ node scripts/verify-privacy.mjs
0033| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0034| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0035| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0036| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0037| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0038| verify-privacy OK (no storage/telemetry literals)
0039| exit=0
0040| $ npm run test:e2e
0041|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (2.8s)
0042|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (1.5s)
0043|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.3s)
0044|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.2s)
0045|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.1s)
0046|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (1.7s)
0047|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (3.9s)
0048|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (15.1s)
0049|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.9s)
0050|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (264ms)
0051| 
0052|   18 passed (47.1s)
0053| exit=0
````

## evidence/test_logs/FIX5-2-gates.txt
SHA-256: 1d59f96c7265c9e0669b89ef08b386802d8a5628ca90c70b5f423e68d8b9f97a
Bytes: 3216
Lines: 61

````text
0001| == FIX5-2 gates 2026-12-13T06:10:45Z ==
0002| $ npm run typecheck
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| exit=0
0008| $ npm run test
0009|  Test Files  39 passed (39)
0010|       Tests  394 passed (394)
0011|    Start at  06:11:04
0012|    Duration  25.41s (tests 81%, import 13%, worker 3%, transform 3%)
0013| 
0014|     Isolate  39 workers spawned · ~762ms startup each (spawn + environment, per file)
0015|              at least ~9.15s faster with isolate: false — reuses workers across files instead of one per file
0016| 
0017| exit=0
0018| $ npm run build
0019| ✓ 42 modules transformed.
0020| rendering chunks...
0021| computing gzip size...
0022| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0023| dist/assets/audit.worker-DxLGFjOo.js  113.83 kB
0024| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0025| dist/assets/index-CLKwIEUJ.js         299.16 kB │ gzip: 97.17 kB
0026| ✓ built in 3.60s
0027| exit=0
0028| $ npm run verify:fixtures
0029| PASS types.ts LIMITS maxActionRows 10000
0030| PASS types.ts LIMITS maxIntradayRows 250000
0031| PASS types.ts LIMITS maxFileBytes 25 MiB
0032| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0033| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0034| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0035| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0036| verify:fixtures OK (all checks passed)
0037| exit=0
0038| $ node scripts/verify-privacy.mjs
0039| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0040| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0041| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0042| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0043| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0044| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0045| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0046| verify-privacy OK (no storage/telemetry literals)
0047| exit=0
0048| $ npm run test:e2e
0049|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (4.2s)
0050|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (2.4s)
0051|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.8s)
0052|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (2.1s)
0053|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (2.7s)
0054|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (2.6s)
0055|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (7.3s)
0056|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (26.0s)
0057|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.5s)
0058|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (252ms)
0059| 
0060|   18 passed (1.2m)
0061| exit=0
````

## evidence/test_logs/FIX6-1-gates.txt
SHA-256: a0f1ab4fb3446399261b525716b7ad5f43ee9cb463cbf8b872e61561db191cbd
Bytes: 562
Lines: 23

````text
0001| P048 T013 fix6-1 gates 2026-12-13T06:35:05Z
0002| repro-r6 baseline: 12 failed / 15 passed (27)
0003| repro-r6 after fix6-1: 8 failed / 19 passed (27) — J-02 x2 + J-03 x2 green; J-01/J-04/J-05 pending fix6-2
0004| 
0005| == npm run typecheck ==
0006| exit=0
0007| 
0008| == npm test ==
0009| exit=0
0010| [2m Test Files [22m [1m[32m39 passed[39m[22m[90m (39)[39m
0011| [2m      Tests [22m [1m[32m394 passed[39m[22m[90m (394)[39m
0012| 
0013| == npm run build ==
0014| exit=0
0015| ✓ built in 2.63s
0016| 
0017| == npm run verify:fixtures ==
0018| exit=0
0019| verify:fixtures OK (all checks passed)
0020| 
0021| == npm run test:e2e ==
0022| exit=0
0023|   18 passed (49.2s)
````

## evidence/test_logs/FIX6-2-gates.txt
SHA-256: 3f8c30115af8184bcaa9785f4a38cae451f3ee2e69152f440030632b16a55837
Bytes: 1204
Lines: 36

````text
0001| P048 T013 fix6-2 gates 2026-12-13T06:42:09Z
0002| repro-r6 after fix6-2 (pre-migration run): 27 passed / 27
0003| 
0004| == npm run typecheck ==
0005| exit=0
0006| 
0007| == npm test ==
0008| exit=0
0009| [2m Test Files [22m [1m[32m42 passed[39m[22m[90m (42)[39m
0010| [2m      Tests [22m [1m[32m429 passed[39m[22m[90m (429)[39m
0011| 
0012| == npm run build ==
0013| exit=0
0014| ✓ built in 2.43s
0015| 
0016| == npm run verify:fixtures ==
0017| exit=0
0018| PASS types.ts LIMITS maxFileBytes 25 MiB
0019| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0020| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0021| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0022| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0023| verify:fixtures OK (all checks passed)
0024| 
0025| == npm run test:e2e ==
0026| exit=0
0027|   18 passed (43.1s)
0028| 
0029| == node scripts/verify-privacy.mjs ==
0030| exit=0
0031| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0032| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0033| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0034| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0035| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0036| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
````

## evidence/test_logs/FIX7-1-gates.txt
SHA-256: 012a1e9f7cfedfba76e5e6b999b166edbf51cb82dc6c0ef87557ac2870925852
Bytes: 6701
Lines: 131

````text
0001| == repro-r7 (fix7-1 subset expect H-01/H-02/H-06 green, 9 fix7-2 failures remain)
0002| [2m Test Files [22m [1m[31m2 failed[39m[22m[90m (2)[39m
0003| [2m      Tests [22m [1m[31m9 failed[39m[22m[2m | [22m[1m[32m7 passed[39m[22m[90m (16)[39m
0004| [2m   Start at [22m 07:15:24
0005| [2m   Duration [22m 986ms[2m (tests 60%, import 17%, transform 16%, worker 6%)[22m
0006| 
0007| repro exit=1
0008| == typecheck
0009| 
0010| > actionaudit@0.1.0 typecheck
0011| > tsc --noEmit
0012| 
0013| typecheck exit=0
0014| == test
0015| [2m   Start at [22m 07:15:38
0016| [2m   Duration [22m 19.12s[2m (tests 84%, import 12%, worker 2%, transform 2%)[22m
0017| 
0018| [2m    Isolate [22m [33m43 workers spawned[39m[2m · ~531ms startup each (spawn + environment, per file)[22m
0019| [2m            [22m [2mat least ~7.08s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0020| 
0021| test exit=0
0022| == build
0023| 
0024| > actionaudit@0.1.0 build
0025| > vite build
0026| 
0027| vite v7.3.8 building client environment for production...
0028| transforming...
0029| ✓ 42 modules transformed.
0030| rendering chunks...
0031| computing gzip size...
0032| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0033| dist/assets/audit.worker-KqI1eCID.js  121.29 kB
0034| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0035| dist/assets/index-DPEQzGmg.js         299.16 kB │ gzip: 97.17 kB
0036| ✓ built in 2.29s
0037| build exit=0
0038| == verify:fixtures
0039| 
0040| > actionaudit@0.1.0 verify:fixtures
0041| > node scripts/verify-fixtures.mjs
0042| 
0043| PASS AA-01 fixture.json id
0044| PASS AA-01 fixture.json config complete
0045| PASS AA-01 fixture.json expectedStatus in four states
0046| PASS AA-01 fixture.json derivation present
0047| PASS AA-01 expected.json == oracle (field for field)
0048| PASS AA-02 fixture.json id
0049| PASS AA-02 fixture.json config complete
0050| PASS AA-02 fixture.json expectedStatus in four states
0051| PASS AA-02 fixture.json derivation present
0052| PASS AA-02 expected.json == oracle (field for field)
0053| PASS AA-03 fixture.json id
0054| PASS AA-03 fixture.json config complete
0055| PASS AA-03 fixture.json expectedStatus in four states
0056| PASS AA-03 fixture.json derivation present
0057| PASS AA-03 expected.json == oracle (field for field)
0058| PASS AA-04 fixture.json id
0059| PASS AA-04 fixture.json config complete
0060| PASS AA-04 fixture.json expectedStatus in four states
0061| PASS AA-04 fixture.json derivation present
0062| PASS AA-04 expected.json == oracle (field for field)
0063| PASS AA-05 fixture.json id
0064| PASS AA-05 fixture.json config complete
0065| PASS AA-05 fixture.json expectedStatus in four states
0066| PASS AA-05 fixture.json derivation present
0067| PASS AA-05 expected.json == oracle (field for field)
0068| PASS AA-06 fixture.json id
0069| PASS AA-06 fixture.json config complete
0070| PASS AA-06 fixture.json expectedStatus in four states
0071| PASS AA-06 fixture.json derivation present
0072| PASS AA-06 expected.json == oracle (field for field)
0073| PASS AA-07 fixture.json id
0074| PASS AA-07 fixture.json config complete
0075| PASS AA-07 fixture.json expectedStatus in four states
0076| PASS AA-07 fixture.json derivation present
0077| PASS AA-07 expected.json == oracle (field for field)
0078| PASS AA-08 fixture.json id
0079| PASS AA-08 fixture.json config complete
0080| PASS AA-08 fixture.json expectedStatus in four states
0081| PASS AA-08 fixture.json derivation present
0082| PASS AA-08 expected.json == oracle (field for field)
0083| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0084| PASS audit.ts rawDataModified literal false
0085| PASS types.ts rawDataModified: false type literal
0086| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0087| PASS types.ts LIMITS maxSymbols 20
0088| PASS types.ts LIMITS maxPriceRows 100000
0089| PASS types.ts LIMITS maxActionRows 10000
0090| PASS types.ts LIMITS maxIntradayRows 250000
0091| PASS types.ts LIMITS maxFileBytes 25 MiB
0092| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0093| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0094| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0095| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0096| verify:fixtures OK (all checks passed)
0097| verify exit=0
0098| == privacy
0099| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0100| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0101| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0102| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0103| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0104| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0105| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0106| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0107| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0108| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0109| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0110| verify-privacy OK (no storage/telemetry literals)
0111| privacy exit=0
0112| == test count
0113| [2m Test Files [22m [1m[32m43 passed[39m[22m[90m (43)[39m
0114| [2m      Tests [22m [1m[32m438 passed[39m[22m[90m (438)[39m
0115| == e2e
0116|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (2.0s)
0117|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (1.7s)
0118|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (840ms)
0119|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (2.8s)
0120|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (1.1s)
0121|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.3s)
0122|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.1s)
0123|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (946ms)
0124|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (1.7s)
0125|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (3.8s)
0126|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (14.1s)
0127|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (931ms)
0128|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (147ms)
0129| 
0130|   18 passed (52.4s)
0131| e2e exit=0
````

## evidence/test_logs/FIX7-2-gates.txt
SHA-256: 28e7af1d78844c68034686e94e24315ba1d223a0435288d36b0803c57e53b4cc
Bytes: 717
Lines: 25

````text
0001| == typecheck
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck exit=0
0007| == test
0008| [2m Test Files [22m [1m[32m45 passed[39m[22m[90m (45)[39m
0009| [2m      Tests [22m [1m[32m462 passed[39m[22m[90m (462)[39m
0010| test exit=0
0011| == build
0012| build exit=0
0013| == verify:fixtures
0014| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0015| verify:fixtures OK (all checks passed)
0016| verify exit=0
0017| == privacy
0018| verify-privacy OK (no storage/telemetry literals)
0019| privacy exit=0
0020| == e2e
0021|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (992ms)
0022|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (156ms)
0023| 
0024|   18 passed (44.9s)
0025| e2e exit=0
````

## evidence/test_logs/FIX8-1-gates.txt
SHA-256: 2d46d972ac173d3dcb2404dfa368c604ca1f7eb5a863df93f92d75d3fd6fcaca
Bytes: 14362
Lines: 207

````text
0001| == npm run typecheck ==
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| exit=0
0007| == npm test ==
0008| 
0009| > actionaudit@0.1.0 test
0010| > vitest run
0011| 
0012| 
0013| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-fix8[39m
0014| 
0015|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 3666[2mms[22m[39m
0016|    [32m✓[39m independent Python oracle parity (T003) [2m(19)[22m
0017|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 354[2mms[22m[39m
0018|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 402[2mms[22m[39m
0019|      [33m[2m✓[22m[39m N-09 missing-amount chain break and AdjClose-independent theory chain agree[33m 386[2mms[22m[39m
0020|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 6304[2mms[22m[39m
0021|    [32m✓[39m 1000-case perturbation sweep through the Worker (R-19, seed 20261213) [2m(1)[22m
0022|      [33m[2m✓[22m[39m never produces a CONFIRMED or CONSISTENT SPLIT finding[33m 6212[2mms[22m[39m
0023|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2517[2mms[22m[39m
0024|    [32m✓[39m validateIntradayRows [2m(3)[22m
0025|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2481[2mms[22m[39m
0026|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 7335[2mms[22m[39m
0027|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0028|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 6817[2mms[22m[39m
0029|  [32m✓[39m tests/unit/repro-r4-coordinator.test.ts [2m([22m[2m28 tests[22m[2m)[22m[33m 1315[2mms[22m[39m
0030|    [32m✓[39m R4 additional probes: file-unavailable split events and rowCount reconciliation [2m(4)[22m
0031|      [33m[2m✓[22m[39m Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)[33m 410[2mms[22m[39m
0032|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 809[2mms[22m[39m
0033|    [32m✓[39m split event checks against fixtures and oracle (T005) [2m(13)[22m
0034|      [33m[2m✓[22m[39m matches the oracle on a reverse split[33m 306[2mms[22m[39m
0035|  [32m✓[39m tests/unit/repro-r5-coordinator.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 1489[2mms[22m[39m
0036|    [32m✓[39m R5 coordinator: rowCount reconciliation [2m(2)[22m
0037|      [33m[2m✓[22m[39m Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped[33m 686[2mms[22m[39m
0038|  [32m✓[39m tests/unit/fix5-regressions.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 680[2mms[22m[39m
0039|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 707[2mms[22m[39m
0040|    [32m✓[39m prices parsing [2m(12)[22m
0041|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 590[2mms[22m[39m
0042|  [32m✓[39m tests/unit/repro-r3-coordinator.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 484[2mms[22m[39m
0043|  [32m✓[39m tests/unit/repro-r7-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 474[2mms[22m[39m
0044|  [32m✓[39m tests/unit/repro-r6-coordinator.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 586[2mms[22m[39m
0045|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 676[2mms[22m[39m
0046|  [32m✓[39m tests/unit/fix7-regressions.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 369[2mms[22m[39m
0047|  [32m✓[39m tests/unit/fix8-regressions.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 316[2mms[22m[39m
0048|  [32m✓[39m tests/unit/repro-r4-astra.test.ts [2m([22m[2m12 tests[22m[2m)[22m[33m 592[2mms[22m[39m
0049|  [32m✓[39m tests/unit/repro-r6-astra.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 509[2mms[22m[39m
0050|  [32m✓[39m tests/unit/fix4-regressions.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 569[2mms[22m[39m
0051|  [32m✓[39m tests/unit/repro-r5-astra.test.ts [2m([22m[2m6 tests[22m[2m)[22m[32m 282[2mms[22m[39m
0052|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 317[2mms[22m[39m
0053|  [32m✓[39m tests/unit/fix6-regressions.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 236[2mms[22m[39m
0054|  [32m✓[39m tests/unit/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m)[22m[32m 295[2mms[22m[39m
0055|  [32m✓[39m tests/unit/repro-r2-dropped.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 312[2mms[22m[39m
0056|  [32m✓[39m tests/unit/repro-r3-astra.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 371[2mms[22m[39m
0057|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 128[2mms[22m[39m
0058|  [32m✓[39m tests/unit/repro-r2-status.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 130[2mms[22m[39m
0059|  [32m✓[39m tests/unit/repro-r01-r13-r15-splits.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 193[2mms[22m[39m
0060|  [32m✓[39m tests/unit/repro-r2-csv.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 109[2mms[22m[39m
0061|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 92[2mms[22m[39m
0062|  [32m✓[39m tests/unit/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 81[2mms[22m[39m
0063|  [32m✓[39m tests/unit/fix3-regressions.test.ts [2m([22m[2m11 tests[22m[2m)[22m[32m 111[2mms[22m[39m
0064|  [32m✓[39m tests/unit/repro-hypothesis-duplicates.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 105[2mms[22m[39m
0065|  [32m✓[39m tests/unit/repro-export-matrix.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 198[2mms[22m[39m
0066|  [32m✓[39m tests/unit/repro-r02-r03-r05-r06-distributions.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 134[2mms[22m[39m
0067|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 15[2mms[22m[39m
0068|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 19[2mms[22m[39m
0069|  [32m✓[39m tests/unit/repro-r11-r12-r14-traceability.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 85[2mms[22m[39m
0070|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 66[2mms[22m[39m
0071|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 72[2mms[22m[39m
0072|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 15[2mms[22m[39m
0073|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 6[2mms[22m[39m
0074|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 25[2mms[22m[39m
0075|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 13[2mms[22m[39m
0076|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 13[2mms[22m[39m
0077|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 10[2mms[22m[39m
0078|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0079| 
0080| [2m Test Files [22m [1m[32m46 passed[39m[22m[90m (46)[39m
0081| [2m      Tests [22m [1m[32m478 passed[39m[22m[90m (478)[39m
0082| [2m   Start at [22m 07:46:54
0083| [2m   Duration [22m 23.32s[2m (tests 83%, import 12%, transform 2%, worker 2%)[22m
0084| 
0085| [2m    Isolate [22m [33m46 workers spawned[39m[2m · ~613ms startup each (spawn + environment, per file)[22m
0086| [2m            [22m [2mat least ~8.79s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0087| 
0088| exit=0
0089| == npm run build ==
0090| 
0091| > actionaudit@0.1.0 build
0092| > vite build
0093| 
0094| vite v7.3.8 building client environment for production...
0095| transforming...
0096| ✓ 42 modules transformed.
0097| rendering chunks...
0098| computing gzip size...
0099| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0100| dist/assets/audit.worker-BKhCVEhy.js  125.20 kB
0101| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0102| dist/assets/index-Dm_aGnef.js         299.16 kB │ gzip: 97.16 kB
0103| ✓ built in 2.70s
0104| exit=0
0105| == npm run verify:fixtures ==
0106| 
0107| > actionaudit@0.1.0 verify:fixtures
0108| > node scripts/verify-fixtures.mjs
0109| 
0110| PASS AA-01 fixture.json id
0111| PASS AA-01 fixture.json config complete
0112| PASS AA-01 fixture.json expectedStatus in four states
0113| PASS AA-01 fixture.json derivation present
0114| PASS AA-01 expected.json == oracle (field for field)
0115| PASS AA-02 fixture.json id
0116| PASS AA-02 fixture.json config complete
0117| PASS AA-02 fixture.json expectedStatus in four states
0118| PASS AA-02 fixture.json derivation present
0119| PASS AA-02 expected.json == oracle (field for field)
0120| PASS AA-03 fixture.json id
0121| PASS AA-03 fixture.json config complete
0122| PASS AA-03 fixture.json expectedStatus in four states
0123| PASS AA-03 fixture.json derivation present
0124| PASS AA-03 expected.json == oracle (field for field)
0125| PASS AA-04 fixture.json id
0126| PASS AA-04 fixture.json config complete
0127| PASS AA-04 fixture.json expectedStatus in four states
0128| PASS AA-04 fixture.json derivation present
0129| PASS AA-04 expected.json == oracle (field for field)
0130| PASS AA-05 fixture.json id
0131| PASS AA-05 fixture.json config complete
0132| PASS AA-05 fixture.json expectedStatus in four states
0133| PASS AA-05 fixture.json derivation present
0134| PASS AA-05 expected.json == oracle (field for field)
0135| PASS AA-06 fixture.json id
0136| PASS AA-06 fixture.json config complete
0137| PASS AA-06 fixture.json expectedStatus in four states
0138| PASS AA-06 fixture.json derivation present
0139| PASS AA-06 expected.json == oracle (field for field)
0140| PASS AA-07 fixture.json id
0141| PASS AA-07 fixture.json config complete
0142| PASS AA-07 fixture.json expectedStatus in four states
0143| PASS AA-07 fixture.json derivation present
0144| PASS AA-07 expected.json == oracle (field for field)
0145| PASS AA-08 fixture.json id
0146| PASS AA-08 fixture.json config complete
0147| PASS AA-08 fixture.json expectedStatus in four states
0148| PASS AA-08 fixture.json derivation present
0149| PASS AA-08 expected.json == oracle (field for field)
0150| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0151| PASS audit.ts rawDataModified literal false
0152| PASS types.ts rawDataModified: false type literal
0153| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0154| PASS types.ts LIMITS maxSymbols 20
0155| PASS types.ts LIMITS maxPriceRows 100000
0156| PASS types.ts LIMITS maxActionRows 10000
0157| PASS types.ts LIMITS maxIntradayRows 250000
0158| PASS types.ts LIMITS maxFileBytes 25 MiB
0159| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0160| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0161| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0162| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0163| verify:fixtures OK (all checks passed)
0164| exit=0
0165| == npm run test:e2e ==
0166| 
0167| > actionaudit@0.1.0 test:e2e
0168| > playwright test
0169| 
0170| 
0171| Running 18 tests using 1 worker
0172| 
0173|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (1.4s)
0174|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (1.4s)
0175|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (1.7s)
0176|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (2.0s)
0177|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.1s)
0178|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (1.1s)
0179|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (1.5s)
0180|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (1.0s)
0181|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (3.1s)
0182|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (1.9s)
0183|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.4s)
0184|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (959ms)
0185|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (902ms)
0186|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (1.8s)
0187|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (5.3s)
0188|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (15.1s)
0189|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.3s)
0190|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (195ms)
0191| 
0192|   18 passed (50.9s)
0193| exit=0
0194| == node scripts/verify-privacy.mjs ==
0195| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0196| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0197| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0198| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0199| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0200| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0201| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0202| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0203| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0204| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0205| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0206| verify-privacy OK (no storage/telemetry literals)
0207| exit=0
````

## evidence/test_logs/FIX8-2-gates.txt
SHA-256: 93998c9b8bbdec221c667e1051ca585c5a2d9b5b017230eede4dd5b3f0b899fa
Bytes: 14288
Lines: 206

````text
0001| == npm run typecheck ==
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| exit=0
0007| == npm test ==
0008| 
0009| > actionaudit@0.1.0 test
0010| > vitest run
0011| 
0012| 
0013| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-fix8[39m
0014| 
0015|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 3619[2mms[22m[39m
0016|    [32m✓[39m independent Python oracle parity (T003) [2m(19)[22m
0017|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 315[2mms[22m[39m
0018|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 368[2mms[22m[39m
0019|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 5391[2mms[22m[39m
0020|    [32m✓[39m 1000-case perturbation sweep through the Worker (R-19, seed 20261213) [2m(1)[22m
0021|      [33m[2m✓[22m[39m never produces a CONFIRMED or CONSISTENT SPLIT finding[33m 5289[2mms[22m[39m
0022|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 6578[2mms[22m[39m
0023|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0024|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 5903[2mms[22m[39m
0025|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2674[2mms[22m[39m
0026|    [32m✓[39m validateIntradayRows [2m(3)[22m
0027|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2591[2mms[22m[39m
0028|  [32m✓[39m tests/unit/repro-r4-coordinator.test.ts [2m([22m[2m28 tests[22m[2m)[22m[33m 1399[2mms[22m[39m
0029|    [32m✓[39m R4 additional probes: file-unavailable split events and rowCount reconciliation [2m(4)[22m
0030|      [33m[2m✓[22m[39m Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)[33m 407[2mms[22m[39m
0031|  [32m✓[39m tests/unit/fix5-regressions.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 693[2mms[22m[39m
0032|  [32m✓[39m tests/unit/repro-r5-coordinator.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 1202[2mms[22m[39m
0033|    [32m✓[39m R5 coordinator: rowCount reconciliation [2m(2)[22m
0034|      [33m[2m✓[22m[39m Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped[33m 471[2mms[22m[39m
0035|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 926[2mms[22m[39m
0036|    [32m✓[39m prices parsing [2m(12)[22m
0037|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 737[2mms[22m[39m
0038|  [32m✓[39m tests/unit/fix4-regressions.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 488[2mms[22m[39m
0039|  [32m✓[39m tests/unit/repro-r6-coordinator.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 712[2mms[22m[39m
0040|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 711[2mms[22m[39m
0041|  [32m✓[39m tests/unit/repro-r4-astra.test.ts [2m([22m[2m12 tests[22m[2m)[22m[33m 396[2mms[22m[39m
0042|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 504[2mms[22m[39m
0043|  [32m✓[39m tests/unit/fix6-regressions.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 326[2mms[22m[39m
0044|  [32m✓[39m tests/unit/repro-r7-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 508[2mms[22m[39m
0045|  [32m✓[39m tests/unit/repro-r2-dropped.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 385[2mms[22m[39m
0046|  [32m✓[39m tests/unit/repro-r6-astra.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 542[2mms[22m[39m
0047|  [32m✓[39m tests/unit/repro-r3-coordinator.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 478[2mms[22m[39m
0048|  [32m✓[39m tests/unit/repro-r5-astra.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 330[2mms[22m[39m
0049|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 404[2mms[22m[39m
0050|  [32m✓[39m tests/unit/fix7-regressions.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 607[2mms[22m[39m
0051|  [32m✓[39m tests/unit/fix8-regressions.test.ts [2m([22m[2m33 tests[22m[2m)[22m[33m 721[2mms[22m[39m
0052|  [32m✓[39m tests/unit/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 327[2mms[22m[39m
0053|  [32m✓[39m tests/unit/repro-r3-astra.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 427[2mms[22m[39m
0054|  [32m✓[39m tests/unit/repro-r8-coordinator.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 598[2mms[22m[39m
0055|  [32m✓[39m tests/unit/repro-export-matrix.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 108[2mms[22m[39m
0056|  [32m✓[39m tests/unit/repro-r01-r13-r15-splits.test.ts [2m([22m[2m3 tests[22m[2m)[22m[33m 411[2mms[22m[39m
0057|  [32m✓[39m tests/unit/repro-r2-status.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 276[2mms[22m[39m
0058|  [32m✓[39m tests/unit/fix3-regressions.test.ts [2m([22m[2m11 tests[22m[2m)[22m[32m 290[2mms[22m[39m
0059|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 112[2mms[22m[39m
0060|  [32m✓[39m tests/unit/repro-hypothesis-duplicates.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 127[2mms[22m[39m
0061|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 275[2mms[22m[39m
0062|  [32m✓[39m tests/unit/repro-r02-r03-r05-r06-distributions.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 210[2mms[22m[39m
0063|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 116[2mms[22m[39m
0064|  [32m✓[39m tests/unit/repro-r8-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 186[2mms[22m[39m
0065|  [32m✓[39m tests/unit/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 92[2mms[22m[39m
0066|  [32m✓[39m tests/unit/repro-r11-r12-r14-traceability.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 188[2mms[22m[39m
0067|  [32m✓[39m tests/unit/repro-r2-csv.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 106[2mms[22m[39m
0068|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 89[2mms[22m[39m
0069|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 77[2mms[22m[39m
0070|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 87[2mms[22m[39m
0071|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 27[2mms[22m[39m
0072|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 75[2mms[22m[39m
0073|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 21[2mms[22m[39m
0074|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 13[2mms[22m[39m
0075|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 9[2mms[22m[39m
0076|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 8[2mms[22m[39m
0077|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0078| 
0079| [2m Test Files [22m [1m[32m48 passed[39m[22m[90m (48)[39m
0080| [2m      Tests [22m [1m[32m513 passed[39m[22m[90m (513)[39m
0081| [2m   Start at [22m 07:54:52
0082| [2m   Duration [22m 26.44s[2m (tests 76%, import 16%, transform 5%, worker 3%)[22m
0083| 
0084| [2m    Isolate [22m [33m48 workers spawned[39m[2m · ~664ms startup each (spawn + environment, per file)[22m
0085| [2m            [22m [2mat least ~9.97s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0086| 
0087| exit=0
0088| == npm run build ==
0089| 
0090| > actionaudit@0.1.0 build
0091| > vite build
0092| 
0093| vite v7.3.8 building client environment for production...
0094| transforming...
0095| ✓ 42 modules transformed.
0096| rendering chunks...
0097| computing gzip size...
0098| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0099| dist/assets/audit.worker-B6OdH2i0.js  126.87 kB
0100| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0101| dist/assets/index-Bg6ooxEs.js         299.16 kB │ gzip: 97.16 kB
0102| ✓ built in 2.48s
0103| exit=0
0104| == npm run verify:fixtures ==
0105| 
0106| > actionaudit@0.1.0 verify:fixtures
0107| > node scripts/verify-fixtures.mjs
0108| 
0109| PASS AA-01 fixture.json id
0110| PASS AA-01 fixture.json config complete
0111| PASS AA-01 fixture.json expectedStatus in four states
0112| PASS AA-01 fixture.json derivation present
0113| PASS AA-01 expected.json == oracle (field for field)
0114| PASS AA-02 fixture.json id
0115| PASS AA-02 fixture.json config complete
0116| PASS AA-02 fixture.json expectedStatus in four states
0117| PASS AA-02 fixture.json derivation present
0118| PASS AA-02 expected.json == oracle (field for field)
0119| PASS AA-03 fixture.json id
0120| PASS AA-03 fixture.json config complete
0121| PASS AA-03 fixture.json expectedStatus in four states
0122| PASS AA-03 fixture.json derivation present
0123| PASS AA-03 expected.json == oracle (field for field)
0124| PASS AA-04 fixture.json id
0125| PASS AA-04 fixture.json config complete
0126| PASS AA-04 fixture.json expectedStatus in four states
0127| PASS AA-04 fixture.json derivation present
0128| PASS AA-04 expected.json == oracle (field for field)
0129| PASS AA-05 fixture.json id
0130| PASS AA-05 fixture.json config complete
0131| PASS AA-05 fixture.json expectedStatus in four states
0132| PASS AA-05 fixture.json derivation present
0133| PASS AA-05 expected.json == oracle (field for field)
0134| PASS AA-06 fixture.json id
0135| PASS AA-06 fixture.json config complete
0136| PASS AA-06 fixture.json expectedStatus in four states
0137| PASS AA-06 fixture.json derivation present
0138| PASS AA-06 expected.json == oracle (field for field)
0139| PASS AA-07 fixture.json id
0140| PASS AA-07 fixture.json config complete
0141| PASS AA-07 fixture.json expectedStatus in four states
0142| PASS AA-07 fixture.json derivation present
0143| PASS AA-07 expected.json == oracle (field for field)
0144| PASS AA-08 fixture.json id
0145| PASS AA-08 fixture.json config complete
0146| PASS AA-08 fixture.json expectedStatus in four states
0147| PASS AA-08 fixture.json derivation present
0148| PASS AA-08 expected.json == oracle (field for field)
0149| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0150| PASS audit.ts rawDataModified literal false
0151| PASS types.ts rawDataModified: false type literal
0152| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0153| PASS types.ts LIMITS maxSymbols 20
0154| PASS types.ts LIMITS maxPriceRows 100000
0155| PASS types.ts LIMITS maxActionRows 10000
0156| PASS types.ts LIMITS maxIntradayRows 250000
0157| PASS types.ts LIMITS maxFileBytes 25 MiB
0158| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0159| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0160| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0161| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0162| verify:fixtures OK (all checks passed)
0163| exit=0
0164| == npm run test:e2e ==
0165| 
0166| > actionaudit@0.1.0 test:e2e
0167| > playwright test
0168| 
0169| 
0170| Running 18 tests using 1 worker
0171| 
0172|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (1.4s)
0173|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (968ms)
0174|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (1.4s)
0175|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (1.7s)
0176|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.5s)
0177|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (1.8s)
0178|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (1.9s)
0179|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (1.0s)
0180|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (2.8s)
0181|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (1.2s)
0182|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.3s)
0183|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.1s)
0184|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (970ms)
0185|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (1.8s)
0186|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (6.2s)
0187|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (16.4s)
0188|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.1s)
0189|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (413ms)
0190| 
0191|   18 passed (51.8s)
0192| exit=0
0193| == node scripts/verify-privacy.mjs ==
0194| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0195| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0196| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0197| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0198| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0199| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0200| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0201| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0202| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0203| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0204| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0205| verify-privacy OK (no storage/telemetry literals)
0206| exit=0
````

## evidence/test_logs/FIX9-1-gates.txt
SHA-256: 142818ddfeab7859a7a6aa99cc263f19c772be75608c415f51537cf31d70e4d5
Bytes: 23987
Lines: 319

````text
0001| === repro-r9 ===
0002| 
0003| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-fix9[39m
0004| 
0005|  [31m❯[39m evidence/review/repro-r9-coordinator.test.ts [2m([22m[2m14 tests[22m[2m | [22m[31m4 failed[39m[2m)[22m[32m 134[2mms[22m[39m
0006|    [31m❯[39m R9 coordinator repro: candidate defects (failure = defect reproduced) [2m(8)[22m
0007|      [32m✓[39m F-01 merged-jump interior price row with undeclared currency gates the hypothesis[32m 34[2mms[22m[39m
0008|      [32m✓[39m F-01b merged-jump interior price row in USD gates the hypothesis[32m 16[2mms[22m[39m
0009|      [32m✓[39m F-02 an undeclared-currency ROC row does not void the TOTAL amount (no dependency)[32m 6[2mms[22m[39m
0010|      [32m✓[39m F-02b an undeclared-currency unknown-distribution row does not void the TOTAL amount[32m 2[2mms[22m[39m
0011| [31m     [31m×[31m F-03 a zero capital-gain amount is currency-invariant for subtraction[39m[32m 18[2mms[22m[39m
0012| [31m     [31m×[31m F-04 the all-undeclared common-basis assumption is disclosed in the report[39m[32m 13[2mms[22m[39m
0013| [31m     [31m×[31m F-05 a single dropped intraday row uses singular wording in session evidence[39m[32m 5[2mms[22m[39m
0014| [31m     [31m×[31m F-06 an unproven-currency hypothesis does not presuppose a suspected split[39m[32m 23[2mms[22m[39m
0015|    [32m✓[39m R9 coordinator controls (expected to pass) [2m(6)[22m
0016|      [32m✓[39m C1 undeclared prices gate the comparison but keep the internal subtraction[32m 2[2mms[22m[39m
0017|      [32m✓[39m C2 internally comparable EUR amounts vs USD prices prove the contradiction only[32m 2[2mms[22m[39m
0018|      [32m✓[39m C3 a symbol-unreliable row reliably dated in-interval retains this-date amounts[32m 3[2mms[22m[39m
0019|      [32m✓[39m C4 serialization is byte-identical across runs with mixed-currency breakdowns[32m 6[2mms[22m[39m
0020|      [32m✓[39m C5 a reliable cash dropped row does not make the stripped factor unknown[32m 1[2mms[22m[39m
0021|      [32m✓[39m C6 a missing ROC amount retains the TOTAL amount but withholds the multiplier[32m 1[2mms[22m[39m
0022| 
0023| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 4 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0024| 
0025| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-03 a zero capital-gain amount is currency-invariant for subtraction
0026| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0027| 
0028| [32m- Expected[39m
0029| [31m+ Received[39m
0030| 
0031| [32m- true[39m
0032| [31m+ false[39m
0033| 
0034| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m117:38[22m[39m
0035|     [90m115|[39m       action('cash_dividend', 2, 2), action('capital_gain_distribution…
0036|     [90m116|[39m     ][33m,[39m [33mCONFIG[39m)[[34m0[39m][33m![39m[33m;[39m
0037|     [90m117|[39m     [34mexpect[39m(check[33m.[39mordinaryComputable)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0038|     [90m   |[39m                                      [31m^[39m
0039|     [90m118|[39m     [34mexpect[39m(check[33m.[39mordinaryAmount[33m.[39m[34mtoString[39m())[33m.[39m[34mtoBe[39m([32m'2'[39m)[33m;[39m
0040|     [90m119|[39m   })[33m;[39m
0041| 
0042| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯[22m[39m
0043| 
0044| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-04 the all-undeclared common-basis assumption is disclosed in the report
0045| [31m[1mAssertionError[22m: expected 'Session labels are taken as given in …' to match /undeclared currenc|common.*currency …/i[39m
0046| 
0047| [32m- Expected:[39m
0048| /undeclared currenc|common.*currency basis|currency.*assum/i
0049| 
0050| [31m+ Received:[39m
0051| "Session labels are taken as given in the input and are never inferred. Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split. Distribution multiplier matching uses a fixed 0.1% relative tolerance. Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified. No external data is fetched; the audit uses only the supplied files. Raw input data is not modified; the report only describes the supplied rows. No intraday file was provided; session checks could not be performed. The distribution inputs and semantics declarations are complete."
0052| 
0053| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m133:24[22m[39m
0054|     [90m131|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0055|     [90m132|[39m     const disclosure = [...report.limitations, ...finding.missingEvide…
0056|     [90m133|[39m     expect(disclosure).toMatch(/undeclared currenc|common.*currency ba…
0057|     [90m   |[39m                        [31m^[39m
0058|     [90m134|[39m   })[33m;[39m
0059|     [90m135|[39m
0060| 
0061| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯[22m[39m
0062| 
0063| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-05 a single dropped intraday row uses singular wording in session evidence
0064| [31m[1mAssertionError[22m: expected 'open=101, high=103, low=100, close=10…' not to match /1 (dropped )?intraday row\(s\)[^.]*we…/[39m
0065| 
0066| [32m- Expected:[39m
0067| /1 (dropped )?intraday row\(s\)[^.]*were dropped/
0068| 
0069| [31m+ Received:[39m
0070| "open=101, high=103, low=100, close=102, volume=50000 The regular-only aggregation of the labelled regular bars. open=100, high=103, low=99, close=102, volume=50000 The daily bar the session aggregations are compared against. INVALID_NUMBER at intraday:intraday.csv:3 1 intraday row(s) for this session date were dropped during parsing or validation (for example a missing session label) (intraday:intraday.csv:3), so the surviving bars cannot verify the regular-session reconstruction. open, low The daily bar matches neither the regular-only nor the all-session aggregation; differing fields: open, low.1 intraday row(s) for this session date were dropped before the audit (INVALID_NUMBER) (intraday:intraday.csv:3); their session labels and values are unavailable."
0071| 
0072| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m155:22[22m[39m
0073|     [90m153|[39m     const text = [...check.supportingEvidence, ...check.counterEvidenc…
0074|     [90m154|[39m       .map((e) => `${e.observed} ${e.explanation}`).join(' ') + check.…
0075|     [90m155|[39m     expect(text).not.toMatch(/1 (dropped )?intraday row\(s\)[^.]*were …
0076|     [90m   |[39m                      [31m^[39m
0077|     [90m156|[39m     expect(text).not.toMatch(/1 (dropped )?daily price row\(s\)[^.]*we…
0078|     [90m157|[39m   })[33m;[39m
0079| 
0080| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯[22m[39m
0081| 
0082| [41m[1m FAIL [22m[49m evidence/review/repro-r9-coordinator.test.ts[2m > [22mR9 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mF-06 an unproven-currency hypothesis does not presuppose a suspected split
0083| [31m[1mAssertionError[22m: expected 'A corporate action record for the sus…' not to contain 'suspected split'[39m
0084| 
0085| Expected: [32m"suspected split"[39m
0086| Received: [31m"A corporate action record for the suspected split is missing. The window price currency basis is unproven for prices:prices.csv:3 (undeclared), so the window price ratios that use these rows cannot be judged."[39m
0087| 
0088| [36m [2m❯[22m evidence/review/repro-r9-coordinator.test.ts:[2m168:51[22m[39m
0089|     [90m166|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0090|     [90m167|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0091|     [90m168|[39m     expect(finding.missingEvidence.join(' ')).not.toContain('suspected…
0092|     [90m   |[39m                                                   [31m^[39m
0093|     [90m169|[39m   })[33m;[39m
0094|     [90m170|[39m })[33m;[39m
0095| 
0096| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯[22m[39m
0097| 
0098| 
0099| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0100| [2m      Tests [22m [1m[31m4 failed[39m[22m[2m | [22m[1m[32m10 passed[39m[22m[90m (14)[39m
0101| [2m   Start at [22m 08:21:39
0102| [2m   Duration [22m 801ms[2m (transform 54%, tests 30%, import 12%, worker 3%)[22m
0103| 
0104| repro exit:1
0105| === typecheck ===
0106| 
0107| > actionaudit@0.1.0 typecheck
0108| > tsc --noEmit
0109| 
0110| typecheck exit:0
0111| === test ===
0112| 
0113| > actionaudit@0.1.0 test
0114| > vitest run
0115| 
0116| 
0117| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-fix9[39m
0118| 
0119|  [32m✓[39m tests/unit/repro-r7-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 659[2mms[22m[39m
0120|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 4886[2mms[22m[39m
0121|    [32m✓[39m independent Python oracle parity (T003) [2m(19)[22m
0122|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 311[2mms[22m[39m
0123|      [33m[2m✓[22m[39m aggregates AA-07 sessions by timestamp order when intraday rows are shuffled[33m 483[2mms[22m[39m
0124|      [33m[2m✓[22m[39m orders bars by actual instant across differing UTC offsets[33m 301[2mms[22m[39m
0125|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 410[2mms[22m[39m
0126|      [33m[2m✓[22m[39m N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle[33m 303[2mms[22m[39m
0127|      [33m[2m✓[22m[39m N-09 missing-amount chain break and AdjClose-independent theory chain agree[33m 404[2mms[22m[39m
0128|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 7589[2mms[22m[39m
0129|    [32m✓[39m split-like hypotheses (T006) [2m(10)[22m
0130|      [33m[2m✓[22m[39m chooses the jump candidate from the window median, in line with the oracle (R-18)[33m 306[2mms[22m[39m
0131|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0132|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 6776[2mms[22m[39m
0133|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 7884[2mms[22m[39m
0134|    [32m✓[39m 1000-case perturbation sweep through the Worker (R-19, seed 20261213) [2m(1)[22m
0135|      [33m[2m✓[22m[39m never produces a CONFIRMED or CONSISTENT SPLIT finding[33m 7787[2mms[22m[39m
0136|  [32m✓[39m tests/unit/repro-r5-coordinator.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 1397[2mms[22m[39m
0137|    [32m✓[39m R5 coordinator: rowCount reconciliation [2m(2)[22m
0138|      [33m[2m✓[22m[39m Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped[33m 476[2mms[22m[39m
0139|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3464[2mms[22m[39m
0140|    [32m✓[39m validateIntradayRows [2m(3)[22m
0141|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3268[2mms[22m[39m
0142|  [32m✓[39m tests/unit/repro-r4-coordinator.test.ts [2m([22m[2m28 tests[22m[2m)[22m[33m 2266[2mms[22m[39m
0143|    [32m✓[39m R4 additional probes: file-unavailable split events and rowCount reconciliation [2m(4)[22m
0144|      [33m[2m✓[22m[39m Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)[33m 804[2mms[22m[39m
0145|  [32m✓[39m tests/unit/repro-r6-coordinator.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 826[2mms[22m[39m
0146|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 913[2mms[22m[39m
0147|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 1119[2mms[22m[39m
0148|    [32m✓[39m prices parsing [2m(12)[22m
0149|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 1000[2mms[22m[39m
0150|  [32m✓[39m tests/unit/repro-r3-coordinator.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 587[2mms[22m[39m
0151|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 908[2mms[22m[39m
0152|    [32m✓[39m split event checks against fixtures and oracle (T005) [2m(13)[22m
0153|      [33m[2m✓[22m[39m matches oracle cumulative factors across multiple events[33m 314[2mms[22m[39m
0154|  [32m✓[39m tests/unit/fix5-regressions.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 1000[2mms[22m[39m
0155|  [32m✓[39m tests/unit/repro-r4-astra.test.ts [2m([22m[2m12 tests[22m[2m)[22m[33m 616[2mms[22m[39m
0156|  [32m✓[39m tests/unit/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 475[2mms[22m[39m
0157|  [32m✓[39m tests/unit/fix4-regressions.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 696[2mms[22m[39m
0158|  [32m✓[39m tests/unit/repro-r8-coordinator.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 412[2mms[22m[39m
0159|  [32m✓[39m tests/unit/fix7-regressions.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 415[2mms[22m[39m
0160|  [32m✓[39m tests/unit/repro-r2-dropped.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 483[2mms[22m[39m
0161|  [32m✓[39m tests/unit/fix8-regressions.test.ts [2m([22m[2m33 tests[22m[2m)[22m[33m 505[2mms[22m[39m
0162|  [32m✓[39m tests/unit/repro-r6-astra.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 589[2mms[22m[39m
0163|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 400[2mms[22m[39m
0164|  [32m✓[39m tests/unit/fix6-regressions.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 483[2mms[22m[39m
0165|  [32m✓[39m tests/unit/repro-r5-astra.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 590[2mms[22m[39m
0166|  [32m✓[39m tests/unit/repro-r3-astra.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 419[2mms[22m[39m
0167|  [32m✓[39m tests/unit/repro-r01-r13-r15-splits.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 198[2mms[22m[39m
0168|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 108[2mms[22m[39m
0169|  [32m✓[39m tests/unit/fix9-regressions.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 300[2mms[22m[39m
0170|  [32m✓[39m tests/unit/repro-export-matrix.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 119[2mms[22m[39m
0171|  [32m✓[39m tests/unit/repro-r02-r03-r05-r06-distributions.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 172[2mms[22m[39m
0172|  [32m✓[39m tests/unit/repro-r2-status.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 200[2mms[22m[39m
0173|  [32m✓[39m tests/unit/repro-r8-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 192[2mms[22m[39m
0174|  [32m✓[39m tests/unit/fix3-regressions.test.ts [2m([22m[2m11 tests[22m[2m)[22m[32m 180[2mms[22m[39m
0175|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 116[2mms[22m[39m
0176|  [32m✓[39m tests/unit/repro-r11-r12-r14-traceability.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 123[2mms[22m[39m
0177|  [32m✓[39m tests/unit/repro-r2-csv.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 174[2mms[22m[39m
0178|  [32m✓[39m tests/unit/repro-hypothesis-duplicates.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 262[2mms[22m[39m
0179|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 93[2mms[22m[39m
0180|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 96[2mms[22m[39m
0181|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 96[2mms[22m[39m
0182|  [32m✓[39m tests/unit/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 85[2mms[22m[39m
0183|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 121[2mms[22m[39m
0184|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 9[2mms[22m[39m
0185|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 106[2mms[22m[39m
0186|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 17[2mms[22m[39m
0187|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 15[2mms[22m[39m
0188|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 9[2mms[22m[39m
0189|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 12[2mms[22m[39m
0190|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0191| 
0192| [2m Test Files [22m [1m[32m49 passed[39m[22m[90m (49)[39m
0193| [2m      Tests [22m [1m[32m522 passed[39m[22m[90m (522)[39m
0194| [2m   Start at [22m 08:21:56
0195| [2m   Duration [22m 31.20s[2m (tests 80%, import 13%, transform 5%, worker 2%)[22m
0196| 
0197| [2m    Isolate [22m [33m49 workers spawned[39m[2m · ~754ms startup each (spawn + environment, per file)[22m
0198| [2m            [22m [2mat least ~11.56s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0199| 
0200| test exit:0
0201| === build ===
0202| 
0203| > actionaudit@0.1.0 build
0204| > vite build
0205| 
0206| vite v7.3.8 building client environment for production...
0207| transforming...
0208| ✓ 42 modules transformed.
0209| rendering chunks...
0210| computing gzip size...
0211| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0212| dist/assets/audit.worker-rSQG460K.js  127.89 kB
0213| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0214| dist/assets/index-DK_ocz4U.js         299.16 kB │ gzip: 97.17 kB
0215| ✓ built in 4.67s
0216| build exit:0
0217| === verify:fixtures ===
0218| 
0219| > actionaudit@0.1.0 verify:fixtures
0220| > node scripts/verify-fixtures.mjs
0221| 
0222| PASS AA-01 fixture.json id
0223| PASS AA-01 fixture.json config complete
0224| PASS AA-01 fixture.json expectedStatus in four states
0225| PASS AA-01 fixture.json derivation present
0226| PASS AA-01 expected.json == oracle (field for field)
0227| PASS AA-02 fixture.json id
0228| PASS AA-02 fixture.json config complete
0229| PASS AA-02 fixture.json expectedStatus in four states
0230| PASS AA-02 fixture.json derivation present
0231| PASS AA-02 expected.json == oracle (field for field)
0232| PASS AA-03 fixture.json id
0233| PASS AA-03 fixture.json config complete
0234| PASS AA-03 fixture.json expectedStatus in four states
0235| PASS AA-03 fixture.json derivation present
0236| PASS AA-03 expected.json == oracle (field for field)
0237| PASS AA-04 fixture.json id
0238| PASS AA-04 fixture.json config complete
0239| PASS AA-04 fixture.json expectedStatus in four states
0240| PASS AA-04 fixture.json derivation present
0241| PASS AA-04 expected.json == oracle (field for field)
0242| PASS AA-05 fixture.json id
0243| PASS AA-05 fixture.json config complete
0244| PASS AA-05 fixture.json expectedStatus in four states
0245| PASS AA-05 fixture.json derivation present
0246| PASS AA-05 expected.json == oracle (field for field)
0247| PASS AA-06 fixture.json id
0248| PASS AA-06 fixture.json config complete
0249| PASS AA-06 fixture.json expectedStatus in four states
0250| PASS AA-06 fixture.json derivation present
0251| PASS AA-06 expected.json == oracle (field for field)
0252| PASS AA-07 fixture.json id
0253| PASS AA-07 fixture.json config complete
0254| PASS AA-07 fixture.json expectedStatus in four states
0255| PASS AA-07 fixture.json derivation present
0256| PASS AA-07 expected.json == oracle (field for field)
0257| PASS AA-08 fixture.json id
0258| PASS AA-08 fixture.json config complete
0259| PASS AA-08 fixture.json expectedStatus in four states
0260| PASS AA-08 fixture.json derivation present
0261| PASS AA-08 expected.json == oracle (field for field)
0262| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0263| PASS audit.ts rawDataModified literal false
0264| PASS types.ts rawDataModified: false type literal
0265| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0266| PASS types.ts LIMITS maxSymbols 20
0267| PASS types.ts LIMITS maxPriceRows 100000
0268| PASS types.ts LIMITS maxActionRows 10000
0269| PASS types.ts LIMITS maxIntradayRows 250000
0270| PASS types.ts LIMITS maxFileBytes 25 MiB
0271| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0272| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0273| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0274| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0275| verify:fixtures OK (all checks passed)
0276| verify exit:0
0277| === test:e2e ===
0278| 
0279| > actionaudit@0.1.0 test:e2e
0280| > playwright test
0281| 
0282| 
0283| Running 18 tests using 1 worker
0284| 
0285|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (1.3s)
0286|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (1.2s)
0287|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (1.4s)
0288|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (1.7s)
0289|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.0s)
0290|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (1.1s)
0291|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (1.1s)
0292|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (918ms)
0293|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (3.5s)
0294|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (2.2s)
0295|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.7s)
0296|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.7s)
0297|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.8s)
0298|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (2.2s)
0299|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (7.5s)
0300|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (25.8s)
0301|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.3s)
0302|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (280ms)
0303| 
0304|   18 passed (1.1m)
0305| e2e exit:0
0306| === verify-privacy ===
0307| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0308| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0309| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0310| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0311| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0312| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0313| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0314| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0315| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0316| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0317| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0318| verify-privacy OK (no storage/telemetry literals)
0319| privacy exit:0
````

## evidence/test_logs/FIX9-2-gates.txt
SHA-256: 236b466a43af838b95448e1515038c589a052cb592501980a5252595bcba56fe
Bytes: 14535
Lines: 208

````text
0001| === typecheck ===
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck exit:0
0007| === test ===
0008| 
0009| > actionaudit@0.1.0 test
0010| > vitest run
0011| 
0012| 
0013| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-fix9[39m
0014| 
0015|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 3702[2mms[22m[39m
0016|    [32m✓[39m independent Python oracle parity (T003) [2m(19)[22m
0017|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 310[2mms[22m[39m
0018|      [33m[2m✓[22m[39m N-09 missing-amount chain break and AdjClose-independent theory chain agree[33m 314[2mms[22m[39m
0019|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 5705[2mms[22m[39m
0020|    [32m✓[39m 1000-case perturbation sweep through the Worker (R-19, seed 20261213) [2m(1)[22m
0021|      [33m[2m✓[22m[39m never produces a CONFIRMED or CONSISTENT SPLIT finding[33m 5670[2mms[22m[39m
0022|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 6315[2mms[22m[39m
0023|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0024|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 5618[2mms[22m[39m
0025|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3184[2mms[22m[39m
0026|    [32m✓[39m validateIntradayRows [2m(3)[22m
0027|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3112[2mms[22m[39m
0028|  [32m✓[39m tests/unit/repro-r4-coordinator.test.ts [2m([22m[2m28 tests[22m[2m)[22m[33m 1409[2mms[22m[39m
0029|    [32m✓[39m R4 additional probes: file-unavailable split events and rowCount reconciliation [2m(4)[22m
0030|      [33m[2m✓[22m[39m Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)[33m 488[2mms[22m[39m
0031|  [32m✓[39m tests/unit/repro-r5-coordinator.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 1090[2mms[22m[39m
0032|    [32m✓[39m R5 coordinator: rowCount reconciliation [2m(2)[22m
0033|      [33m[2m✓[22m[39m Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped[33m 515[2mms[22m[39m
0034|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 795[2mms[22m[39m
0035|    [32m✓[39m prices parsing [2m(12)[22m
0036|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 626[2mms[22m[39m
0037|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 685[2mms[22m[39m
0038|  [32m✓[39m tests/unit/fix5-regressions.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 597[2mms[22m[39m
0039|  [32m✓[39m tests/unit/repro-r6-coordinator.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 448[2mms[22m[39m
0040|  [32m✓[39m tests/unit/repro-r4-astra.test.ts [2m([22m[2m12 tests[22m[2m)[22m[33m 459[2mms[22m[39m
0041|  [32m✓[39m tests/unit/repro-r6-astra.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 382[2mms[22m[39m
0042|  [32m✓[39m tests/unit/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 317[2mms[22m[39m
0043|  [32m✓[39m tests/unit/repro-r5-astra.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 310[2mms[22m[39m
0044|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 505[2mms[22m[39m
0045|  [32m✓[39m tests/unit/fix6-regressions.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 330[2mms[22m[39m
0046|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 387[2mms[22m[39m
0047|  [32m✓[39m tests/unit/repro-r3-coordinator.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 408[2mms[22m[39m
0048|  [32m✓[39m tests/unit/fix8-regressions.test.ts [2m([22m[2m33 tests[22m[2m)[22m[33m 404[2mms[22m[39m
0049|  [32m✓[39m tests/unit/repro-r7-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 312[2mms[22m[39m
0050|  [32m✓[39m tests/unit/fix4-regressions.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 482[2mms[22m[39m
0051|  [32m✓[39m tests/unit/repro-r3-astra.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 211[2mms[22m[39m
0052|  [32m✓[39m tests/unit/fix9-regressions.test.ts [2m([22m[2m27 tests[22m[2m)[22m[33m 304[2mms[22m[39m
0053|  [32m✓[39m tests/unit/repro-r2-dropped.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 316[2mms[22m[39m
0054|  [32m✓[39m tests/unit/repro-r9-coordinator.test.ts [2m([22m[2m14 tests[22m[2m)[22m[32m 133[2mms[22m[39m
0055|  [32m✓[39m tests/unit/repro-r8-coordinator.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 209[2mms[22m[39m
0056|  [32m✓[39m tests/unit/fix7-regressions.test.ts [2m([22m[2m17 tests[22m[2m)[22m[32m 279[2mms[22m[39m
0057|  [32m✓[39m tests/unit/repro-r01-r13-r15-splits.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 184[2mms[22m[39m
0058|  [32m✓[39m tests/unit/fix3-regressions.test.ts [2m([22m[2m11 tests[22m[2m)[22m[32m 187[2mms[22m[39m
0059|  [32m✓[39m tests/unit/repro-hypothesis-duplicates.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 113[2mms[22m[39m
0060|  [32m✓[39m tests/unit/repro-export-matrix.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 96[2mms[22m[39m
0061|  [32m✓[39m tests/unit/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 77[2mms[22m[39m
0062|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 93[2mms[22m[39m
0063|  [32m✓[39m tests/unit/repro-r8-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 104[2mms[22m[39m
0064|  [32m✓[39m tests/unit/repro-r2-status.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 163[2mms[22m[39m
0065|  [32m✓[39m tests/unit/repro-r11-r12-r14-traceability.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 190[2mms[22m[39m
0066|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 70[2mms[22m[39m
0067|  [32m✓[39m tests/unit/repro-r02-r03-r05-r06-distributions.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 163[2mms[22m[39m
0068|  [32m✓[39m tests/unit/repro-r2-csv.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 85[2mms[22m[39m
0069|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 94[2mms[22m[39m
0070|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 73[2mms[22m[39m
0071|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 18[2mms[22m[39m
0072|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 7[2mms[22m[39m
0073|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 78[2mms[22m[39m
0074|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 66[2mms[22m[39m
0075|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 71[2mms[22m[39m
0076|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 77[2mms[22m[39m
0077|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 10[2mms[22m[39m
0078|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 52[2mms[22m[39m
0079|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0080| 
0081| [2m Test Files [22m [1m[32m50 passed[39m[22m[90m (50)[39m
0082| [2m      Tests [22m [1m[32m554 passed[39m[22m[90m (554)[39m
0083| [2m   Start at [22m 08:33:25
0084| [2m   Duration [22m 22.70s[2m (tests 81%, import 13%, transform 3%, worker 3%)[22m
0085| 
0086| [2m    Isolate [22m [33m50 workers spawned[39m[2m · ~532ms startup each (spawn + environment, per file)[22m
0087| [2m            [22m [2mat least ~8.34s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0088| 
0089| test exit:0
0090| === build ===
0091| 
0092| > actionaudit@0.1.0 build
0093| > vite build
0094| 
0095| vite v7.3.8 building client environment for production...
0096| transforming...
0097| ✓ 42 modules transformed.
0098| rendering chunks...
0099| computing gzip size...
0100| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0101| dist/assets/audit.worker-BNgitHz-.js  130.47 kB
0102| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0103| dist/assets/index-CxCoRt57.js         299.16 kB │ gzip: 97.16 kB
0104| ✓ built in 2.95s
0105| build exit:0
0106| === verify:fixtures ===
0107| 
0108| > actionaudit@0.1.0 verify:fixtures
0109| > node scripts/verify-fixtures.mjs
0110| 
0111| PASS AA-01 fixture.json id
0112| PASS AA-01 fixture.json config complete
0113| PASS AA-01 fixture.json expectedStatus in four states
0114| PASS AA-01 fixture.json derivation present
0115| PASS AA-01 expected.json == oracle (field for field)
0116| PASS AA-02 fixture.json id
0117| PASS AA-02 fixture.json config complete
0118| PASS AA-02 fixture.json expectedStatus in four states
0119| PASS AA-02 fixture.json derivation present
0120| PASS AA-02 expected.json == oracle (field for field)
0121| PASS AA-03 fixture.json id
0122| PASS AA-03 fixture.json config complete
0123| PASS AA-03 fixture.json expectedStatus in four states
0124| PASS AA-03 fixture.json derivation present
0125| PASS AA-03 expected.json == oracle (field for field)
0126| PASS AA-04 fixture.json id
0127| PASS AA-04 fixture.json config complete
0128| PASS AA-04 fixture.json expectedStatus in four states
0129| PASS AA-04 fixture.json derivation present
0130| PASS AA-04 expected.json == oracle (field for field)
0131| PASS AA-05 fixture.json id
0132| PASS AA-05 fixture.json config complete
0133| PASS AA-05 fixture.json expectedStatus in four states
0134| PASS AA-05 fixture.json derivation present
0135| PASS AA-05 expected.json == oracle (field for field)
0136| PASS AA-06 fixture.json id
0137| PASS AA-06 fixture.json config complete
0138| PASS AA-06 fixture.json expectedStatus in four states
0139| PASS AA-06 fixture.json derivation present
0140| PASS AA-06 expected.json == oracle (field for field)
0141| PASS AA-07 fixture.json id
0142| PASS AA-07 fixture.json config complete
0143| PASS AA-07 fixture.json expectedStatus in four states
0144| PASS AA-07 fixture.json derivation present
0145| PASS AA-07 expected.json == oracle (field for field)
0146| PASS AA-08 fixture.json id
0147| PASS AA-08 fixture.json config complete
0148| PASS AA-08 fixture.json expectedStatus in four states
0149| PASS AA-08 fixture.json derivation present
0150| PASS AA-08 expected.json == oracle (field for field)
0151| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0152| PASS audit.ts rawDataModified literal false
0153| PASS types.ts rawDataModified: false type literal
0154| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0155| PASS types.ts LIMITS maxSymbols 20
0156| PASS types.ts LIMITS maxPriceRows 100000
0157| PASS types.ts LIMITS maxActionRows 10000
0158| PASS types.ts LIMITS maxIntradayRows 250000
0159| PASS types.ts LIMITS maxFileBytes 25 MiB
0160| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0161| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0162| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0163| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0164| verify:fixtures OK (all checks passed)
0165| verify exit:0
0166| === test:e2e ===
0167| 
0168| > actionaudit@0.1.0 test:e2e
0169| > playwright test
0170| 
0171| 
0172| Running 18 tests using 1 worker
0173| 
0174|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (1.7s)
0175|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (1.4s)
0176|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (1.9s)
0177|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (1.2s)
0178|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (765ms)
0179|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (910ms)
0180|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (1.0s)
0181|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (929ms)
0182|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (2.7s)
0183|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (1.2s)
0184|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.4s)
0185|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.0s)
0186|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (936ms)
0187|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (1.8s)
0188|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (4.0s)
0189|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (15.3s)
0190|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.0s)
0191|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (155ms)
0192| 
0193|   18 passed (45.7s)
0194| e2e exit:0
0195| === verify-privacy ===
0196| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0197| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0198| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0199| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0200| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0201| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0202| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0203| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0204| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0205| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0206| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0207| verify-privacy OK (no storage/telemetry literals)
0208| privacy exit:0
````

## evidence/test_logs/NUL-fix-gates.txt (part 1/2)
SHA-256: 6dee8f17aa5918e57f12d38f7956474bc805c7ba940f66a1cdd72f3b67675ff0
Bytes: 3720
Lines: 79
Part: 1/2, lines 1-40

````text
0001| === NUL fix gates ===
0002| date: 2026-12-13T01:37:30Z
0003| 
0004| --- NUL counts (before fix, from HEAD blobs) ---
0005| src/core/distribution-audit.ts before NUL count 1 offsets [3347]
0006| src/core/session-audit.ts before NUL count 3 offsets [11650, 11836, 12278]
0007| 
0008| --- NUL counts (after fix, working tree) ---
0009| src/core/distribution-audit.ts after NUL count 0
0010| src/core/session-audit.ts after NUL count 0
0011| 
0012| --- file output (after fix) ---
0013| src/core/distribution-audit.ts: JavaScript source, Unicode text, UTF-8 text
0014| src/core/session-audit.ts:      JavaScript source, Unicode text, UTF-8 text
0015| 
0016| --- git diff --stat (working tree vs HEAD) ---
0017|  src/core/distribution-audit.ts | Bin 19716 -> 19721 bytes
0018|  src/core/session-audit.ts      |   6 +++---
0019|  2 files changed, 3 insertions(+), 3 deletions(-)
0020| 
0021| --- npm run typecheck ---
0022| 
0023| > actionaudit@0.1.0 typecheck
0024| > tsc --noEmit
0025| 
0026| typecheck exit: 0
0027| 
0028| --- npm test ---
0029| 
0030| > actionaudit@0.1.0 test
0031| > vitest run
0032| 
0033| 
0034| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0035| 
0036|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2330[2mms[22m[39m
0037|    [32m✓[39m validateIntradayRows [2m(3)[22m
0038|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2307[2mms[22m[39m
0039|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2783[2mms[22m[39m
0040|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
````

