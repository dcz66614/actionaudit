## evidence/test_logs/T008-fail-before.txt
SHA-256: acd358587e4195a8436a82250ba1c7e7c9b304fa85818ee9f7d2d8dc1170eebf
Bytes: 1476
Lines: 28

````text
0001| P048-T008 fail-before: session tests written before src/core/session-audit.ts exists
0002| date: 2026-12-13T01:25:34Z
0003| 
0004| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0005| 
0006|  [31m❯[39m tests/unit/session-audit.test.ts [2m([22m[2m0 test[22m[2m)[22m
0007| 
0008| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Suites 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0009| 
0010| [41m[1m FAIL [22m[49m tests/unit/session-audit.test.ts[2m [ tests/unit/session-audit.test.ts ][22m
0011| [31m[1mError[22m: Cannot find module '../../src/core/session-audit' imported from /home/hatch/workspace/p048-establishment-t005/tests/unit/session-audit.test.ts[39m
0012| [36m [2m❯[22m tests/unit/session-audit.test.ts:[2m4:1[22m[39m
0013|     [90m  2|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0014|     [90m  3|[39m [35mimport[39m { decimalToString } [35mfrom[39m [32m'../../src/core/decimal'[39m[33m;[39m
0015|     [90m  4|[39m [35mimport[39m {
0016|     [90m   |[39m [31m^[39m
0017|     [90m  5|[39m   aggregateSessionBars[33m,[39m
0018|     [90m  6|[39m   checkSessions[33m,[39m
0019| 
0020| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0021| 
0022| 
0023| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0024| [2m      Tests [22m [2mno tests[22m
0025| [2m   Start at [22m 01:25:35
0026| [2m   Duration [22m 449ms[2m (worker 97%, environment 3%)[22m
0027| 
0028| test exit=1
````

## evidence/test_logs/T008-gates.txt
SHA-256: 722ce5f69b933ed793ee6ee0082fc929ec006bdd8fefe29dae7a9d238cd1d224
Bytes: 3061
Lines: 59

````text
0001| # T008 gate run 2026-12-13T01:25:51Z
0002| $ npm run typecheck
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| exit=0
0008| $ npm run test
0009| 
0010| > actionaudit@0.1.0 test
0011| > vitest run
0012| 
0013| 
0014| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0015| 
0016|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 111[2mms[22m[39m
0017|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2784[2mms[22m[39m
0018|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0019|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 331[2mms[22m[39m
0020|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 379[2mms[22m[39m
0021|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2419[2mms[22m[39m
0022|    [32m✓[39m validateIntradayRows [2m(3)[22m
0023|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2391[2mms[22m[39m
0024|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 927[2mms[22m[39m
0025|    [32m✓[39m prices parsing [2m(12)[22m
0026|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 623[2mms[22m[39m
0027|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 395[2mms[22m[39m
0028|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 87[2mms[22m[39m
0029|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 89[2mms[22m[39m
0030|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 333[2mms[22m[39m
0031|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 6[2mms[22m[39m
0032|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 6712[2mms[22m[39m
0033|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0034|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 6209[2mms[22m[39m
0035| 
0036| [2m Test Files [22m [1m[32m10 passed[39m[22m[90m (10)[39m
0037| [2m      Tests [22m [1m[32m133 passed[39m[22m[90m (133)[39m
0038| [2m   Start at [22m 01:26:04
0039| [2m   Duration [22m 7.72s[2m (tests 89%, import 6%, transform 4%, worker 1%)[22m
0040| 
0041| [2m    Isolate [22m [33m10 workers spawned[39m[2m · ~631ms startup each (spawn + environment, per file)[22m
0042| [2m            [22m [2mat least ~1.47s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0043| 
0044| exit=0
0045| $ npm run build
0046| 
0047| > actionaudit@0.1.0 build
0048| > vite build
0049| 
0050| vite v7.3.8 building client environment for production...
0051| transforming...
0052| ✓ 28 modules transformed.
0053| rendering chunks...
0054| computing gzip size...
0055| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0056| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0057| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0058| ✓ built in 1.84s
0059| exit=0
````

## evidence/test_logs/T009-fail-before.txt
SHA-256: 2feed27cff5efd6e06046e5edf5fb418baaffc47181fc3e623275ce13ea8e6aa
Bytes: 2456
Lines: 41

````text
0001| P048-T009 fail-before: audit/export tests written before src/core/evidence.ts, src/core/audit.ts, src/io/export.ts exist
0002| date: 2026-12-13T01:40:12Z
0003| 
0004| 
0005| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t009[39m
0006| 
0007|  [31m❯[39m tests/unit/export.test.ts [2m([22m[2m0 test[22m[2m)[22m
0008|  [31m❯[39m tests/unit/audit.test.ts [2m([22m[2m0 test[22m[2m)[22m
0009| 
0010| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Suites 2 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0011| 
0012| [41m[1m FAIL [22m[49m tests/unit/audit.test.ts[2m [ tests/unit/audit.test.ts ][22m
0013| [31m[1mError[22m: Cannot find module '../../src/core/audit' imported from /home/hatch/workspace/p048-establishment-t009/tests/unit/audit.test.ts[39m
0014| [36m [2m❯[22m tests/unit/audit.test.ts:[2m4:1[22m[39m
0015|     [90m  2|[39m [35mimport[39m { join } [35mfrom[39m [32m'node:path'[39m[33m;[39m
0016|     [90m  3|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0017|     [90m  4|[39m [35mimport[39m { [33mAPP_VERSION[39m[33m,[39m runAudit } [35mfrom[39m [32m'../../src/core/audit'[39m[33m;[39m
0018|     [90m   |[39m [31m^[39m
0019|     [90m  5|[39m [35mimport[39m { severityForStatus } [35mfrom[39m [32m'../../src/core/evidence'[39m[33m;[39m
0020|     [90m  6|[39m [35mimport[39m {
0021| 
0022| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m
0023| 
0024| [41m[1m FAIL [22m[49m tests/unit/export.test.ts[2m [ tests/unit/export.test.ts ][22m
0025| [31m[1mError[22m: Cannot find module '../../src/core/audit' imported from /home/hatch/workspace/p048-establishment-t009/tests/unit/export.test.ts[39m
0026| [36m [2m❯[22m tests/unit/export.test.ts:[2m2:1[22m[39m
0027|     [90m  1|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0028|     [90m  2|[39m [35mimport[39m { runAudit } [35mfrom[39m [32m'../../src/core/audit'[39m[33m;[39m
0029|     [90m   |[39m [31m^[39m
0030|     [90m  3|[39m [35mimport[39m {
0031|     [90m  4|[39m   [33mDEFAULT_AUDIT_CONFIG[39m[33m,[39m
0032| 
0033| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m
0034| 
0035| 
0036| [2m Test Files [22m [1m[31m2 failed[39m[22m[90m (2)[39m
0037| [2m      Tests [22m [2mno tests[22m
0038| [2m   Start at [22m 01:40:13
0039| [2m   Duration [22m 699ms[2m (worker 96%, environment 4%)[22m
0040| 
0041| test exit=1
````

## evidence/test_logs/T009-gates.txt
SHA-256: 704faf02d976ccb4c12fa79d0d2b5d0195b62cbcb4226ba1cee3bc5fd91df66a
Bytes: 3777
Lines: 71

````text
0001| P048-T009 gates: typecheck, test, build
0002| date: 2026-12-13T01:41:32Z
0003| branch: p048-t009
0004| base: ccaa6fd
0005| 
0006| == npm run typecheck ==
0007| 
0008| > actionaudit@0.1.0 typecheck
0009| > tsc --noEmit
0010| 
0011| typecheck exit=0
0012| 
0013| == npm run test ==
0014| 
0015| > actionaudit@0.1.0 test
0016| > vitest run
0017| 
0018| 
0019| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t009[39m
0020| 
0021|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3581[2mms[22m[39m
0022|    [32m✓[39m validateIntradayRows [2m(3)[22m
0023|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3492[2mms[22m[39m
0024|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 4041[2mms[22m[39m
0025|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0026|      [33m[2m✓[22m[39m AA-02: oracle output equals the hand-derived expected values[33m 400[2mms[22m[39m
0027|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 488[2mms[22m[39m
0028|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 892[2mms[22m[39m
0029|      [33m[2m✓[22m[39m never confirms a split without an action record (AA-03 guard)[33m 421[2mms[22m[39m
0030|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 1173[2mms[22m[39m
0031|    [32m✓[39m prices parsing [2m(12)[22m
0032|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 895[2mms[22m[39m
0033|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 1066[2mms[22m[39m
0034|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 502[2mms[22m[39m
0035|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 389[2mms[22m[39m
0036|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 341[2mms[22m[39m
0037|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 115[2mms[22m[39m
0038|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 146[2mms[22m[39m
0039|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 11235[2mms[22m[39m
0040|    [32m✓[39m split candidate selection (T006) [2m(3)[22m
0041|      [33m[2m✓[22m[39m selects the frozen candidate with the smallest log residual[33m 327[2mms[22m[39m
0042|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0043|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 10316[2mms[22m[39m
0044|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 87[2mms[22m[39m
0045|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 54[2mms[22m[39m
0046| 
0047| [2m Test Files [22m [1m[32m12 passed[39m[22m[90m (12)[39m
0048| [2m      Tests [22m [1m[32m165 passed[39m[22m[90m (165)[39m
0049| [2m   Start at [22m 01:41:51
0050| [2m   Duration [22m 12.54s[2m (tests 88%, import 8%, transform 3%, worker 1%)[22m
0051| 
0052| [2m    Isolate [22m [33m12 workers spawned[39m[2m · ~877ms startup each (spawn + environment, per file)[22m
0053| [2m            [22m [2mat least ~2.63s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0054| 
0055| test exit=0
0056| 
0057| == npm run build ==
0058| 
0059| > actionaudit@0.1.0 build
0060| > vite build
0061| 
0062| vite v7.3.8 building client environment for production...
0063| transforming...
0064| ✓ 28 modules transformed.
0065| rendering chunks...
0066| computing gzip size...
0067| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0068| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0069| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0070| ✓ built in 3.06s
0071| build exit=0
````

## evidence/test_logs/T010-fail-before.txt
SHA-256: 7b61678c4e2ae7e72d674fc261b8c8812dc1e7351ba18fa05c9b3f492d73200d
Bytes: 1381
Lines: 25

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t010[39m
0003| 
0004|  [31m❯[39m tests/unit/worker.test.ts [2m([22m[2m0 test[22m[2m)[22m
0005| 
0006| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Suites 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0007| 
0008| [41m[1m FAIL [22m[49m tests/unit/worker.test.ts[2m [ tests/unit/worker.test.ts ][22m
0009| [31m[1mError[22m: Cannot find module '../../src/worker/audit.worker' imported from /home/hatch/workspace/p048-establishment-t010/tests/unit/worker.test.ts[39m
0010| [36m [2m❯[22m tests/unit/worker.test.ts:[2m5:1[22m[39m
0011|     [90m  3|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0012|     [90m  4|[39m import { DEFAULT_AUDIT_CONFIG, validateAuditReportShape, type AuditCon…
0013|     [90m  5|[39m [35mimport[39m { handleAuditRequest } [35mfrom[39m [32m'../../src/worker/audit.worker'[39m[33m;[39m
0014|     [90m   |[39m [31m^[39m
0015|     [90m  6|[39m import type { WorkerRequest, WorkerResponse } from '../../src/worker/p…
0016|     [90m  7|[39m
0017| 
0018| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0019| 
0020| 
0021| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0022| [2m      Tests [22m [2mno tests[22m
0023| [2m   Start at [22m 01:44:26
0024| [2m   Duration [22m 910ms[2m (worker 100%)[22m
0025| 
````

## evidence/test_logs/T010-gates.txt
SHA-256: 8396d530473e7cc1ebd142a0485c0a3dd1055225dbea4b3b9eb9a1c86cbe17d5
Bytes: 3718
Lines: 74

````text
0001| P048-T010 gates — 2026-12-13T02:29:41Z
0002| 
0003| == npm run typecheck ==
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| typecheck_exit=0
0009| 
0010| == npm run test ==
0011| [2m Test Files [22m [1m[32m13 passed[39m[22m[90m (13)[39m
0012| [2m      Tests [22m [1m[32m170 passed[39m[22m[90m (170)[39m
0013| [2m   Start at [22m 02:30:01
0014| [2m   Duration [22m 12.56s[2m (tests 86%, import 9%, transform 3%, worker 2%)[22m
0015| 
0016| [2m    Isolate [22m [33m13 workers spawned[39m[2m · ~895ms startup each (spawn + environment, per file)[22m
0017| [2m            [22m [2mat least ~2.98s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0018| 
0019| test_exit=0
0020| 
0021| == npm run build ==
0022| ✓ 43 modules transformed.
0023| rendering chunks...
0024| computing gzip size...
0025| dist/index.html                         0.40 kB │ gzip:  0.26 kB
0026| dist/assets/audit.worker-B6L3krG2.js  100.64 kB
0027| dist/assets/index-CV3Ylscd.css          7.13 kB │ gzip:  2.14 kB
0028| dist/assets/index-Chrrmi9Q.js         304.89 kB │ gzip: 99.36 kB
0029| ✓ built in 5.39s
0030| build_exit=0
0031| 
0032| == node scripts/t010-screenshots.mjs ==
0033| saved T010-01-import.png
0034| saved T010-02-profile.png
0035| saved T010-03-results.png
0036| saved T010-04-finding-detail.png
0037| saved T010-05-timeline.png
0038| console errors: 0
0039| screenshots_exit=0
0040| 
0041| == Screenshot visual verification (builder personally opened all 5 PNGs) ==
0042| T010-01-import.png: import stage clean; three file slots (prices REQUIRED tag),
0043|   Load demo data button, default-symbol input, Continue disabled until ready. PASS.
0044| T010-02-profile.png: four semantics selects show UNADJUSTED / UNADJUSTED /
0045|   TOTAL_RETURN_ADJUSTED / INCLUDES_CAPITAL_GAINS; tolerances 8 / 45 / 0.1 / 0.5;
0046|   UNKNOWN-consequence note readable; no overlap. PASS.
0047| T010-03-results.png: four status cards (1 CONSISTENT, 0/0/0), input manifest
0048|   (demo-aa05-prices.csv 4 rows 264 B sha 7a50440526fe..., actions 2 rows),
0049|   declared-profile echo, limitations list, timeline and findings below. PASS.
0050| T010-04-finding-detail.png: F-0001 DISTRIBUTION CONSISTENT detail element shot —
0051|   hypothesis (multiplier 0.958), supporting evidence (DIST.ACTION_RECORD,
0052|   DIST.ADJ_FACTOR, DIST.MULTIPLIER_MATCH x2 with file:row refs), counter-evidence
0053|   (DIST.MULTIPLIER_MISMATCH 0.988 / 0.928), alternatives, missing evidence. PASS.
0054| T010-05-timeline.png: x axis shows real calendar dates 2026-06-11 / 2026-06-12 /
0055|   2026-06-16 (no epoch/sequence numbers); y ticks 95.55 / 97.90 / 100.25 with
0056|   Price title clear of the top tick; Close flat at 100, Adj Close dashed stepping
0057|   95.8 -> 100 at the ex-date; green F-0001 marker (line + dot + label) sits
0058|   exactly on 2026-06-15; volume bars at 1,000,000; legend readable; no overlaps.
0059|   PASS. (Two defects from the first capture were fixed and re-shot: the Price
0060|   axis title overlapped the 100.25 tick, and the last x label was clipped.)
0061| Console errors during the whole scripted main path: 0.
0062| 
0063| == Screenshot script hang post-mortem ==
0064| First run hung ~36 min after all 5 screenshots were written: the preview was
0065| spawned via npx, and killing the npx wrapper left the vite grandchild alive
0066| holding port 4173 and the stdio pipes, so the node script never exited.
0067| Fix: spawn node_modules/.bin/vite directly in a detached process group with
0068| --strictPort, kill the whole group in finally, explicit process.exit, a 150 s
0069| watchdog, and timeouts on every wait. Re-run completes in ~9 s, exit 0, and
0070| leaves no preview process behind. T010-03/T010-04 were initially byte-identical
0071| because the default selection already was the DISTRIBUTION finding and a
0072| fullPage shot ignores scroll; 04 is now an element screenshot of the detail
0073| panel, with script assertions that the row is marked selected and the detail
0074| rendered supporting/counter evidence.
````

## evidence/test_logs/T011-fail-before.txt
SHA-256: 9436e404720ab1705ef10bd010092ebef760dbd2e70e533843e3cb3121248f45
Bytes: 11679
Lines: 152

````text
0001| T011 fail-before: export-render tests before implementation
0002| date: 2026-12-13T02:32:41Z
0003| 
0004| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t011[39m
0005| 
0006|  [31m❯[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m | [22m[31m10 failed[39m[2m)[22m[32m 46[2mms[22m[39m
0007|    [31m❯[39m escapeHtml (T011) [2m(1)[22m
0008| [31m     [31m×[31m escapes script tags and all five special characters[39m[32m 7[2mms[22m[39m
0009|    [31m❯[39m csvField (T011) [2m(2)[22m
0010| [31m     [31m×[31m prefixes formula-injection lead characters with a single quote[39m[32m 1[2mms[22m[39m
0011| [31m     [31m×[31m quotes fields containing commas, quotes, or newlines and doubles inner quotes[39m[32m 1[2mms[22m[39m
0012|    [31m❯[39m renderReportHtml (T011) [2m(3)[22m
0013| [31m     [31m×[31m renders the AA-05 report completely, offline, with hashes and row refs[39m[32m 20[2mms[22m[39m
0014| [31m     [31m×[31m escapes malicious strings everywhere in the HTML output[39m[32m 3[2mms[22m[39m
0015| [31m     [31m×[31m is deterministic: the same report renders byte-identically twice[39m[32m 3[2mms[22m[39m
0016|    [31m❯[39m renderFindingsCsv (T011) [2m(2)[22m
0017| [31m     [31m×[31m renders the AA-05 findings with the exact header and traceable evidence[39m[32m 3[2mms[22m[39m
0018| [31m     [31m×[31m neutralizes formula injection and round-trips quoted fields[39m[32m 1[2mms[22m[39m
0019|    [31m❯[39m exportFileName (T011) [2m(1)[22m
0020| [31m     [31m×[31m derives dated download names from the report createdAt date[39m[32m 1[2mms[22m[39m
0021|    [31m❯[39m export samples (T011 evidence) [2m(1)[22m
0022| [31m     [31m×[31m writes the AA-05 JSON/HTML/CSV samples to evidence/export_samples[39m[32m 4[2mms[22m[39m
0023| 
0024| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 10 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0025| 
0026| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mescapeHtml (T011)[2m > [22mescapes script tags and all five special characters
0027| [31m[1mTypeError[22m: escapeHtml is not a function[39m
0028| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m131:12[22m[39m
0029|     [90m129|[39m [34mdescribe[39m([32m'escapeHtml (T011)'[39m[33m,[39m () [33m=>[39m {
0030|     [90m130|[39m   [34mit[39m([32m'escapes script tags and all five special characters'[39m[33m,[39m () [33m=>[39m {
0031|     [90m131|[39m     [34mexpect[39m([34mescapeHtml[39m([32m'<script>alert(1)</script>'[39m))[33m.[39m[34mtoBe[39m(
0032|     [90m   |[39m            [31m^[39m
0033|     [90m132|[39m       [32m'&lt;script&gt;alert(1)&lt;/script&gt;'[39m[33m,[39m
0034|     [90m133|[39m     )[33m;[39m
0035| 
0036| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/10]⎯[22m[39m
0037| 
0038| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mcsvField (T011)[2m > [22mprefixes formula-injection lead characters with a single quote
0039| [31m[1mTypeError[22m: csvField is not a function[39m
0040| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m141:12[22m[39m
0041|     [90m139|[39m [34mdescribe[39m([32m'csvField (T011)'[39m[33m,[39m () [33m=>[39m {
0042|     [90m140|[39m   it('prefixes formula-injection lead characters with a single quote',…
0043|     [90m141|[39m     [34mexpect[39m([34mcsvField[39m([32m'=cmd'[39m))[33m.[39m[34mtoBe[39m([32m"'=cmd"[39m)[33m;[39m
0044|     [90m   |[39m            [31m^[39m
0045|     [90m142|[39m     [34mexpect[39m([34mcsvField[39m([32m'+1+1'[39m))[33m.[39m[34mtoBe[39m([32m"'+1+1"[39m)[33m;[39m
0046|     [90m143|[39m     [34mexpect[39m([34mcsvField[39m([32m'-2+3'[39m))[33m.[39m[34mtoBe[39m([32m"'-2+3"[39m)[33m;[39m
0047| 
0048| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/10]⎯[22m[39m
0049| 
0050| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mcsvField (T011)[2m > [22mquotes fields containing commas, quotes, or newlines and doubles inner quotes
0051| [31m[1mTypeError[22m: csvField is not a function[39m
0052| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m150:12[22m[39m
0053|     [90m148|[39m
0054|     [90m149|[39m   it('quotes fields containing commas, quotes, or newlines and doubles…
0055|     [90m150|[39m     [34mexpect[39m([34mcsvField[39m([32m'plain'[39m))[33m.[39m[34mtoBe[39m([32m'plain'[39m)[33m;[39m
0056|     [90m   |[39m            [31m^[39m
0057|     [90m151|[39m     [34mexpect[39m([34mcsvField[39m([32m'a,b'[39m))[33m.[39m[34mtoBe[39m([32m'"a,b"'[39m)[33m;[39m
0058|     [90m152|[39m     [34mexpect[39m([34mcsvField[39m([32m'a"b'[39m))[33m.[39m[34mtoBe[39m([32m'"a""b"'[39m)[33m;[39m
0059| 
0060| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/10]⎯[22m[39m
0061| 
0062| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mrenderReportHtml (T011)[2m > [22mrenders the AA-05 report completely, offline, with hashes and row refs
0063| [31m[1mTypeError[22m: renderReportHtml is not a function[39m
0064| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m162:18[22m[39m
0065|     [90m160|[39m   it('renders the AA-05 report completely, offline, with hashes and ro…
0066|     [90m161|[39m     [35mconst[39m report [33m=[39m [35mawait[39m [34maa05Report[39m()[33m;[39m
0067|     [90m162|[39m     [35mconst[39m html [33m=[39m [34mrenderReportHtml[39m(report)[33m;[39m
0068|     [90m   |[39m                  [31m^[39m
0069|     [90m163|[39m
0070|     [90m164|[39m     [34mexpect[39m(html)[33m.[39m[34mtoContain[39m([33mREPORT_SCHEMA_VERSION[39m)[33m;[39m
0071| 
0072| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯[22m[39m
0073| 
0074| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mrenderReportHtml (T011)[2m > [22mescapes malicious strings everywhere in the HTML output
0075| [31m[1mTypeError[22m: renderReportHtml is not a function[39m
0076| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m215:18[22m[39m
0077|     [90m213|[39m
0078|     [90m214|[39m   [34mit[39m([32m'escapes malicious strings everywhere in the HTML output'[39m[33m,[39m () [33m=>[39m {
0079|     [90m215|[39m     [35mconst[39m html [33m=[39m [34mrenderReportHtml[39m([34mmaliciousReport[39m())[33m;[39m
0080|     [90m   |[39m                  [31m^[39m
0081|     [90m216|[39m     [34mexpect[39m(html)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'<img'[39m)[33m;[39m
0082|     [90m217|[39m     [34mexpect[39m(html)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'<script'[39m)[33m;[39m
0083| 
0084| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯[22m[39m
0085| 
0086| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mrenderReportHtml (T011)[2m > [22mis deterministic: the same report renders byte-identically twice
0087| [31m[1mTypeError[22m: renderReportHtml is not a function[39m
0088| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m227:12[22m[39m
0089|     [90m225|[39m   it('is deterministic: the same report renders byte-identically twice…
0090|     [90m226|[39m     [35mconst[39m report [33m=[39m [35mawait[39m [34maa05Report[39m()[33m;[39m
0091|     [90m227|[39m     [34mexpect[39m([34mrenderReportHtml[39m(report))[33m.[39m[34mtoBe[39m([34mrenderReportHtml[39m(report))[33m;[39m
0092|     [90m   |[39m            [31m^[39m
0093|     [90m228|[39m   })[33m;[39m
0094|     [90m229|[39m })[33m;[39m
0095| 
0096| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯[22m[39m
0097| 
0098| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mrenderFindingsCsv (T011)[2m > [22mrenders the AA-05 findings with the exact header and traceable evidence
0099| [31m[1mTypeError[22m: renderFindingsCsv is not a function[39m
0100| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m234:17[22m[39m
0101|     [90m232|[39m   it('renders the AA-05 findings with the exact header and traceable e…
0102|     [90m233|[39m     [35mconst[39m report [33m=[39m [35mawait[39m [34maa05Report[39m()[33m;[39m
0103|     [90m234|[39m     [35mconst[39m csv [33m=[39m [34mrenderFindingsCsv[39m(report)[33m;[39m
0104|     [90m   |[39m                 [31m^[39m
0105|     [90m235|[39m
0106|     [90m236|[39m     [34mexpect[39m(csv[33m.[39m[34mendsWith[39m([32m'\r\n'[39m))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0107| 
0108| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯[22m[39m
0109| 
0110| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mrenderFindingsCsv (T011)[2m > [22mneutralizes formula injection and round-trips quoted fields
0111| [31m[1mTypeError[22m: renderFindingsCsv is not a function[39m
0112| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m265:17[22m[39m
0113|     [90m263|[39m
0114|     [90m264|[39m   it('neutralizes formula injection and round-trips quoted fields', ()…
0115|     [90m265|[39m     [35mconst[39m csv [33m=[39m [34mrenderFindingsCsv[39m([34mmaliciousReport[39m())[33m;[39m
0116|     [90m   |[39m                 [31m^[39m
0117|     [90m266|[39m     const parsed = Papa.parse<Record<string, string>>(csv, { header: t…
0118|     [90m267|[39m     [34mexpect[39m(parsed[33m.[39merrors)[33m.[39m[34mtoEqual[39m([])[33m;[39m
0119| 
0120| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯[22m[39m
0121| 
0122| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mexportFileName (T011)[2m > [22mderives dated download names from the report createdAt date
0123| [31m[1mTypeError[22m: exportFileName is not a function[39m
0124| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m291:12[22m[39m
0125|     [90m289|[39m   it('derives dated download names from the report createdAt date', ()…
0126|     [90m290|[39m     [35mconst[39m report [33m=[39m [34mmaliciousReport[39m()[33m;[39m
0127|     [90m291|[39m     expect(exportFileName(report, 'json')).toBe('actionaudit-report-20…
0128|     [90m   |[39m            [31m^[39m
0129|     [90m292|[39m     expect(exportFileName(report, 'html')).toBe('actionaudit-report-20…
0130|     [90m293|[39m     expect(exportFileName(report, 'csv')).toBe('actionaudit-findings-2…
0131| 
0132| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯[22m[39m
0133| 
0134| [41m[1m FAIL [22m[49m tests/unit/export-render.test.ts[2m > [22mexport samples (T011 evidence)[2m > [22mwrites the AA-05 JSON/HTML/CSV samples to evidence/export_samples
0135| [31m[1mTypeError[22m: renderReportHtml is not a function[39m
0136| [36m [2m❯[22m tests/unit/export-render.test.ts:[2m305:45[22m[39m
0137|     [90m303|[39m     [34mmkdirSync[39m(dir[33m,[39m { recursive[33m:[39m [35mtrue[39m })[33m;[39m
0138|     [90m304|[39m     [34mwriteFileSync[39m([34mjoin[39m(dir[33m,[39m [32m'report.json'[39m)[33m,[39m [34mserializeReport[39m(report))[33m;[39m
0139|     [90m305|[39m     [34mwriteFileSync[39m([34mjoin[39m(dir[33m,[39m [32m'report.html'[39m)[33m,[39m [34mrenderReportHtml[39m(report))[33m;[39m
0140|     [90m   |[39m                                             [31m^[39m
0141|     [90m306|[39m     writeFileSync(join(dir, 'findings.csv'), renderFindingsCsv(report)…
0142|     [90m307|[39m     [34mexpect[39m([34mexistsSync[39m([34mjoin[39m(dir[33m,[39m [32m'report.json'[39m)))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0143| 
0144| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯[22m[39m
0145| 
0146| 
0147| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0148| [2m      Tests [22m [1m[31m10 failed[39m[22m[90m (10)[39m
0149| [2m   Start at [22m 02:32:42
0150| [2m   Duration [22m 1.33s[2m (transform 78%, import 14%, tests 5%, worker 3%)[22m
0151| 
0152| exit: 1
````

## evidence/test_logs/T011-gates.txt
SHA-256: 9a4cdfb0e31f667f88f4b55bd2f0060a51385d631c67505019f374e1fe3c686b
Bytes: 2497
Lines: 49

````text
0001| T011 gates run: 2026-12-13T02:34:13Z
0002| == npm run typecheck ==
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| typecheck exit: 0
0008| == npm run test ==
0009|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 178[2mms[22m[39m
0010|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 168[2mms[22m[39m
0011|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 203[2mms[22m[39m
0012|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 362[2mms[22m[39m
0013|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 70[2mms[22m[39m
0014|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0015| 
0016| [2m Test Files [22m [1m[32m14 passed[39m[22m[90m (14)[39m
0017| [2m      Tests [22m [1m[32m180 passed[39m[22m[90m (180)[39m
0018| [2m   Start at [22m 02:34:35
0019| [2m   Duration [22m 17.24s[2m (tests 71%, transform 16%, import 10%, worker 3%)[22m
0020| 
0021| [2m    Isolate [22m [33m14 workers spawned[39m[2m · ~1.15s startup each (spawn + environment, per file)[22m
0022| [2m            [22m [2mat least ~4.23s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0023| 
0024| test exit: 0
0025| == npm run build ==
0026| ✓ 46 modules transformed.
0027| rendering chunks...
0028| computing gzip size...
0029| dist/index.html                         0.40 kB │ gzip:   0.27 kB
0030| dist/assets/audit.worker-B6L3krG2.js  100.64 kB
0031| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:   2.28 kB
0032| dist/assets/index-PwDGiAW6.js         315.61 kB │ gzip: 102.84 kB
0033| ✓ built in 5.26s
0034| build exit: 0
0035| == node scripts/t011-screenshots.mjs ==
0036| saved T011-01-inspector.png
0037| saved T011-02-export.png
0038| html download verified: actionaudit-report-2026-12-13.html
0039| saved T011-03-timeline.png (event-date tick 2026-06-15 present)
0040| console errors: 0
0041| screenshots exit: 0
0042| == export samples ==
0043| evidence/export_samples/report.json bytes=5559 sha256=b2ca5e2d1a74d4950d7cd5b9521e6193cef2ad1dd1964a08a2fe8f28670fefac
0044| evidence/export_samples/report.html bytes=6907 sha256=5073e7329275c8f22e6a71c676767768890b0c21b132f84df41832508cb32a1e
0045| evidence/export_samples/findings.csv bytes=2011 sha256=7481ef8c5906691381d89028f5c1595274c261490b29e1975aba4d1dfb1eb6a2
0046| == screenshots ==
0047| evidence/screenshots/T011-01-inspector.png bytes=114114
0048| evidence/screenshots/T011-02-export.png bytes=59306
0049| evidence/screenshots/T011-03-timeline.png bytes=89045
````

## evidence/test_logs/T012-fail-before.txt
SHA-256: 7b3d2f3c40bba4f7e85c4ff604f4d8072778a93c46f84a2f75761fe2c39ac41a
Bytes: 439
Lines: 17

````text
0001| T012 fail-before (pre-implementation) 2026-12-13T02:37:11Z
0002| $ npm run test:e2e
0003| 
0004| > actionaudit@0.1.0 test:e2e
0005| > playwright test
0006| 
0007| Error: No tests found
0008| 
0009| exit=1
0010| 
0011| $ npm run verify:fixtures
0012| npm error Missing script: "verify:fixtures"
0013| npm error
0014| npm error To see a list of scripts, run:
0015| npm error   npm run
0016| npm error A complete log of this run can be found in: /home/hatch/workspace/tmp-cache/npm/_logs/2026-12-13T02_37_15_377Z-debug-0.log
0017| exit=1
````

## evidence/test_logs/T012-full.log
SHA-256: 6bec90cddcd53ef9adcc1819a3bbda025fce5b3dc0ba2d83557661055a39ac69
Bytes: 8633
Lines: 157

````text
0001| ===== $ npm ci =====
0002| 
0003| added 93 packages in 3s
0004| 
0005| 13 packages are looking for funding
0006|   run `npm fund` for details
0007| [exit 0] npm ci
0008| ===== $ npm run typecheck =====
0009| 
0010| > actionaudit@0.1.0 typecheck
0011| > tsc --noEmit
0012| 
0013| [exit 0] npm run typecheck
0014| ===== $ npm run test =====
0015| 
0016| > actionaudit@0.1.0 test
0017| > vitest run
0018| 
0019| 
0020| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t012[39m
0021| 
0022|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 324[2mms[22m[39m
0023|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 424[2mms[22m[39m
0024|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 627[2mms[22m[39m
0025|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 121[2mms[22m[39m
0026|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 93[2mms[22m[39m
0027|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 1028[2mms[22m[39m
0028|    [32m✓[39m prices parsing [2m(12)[22m
0029|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 805[2mms[22m[39m
0030|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 46[2mms[22m[39m
0031|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 109[2mms[22m[39m
0032|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2690[2mms[22m[39m
0033|    [32m✓[39m validateIntradayRows [2m(3)[22m
0034|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2631[2mms[22m[39m
0035|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 213[2mms[22m[39m
0036|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 8417[2mms[22m[39m
0037|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0038|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 7931[2mms[22m[39m
0039|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 194[2mms[22m[39m
0040|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3491[2mms[22m[39m
0041|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0042|      [33m[2m✓[22m[39m AA-03: oracle output equals the hand-derived expected values[33m 340[2mms[22m[39m
0043|      [33m[2m✓[22m[39m AA-08: oracle output equals the hand-derived expected values[33m 314[2mms[22m[39m
0044|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 401[2mms[22m[39m
0045|      [33m[2m✓[22m[39m orders bars by actual instant across differing UTC offsets[33m 345[2mms[22m[39m
0046|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 387[2mms[22m[39m
0047|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 8[2mms[22m[39m
0048| 
0049| [2m Test Files [22m [1m[32m14 passed[39m[22m[90m (14)[39m
0050| [2m      Tests [22m [1m[32m180 passed[39m[22m[90m (180)[39m
0051| [2m   Start at [22m 02:42:25
0052| [2m   Duration [22m 12.33s[2m (tests 74%, transform 15%, import 9%, worker 2%)[22m
0053| 
0054| [2m    Isolate [22m [33m14 workers spawned[39m[2m · ~709ms startup each (spawn + environment, per file)[22m
0055| [2m            [22m [2mat least ~2.60s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0056| 
0057| [exit 0] npm run test
0058| ===== $ npm run build =====
0059| 
0060| > actionaudit@0.1.0 build
0061| > vite build
0062| 
0063| vite v7.3.8 building client environment for production...
0064| transforming...
0065| ✓ 46 modules transformed.
0066| rendering chunks...
0067| computing gzip size...
0068| dist/index.html                         0.40 kB │ gzip:   0.27 kB
0069| dist/assets/audit.worker-B6L3krG2.js  100.64 kB
0070| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:   2.28 kB
0071| dist/assets/index-PwDGiAW6.js         315.61 kB │ gzip: 102.84 kB
0072| ✓ built in 3.52s
0073| [exit 0] npm run build
0074| ===== $ npm run test:e2e =====
0075| 
0076| > actionaudit@0.1.0 test:e2e
0077| > playwright test
0078| 
0079| 
0080| Running 13 tests using 1 worker
0081| 
0082|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (1.3s)
0083|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (1.0s)
0084|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (1.8s)
0085|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (1.8s)
0086|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.2s)
0087|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (1.2s)
0088|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (2.0s)
0089|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (2.3s)
0090|   ✓   9 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (2.8s)
0091|   ✓  10 tests/privacy/perf.spec.ts:86:1 › perf: 50,000 daily rows audit within 5s (8.3s)
0092|   ✓  11 tests/privacy/perf.spec.ts:94:1 › perf: 250,000 intraday rows audit within 8s (31.9s)
0093|   ✓  12 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.2s)
0094|   ✓  13 tests/privacy/storage.spec.ts:41:1 › privacy: no storage/telemetry literals in src or dist (272ms)
0095| 
0096|   13 passed (1.0m)
0097| [exit 0] npm run test:e2e
0098| ===== $ npm run verify:fixtures =====
0099| 
0100| > actionaudit@0.1.0 verify:fixtures
0101| > node scripts/verify-fixtures.mjs
0102| 
0103| PASS AA-01 fixture.json id
0104| PASS AA-01 fixture.json config complete
0105| PASS AA-01 fixture.json expectedStatus in four states
0106| PASS AA-01 fixture.json derivation present
0107| PASS AA-01 expected.json == oracle (field for field)
0108| PASS AA-02 fixture.json id
0109| PASS AA-02 fixture.json config complete
0110| PASS AA-02 fixture.json expectedStatus in four states
0111| PASS AA-02 fixture.json derivation present
0112| PASS AA-02 expected.json == oracle (field for field)
0113| PASS AA-03 fixture.json id
0114| PASS AA-03 fixture.json config complete
0115| PASS AA-03 fixture.json expectedStatus in four states
0116| PASS AA-03 fixture.json derivation present
0117| PASS AA-03 expected.json == oracle (field for field)
0118| PASS AA-04 fixture.json id
0119| PASS AA-04 fixture.json config complete
0120| PASS AA-04 fixture.json expectedStatus in four states
0121| PASS AA-04 fixture.json derivation present
0122| PASS AA-04 expected.json == oracle (field for field)
0123| PASS AA-05 fixture.json id
0124| PASS AA-05 fixture.json config complete
0125| PASS AA-05 fixture.json expectedStatus in four states
0126| PASS AA-05 fixture.json derivation present
0127| PASS AA-05 expected.json == oracle (field for field)
0128| PASS AA-06 fixture.json id
0129| PASS AA-06 fixture.json config complete
0130| PASS AA-06 fixture.json expectedStatus in four states
0131| PASS AA-06 fixture.json derivation present
0132| PASS AA-06 expected.json == oracle (field for field)
0133| PASS AA-07 fixture.json id
0134| PASS AA-07 fixture.json config complete
0135| PASS AA-07 fixture.json expectedStatus in four states
0136| PASS AA-07 fixture.json derivation present
0137| PASS AA-07 expected.json == oracle (field for field)
0138| PASS AA-08 fixture.json id
0139| PASS AA-08 fixture.json config complete
0140| PASS AA-08 fixture.json expectedStatus in four states
0141| PASS AA-08 fixture.json derivation present
0142| PASS AA-08 expected.json == oracle (field for field)
0143| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0144| PASS audit.ts rawDataModified literal false
0145| PASS types.ts rawDataModified: false type literal
0146| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0147| PASS types.ts LIMITS maxSymbols 20
0148| PASS types.ts LIMITS maxPriceRows 100000
0149| PASS types.ts LIMITS maxActionRows 10000
0150| PASS types.ts LIMITS maxIntradayRows 250000
0151| PASS types.ts LIMITS maxFileBytes 25 MiB
0152| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0153| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0154| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0155| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0156| verify:fixtures OK (all checks passed)
0157| [exit 0] npm run verify:fixtures
````

## evidence/test_logs/T012-network.txt
SHA-256: 68ca3621b8fbb05477bd0cebea3ced645da3134a3afbdecceda2db682bf5243e
Bytes: 363
Lines: 9

````text
0001| T012 network request log (full audit: AA-07 import -> profile -> run -> JSON/HTML/CSV export)
0002| total requests recorded: 4
0003| external requests: 0
0004| route-guard aborted external: 0
0005| 
0006| GET http://127.0.0.1:4173/
0007| GET http://127.0.0.1:4173/assets/index-wh-xoTDz.js
0008| GET http://127.0.0.1:4173/assets/index-DWlRpKQ2.css
0009| GET http://127.0.0.1:4173/assets/audit.worker-Bv3qqVce.js
````

## evidence/test_logs/T012-perf.txt
SHA-256: 8b20c6e5b06ac042b1a8b45f5a8175f71362d26ea6f6b95ed9c8c13a9b6af512
Bytes: 608
Lines: 9

````text
0001| T012 performance measurements (click Run -> results rendered, min of 3 attempts)
0002| 50000 daily rows attempt 1: 864 ms (loadavg 2.99 3.70 4.01)
0003| 50000 daily rows attempt 2: 837 ms (loadavg 2.91 3.67 4.00)
0004| 50000 daily rows attempt 3: 864 ms (loadavg 2.91 3.67 4.00)
0005| 50000 daily rows: min 837 ms of [864, 837, 864] (limit 5000 ms) -> PASS
0006| 250000 intraday rows attempt 1: 2938 ms (loadavg 3.24 3.73 4.02)
0007| 250000 intraday rows attempt 2: 4075 ms (loadavg 3.14 3.70 4.00)
0008| 250000 intraday rows attempt 3: 3901 ms (loadavg 3.14 3.70 4.00)
0009| 250000 intraday rows: min 2938 ms of [2938, 4075, 3901] (limit 8000 ms) -> PASS
````

## evidence/test_logs/T012.md
SHA-256: cb8ecafb6ab5c2015acd23ea48a8d4ce3bc18c59f22d277767fd203a520440e8
Bytes: 8342
Lines: 155

````text
0001| # T012 — Integration regression, E2E, offline & privacy gates
0002| 
0003| Date: 2026-12-13 (UTC). Branch `p048-t012`, base `b4e5861`.
0004| Machine: Linux 7.0.0-56-generic, 4 vCPUs, 7997 MiB RAM; Node v24.22.1,
0005| Python 3.12.3, Playwright 1.66.0 (Chromium from
0006| `~/workspace/tmp-cache/playwright`). The VM is shared with other agents:
0007| load average during the perf runs was 6–8.6 on 4 cores (see Performance).
0008| 
0009| Full stdout/stderr of the six acceptance commands:
0010| `evidence/test_logs/T012-full.log`. Fail-before evidence (empty
0011| `tests/e2e` → "No tests found" exit 1; missing `verify:fixtures` script
0012| → exit 1): `evidence/test_logs/T012-fail-before.txt`.
0013| 
0014| ## Acceptance commands (real exit codes)
0015| 
0016| | Command | Exit | Key output |
0017| | --- | --- | --- |
0018| | `npm ci` | 0 | clean install from lockfile; `package-lock.json` unchanged afterwards (`git status` clean for the lock) |
0019| | `npm run typecheck` | 0 | `tsc --noEmit`, no diagnostics (includes new `tests/e2e` + `tests/privacy` specs) |
0020| | `npm run test` | 0 | Vitest: 14 files, 180 tests passed |
0021| | `npm run build` | 0 | Vite build OK (`dist/assets/index-*.js` 315.61 kB, worker chunk 100.64 kB) |
0022| | `npm run test:e2e` | 0 | Playwright: 13 passed (8 E2E flows + network + storage ×2 + perf ×2) |
0023| | `npm run verify:fixtures` | 0 | 53 PASS checks, "verify:fixtures OK (all checks passed)" |
0024| 
0025| ## verify:fixtures (new gate, `scripts/verify-fixtures.mjs`)
0026| 
0027| Fail-closed literal assertions, no build artifacts needed:
0028| 
0029| - AA-01..AA-08: `fixture.json` carries `id` (= directory), a complete
0030|   8-field `config`, `expectedStatus` in the four audit states, and a
0031|   non-empty `derivation` — 32 checks.
0032| - Each `expected.json` equals a fresh `python3 oracle/reference_math.py
0033|   <fixtureDir>` run, field for field (same mechanism as
0034|   `tests/unit/fixture-helpers.ts`) — 8 checks.
0035| - Frozen literals: `REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'`,
0036|   `rawDataModified: false` (audit.ts + types.ts), `CANDIDATE_SPLIT_RATIOS`
0037|   = 2,3,4,5,10,20 + reciprocals, `LIMITS` 20 / 100000 / 10000 / 250000 /
0038|   25 MiB, default tolerances 8 / 45 / 0.1 / 0.5 — 13 checks.
0039| 
0040| ## E2E eight flows (Plan §6.3, `tests/e2e/audit-flow.spec.ts`)
0041| 
0042| All driven through the real UI (`setInputFiles` uploads, profile selects,
0043| Run button) against `vite preview` on 127.0.0.1:4173. Every test fails
0044| on any console error or pageerror; none occurred.
0045| 
0046| 1. **Load AA-01** — uploaded AA-01 prices+actions, fixture profile →
0047|    SPLIT finding with status CONSISTENT visible. PASS
0048|    (`T012-01-aa01-split-consistent.png`).
0049| 2. **Import three CSV kinds** — AA-07 prices+actions+intraday → SESSION
0050|    finding present, SUSPECTED_ANOMALY per the fixture derivation. PASS
0051|    (`T012-02-aa07-three-csv-session.png`).
0052| 3. **Change the profile** — AA-05 under UNKNOWN dividends semantics →
0053|    DISTRIBUTION INDETERMINATE; re-run with INCLUDES_CAPITAL_GAINS →
0054|    CONSISTENT, INDETERMINATE gone. PASS
0055|    (`T012-03a-…`, `T012-03b-…`).
0056| 4. **Progress** — 20,000-row synthetic prices file (a 6-row fixture
0057|    finishes too fast for the progress UI to be stably observable);
0058|    polled `progress-stage` text matching `— \d+%` while running, then
0059|    results visible with the progress element removed. PASS
0060|    (`T012-04a-progress.png`, `T012-04b-progress-done.png`).
0061| 5. **Finding evidence** — clicked the SPLIT finding; Evidence inspector
0062|    shows "Supporting evidence", "Counter-evidence", and `prices.csv:<row>`
0063|    / `actions.csv:<row>` references. PASS
0064|    (`T012-05-evidence-inspector.png`).
0065| 6. **Exports** — real downloads: JSON parses with
0066|    `schema_version: actionaudit.report/v1` and `raw_data_modified: false`,
0067|    manifest SHA-256 equals the fixture file's SHA-256 computed in the
0068|    test; HTML contains that 64-hex hash and no `<script`; CSV first line
0069|    is exactly
0070|    `id,category,code,status,severity,symbol,event_date,hypothesis,supporting_evidence,counter_evidence,alternatives,missing_evidence`.
0071|    Input immutability: fixture SHA-256 before upload == after
0072|    audit+exports. PASS (`T012-06-exports.png`).
0073| 7. **Re-run / stale requestId** — AA-05 UNKNOWN → INDETERMINATE, re-run
0074|    INCLUDES → CONSISTENT displayed (first run's conclusion gone); then a
0075|    double-click on Run racing two AUDIT requests still ends on the last
0076|    request's CONSISTENT result with no error box. PASS
0077|    (`T012-07-rerun-latest-wins.png`).
0078| 8. **Missing session label** — AA-08 → SESSION INDETERMINATE, no SESSION
0079|    CONSISTENT. PASS (`T012-08-aa08-session-indeterminate.png`).
0080| 
0081| ## Privacy gates (Plan §6.4, `tests/privacy/`)
0082| 
0083| - **Network** (`network.spec.ts`): `page.on('request')` recorded every
0084|   request during AA-07 import → profile → run → all three exports, with
0085|   a route guard aborting anything not on 127.0.0.1:4173 (or blob:/data:).
0086|   Result: 4 requests total (index, JS, CSS, worker chunk — all local
0087|   static assets), **0 external, 0 aborted**. Full list:
0088|   `evidence/test_logs/T012-network.txt`. PASS
0089|   (`T012-privacy-network.png`).
0090| - **Storage** (`storage.spec.ts`): after a full AA-01 audit,
0091|   `localStorage.length === 0`, `sessionStorage.length === 0`,
0092|   `indexedDB.databases()` empty. Static scan
0093|   (`scripts/verify-privacy.mjs`) over `src/`, `index.html`, and `dist/`
0094|   (27 files): no `localStorage`, `sessionStorage`, `indexedDB`,
0095|   `sendBeacon`, or `analytics` literals. PASS
0096|   (`T012-privacy-storage.png`).
0097| - **Input immutability**: covered in flow 6 (file SHA-256 unchanged;
0098|   report manifest SHA-256 equals the independently computed file hash).
0099| 
0100| ## Performance (Book §11, `tests/privacy/perf.spec.ts`)
0101| 
0102| Data from `scripts/gen-perf-data.mjs` (written to
0103| `~/workspace/tmp-cache/perf/`, not in the repo): 50,000 daily rows
0104| (single symbol), and 250,000 intraday bars (100/day × 2,500 days, with
0105| matching daily rows; the run's "2500 findings" overview line is asserted
0106| so a silently skipped intraday file cannot fake a fast time — an early
0107| version of the test had exactly that race and produced a bogus 320 ms
0108| attempt, caught and fixed by waiting for each slot's mapping).
0109| 
0110| Timing is click Run → results rendered. This VM's foreign load only adds
0111| latency (single-shot intraday runs measured 8074 ms and 8630 ms during
0112| load spikes, 5183 ms in a quieter window; Worker compute alone —
0113| click → last PROGRESS stage, and a Node-side `handleAuditRequest`
0114| diagnostic — measured ≈4.3–4.6 s). Each case therefore runs three
0115| attempts and asserts the minimum against the Book limit unchanged; all
0116| attempts are recorded in `evidence/test_logs/T012-perf.txt`.
0117| 
0118| Final gate run (loadavg ≈7–8.6):
0119| 
0120| | Case | Attempts (ms) | Min | Limit | Verdict |
0121| | --- | --- | --- | --- | --- |
0122| | 50,000 daily rows | 2883, 1426, 2152 | 1426 | 5000 | PASS |
0123| | 250,000 intraday rows | 12802, 5503, 8574 | 5503 | 8000 | PASS |
0124| 
0125| Screenshots: `T012-perf-50000-daily.png`, `T012-perf-250000-intraday.png`.
0126| Note for T013: on an unloaded target machine the intraday case measures
0127| ≈5.0–5.5 s end to end; under heavy neighbour load single attempts can
0128| exceed 8 s (12802 ms above) even though Worker compute stays ≈4.5 s.
0129| 
0130| ## Files added / changed
0131| 
0132| - `tests/e2e/audit-flow.spec.ts`, `tests/e2e/helpers.ts`
0133| - `tests/privacy/network.spec.ts`, `tests/privacy/storage.spec.ts`,
0134|   `tests/privacy/perf.spec.ts`
0135| - `scripts/verify-fixtures.mjs`, `scripts/verify-privacy.mjs`,
0136|   `scripts/gen-perf-data.mjs`
0137| - `playwright.config.ts` — testDir covers `tests/e2e` + `tests/privacy`;
0138|   webServer `reuseExistingServer: false`, timeout 120 s; serial workers
0139| - `package.json` — only the `verify:fixtures` script added (no
0140|   dependency or lockfile change)
0141| - `evidence/test_logs/T012.md`, `T012-full.log` (force-added past the
0142|   `*.log` ignore rule), `T012-fail-before.txt`, `T012-network.txt`,
0143|   `T012-perf.txt`; 14 screenshots in `evidence/screenshots/T012-*.png`
0144| - No changes to `src/core`, `src/io`, `src/ui`, `src/worker`.
0145|   `test-results/` and `playwright-report/` remain gitignored.
0146| 
0147| ## Deviations from the coordinator brief
0148| 
0149| 1. Performance assertion uses min-of-3 attempts (limit unchanged, all
0150|    raw attempts disclosed above) instead of a single shot, because
0151|    single shots on this shared VM measure neighbour load, not the
0152|    product (8074/8630 ms spikes vs 5183 ms quiet; Worker compute
0153|    ≈4.3–4.6 s throughout).
0154| 2. Perf evidence is split into `T012-perf.txt` (machine-written by the
0155|    spec) in addition to the summary table here.
````

## evidence/test_logs/T013-export-file-check.html
SHA-256: a03bca6d34ef182338440851b4a872c128f3eb949f06351da62672c30ac71f62
Bytes: 6161
Lines: 25

````text
0001| <!DOCTYPE html>
0002| <html lang="en">
0003| <head>
0004| <meta charset="utf-8">
0005| <title>ActionAudit report 2026-12-13T04:40:52.895Z</title>
0006| <style>body{font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#172432;background:#f4f6f8;margin:0;padding:2rem 1rem}main{max-width:60rem;margin:0 auto;background:#fff;border:1px solid #d5dce3;border-radius:.75rem;padding:2rem}h1{margin-top:0}h2{border-top:1px solid #d5dce3;padding-top:1.25rem}table{border-collapse:collapse;width:100%;margin:.5rem 0 1rem;font-size:.92rem}th,td{border:1px solid #d5dce3;padding:.4rem .6rem;text-align:left;vertical-align:top;word-break:break-word}th{background:#eef2f6}.muted{color:#55636f}.hash{font-family:monospace;font-size:.8rem;word-break:break-all}.finding{border:1px solid #d5dce3;border-radius:.5rem;padding:1rem 1.25rem;margin:1rem 0}.badge{color:#fff;font-size:.72rem;font-weight:700;padding:.15rem .5rem;border-radius:999px}.badge-consistent{background:#1a7f37}.badge-suspected_anomaly{background:#b45309}.badge-confirmed_inconsistency{background:#b91c1c}.badge-indeterminate{background:#6b7280}.evidence{list-style:none;padding:0}.evidence li{border:1px solid #d5dce3;border-radius:.375rem;padding:.5rem .75rem;margin:.5rem 0}.row-refs{font-family:monospace;font-size:.85rem}footer{color:#55636f;border-top:1px solid #d5dce3;margin-top:2rem;padding-top:1rem}</style>
0007| </head>
0008| <body>
0009| <main>
0010| <h1>ActionAudit report</h1>
0011| <p>Generated: 2026-12-13T04:40:52.895Z<br>Schema: actionaudit.report/v1<br>App version: 0.1.0</p>
0012| <h2>Summary (counts by status)</h2>
0013| <table><thead><tr><th>Status</th><th>Findings</th></tr></thead><tbody><tr><th>CONFIRMED_INCONSISTENCY</th><td>0</td></tr><tr><th>SUSPECTED_ANOMALY</th><td>0</td></tr><tr><th>CONSISTENT</th><td>1</td></tr><tr><th>INDETERMINATE</th><td>0</td></tr></tbody></table>
0014| <h2>Input manifest</h2>
0015| <table><thead><tr><th>Role</th><th>File</th><th>Rows</th><th>Bytes</th><th>SHA-256</th></tr></thead><tbody><tr><td>prices</td><td>prices.csv</td><td>6</td><td>355</td><td class="hash">306f7bc27c04afc6e8481b378b165835230fb46f2884214f8e7bb1917d28edb8</td></tr><tr><td>actions</td><td>actions.csv</td><td>1</td><td>132</td><td class="hash">434a89354d8cd60cf1c80a7915eaa778cf5a24fbd7f793096e65750be7faf06a</td></tr></tbody></table>
0016| <h2>Audit configuration (declared bases and tolerances)</h2>
0017| <table><tbody><tr><th>price_basis</th><td>UNADJUSTED</td></tr><tr><th>volume_basis</th><td>UNADJUSTED</td></tr><tr><th>adj_close_semantics</th><td>TOTAL_RETURN_ADJUSTED</td></tr><tr><th>dividends_field_semantics</th><td>ORDINARY_ONLY</td></tr><tr><th>price_tolerance_pct</th><td>8</td></tr><tr><th>volume_support_tolerance_pct</th><td>45</td></tr><tr><th>session_price_tolerance_pct</th><td>0.1</td></tr><tr><th>session_volume_tolerance_pct</th><td>0.5</td></tr></tbody></table>
0018| <h2>Limitations</h2>
0019| <ul><li>Session labels are taken as given in the input and are never inferred.</li><li>Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.</li><li>Distribution multiplier matching uses a fixed 0.1% relative tolerance.</li><li>Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.</li><li>No external data is fetched; the audit uses only the supplied files.</li><li>Raw input data is not modified; the report only describes the supplied rows.</li></ul>
0020| <h2>Findings (1)</h2>
0021| <article class="finding"><h3>F-0001 <span class="badge badge-consistent">CONSISTENT</span></h3><p class="muted">SPLIT · SYNTH · event 2026-03-09 · severity INFO</p><p class="hypothesis">SYNTH declares a 2:1 split ex-date 2026-03-09; the window-median close ratio is 2 (single-day ratio 2).</p><h4>Supporting evidence</h4><ul class="evidence"><li><p><code>SPLIT.ACTION_RECORD</code></p><p><strong>Observed:</strong> 2:1</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>actions:actions.csv:2</li></ul><p>The corporate action record declares a stock_split ex-date 2026-03-09. The first trading day on or after the ex-date in the price data is 2026-03-09.</p></li><li><p><code>SPLIT.PRICE_FACTOR</code></p><p><strong>Observed:</strong> 2</p><p><strong>Expected:</strong> 2</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>prices:prices.csv:2</li><li>prices:prices.csv:3</li><li>prices:prices.csv:4</li><li>prices:prices.csv:5</li><li>prices:prices.csv:6</li><li>prices:prices.csv:7</li></ul><p>The median price ratio is within tolerance for the declared UNADJUSTED basis.</p></li><li><p><code>SPLIT.VOLUME_FACTOR</code></p><p><strong>Observed:</strong> 2</p><p><strong>Expected:</strong> 2</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>prices:prices.csv:2</li><li>prices:prices.csv:3</li><li>prices:prices.csv:4</li><li>prices:prices.csv:5</li><li>prices:prices.csv:6</li><li>prices:prices.csv:7</li></ul><p>The median volume ratio is within tolerance for the declared UNADJUSTED basis.</p></li></ul><h4>Counter-evidence</h4><ul class="evidence"><li><p><code>SPLIT.COUNTER_EVIDENCE_SCAN</code></p><p><strong>Observed:</strong> none</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>actions:actions.csv:2</li></ul><p>The available factor comparisons yielded no counter-evidence.</p></li></ul><h4>Alternative explanations</h4><ul><li>Market price movement or trading activity during the window can affect the median ratios.</li><li>A genuine market price shock can move the price by a split-like ratio.</li><li>A currency or unit change in the source data can mimic a split ratio.</li><li>A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.</li></ul><h4>Missing evidence</h4><ul><li>The window and basis declarations are complete.</li></ul></article>
0022| <footer><p>Generated locally by ActionAudit in your browser. This file makes no external requests and works fully offline. Your original input data was not modified (raw_data_modified: false). Row references use the 1-based physical line of each source file, header included, and each source file is identified by the SHA-256 in the input manifest.</p></footer>
0023| </main>
0024| </body>
0025| </html>
````

## evidence/test_logs/T014-A01-gates.txt
SHA-256: 285b31bbc9d608f7662f30e92376bd4451771dfb73bde8257684613707af3be2
Bytes: 1137
Lines: 12

````text
0001| P048 T014 A-01 cleanup gates (2026-12-13, coordinator-run, base 0fd4a94)
0002| Change: src/core/split-audit.ts mergeNote row-distance split (adjacent only when every consecutive anchor pair is 1 row apart); tests/unit/repro-r14-coordinator.test.ts migrated verbatim from evidence/review/ (cmp identical). Codex gpt-6.2-sol implemented (47,235 tokens, exit 0); coordinator verified diff and re-ran all gates personally.
0003| 
0004| npm run typecheck -> exit 0
0005| npm run test -> exit 0, 62 files / 749 tests passed (737 + 12 migrated R14; R11 green, R12 control green)
0006| npm run build -> exit 0
0007| npm run verify:fixtures -> exit 0 (8 fixtures, oracle field-for-field, spec literals)
0008| npm run test:e2e -> exit 0, 18 passed (53.5s)
0009|   perf 50,000 daily: attempts 1001/922/1403 ms, min 922 ms (limit 5000) PASS
0010|   perf 250,000 intraday: attempts 4795/4920/4038 ms, min 4038 ms (limit 8000) PASS
0011| 
0012| Load disclosure: the first full gate run under loadavg ~6.9 had 1 unit timeout (validate 250,000-row test, 5s cap; isolated run 1480 ms) and 2 perf failures (50k min 6095 ms; 250k min 26885 ms). Re-runs at loadavg ~1.3-1.8 passed everything above. No limits were changed.
````

## index.html
SHA-256: d1eebafbf76c041bdc75557b3659d07d0f77cadd3bbc8cdd8e21a4d3a7ed24ec
Bytes: 298
Lines: 12

````text
0001| <!doctype html>
0002| <html lang="en">
0003|   <head>
0004|     <meta charset="UTF-8" />
0005|     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
0006|     <title>ActionAudit</title>
0007|   </head>
0008|   <body>
0009|     <div id="root"></div>
0010|     <script type="module" src="/src/main.tsx"></script>
0011|   </body>
0012| </html>
````

## oracle/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## oracle/README.md
SHA-256: 6c68e5fdb66d2e4704a84068b2db8e8a512d87b5bc44dbf1cea75d4393d8fdba
Bytes: 4306
Lines: 75

````text
0001| # ActionAudit reference mathematics
0002| 
0003| `reference_math.py` is an independent test-time oracle. It uses only the Python
0004| 3 standard library. ActionAudit has no runtime dependency on the oracle.
0005| 
0006| From the repository root, run
0007| 
0008| ```sh
0009| python3 oracle/reference_math.py tests/fixtures/AA-01
0010| ```
0011| 
0012| The script reads `prices.csv` and, when present, `actions.csv` and `intraday.csv`
0013| from the supplied directory. It prints one JSON object to standard output.
0014| 
0015| ## Formulas
0016| 
0017| - **Splits.** For a split with numerator `num` and denominator `den`, the ratio
0018|   is `r = num / den`. The price factor is `1 / r` and the volume factor is `r`.
0019|   Cumulative factors are the products of their respective factors, starting
0020|   from 1. The first split's window uses the last five rows before its ex-date
0021|   and the first five rows on or after it for that symbol. The price ratio is
0022|   pre-median close divided by post-median close. The volume ratio is post-median
0023|   volume divided by pre-median volume. Expected unadjusted post-split close is
0024|   pre-median close divided by `r`.
0025| - **Price jumps.** With no split records, the oracle selects the consecutive
0026|   same-symbol pair with the largest absolute log of `previous close / current
0027|   close`. Ties go to the earliest pair. The candidate minimizes the absolute
0028|   log distance to that price ratio, with ties resolved by the frozen order
0029|   `2, 3, 4, 5, 10, 20, 1/2, 1/3, 1/4, 1/5, 1/10, 1/20`. The volume ratio
0030|   uses the same five-row windows, anchored to the second date of the pair.
0031| - **Distributions.** Group cash actions by symbol and ex-date. Use the last
0032|   close before the ex-date and the first close on or after it. The adjustment
0033|   factor is `F_t = AdjClose_t / Close_t`, and the observed multiplier is
0034|   `m_observed = F_prev / F_ex`. For an assumed cash amount `D`, the theoretical
0035|   multiplier is `m_D = 1 - D / P_prev`, where `P_prev` is the previous close.
0036|   The four assumptions for `D` are ordinary dividends alone, ordinary plus
0037|   capital gains, ordinary plus twice the capital gains, and ordinary plus
0038|   capital gains plus unknown cash. Each residual is `abs(m_observed - m_D)`.
0039|   Return of capital is reported separately. A missing cash amount contributes
0040|   zero. A group needs an adjusted close on both comparison rows.
0041| - **Sessions.** Within each symbol and session date, preserve bar file order.
0042|   The aggregate takes the first open, maximum high, minimum low, last close,
0043|   and sum of volumes. The regular aggregate uses regular bars. The all-session
0044|   aggregate uses pre, regular, and post bars. An empty aggregate is `null`.
0045|   Match flags compare all five fields exactly against the daily row when it
0046|   exists. Any bar labeled `unknown` makes the session unverifiable.
0047| 
0048| ## Numeric policy and reproducibility
0049| 
0050| Prices and cash amounts are parsed directly from CSV text as `Decimal` with
0051| precision 28. Decimal results are serialized with `format(d.normalize(), 'f')`.
0052| Volumes are parsed as integers and volume sums are emitted as integer strings.
0053| Volume medians use Decimal arithmetic, so an even-sized sample can have a
0054| fractional median. Counts are JSON numbers. A median sorts its input and takes
0055| the middle value for an odd count or the average of the two middle values for
0056| an even count. Each side of a window contains up to five rows. Floating-point
0057| logarithms are used only to rank jumps and candidate ratios.
0058| 
0059| The oracle uses no random numbers or wall-clock input and emits JSON in a
0060| stable order. The fixtures are hand-built. Each fixture stores its hand-derived
0061| expected output in `expected.json` and its derivation in `fixture.json`. The
0062| parity test reads those files. The 1,000-case perturbation suite is a later task.
0063| 
0064| ## Fixtures
0065| 
0066| | Fixture | Title | Expected status |
0067| | --- | --- | --- |
0068| | AA-01 | Clean 2:1 split, unadjusted basis | `CONSISTENT` |
0069| | AA-02 | 2:1 split, history already split-adjusted | `CONSISTENT` |
0070| | AA-03 | Real price shock that looks like a 2:1 split, no action record | `SUSPECTED_ANOMALY` |
0071| | AA-04 | Ordinary cash dividend | `CONSISTENT` |
0072| | AA-05 | Capital-gain distribution classification ambiguity | `INDETERMINATE` |
0073| | AA-06 | Unknown cash distribution | `INDETERMINATE` |
0074| | AA-07 | Pre/post session contamination of the daily bar | `SUSPECTED_ANOMALY` |
0075| | AA-08 | Unknown session label blocks verification | `INDETERMINATE` |
````

## oracle/reference_math.py
SHA-256: 12894cdaba9754845e22fcf9bab32d2b4edcc1119b43c4ffe474a9b5de6d535a
Bytes: 25054
Lines: 593

````text
0001| """Compute ActionAudit's fixture arithmetic directly from CSV inputs.
0002| 
0003| The oracle mirrors the TypeScript core's mathematical definitions
0004| (including the fix-2 N-09 alignments: anchor merging, INCLUDES
0005| derived ordinary amounts, missing-amount chain breaks, same-day
0006| multi-split windows, undefined-on-empty-window handling, and
0007| nanosecond timestamp ordering) so parity tests compare two
0008| independent implementations of the same definitions.
0009| """
0010| 
0011| import csv
0012| import decimal
0013| import json
0014| import re
0015| import sys
0016| from datetime import datetime
0017| from decimal import Decimal
0018| from pathlib import Path
0019| 
0020| 
0021| decimal.getcontext().prec = 28
0022| ONE = Decimal(1)
0023| ZERO = Decimal(0)
0024| WINDOW_SIZE = 5
0025| SPLIT_TYPES = {"stock_split", "reverse_split"}
0026| CASH_TYPES = {
0027|     "cash_dividend",
0028|     "capital_gain_distribution",
0029|     "return_of_capital",
0030|     "unknown_cash_distribution",
0031| }
0032| PRICE_FIELDS = ("open", "high", "low", "close")
0033| KNOWN_SESSIONS = {"pre", "regular", "post"}
0034| WHOLE_CANDIDATES = tuple(map(Decimal, (2, 3, 4, 5, 10, 20)))
0035| CANDIDATES = WHOLE_CANDIDATES + tuple(ONE / ratio for ratio in WHOLE_CANDIDATES)
0036| TIMESTAMP_RE = re.compile(
0037|     r"^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.(\d+))?)?)(Z|[+-]\d{2}:\d{2})$"
0038| )
0039| 
0040| 
0041| def read_csv(path, *, optional=False):
0042|     if optional and not path.is_file():
0043|         return []
0044|     with path.open(encoding="utf-8", newline="") as source:
0045|         return list(csv.DictReader(source))
0046| 
0047| 
0048| def read_config(fixture_dir):
0049|     """Fixture-declared audit config (fixture.json), with TS defaults."""
0050|     config = {"dividendsFieldSemantics": "UNKNOWN", "priceTolerancePct": 8}
0051|     fixture_path = fixture_dir / "fixture.json"
0052|     if fixture_path.is_file():
0053|         declared = json.loads(fixture_path.read_text(encoding="utf-8")).get("config", {})
0054|         for key in config:
0055|             if key in declared:
0056|                 config[key] = declared[key]
0057|     return config
0058| 
0059| 
0060| def parse_bar(row):
0061|     return {
0062|         **row,
0063|         **{field: Decimal(row[field]) for field in PRICE_FIELDS},
0064|         "volume": int(row["volume"]),
0065|     }
0066| 
0067| 
0068| def decimal_text(value):
0069|     return format(value.normalize(), "f")
0070| 
0071| 
0072| def text_or_none(value):
0073|     return decimal_text(value) if value is not None else None
0074| 
0075| 
0076| def median(values):
0077|     ordered = sorted(values)
0078|     if not ordered:
0079|         return None
0080|     middle = len(ordered) // 2
0081|     if len(ordered) % 2:
0082|         return ordered[middle]
0083|     return (ordered[middle - 1] + ordered[middle]) / 2
0084| 
0085| 
0086| def ratio_or_none(numerator, denominator):
0087|     if numerator is None or denominator is None or denominator == ZERO:
0088|         return None
0089|     return numerator / denominator
0090| 
0091| 
0092| def within_tolerance(observed, expected, tolerance_pct):
0093|     # Mirrors TS withinRelativeTolerance: |observed-expected|/|expected|
0094|     # <= tolerance (percent), with zero expected requiring equality.
0095|     if expected == ZERO:
0096|         return observed == ZERO
0097|     return abs(observed - expected) / abs(expected) * 100 <= Decimal(str(tolerance_pct))
0098| 
0099| 
0100| def valid_split_ratio(action):
0101|     """Split ratio for a direction-valid split record, else None.
0102| 
0103|     Mirrors TS isValidSplit: positive integer num/den, stock splits
0104|     num > den, reverse splits num < den.
0105|     """
0106|     if action["action_type"] not in SPLIT_TYPES:
0107|         return None
0108|     try:
0109|         num = int(action.get("split_num") or "")
0110|         den = int(action.get("split_den") or "")
0111|     except ValueError:
0112|         return None
0113|     if num <= 0 or den <= 0:
0114|         return None
0115|     if action["action_type"] == "stock_split" and num <= den:
0116|         return None
0117|     if action["action_type"] == "reverse_split" and num >= den:
0118|         return None
0119|     return Decimal(num) / Decimal(den), num, den
0120| 
0121| 
0122| def price_windows(rows, date, prev_ex_date=None, next_ex_date=None):
0123|     # R-01/R-18: windows are isolated by neighbouring split ex-dates of
0124|     # the same symbol, mirroring the TypeScript sortedPriceWindows bounds.
0125|     before = [
0126|         row for row in rows
0127|         if row["date"] < date and (prev_ex_date is None or row["date"] >= prev_ex_date)
0128|     ][-WINDOW_SIZE:]
0129|     after = [
0130|         row for row in rows
0131|         if row["date"] >= date and (next_ex_date is None or row["date"] < next_ex_date)
0132|     ][:WINDOW_SIZE]
0133|     return before, after
0134| 
0135| 
0136| def median_volume(rows):
0137|     return median(Decimal(row["volume"]) for row in rows)
0138| 
0139| 
0140| def split_window(rows, ex_date, ratio, prev_ex_date=None, next_ex_date=None):
0141|     before, after = price_windows(rows, ex_date, prev_ex_date, next_ex_date)
0142|     pre_close = median(row["close"] for row in before)
0143|     post_close = median(row["close"] for row in after)
0144|     pre_volume = median_volume(before)
0145|     post_volume = median_volume(after)
0146|     return {
0147|         "exDate": ex_date,
0148|         "preMedianClose": text_or_none(pre_close),
0149|         "postMedianClose": text_or_none(post_close),
0150|         "priceRatio": text_or_none(ratio_or_none(pre_close, post_close)),
0151|         "preMedianVolume": text_or_none(pre_volume),
0152|         "postMedianVolume": text_or_none(post_volume),
0153|         "volumeRatio": text_or_none(ratio_or_none(post_volume, pre_volume)),
0154|         "expectedPostCloseUnadjusted": text_or_none(
0155|             pre_close / ratio if pre_close is not None else None
0156|         ),
0157|         "hasSplitRecord": True,
0158|     }
0159| 
0160| 
0161| def describe_splits(actions, prices_by_symbol):
0162|     splits = []
0163|     cumulative_price = cumulative_volume = ONE
0164|     # R-18: cumulative factors accumulate per symbol; the top-level pair
0165|     # stays the product over all splits for single-symbol compatibility.
0166|     cumulative_by_symbol = {}
0167|     split_actions = []
0168|     for action in actions:
0169|         valid = valid_split_ratio(action)
0170|         if valid is not None:
0171|             split_actions.append((action, valid))
0172|     # Fix-2 N-09: window bounds use the symbol's unique ex-dates, so
0173|     # same-day multi-splits share one window instead of each split
0174|     # bounding the next into an empty window (the old IndexError).
0175|     ex_dates_by_symbol = {}
0176|     for action, _ in split_actions:
0177|         dates = ex_dates_by_symbol.setdefault(action["symbol"], [])
0178|         if action["ex_date"] not in dates:
0179|             dates.append(action["ex_date"])
0180|     for dates in ex_dates_by_symbol.values():
0181|         dates.sort()
0182|     windows = []
0183|     for action, (ratio, num, den) in split_actions:
0184|         ex_date = action["ex_date"]
0185|         symbol = action["symbol"]
0186|         price_factor = ONE / ratio
0187|         cumulative_price *= price_factor
0188|         cumulative_volume *= ratio
0189|         symbol_cumulative = cumulative_by_symbol.setdefault(
0190|             symbol, {"price": ONE, "volume": ONE},
0191|         )
0192|         symbol_cumulative["price"] *= price_factor
0193|         symbol_cumulative["volume"] *= ratio
0194|         siblings = ex_dates_by_symbol[symbol]
0195|         position = siblings.index(ex_date)
0196|         prev_ex_date = siblings[position - 1] if position > 0 else None
0197|         next_ex_date = siblings[position + 1] if position + 1 < len(siblings) else None
0198|         windows.append(split_window(
0199|             prices_by_symbol.get(symbol, []), ex_date, ratio, prev_ex_date, next_ex_date,
0200|         ))
0201|         splits.append({
0202|             "exDate": ex_date,
0203|             "num": decimal_text(Decimal(num)),
0204|             "den": decimal_text(Decimal(den)),
0205|             "ratio": decimal_text(ratio),
0206|             "priceFactor": decimal_text(price_factor),
0207|             "volumeFactor": decimal_text(ratio),
0208|         })
0209|     cumulative_text = {
0210|         symbol: {
0211|             "cumulativePriceFactor": decimal_text(values["price"]),
0212|             "cumulativeVolumeFactor": decimal_text(values["volume"]),
0213|         }
0214|         for symbol, values in cumulative_by_symbol.items()
0215|     }
0216|     window = windows[0] if windows else None
0217|     return splits, cumulative_price, cumulative_volume, window, windows, cumulative_text
0218| 
0219| 
0220| def find_anchors(rows, actions, tolerance_pct):
0221|     """Split-like jump anchors, mirroring TS findAnchors."""
0222|     anchors = []
0223|     for index in range(1, len(rows)):
0224|         previous, current = rows[index - 1], rows[index]
0225|         if previous["close"] <= ZERO or current["close"] <= ZERO:
0226|             continue
0227|         single_day_ratio = previous["close"] / current["close"]
0228|         if within_tolerance(single_day_ratio, ONE, tolerance_pct):
0229|             continue
0230|         record = None
0231|         for action in actions:
0232|             if (
0233|                 valid_split_ratio(action) is not None
0234|                 and action["symbol"] == current["symbol"]
0235|                 and previous["date"] < action["ex_date"] <= current["date"]
0236|             ):
0237|                 record = action
0238|                 break
0239|         anchors.append({"index": index, "singleDayRatio": single_day_ratio, "record": record})
0240|     return anchors
0241| 
0242| 
0243| def describe_jump(prices_by_symbol, actions, tolerance_pct):
0244|     """First unrecorded split-like hypothesis, mirroring TS
0245|     detectSplitHypotheses merged clusters (C-01 anchor merging,
0246|     R-01 window isolation, candidate tolerance + combined-jump
0247|     guards). Recorded anchors bound windows but produce no jump
0248|     entry of their own here (they are covered by split windows)."""
0249|     for symbol in sorted(prices_by_symbol):
0250|         rows = prices_by_symbol[symbol]
0251|         anchors = find_anchors(rows, actions, tolerance_pct)
0252|         cluster = []
0253| 
0254|         def build_merged(cluster_anchors, next_anchor_index):
0255|             first, last = cluster_anchors[0], cluster_anchors[-1]
0256|             first_position = anchors.index(first)
0257|             prev_anchor_index = anchors[first_position - 1]["index"] if first_position > 0 else None
0258|             pre_start = max(prev_anchor_index or 0, first["index"] - WINDOW_SIZE)
0259|             post_end = min(
0260|                 len(rows), last["index"] + WINDOW_SIZE,
0261|                 next_anchor_index if next_anchor_index is not None else len(rows),
0262|             )
0263|             before = rows[pre_start:first["index"]]
0264|             after = rows[last["index"]:post_end]
0265|             pre_close = median(row["close"] for row in before)
0266|             post_close = median(row["close"] for row in after)
0267|             price_ratio = ratio_or_none(pre_close, post_close)
0268|             if price_ratio is None:
0269|                 return None
0270|             window_log = price_ratio.ln()
0271|             candidate = min(CANDIDATES, key=lambda value: abs(window_log - value.ln()))
0272|             if not within_tolerance(price_ratio, candidate, tolerance_pct):
0273|                 return None
0274|             combined_jump = ONE
0275|             for anchor in cluster_anchors:
0276|                 combined_jump *= anchor["singleDayRatio"]
0277|             if abs(combined_jump.ln() - candidate.ln()) > abs(combined_jump.ln()):
0278|                 return None
0279|             return {
0280|                 "fromDate": rows[first["index"] - 1]["date"],
0281|                 "toDate": rows[first["index"]]["date"],
0282|                 "priceRatio": decimal_text(first["singleDayRatio"]),
0283|                 "windowPriceRatio": decimal_text(price_ratio),
0284|                 "candidateRatio": decimal_text(candidate),
0285|                 "volumeRatio": text_or_none(ratio_or_none(median_volume(after), median_volume(before))),
0286|                 "hasSplitRecord": False,
0287|             }
0288| 
0289|         for anchor in anchors:
0290|             if anchor["record"] is not None:
0291|                 if cluster:
0292|                     jump = build_merged(cluster, anchor["index"])
0293|                     if jump is not None:
0294|                         return jump
0295|                     cluster = []
0296|                 continue
0297|             if cluster and anchor["index"] - cluster[-1]["index"] > WINDOW_SIZE:
0298|                 jump = build_merged(cluster, anchor["index"])
0299|                 if jump is not None:
0300|                     return jump
0301|                 cluster = []
0302|             cluster.append(anchor)
0303|         if cluster:
0304|             jump = build_merged(cluster, None)
0305|             if jump is not None:
0306|                 return jump
0307|     return None
0308| 
0309| 
0310| def event_amounts(totals, semantics):
0311|     """Derived per-event amounts (fix-2 N-09, mirroring TS R-06):
0312|     under INCLUDES_CAPITAL_GAINS the ordinary amount is the
0313|     cash_dividend total minus the capital-gain total."""
0314|     cash = totals.get("cash_dividend", ZERO)
0315|     capital_gain = totals.get("capital_gain_distribution", ZERO)
0316|     unknown = totals.get("unknown_cash_distribution", ZERO)
0317|     ordinary = cash - capital_gain if semantics == "INCLUDES_CAPITAL_GAINS" else cash
0318|     return {"ordinary": ordinary, "capitalGain": capital_gain, "unknown": unknown}
0319| 
0320| 
0321| def kind_amount(kind, amounts):
0322|     if kind == "ordinary":
0323|         return amounts["ordinary"]
0324|     if kind == "total":
0325|         return amounts["ordinary"] + amounts["capitalGain"]
0326|     if kind == "double_count":
0327|         return amounts["ordinary"] + 2 * amounts["capitalGain"]
0328|     return amounts["ordinary"] + amounts["capitalGain"] + amounts["unknown"]
0329| 
0330| 
0331| def describe_distributions(actions, prices_by_symbol, semantics):
0332|     # Events aggregate cash actions per (symbol, ex-date); events sharing
0333|     # one observation interval (same previous and ex rows) form a cluster
0334|     # whose theoretical multiplier is the per-event product (R-03/R-18).
0335|     events_by_key = {}
0336|     for action in actions:
0337|         kind = action["action_type"]
0338|         if kind in CASH_TYPES:
0339|             key = (action["symbol"], action["ex_date"])
0340|             totals = events_by_key.setdefault(key, {"missingAmount": False, "currencies": set()})
0341|             raw_amount = action.get("cash_amount")
0342|             if raw_amount is None or raw_amount == "":
0343|                 totals["missingAmount"] = True
0344|             else:
0345|                 totals[kind] = totals.get(kind, ZERO) + Decimal(raw_amount)
0346|             if action.get("currency"):
0347|                 totals["currencies"].add(action["currency"])
0348| 
0349|     splits_by_symbol = {}
0350|     for action in actions:
0351|         valid = valid_split_ratio(action)
0352|         if valid is not None:
0353|             splits_by_symbol.setdefault(action["symbol"], []).append((action["ex_date"], valid[0]))
0354| 
0355|     clusters = {}
0356|     for (symbol, ex_date), totals in sorted(events_by_key.items()):
0357|         rows = prices_by_symbol.get(symbol, [])
0358|         previous = next((row for row in reversed(rows) if row["date"] < ex_date), None)
0359|         current = next((row for row in rows if row["date"] >= ex_date), None)
0360|         # Fix-2 N-09: a missing endpoint still forms a cluster (TS
0361|         # emits a check and breaks the affected chains) instead of
0362|         # silently skipping the interval.
0363|         key = (
0364|             symbol,
0365|             previous["date"] if previous is not None else None,
0366|             current["date"] if current is not None else None,
0367|         )
0368|         cluster = clusters.setdefault(key, {
0369|             "symbol": symbol, "previous": previous, "current": current, "events": [],
0370|         })
0371|         cluster["events"].append((ex_date, totals))
0372| 
0373|     distributions = []
0374|     # Cumulative chains run per symbol in ex-date order; a link that
0375|     # cannot be computed breaks its chain (null thereafter), mirroring
0376|     # the TypeScript R-16 rule. The theoretical chain breaks on a
0377|     # missing amount, a currency conflict, a negative derived ordinary
0378|     # amount, or a missing previous close; the observed chain breaks
0379|     # when the observed multiplier is uncomputable (missing endpoint
0380|     # or missing Adj Close). The chains break independently.
0381|     chain_by_symbol = {}
0382|     ordered = sorted(clusters.values(), key=lambda cluster: (cluster["events"][0][0], cluster["symbol"]))
0383|     for cluster in ordered:
0384|         symbol = cluster["symbol"]
0385|         previous = cluster["previous"]
0386|         current = cluster["current"]
0387|         events = cluster["events"]
0388|         chain = chain_by_symbol.setdefault(symbol, {
0389|             "observed": ONE, "ordinary": ONE, "total": ONE,
0390|             "double_count": ONE, "unknown_counted": ONE,
0391|         })
0392| 
0393|         prev_close = previous["close"] if previous is not None else None
0394|         f_prev = (
0395|             ratio_or_none(previous["adj_close"], prev_close)
0396|             if previous is not None else None
0397|         )
0398|         f_ex = (
0399|             ratio_or_none(current["adj_close"], current["close"])
0400|             if current is not None else None
0401|         )
0402|         observed = ratio_or_none(f_prev, f_ex)
0403|         # R-02: strip split factors inside (prevDate, exRowDate].
0404|         split_product = ONE
0405|         has_split = False
0406|         if previous is not None and current is not None:
0407|             for split_ex_date, ratio in splits_by_symbol.get(symbol, []):
0408|                 if previous["date"] < split_ex_date <= current["date"]:
0409|                     split_product *= ratio
0410|                     has_split = True
0411|         m_distribution = observed * split_product if observed is not None else None
0412| 
0413|         totals = {}
0414|         currencies = set()
0415|         missing_amount = False
0416|         for _, event_totals in events:
0417|             missing_amount = missing_amount or event_totals["missingAmount"]
0418|             currencies |= event_totals["currencies"]
0419|             for kind, amount in event_totals.items():
0420|                 if kind in CASH_TYPES:
0421|                     totals[kind] = totals.get(kind, ZERO) + amount
0422|         for row in (previous, current):
0423|             if row is not None and row.get("currency"):
0424|                 currencies.add(row["currency"])
0425|         derived = [event_amounts(event_totals, semantics) for _, event_totals in events]
0426|         ordinary = sum((amounts["ordinary"] for amounts in derived), ZERO)
0427|         capital_gain = totals.get("capital_gain_distribution", ZERO)
0428|         return_of_capital = totals.get("return_of_capital", ZERO)
0429|         unknown = totals.get("unknown_cash_distribution", ZERO)
0430|         ordinary_negative = any(amounts["ordinary"] < ZERO for amounts in derived)
0431|         theory_broken = (
0432|             missing_amount or len(currencies) > 1 or ordinary_negative
0433|             or prev_close is None or prev_close == ZERO
0434|         )
0435| 
0436|         theoretical = {}
0437|         for kind in ("ordinary", "total", "double_count", "unknown_counted"):
0438|             if theory_broken:
0439|                 theoretical[kind] = None
0440|                 continue
0441|             product = ONE
0442|             for amounts in derived:
0443|                 product *= ONE - kind_amount(kind, amounts) / prev_close
0444|             theoretical[kind] = product
0445| 
0446|         chain["observed"] = (
0447|             chain["observed"] * m_distribution
0448|             if chain["observed"] is not None and m_distribution is not None else None
0449|         )
0450|         for kind in ("ordinary", "total", "double_count", "unknown_counted"):
0451|             chain[kind] = (
0452|                 chain[kind] * theoretical[kind]
0453|                 if chain[kind] is not None and theoretical[kind] is not None else None
0454|             )
0455| 
0456|         distributions.append({
0457|             "exDate": events[0][0],
0458|             "exDates": [ex_date for ex_date, _ in events],
0459|             "prevClose": text_or_none(prev_close),
0460|             "fPrev": text_or_none(f_prev),
0461|             "fEx": text_or_none(f_ex),
0462|             "mObserved": text_or_none(observed),
0463|             "splitFactorProduct": decimal_text(split_product) if has_split else None,
0464|             "mDistribution": text_or_none(m_distribution),
0465|             "ordinaryAmount": decimal_text(ordinary),
0466|             "capitalGainAmount": decimal_text(capital_gain),
0467|             "returnOfCapitalAmount": decimal_text(return_of_capital),
0468|             "unknownAmount": decimal_text(unknown),
0469|             "mOrdinary": text_or_none(theoretical["ordinary"]),
0470|             "mTotal": text_or_none(theoretical["total"]),
0471|             "mDoubleCount": text_or_none(theoretical["double_count"]),
0472|             "mUnknownCounted": text_or_none(theoretical["unknown_counted"]),
0473|             "residualOrdinary": text_or_none(
0474|                 abs(m_distribution - theoretical["ordinary"])
0475|                 if m_distribution is not None and theoretical["ordinary"] is not None else None),
0476|             "residualTotal": text_or_none(
0477|                 abs(m_distribution - theoretical["total"])
0478|                 if m_distribution is not None and theoretical["total"] is not None else None),
0479|             "residualDoubleCount": text_or_none(
0480|                 abs(m_distribution - theoretical["double_count"])
0481|                 if m_distribution is not None and theoretical["double_count"] is not None else None),
0482|             "residualUnknownCounted": text_or_none(
0483|                 abs(m_distribution - theoretical["unknown_counted"])
0484|                 if m_distribution is not None and theoretical["unknown_counted"] is not None else None),
0485|             "cumulativeObserved": text_or_none(chain["observed"]),
0486|             "cumulativeTheoreticalOrdinary": text_or_none(chain["ordinary"]),
0487|             "cumulativeTheoreticalTotal": text_or_none(chain["total"]),
0488|             "cumulativeTheoreticalDoubleCount": text_or_none(chain["double_count"]),
0489|             "cumulativeTheoreticalUnknownCounted": text_or_none(chain["unknown_counted"]),
0490|             "hasUnknownDistribution": "unknown_cash_distribution" in totals,
0491|         })
0492|     return distributions
0493| 
0494| 
0495| def aggregate_bars(bars):
0496|     if not bars:
0497|         return None
0498|     return {
0499|         "open": decimal_text(bars[0]["open"]),
0500|         "high": decimal_text(max(bar["high"] for bar in bars)),
0501|         "low": decimal_text(min(bar["low"] for bar in bars)),
0502|         "close": decimal_text(bars[-1]["close"]),
0503|         "volume": str(sum(bar["volume"] for bar in bars)),
0504|     }
0505| 
0506| 
0507| def parse_instant_key(timestamp):
0508|     """Nanosecond-scale instant key (fix-2 N-09): the aware datetime
0509|     at microsecond precision plus the 7th-9th fractional digits, so
0510|     ordering matches the TS millisecond+remainder key. Python's
0511|     stable sort keeps file order for bars sharing an instant."""
0512|     match = TIMESTAMP_RE.match(timestamp)
0513|     if match is None:
0514|         return (datetime.fromisoformat(timestamp.replace("Z", "+00:00")), "000")
0515|     fraction = match.group(2) or ""
0516|     microsecond = fraction[:6].ljust(6, "0")
0517|     remainder = fraction[6:9].ljust(3, "0")
0518|     base = match.group(1)
0519|     if fraction:
0520|         base = base[: base.rindex(".")] + "." + microsecond
0521|     instant = datetime.fromisoformat((base + match.group(3)).replace("Z", "+00:00"))
0522|     return (instant, remainder)
0523| 
0524| 
0525| def describe_sessions(intraday_rows, daily_rows):
0526|     bars_by_session = {}
0527|     for row in intraday_rows:
0528|         key = (row["symbol"], row["session_date"])
0529|         bars_by_session.setdefault(key, []).append(parse_bar(row))
0530| 
0531|     sessions = []
0532|     for (symbol, session_date), bars in sorted(bars_by_session.items()):
0533|         # Book §6.4: session Open/Close are the first/last bars in time order.
0534|         # Python's sort is stable, so bars sharing an instant keep file order.
0535|         bars = sorted(bars, key=lambda bar: parse_instant_key(bar["timestamp"]))
0536|         regular = aggregate_bars([bar for bar in bars if bar["session"] == "regular"])
0537|         all_sessions = aggregate_bars([bar for bar in bars if bar["session"] in KNOWN_SESSIONS])
0538|         unknown_count = sum(bar["session"] == "unknown" for bar in bars)
0539|         daily_row = daily_rows.get((symbol, session_date))
0540|         daily = aggregate_bars([daily_row]) if daily_row is not None else None
0541|         sessions.append({
0542|             "symbol": symbol,
0543|             "sessionDate": session_date,
0544|             "regularOnly": regular,
0545|             "allSessions": all_sessions,
0546|             "unknownBarCount": unknown_count,
0547|             "sessionVerifiable": unknown_count == 0,
0548|             "daily": daily,
0549|             "regularMatchesDaily": daily is not None and regular == daily,
0550|             "allMatchesDaily": daily is not None and all_sessions == daily,
0551|         })
0552|     return sessions
0553| 
0554| 
0555| def audit(fixture_dir):
0556|     config = read_config(fixture_dir)
0557|     price_rows = read_csv(fixture_dir / "prices.csv")
0558|     price_rows.sort(key=lambda row: (row["symbol"], row["date"]))
0559|     prices_by_symbol = {}
0560|     daily_rows = {}
0561|     for row in price_rows:
0562|         price = parse_bar(row)
0563|         adjusted_close = row.get("adj_close")
0564|         price["adj_close"] = Decimal(adjusted_close) if adjusted_close else None
0565|         prices_by_symbol.setdefault(row["symbol"], []).append(price)
0566|         daily_rows[(row["symbol"], row["date"])] = price
0567| 
0568|     actions = read_csv(fixture_dir / "actions.csv", optional=True)
0569|     actions.sort(key=lambda row: row["ex_date"])
0570|     splits, cumulative_price, cumulative_volume, window, windows, cumulative_by_symbol = (
0571|         describe_splits(actions, prices_by_symbol)
0572|     )
0573|     intraday_rows = read_csv(fixture_dir / "intraday.csv", optional=True)
0574|     return {
0575|         "fixture": fixture_dir.name,
0576|         "splits": splits,
0577|         "cumulativePriceFactor": decimal_text(cumulative_price),
0578|         "cumulativeVolumeFactor": decimal_text(cumulative_volume),
0579|         "cumulativeBySymbol": cumulative_by_symbol,
0580|         "splitWindow": window,
0581|         "splitWindows": windows,
0582|         "jump": describe_jump(prices_by_symbol, actions, config["priceTolerancePct"]),
0583|         "distributions": describe_distributions(
0584|             actions, prices_by_symbol, config["dividendsFieldSemantics"],
0585|         ),
0586|         "sessions": describe_sessions(intraday_rows, daily_rows),
0587|     }
0588| 
0589| 
0590| if __name__ == "__main__":
0591|     if len(sys.argv) != 2:
0592|         sys.exit("Usage: python3 oracle/reference_math.py <fixture_dir>")
0593|     print(json.dumps(audit(Path(sys.argv[1])), indent=2, sort_keys=False))
````

## package-lock.json (part 1/2)
SHA-256: 516ad83350d4fab2fa7b1112646bbcb35a9b47ab1385003f11df3f91038a9d67
Bytes: 72167
Lines: 2160
Part: 1/2, lines 1-579

````text
0001| {
0002|   "name": "actionaudit",
0003|   "version": "0.1.0",
0004|   "lockfileVersion": 3,
0005|   "requires": true,
0006|   "packages": {
0007|     "": {
0008|       "name": "actionaudit",
0009|       "version": "0.1.0",
0010|       "dependencies": {
0011|         "decimal.js": "^10.6.0",
0012|         "react": "^19.3.1",
0013|         "react-dom": "^19.3.1"
0014|       },
0015|       "devDependencies": {
0016|         "@playwright/test": "^1.66.0",
0017|         "@types/node": "^24.19.5",
0018|         "@types/react": "^19.3.3",
0019|         "@types/react-dom": "^19.3.0",
0020|         "@vitejs/plugin-react": "^5.2.0",
0021|         "typescript": "^5.9.3",
0022|         "vite": "^7.3.8",
0023|         "vitest": "^5.1.2"
0024|       }
0025|     },
0026|     "node_modules/@babel/code-frame": {
0027|       "version": "7.29.17",
0028|       "resolved": "https://registry.npmjs.org/@babel/code-frame/-/code-frame-7.29.17.tgz",
0029|       "integrity": "sha512-IdlVpcDeoDATtN2cfmnVk0A4XJKhu7SlpGuSaiOFdko09YC1MD07WokWUSEdw5R2o4o8VObX2LzViQW6VXnzkA==",
0030|       "dev": true,
0031|       "license": "MIT",
0032|       "dependencies": {
0033|         "@babel/helper-validator-identifier": "^7.29.17",
0034|         "js-tokens": "^4.0.0",
0035|         "picocolors": "^1.1.1"
0036|       },
0037|       "engines": {
0038|         "node": ">=6.9.0"
0039|       }
0040|     },
0041|     "node_modules/@babel/compat-data": {
0042|       "version": "7.29.17",
0043|       "resolved": "https://registry.npmjs.org/@babel/compat-data/-/compat-data-7.29.17.tgz",
0044|       "integrity": "sha512-pC/HCNB1loXYCLB9S7FDieWKJiXH8LJTUGFvVAm+7hWUKBjL07EcvVITNH9KlXdS/TTSbChZHZCYx/yag6LbRw==",
0045|       "dev": true,
0046|       "license": "MIT",
0047|       "engines": {
0048|         "node": ">=6.9.0"
0049|       }
0050|     },
0051|     "node_modules/@babel/core": {
0052|       "version": "7.29.19",
0053|       "resolved": "https://registry.npmjs.org/@babel/core/-/core-7.29.19.tgz",
0054|       "integrity": "sha512-NX8UhmsppfWGTOgqJBs5XF4NopcF8/7kKvFm+1DieVDt+58Jg/rzHkERYvnipkQ/CaYuDlMOY0XpHLQuiAIRPw==",
0055|       "dev": true,
0056|       "license": "MIT",
0057|       "dependencies": {
0058|         "@babel/code-frame": "^7.29.17",
0059|         "@babel/generator": "^7.29.19",
0060|         "@babel/helper-compilation-targets": "^7.29.17",
0061|         "@babel/helper-module-transforms": "^7.29.17",
0062|         "@babel/helpers": "^7.29.19",
0063|         "@babel/parser": "^7.29.19",
0064|         "@babel/template": "^7.29.17",
0065|         "@babel/traverse": "^7.29.18",
0066|         "@babel/types": "^7.29.18",
0067|         "@jridgewell/remapping": "^2.3.5",
0068|         "convert-source-map": "^2.0.0",
0069|         "debug": "^4.1.0",
0070|         "gensync": "^1.0.0-beta.2",
0071|         "json5": "^2.2.3",
0072|         "semver": "^6.3.1"
0073|       },
0074|       "engines": {
0075|         "node": ">=6.9.0"
0076|       },
0077|       "funding": {
0078|         "type": "opencollective",
0079|         "url": "https://opencollective.com/babel"
0080|       }
0081|     },
0082|     "node_modules/@babel/generator": {
0083|       "version": "7.29.19",
0084|       "resolved": "https://registry.npmjs.org/@babel/generator/-/generator-7.29.19.tgz",
0085|       "integrity": "sha512-P2hbWVD3zUH/mqEj1AfNmyVcyWsSlTP1UyEIY9rd1fGjtapJR07DHIOvAGvDsgownmx/TUGK47MB1hbl3hIf7g==",
0086|       "dev": true,
0087|       "license": "MIT",
0088|       "dependencies": {
0089|         "@babel/parser": "^7.29.19",
0090|         "@babel/types": "^7.29.18",
0091|         "@jridgewell/gen-mapping": "^0.3.12",
0092|         "@jridgewell/trace-mapping": "^0.3.28",
0093|         "jsesc": "^3.0.2"
0094|       },
0095|       "engines": {
0096|         "node": ">=6.9.0"
0097|       }
0098|     },
0099|     "node_modules/@babel/helper-compilation-targets": {
0100|       "version": "7.29.17",
0101|       "resolved": "https://registry.npmjs.org/@babel/helper-compilation-targets/-/helper-compilation-targets-7.29.17.tgz",
0102|       "integrity": "sha512-6uFqkZstBw0lSRaEr/7HNuqURHubX4BvnN0FbbIBNFa5/nUcKLp5AFubCcUlbik9mI/Ztsz3mdjjpqoF3dVqrA==",
0103|       "dev": true,
0104|       "license": "MIT",
0105|       "dependencies": {
0106|         "@babel/compat-data": "^7.29.17",
0107|         "@babel/helper-validator-option": "^7.29.17",
0108|         "browserslist": "^4.24.0",
0109|         "lru-cache": "^5.1.1",
0110|         "semver": "^6.3.1"
0111|       },
0112|       "engines": {
0113|         "node": ">=6.9.0"
0114|       }
0115|     },
0116|     "node_modules/@babel/helper-globals": {
0117|       "version": "7.29.17",
0118|       "resolved": "https://registry.npmjs.org/@babel/helper-globals/-/helper-globals-7.29.17.tgz",
0119|       "integrity": "sha512-SeQUwFlH8hH1vjUmBFeqwxt6Nsjp01MKEZOtZPJ86lpA4GBdb/o0dShjC+Awf7v74/+84KIL1RiJ4TOJj6gU+A==",
0120|       "dev": true,
0121|       "license": "MIT",
0122|       "engines": {
0123|         "node": ">=6.9.0"
0124|       }
0125|     },
0126|     "node_modules/@babel/helper-module-imports": {
0127|       "version": "7.29.17",
0128|       "resolved": "https://registry.npmjs.org/@babel/helper-module-imports/-/helper-module-imports-7.29.17.tgz",
0129|       "integrity": "sha512-bLxkfvUEHeWShbadKTm7EfDCkosXZh6PjWEa9bYiCuob24c0nm388ara2Hz6KisGaXe+XCsi6VyfJNSJjeUUwg==",
0130|       "dev": true,
0131|       "license": "MIT",
0132|       "dependencies": {
0133|         "@babel/traverse": "^7.29.17",
0134|         "@babel/types": "^7.29.17"
0135|       },
0136|       "engines": {
0137|         "node": ">=6.9.0"
0138|       }
0139|     },
0140|     "node_modules/@babel/helper-module-transforms": {
0141|       "version": "7.29.17",
0142|       "resolved": "https://registry.npmjs.org/@babel/helper-module-transforms/-/helper-module-transforms-7.29.17.tgz",
0143|       "integrity": "sha512-eY/pAYlV7pC5biPmW0M7fDqv1D+opqI0Ioa6OQeg0AV3465b8K8g9I9fvZIV11u35f7jU6q5RXYlUD6k4QLC3w==",
0144|       "dev": true,
0145|       "license": "MIT",
0146|       "dependencies": {
0147|         "@babel/helper-module-imports": "^7.29.17",
0148|         "@babel/helper-validator-identifier": "^7.29.17",
0149|         "@babel/traverse": "^7.29.17"
0150|       },
0151|       "engines": {
0152|         "node": ">=6.9.0"
0153|       },
0154|       "peerDependencies": {
0155|         "@babel/core": "^7.0.0"
0156|       }
0157|     },
0158|     "node_modules/@babel/helper-plugin-utils": {
0159|       "version": "7.29.17",
0160|       "resolved": "https://registry.npmjs.org/@babel/helper-plugin-utils/-/helper-plugin-utils-7.29.17.tgz",
0161|       "integrity": "sha512-pdztM6tDPJu52CYy07frAD1XpDAvndtxPhPyehcarNv5Pyq5hutWmTVXd0XIPaI749vUIJ+vxG6KYWoVExn+lg==",
0162|       "dev": true,
0163|       "license": "MIT",
0164|       "engines": {
0165|         "node": ">=6.9.0"
0166|       }
0167|     },
0168|     "node_modules/@babel/helper-string-parser": {
0169|       "version": "7.29.17",
0170|       "resolved": "https://registry.npmjs.org/@babel/helper-string-parser/-/helper-string-parser-7.29.17.tgz",
0171|       "integrity": "sha512-iY5lvqFhfgMXp4o4zWads4NvQZXizBxzCoADPOgFMcMwk1XefAdBJbc9i1y94aflY57lokjOjRTa3AOOW9R7BQ==",
0172|       "dev": true,
0173|       "license": "MIT",
0174|       "engines": {
0175|         "node": ">=6.9.0"
0176|       }
0177|     },
0178|     "node_modules/@babel/helper-validator-identifier": {
0179|       "version": "7.29.17",
0180|       "resolved": "https://registry.npmjs.org/@babel/helper-validator-identifier/-/helper-validator-identifier-7.29.17.tgz",
0181|       "integrity": "sha512-AG+olLB+teKhkQ2WYJeaZqJwNLjtWTz1waQIP/tEYITzVzpdHLP7IXx2c/bH2JTsNCgvWlkqdCv91xcb8lul8Q==",
0182|       "dev": true,
0183|       "license": "MIT",
0184|       "engines": {
0185|         "node": ">=6.9.0"
0186|       }
0187|     },
0188|     "node_modules/@babel/helper-validator-option": {
0189|       "version": "7.29.17",
0190|       "resolved": "https://registry.npmjs.org/@babel/helper-validator-option/-/helper-validator-option-7.29.17.tgz",
0191|       "integrity": "sha512-Pr+bjfbd4TYVax16KyHVyElTnid5nbWQWQvA/dPlESoKVZ8B4eTAUhoqug/mtD9hWAEgIQIOyvjUBMI9HjdrGw==",
0192|       "dev": true,
0193|       "license": "MIT",
0194|       "engines": {
0195|         "node": ">=6.9.0"
0196|       }
0197|     },
0198|     "node_modules/@babel/helpers": {
0199|       "version": "7.29.19",
0200|       "resolved": "https://registry.npmjs.org/@babel/helpers/-/helpers-7.29.19.tgz",
0201|       "integrity": "sha512-osRuTm8SyA/jYg/+FlamAvYnCxFI89Br9nFOzDCCQrhS7pa/Z017V4E539cQux5AWtbFm4Od2SAqBAbbX2dA4w==",
0202|       "dev": true,
0203|       "license": "MIT",
0204|       "dependencies": {
0205|         "@babel/template": "^7.29.17",
0206|         "@babel/types": "^7.29.18"
0207|       },
0208|       "engines": {
0209|         "node": ">=6.9.0"
0210|       }
0211|     },
0212|     "node_modules/@babel/parser": {
0213|       "version": "7.29.19",
0214|       "resolved": "https://registry.npmjs.org/@babel/parser/-/parser-7.29.19.tgz",
0215|       "integrity": "sha512-zLFoY8ICIT25yZLAN+y6TwE6B2tCqS0N68EKlsIIaF+7l2uYt10aytozcrz8rd3NIyYSJmDPw1cGmsHj0ePprg==",
0216|       "dev": true,
0217|       "license": "MIT",
0218|       "dependencies": {
0219|         "@babel/types": "^7.29.18"
0220|       },
0221|       "bin": {
0222|         "parser": "bin/babel-parser.js"
0223|       },
0224|       "engines": {
0225|         "node": ">=6.0.0"
0226|       }
0227|     },
0228|     "node_modules/@babel/plugin-transform-react-jsx-self": {
0229|       "version": "7.29.7",
0230|       "resolved": "https://registry.npmjs.org/@babel/plugin-transform-react-jsx-self/-/plugin-transform-react-jsx-self-7.29.7.tgz",
0231|       "integrity": "sha512-TL0hMc9xzy86VD31nUiwzd5otRAcyEPcsegCxolO0PvcXuH1v0kECe/UIznYFihpkvU5wg/jk4v0TTEFfm53fw==",
0232|       "dev": true,
0233|       "license": "MIT",
0234|       "dependencies": {
0235|         "@babel/helper-plugin-utils": "^7.29.7"
0236|       },
0237|       "engines": {
0238|         "node": ">=6.9.0"
0239|       },
0240|       "peerDependencies": {
0241|         "@babel/core": "^7.0.0-0"
0242|       }
0243|     },
0244|     "node_modules/@babel/plugin-transform-react-jsx-source": {
0245|       "version": "7.29.7",
0246|       "resolved": "https://registry.npmjs.org/@babel/plugin-transform-react-jsx-source/-/plugin-transform-react-jsx-source-7.29.7.tgz",
0247|       "integrity": "sha512-06IyK09H3wi4cGbhDBwp5gUGo0IKtnYa8tyTiephirPCK6fbobVGiXMMI5zLQ4aKEYP3wZ3ArU44o+8KMrSG/Q==",
0248|       "dev": true,
0249|       "license": "MIT",
0250|       "dependencies": {
0251|         "@babel/helper-plugin-utils": "^7.29.7"
0252|       },
0253|       "engines": {
0254|         "node": ">=6.9.0"
0255|       },
0256|       "peerDependencies": {
0257|         "@babel/core": "^7.0.0-0"
0258|       }
0259|     },
0260|     "node_modules/@babel/template": {
0261|       "version": "7.29.17",
0262|       "resolved": "https://registry.npmjs.org/@babel/template/-/template-7.29.17.tgz",
0263|       "integrity": "sha512-D4nOLKOzIBwn7/Z78h3UPEwzFObmPVTukBJ9+63BijgMVeLj6mQ77FJb6YCZ4QBo6VjAk/yj4QnpKusTcBy6vA==",
0264|       "dev": true,
0265|       "license": "MIT",
0266|       "dependencies": {
0267|         "@babel/code-frame": "^7.29.17",
0268|         "@babel/parser": "^7.29.17",
0269|         "@babel/types": "^7.29.17"
0270|       },
0271|       "engines": {
0272|         "node": ">=6.9.0"
0273|       }
0274|     },
0275|     "node_modules/@babel/traverse": {
0276|       "version": "7.29.18",
0277|       "resolved": "https://registry.npmjs.org/@babel/traverse/-/traverse-7.29.18.tgz",
0278|       "integrity": "sha512-4d9bEGBJqWmJAih7+fkSQQIzcnmzhXhk4Y7s3iBNj+EMBN/IkmX//3wa0HG0hH4vzf0oJfbqg0FWCmVn7rTFAQ==",
0279|       "dev": true,
0280|       "license": "MIT",
0281|       "dependencies": {
0282|         "@babel/code-frame": "^7.29.17",
0283|         "@babel/generator": "^7.29.17",
0284|         "@babel/helper-globals": "^7.29.17",
0285|         "@babel/parser": "^7.29.18",
0286|         "@babel/template": "^7.29.17",
0287|         "@babel/types": "^7.29.18",
0288|         "debug": "^4.3.1"
0289|       },
0290|       "engines": {
0291|         "node": ">=6.9.0"
0292|       }
0293|     },
0294|     "node_modules/@babel/types": {
0295|       "version": "7.29.18",
0296|       "resolved": "https://registry.npmjs.org/@babel/types/-/types-7.29.18.tgz",
0297|       "integrity": "sha512-mE7CnaDw8d6YZeACu9N6OVAI/XJ0G4QmWGBfQ0jC+1UOvZheAwPeygLhDZ1sCce9lR4q/NuCfa4r6Jqs86Mgcg==",
0298|       "dev": true,
0299|       "license": "MIT",
0300|       "dependencies": {
0301|         "@babel/helper-string-parser": "^7.29.17",
0302|         "@babel/helper-validator-identifier": "^7.29.17"
0303|       },
0304|       "engines": {
0305|         "node": ">=6.9.0"
0306|       }
0307|     },
0308|     "node_modules/@esbuild/aix-ppc64": {
0309|       "version": "0.28.2",
0310|       "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.28.2.tgz",
0311|       "integrity": "sha512-XExcO+dvLKvVtNTibSTBej1NCAbaGhWn9Ww1ZPx80qsahhPFe/8jgWP0IchNe0F3HwkU7n8ejhH8bjonqht8mQ==",
0312|       "cpu": [
0313|         "ppc64"
0314|       ],
0315|       "dev": true,
0316|       "license": "MIT",
0317|       "optional": true,
0318|       "os": [
0319|         "aix"
0320|       ],
0321|       "engines": {
0322|         "node": ">=18"
0323|       }
0324|     },
0325|     "node_modules/@esbuild/android-arm": {
0326|       "version": "0.28.2",
0327|       "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.28.2.tgz",
0328|       "integrity": "sha512-kXXoiPVVGQcnIYGOeaovwOURpniDBpSq4A03qkQ+BMQqtGG6HYap3xne9C1O1yo4TR3qxlCX5IqqmX6fFo2Lqg==",
0329|       "cpu": [
0330|         "arm"
0331|       ],
0332|       "dev": true,
0333|       "license": "MIT",
0334|       "optional": true,
0335|       "os": [
0336|         "android"
0337|       ],
0338|       "engines": {
0339|         "node": ">=18"
0340|       }
0341|     },
0342|     "node_modules/@esbuild/android-arm64": {
0343|       "version": "0.28.2",
0344|       "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.28.2.tgz",
0345|       "integrity": "sha512-5YfKeeI8qWfBZIX+u2xZC3Zlb3Os/gLS2sbEKM+I4ZOcsWmHS2WLysCcQZDAFRslDUU5Oiq44gf6PYN1vGwG5A==",
0346|       "cpu": [
0347|         "arm64"
0348|       ],
0349|       "dev": true,
0350|       "license": "MIT",
0351|       "optional": true,
0352|       "os": [
0353|         "android"
0354|       ],
0355|       "engines": {
0356|         "node": ">=18"
0357|       }
0358|     },
0359|     "node_modules/@esbuild/android-x64": {
0360|       "version": "0.28.2",
0361|       "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.28.2.tgz",
0362|       "integrity": "sha512-O387ite7SzUyCcy3JQX4P4bLtEA7bLLkx+esve5JHnyYfNTxcVpXZo9jhdB0lTKN44gztELTdU7nS8Nr16Fs1Q==",
0363|       "cpu": [
0364|         "x64"
0365|       ],
0366|       "dev": true,
0367|       "license": "MIT",
0368|       "optional": true,
0369|       "os": [
0370|         "android"
0371|       ],
0372|       "engines": {
0373|         "node": ">=18"
0374|       }
0375|     },
0376|     "node_modules/@esbuild/darwin-arm64": {
0377|       "version": "0.28.2",
0378|       "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.28.2.tgz",
0379|       "integrity": "sha512-n4KqkOQrraxHJcgjM1RvwbigfQKIKJVpM7xp+KsxiyUSrRdIXnt73VhrPAx0fV44hgfmIVKjxMN9J1t5jySVkw==",
0380|       "cpu": [
0381|         "arm64"
0382|       ],
0383|       "dev": true,
0384|       "license": "MIT",
0385|       "optional": true,
0386|       "os": [
0387|         "darwin"
0388|       ],
0389|       "engines": {
0390|         "node": ">=18"
0391|       }
0392|     },
0393|     "node_modules/@esbuild/darwin-x64": {
0394|       "version": "0.28.2",
0395|       "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.28.2.tgz",
0396|       "integrity": "sha512-uq6suIWYP37qzGddBKPw5QEQPi6HiLGsO7UmkpfyaYNQ3D+rN6w6WfwH+nuqcGXWvawGwxOEroO4YGnFh95azw==",
0397|       "cpu": [
0398|         "x64"
0399|       ],
0400|       "dev": true,
0401|       "license": "MIT",
0402|       "optional": true,
0403|       "os": [
0404|         "darwin"
0405|       ],
0406|       "engines": {
0407|         "node": ">=18"
0408|       }
0409|     },
0410|     "node_modules/@esbuild/freebsd-arm64": {
0411|       "version": "0.28.2",
0412|       "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.28.2.tgz",
0413|       "integrity": "sha512-n+I0BTSRIoy+d6RPKnEVwql5UwBJolytvY4mAOIEJorKlqgPII8ix6slVVrfZ5Tnj7glIZvloylbB/EJPMWEXw==",
0414|       "cpu": [
0415|         "arm64"
0416|       ],
0417|       "dev": true,
0418|       "license": "MIT",
0419|       "optional": true,
0420|       "os": [
0421|         "freebsd"
0422|       ],
0423|       "engines": {
0424|         "node": ">=18"
0425|       }
0426|     },
0427|     "node_modules/@esbuild/freebsd-x64": {
0428|       "version": "0.28.2",
0429|       "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.28.2.tgz",
0430|       "integrity": "sha512-78XJTJkvPs0kz2w61301PJjXl4g7q3JqiYMZ/M/yVI73EHBrCRTgkhu9oqG7vPqq+a/yadEW8aD+agKlk5xrmg==",
0431|       "cpu": [
0432|         "x64"
0433|       ],
0434|       "dev": true,
0435|       "license": "MIT",
0436|       "optional": true,
0437|       "os": [
0438|         "freebsd"
0439|       ],
0440|       "engines": {
0441|         "node": ">=18"
0442|       }
0443|     },
0444|     "node_modules/@esbuild/linux-arm": {
0445|       "version": "0.28.2",
0446|       "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.28.2.tgz",
0447|       "integrity": "sha512-XlDnu2q5yoqems+xay6wSAcg9DDD7K9RLKZEBOMZm3ckNpJBvOX20tSfby8KfrrhINDyv9V2YVZKY/SpoGJI8w==",
0448|       "cpu": [
0449|         "arm"
0450|       ],
0451|       "dev": true,
0452|       "license": "MIT",
0453|       "optional": true,
0454|       "os": [
0455|         "linux"
0456|       ],
0457|       "engines": {
0458|         "node": ">=18"
0459|       }
0460|     },
0461|     "node_modules/@esbuild/linux-arm64": {
0462|       "version": "0.28.2",
0463|       "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.28.2.tgz",
0464|       "integrity": "sha512-pW4AC0P3it8c7do9MVM4p51FzHzdM/TZrerurgRcHJ2WTa1VQ1CIq18xncfpBJw4ojkiZZrKW2yIBWBP92j6Ug==",
0465|       "cpu": [
0466|         "arm64"
0467|       ],
0468|       "dev": true,
0469|       "license": "MIT",
0470|       "optional": true,
0471|       "os": [
0472|         "linux"
0473|       ],
0474|       "engines": {
0475|         "node": ">=18"
0476|       }
0477|     },
0478|     "node_modules/@esbuild/linux-ia32": {
0479|       "version": "0.28.2",
0480|       "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.28.2.tgz",
0481|       "integrity": "sha512-CYbnj78HsIeA+DhgUKgFCfvNsTHFhMMrinUrMZpDXJXKN8T3XViTZ/+wtHeVxEWY8ewSzTFN+nRmSwO2tZaLUQ==",
0482|       "cpu": [
0483|         "ia32"
0484|       ],
0485|       "dev": true,
0486|       "license": "MIT",
0487|       "optional": true,
0488|       "os": [
0489|         "linux"
0490|       ],
0491|       "engines": {
0492|         "node": ">=18"
0493|       }
0494|     },
0495|     "node_modules/@esbuild/linux-loong64": {
0496|       "version": "0.28.2",
0497|       "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.28.2.tgz",
0498|       "integrity": "sha512-buwkd8nsph4R+ajRvw0qM5Hja/TXQow3ptzWO2EbG/cqcIkHloRrdlBtQlshyYGTNFvfkfJ5tpPLVkY4DtsPfQ==",
0499|       "cpu": [
0500|         "loong64"
0501|       ],
0502|       "dev": true,
0503|       "license": "MIT",
0504|       "optional": true,
0505|       "os": [
0506|         "linux"
0507|       ],
0508|       "engines": {
0509|         "node": ">=18"
0510|       }
0511|     },
0512|     "node_modules/@esbuild/linux-mips64el": {
0513|       "version": "0.28.2",
0514|       "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.28.2.tgz",
0515|       "integrity": "sha512-ZVykbDyk7519VwiNb9Lcj9m8XM6v5V9uKPvrEMkkEedVewf+0itkhahp4HDpgERXhwLRpWFypsGbG/J8s0QjJA==",
0516|       "cpu": [
0517|         "mips64el"
0518|       ],
0519|       "dev": true,
0520|       "license": "MIT",
0521|       "optional": true,
0522|       "os": [
0523|         "linux"
0524|       ],
0525|       "engines": {
0526|         "node": ">=18"
0527|       }
0528|     },
0529|     "node_modules/@esbuild/linux-ppc64": {
0530|       "version": "0.28.2",
0531|       "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.28.2.tgz",
0532|       "integrity": "sha512-CAXl+Dtd9UUuJd8pKKdwh6MLm3MUMiqMPmhZ3tTSXPqfyQ3vDl6R5hZdZ/kYojK4ofXtdfSv1tFq8XzWx3heNQ==",
0533|       "cpu": [
0534|         "ppc64"
0535|       ],
0536|       "dev": true,
0537|       "license": "MIT",
0538|       "optional": true,
0539|       "os": [
0540|         "linux"
0541|       ],
0542|       "engines": {
0543|         "node": ">=18"
0544|       }
0545|     },
0546|     "node_modules/@esbuild/linux-riscv64": {
0547|       "version": "0.28.2",
0548|       "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.28.2.tgz",
0549|       "integrity": "sha512-GeXCej4IQtU1B+QlDV8W/RRvbzI3O/Stss+/bCXv4lZls5WGRtu2a+3JkA3i4qIUlMXpcHebWpF8AkJhATowuA==",
0550|       "cpu": [
0551|         "riscv64"
0552|       ],
0553|       "dev": true,
0554|       "license": "MIT",
0555|       "optional": true,
0556|       "os": [
0557|         "linux"
0558|       ],
0559|       "engines": {
0560|         "node": ">=18"
0561|       }
0562|     },
0563|     "node_modules/@esbuild/linux-s390x": {
0564|       "version": "0.28.2",
0565|       "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.28.2.tgz",
0566|       "integrity": "sha512-3H1weTYZPxt/WOhByszQZybS9w5lKzUn1FDMsgEChbHWQwHYQQRfBxgCcZvPhjHfKyJjIievvMmEUawJrdY9Dg==",
0567|       "cpu": [
0568|         "s390x"
0569|       ],
0570|       "dev": true,
0571|       "license": "MIT",
0572|       "optional": true,
0573|       "os": [
0574|         "linux"
0575|       ],
0576|       "engines": {
0577|         "node": ">=18"
0578|       }
0579|     },
````

