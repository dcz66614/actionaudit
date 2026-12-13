## evidence/test_logs/NUL-fix-gates.txt (part 2/2)
SHA-256: 6dee8f17aa5918e57f12d38f7956474bc805c7ba940f66a1cdd72f3b67675ff0
Bytes: 3720
Lines: 79
Part: 2/2, lines 41-79

````text
0041|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 392[2mms[22m[39m
0042|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 715[2mms[22m[39m
0043|    [32m✓[39m prices parsing [2m(12)[22m
0044|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 583[2mms[22m[39m
0045|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 618[2mms[22m[39m
0046|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 261[2mms[22m[39m
0047|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 558[2mms[22m[39m
0048|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 122[2mms[22m[39m
0049|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 63[2mms[22m[39m
0050|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 6[2mms[22m[39m
0051|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 8248[2mms[22m[39m
0052|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0053|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 7775[2mms[22m[39m
0054| 
0055| [2m Test Files [22m [1m[32m10 passed[39m[22m[90m (10)[39m
0056| [2m      Tests [22m [1m[32m137 passed[39m[22m[90m (137)[39m
0057| [2m   Start at [22m 01:37:45
0058| [2m   Duration [22m 9.21s[2m (tests 86%, import 7%, transform 6%, worker 2%)[22m
0059| 
0060| [2m    Isolate [22m [33m10 workers spawned[39m[2m · ~757ms startup each (spawn + environment, per file)[22m
0061| [2m            [22m [2mat least ~1.77s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0062| 
0063| test exit: 0
0064| 
0065| --- npm run build ---
0066| 
0067| > actionaudit@0.1.0 build
0068| > vite build
0069| 
0070| vite v7.3.8 building client environment for production...
0071| transforming...
0072| ✓ 28 modules transformed.
0073| rendering chunks...
0074| computing gzip size...
0075| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0076| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0077| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0078| ✓ built in 2.22s
0079| build exit: 0
````

## evidence/test_logs/T001-fail-before.txt
SHA-256: 0bb92c1d71b674ce6dddf27d779648f67bc0ade2d1ecdeae6cce9ff868b5e61c
Bytes: 1125
Lines: 20

````text
0001| $ npm run typecheck (before T001 skeleton)
0002| npm error code ENOENT
0003| npm error syscall open
0004| npm error path /home/hatch/workspace/p048-establishment-t001/package.json
0005| npm error errno -2
0006| npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '/home/hatch/workspace/p048-establishment-t001/package.json'
0007| npm error enoent This is related to npm not being able to find a file.
0008| npm error enoent
0009| npm error A complete log of this run can be found in: /home/hatch/workspace/tmp-cache/npm/_logs/2026-12-13T00_25_37_200Z-debug-0.log
0010| exit=254
0011| $ npm run test (before T001 skeleton)
0012| npm error code ENOENT
0013| npm error syscall open
0014| npm error path /home/hatch/workspace/p048-establishment-t001/package.json
0015| npm error errno -2
0016| npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '/home/hatch/workspace/p048-establishment-t001/package.json'
0017| npm error enoent This is related to npm not being able to find a file.
0018| npm error enoent
0019| npm error A complete log of this run can be found in: /home/hatch/workspace/tmp-cache/npm/_logs/2026-12-13T00_25_37_710Z-debug-0.log
0020| exit=254
````

## evidence/test_logs/T001-gates.txt
SHA-256: 752659e5e5d6a6d3f3bc8d14d4a936717af71419951ec510910bb4d87c46a40d
Bytes: 1244
Lines: 46

````text
0001| # T001 controller gate run 2026-12-13T00:40:04Z
0002| $ npm ci
0003| 
0004| added 93 packages in 10s
0005| 
0006| 13 packages are looking for funding
0007|   run `npm fund` for details
0008| exit=0
0009| $ npm run typecheck
0010| 
0011| > actionaudit@0.1.0 typecheck
0012| > tsc --noEmit
0013| 
0014| exit=0
0015| $ npm run test
0016| 
0017| > actionaudit@0.1.0 test
0018| > vitest run
0019| 
0020| 
0021| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0022| 
0023|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 6[2mms[22m[39m
0024| 
0025| [2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
0026| [2m      Tests [22m [1m[32m2 passed[39m[22m[90m (2)[39m
0027| [2m   Start at [22m 00:40:42
0028| [2m   Duration [22m 1.51s[2m (transform 67%, import 29%, worker 2%, tests 2%)[22m
0029| 
0030| exit=0
0031| $ npm run build
0032| 
0033| > actionaudit@0.1.0 build
0034| > vite build
0035| 
0036| vite v7.3.8 building client environment for production...
0037| transforming...
0038| ✓ 28 modules transformed.
0039| rendering chunks...
0040| computing gzip size...
0041| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0042| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0043| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0044| ✓ built in 5.30s
0045| exit=0
0046| 420bfd5bb16b730a11877c6afbbcad023860cb4b5573d6fcbbb2c59938847a4c  package-lock.json
````

## evidence/test_logs/T002-fail-before.txt
SHA-256: 542617098c0692a7a8fdd0e928dec1cc553f22e8f1bee1d782c1db59fc4f9a55
Bytes: 1519
Lines: 31

````text
0001| # T002 fail-before 2026-12-13T00:41:35Z — schema tests written before src/core/types.ts exists
0002| 
0003| > actionaudit@0.1.0 test
0004| > vitest run tests/unit/types-schema.test.ts
0005| 
0006| 
0007| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0008| 
0009|  [31m❯[39m tests/unit/types-schema.test.ts [2m([22m[2m0 test[22m[2m)[22m
0010| 
0011| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Suites 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0012| 
0013| [41m[1m FAIL [22m[49m tests/unit/types-schema.test.ts[2m [ tests/unit/types-schema.test.ts ][22m
0014| [31m[1mError[22m: Cannot find module '../../src/core/types' imported from /home/hatch/workspace/p048-establishment-t001/tests/unit/types-schema.test.ts[39m
0015| [36m [2m❯[22m tests/unit/types-schema.test.ts:[2m3:1[22m[39m
0016|     [90m  1|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0017|     [90m  2|[39m [35mimport[39m [33mDecimal[39m [35mfrom[39m [32m'decimal.js'[39m[33m;[39m
0018|     [90m  3|[39m [35mimport[39m {
0019|     [90m   |[39m [31m^[39m
0020|     [90m  4|[39m   [33mACTION_TYPES[39m[33m,[39m
0021|     [90m  5|[39m   [33mADJ_CLOSE_SEMANTICS[39m[33m,[39m
0022| 
0023| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0024| 
0025| 
0026| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0027| [2m      Tests [22m [2mno tests[22m
0028| [2m   Start at [22m 00:41:37
0029| [2m   Duration [22m 1.09s[2m (worker 98%, environment 2%)[22m
0030| 
0031| exit=1
````

## evidence/test_logs/T002-fix-fail-before.txt
SHA-256: e13f08d138ef447655fbbe5d39edfe9f00feb7f0c1cfada7933fccbdd59c45c0
Bytes: 3815
Lines: 57

````text
0001| # T002-fix fail-before 2026-12-13T01:04:47Z — empty evidence arrays still accepted by validateFinding
0002| $ npm run test -- tests/unit/types-schema.test.ts
0003| 
0004| > actionaudit@0.1.0 test
0005| > vitest run tests/unit/types-schema.test.ts
0006| 
0007| 
0008| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0009| 
0010|  [31m❯[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[32m 45[2mms[22m[39m
0011|    [32m✓[39m frozen enums (Book §6–§8) [2m(3)[22m
0012|      [32m✓[39m exposes the four audit statuses verbatim[32m 3[2mms[22m[39m
0013|      [32m✓[39m exposes the six action types verbatim[32m 0[2mms[22m[39m
0014|      [32m✓[39m exposes session labels and basis semantics verbatim[32m 1[2mms[22m[39m
0015|    [32m✓[39m frozen defaults and limits (Plan §4.1–§4.2) [2m(4)[22m
0016|      [32m✓[39m defaults tolerances to 8 / 45 / 0.1 / 0.5 percent[32m 0[2mms[22m[39m
0017|      [32m✓[39m defaults every basis/semantics to UNKNOWN (never guessed)[32m 0[2mms[22m[39m
0018|      [32m✓[39m freezes input limits[32m 0[2mms[22m[39m
0019|      [32m✓[39m freezes the candidate split-ratio set (Book §6.2)[32m 24[2mms[22m[39m
0020|    [32m✓[39m decimal policy (Book §6.1) [2m(1)[22m
0021|      [32m✓[39m parses prices from strings without binary-float error[32m 1[2mms[22m[39m
0022|    [31m❯[39m report schema shape validation (Book §7.4) [2m(6)[22m
0023|      [32m✓[39m accepts a well-formed report[32m 1[2mms[22m[39m
0024|      [32m✓[39m rejects rawDataModified=true[32m 1[2mms[22m[39m
0025|      [32m✓[39m rejects an unknown finding status[32m 0[2mms[22m[39m
0026|      [32m✓[39m rejects a wrong schema version and a missing findings array[32m 0[2mms[22m[39m
0027| [31m     [31m×[31m rejects findings with any empty evidence array (Book §5 FR-10)[39m[32m 7[2mms[22m[39m
0028|      [32m✓[39m rejects evidence without row references[32m 0[2mms[22m[39m
0029|    [32m✓[39m config shape validation [2m(2)[22m
0030|      [32m✓[39m accepts the default config[32m 0[2mms[22m[39m
0031|      [32m✓[39m rejects negative tolerances and unknown bases[32m 0[2mms[22m[39m
0032|    [32m✓[39m worker protocol guards (Plan §4.3) [2m(3)[22m
0033|      [32m✓[39m accepts AUDIT and CANCEL requests[32m 0[2mms[22m[39m
0034|      [32m✓[39m rejects malformed requests[32m 0[2mms[22m[39m
0035|      [32m✓[39m accepts PROGRESS/RESULT/ERROR responses and rejects others[32m 0[2mms[22m[39m
0036| 
0037| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0038| 
0039| [41m[1m FAIL [22m[49m tests/unit/types-schema.test.ts[2m > [22mreport schema shape validation (Book §7.4)[2m > [22mrejects findings with any empty evidence array (Book §5 FR-10)
0040| [31m[1mAssertionError[22m: supportingEvidence: expected 0 to be greater than 0[39m
0041| [36m [2m❯[22m tests/unit/types-schema.test.ts:[2m197:38[22m[39m
0042|     [90m195|[39m       }[33m;[39m
0043|     [90m196|[39m       [35mconst[39m problems [33m=[39m [34mvalidateAuditReportShape[39m(bad)[33m;[39m
0044|     [90m197|[39m       [34mexpect[39m(problems[33m.[39mlength[33m,[39m field)[33m.[39m[34mtoBeGreaterThan[39m([34m0[39m)[33m;[39m
0045|     [90m   |[39m                                      [31m^[39m
0046|     [90m198|[39m       expect(problems.some((p) => p.includes(field)), field).toBe(true…
0047|     [90m199|[39m     }
0048| 
0049| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0050| 
0051| 
0052| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0053| [2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m18 passed[39m[22m[90m (19)[39m
0054| [2m   Start at [22m 01:04:47
0055| [2m   Duration [22m 464ms[2m (transform 52%, tests 25%, import 16%, worker 6%)[22m
0056| 
0057| exit=1
````

## evidence/test_logs/T002-fix-gates.txt
SHA-256: cfe5416f230a2ba965bff9a4ec850e69b0f1ab25df2ca48391b3c88c7dcd9b2f
Bytes: 2210
Lines: 51

````text
0001| # T002-fix gate run 2026-12-13T01:04:56Z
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
0014| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0015| 
0016|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 25[2mms[22m[39m
0017|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 1880[2mms[22m[39m
0018|    [32m✓[39m independent Python oracle parity (T003) [2m(11)[22m
0019|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 389[2mms[22m[39m
0020|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 1292[2mms[22m[39m
0021|    [32m✓[39m prices parsing [2m(12)[22m
0022|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 887[2mms[22m[39m
0023|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 6[2mms[22m[39m
0024|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 2683[2mms[22m[39m
0025|    [32m✓[39m validateIntradayRows [2m(2)[22m
0026|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2598[2mms[22m[39m
0027| 
0028| [2m Test Files [22m [1m[32m5 passed[39m[22m[90m (5)[39m
0029| [2m      Tests [22m [1m[32m62 passed[39m[22m[90m (62)[39m
0030| [2m   Start at [22m 01:05:10
0031| [2m   Duration [22m 3.83s[2m (tests 82%, transform 10%, import 6%, worker 1%)[22m
0032| 
0033| [2m    Isolate [22m [33m5 workers spawned[39m[2m · ~685ms startup each (spawn + environment, per file)[22m
0034| [2m            [22m [2mat least ~457ms faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0035| 
0036| exit=0
0037| $ npm run build
0038| 
0039| > actionaudit@0.1.0 build
0040| > vite build
0041| 
0042| vite v7.3.8 building client environment for production...
0043| transforming...
0044| ✓ 28 modules transformed.
0045| rendering chunks...
0046| computing gzip size...
0047| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0048| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0049| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0050| ✓ built in 2.08s
0051| exit=0
````

## evidence/test_logs/T002-gates.txt
SHA-256: 8039b4a31ef6db0f425a2289533913925031f8622510077aa46466aa9e112524
Bytes: 1272
Lines: 42

````text
0001| # T002 controller gate run 2026-12-13T00:47:16Z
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
0014| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0015| 
0016|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
0017|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m18 tests[22m[2m)[22m[32m 17[2mms[22m[39m
0018| 
0019| [2m Test Files [22m [1m[32m2 passed[39m[22m[90m (2)[39m
0020| [2m      Tests [22m [1m[32m20 passed[39m[22m[90m (20)[39m
0021| [2m   Start at [22m 00:47:32
0022| [2m   Duration [22m 1.26s[2m (transform 48%, import 37%, worker 9%, tests 7%)[22m
0023| 
0024| exit=0
0025| $ npm run build
0026| 
0027| > actionaudit@0.1.0 build
0028| > vite build
0029| 
0030| vite v7.3.8 building client environment for production...
0031| transforming...
0032| ✓ 28 modules transformed.
0033| rendering chunks...
0034| computing gzip size...
0035| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0036| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0037| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0038| ✓ built in 2.76s
0039| exit=0
0040| lockfile:
0041| 420bfd5bb16b730a11877c6afbbcad023860cb4b5573d6fcbbb2c59938847a4c  package-lock.json
0042| LOCK_UNCHANGED
````

## evidence/test_logs/T003-fail-before.txt
SHA-256: 709d60c2a6a8df41dfd3af170ac64723f17baa312bbec45519aed8c22bc24ba0
Bytes: 16691
Lines: 190

````text
0001| # T003 fail-before 2026-12-13T00:48:35Z — fixtures + parity test written before oracle exists
0002| 
0003| > actionaudit@0.1.0 test
0004| > vitest run tests/unit/oracle-parity.test.ts
0005| 
0006| 
0007| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0008| 
0009| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0010| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0011| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0012| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0013| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0014| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0015| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0016| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0017| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0018| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0019|  [31m❯[39m tests/unit/oracle-parity.test.ts [2m([22m[2m11 tests[22m[2m | [22m[31m10 failed[39m[2m)[22m[33m 328[2mms[22m[39m
0020|    [31m❯[39m independent Python oracle parity (T003) [2m(11)[22m
0021|      [32m✓[39m ships exactly the eight frozen fixtures with hand-written expectations[32m 8[2mms[22m[39m
0022| [31m     [31m×[31m AA-01: oracle output equals the hand-derived expected values[39m[32m 39[2mms[22m[39m
0023| [31m     [31m×[31m AA-02: oracle output equals the hand-derived expected values[39m[32m 31[2mms[22m[39m
0024| [31m     [31m×[31m AA-03: oracle output equals the hand-derived expected values[39m[32m 31[2mms[22m[39m
0025| [31m     [31m×[31m AA-04: oracle output equals the hand-derived expected values[39m[32m 31[2mms[22m[39m
0026| [31m     [31m×[31m AA-05: oracle output equals the hand-derived expected values[39m[32m 31[2mms[22m[39m
0027| [31m     [31m×[31m AA-06: oracle output equals the hand-derived expected values[39m[32m 31[2mms[22m[39m
0028| [31m     [31m×[31m AA-07: oracle output equals the hand-derived expected values[39m[32m 32[2mms[22m[39m
0029| [31m     [31m×[31m AA-08: oracle output equals the hand-derived expected values[39m[32m 30[2mms[22m[39m
0030| [31m     [31m×[31m is deterministic: repeated oracle runs are byte-identical[39m[32m 30[2mms[22m[39m
0031| [31m     [31m×[31m never confirms a split without an action record (AA-03 guard)[39m[32m 30[2mms[22m[39m
0032| 
0033| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 10 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0034| 
0035| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mAA-01: oracle output equals the hand-derived expected values
0036| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-01
0037| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0038| [39m
0039| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0040|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0041|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0042|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0043|     [90m   |[39m                  [31m^[39m
0044|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0045|     [90m 14|[39m }
0046| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m37:14[22m[39m
0047| 
0048| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/10]⎯[22m[39m
0049| 
0050| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mAA-02: oracle output equals the hand-derived expected values
0051| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-02
0052| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0053| [39m
0054| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0055|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0056|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0057|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0058|     [90m   |[39m                  [31m^[39m
0059|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0060|     [90m 14|[39m }
0061| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m37:14[22m[39m
0062| 
0063| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/10]⎯[22m[39m
0064| 
0065| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mAA-03: oracle output equals the hand-derived expected values
0066| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-03
0067| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0068| [39m
0069| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0070|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0071|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0072|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0073|     [90m   |[39m                  [31m^[39m
0074|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0075|     [90m 14|[39m }
0076| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m37:14[22m[39m
0077| 
0078| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/10]⎯[22m[39m
0079| 
0080| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mAA-04: oracle output equals the hand-derived expected values
0081| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-04
0082| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0083| [39m
0084| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0085|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0086|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0087|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0088|     [90m   |[39m                  [31m^[39m
0089|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0090|     [90m 14|[39m }
0091| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m37:14[22m[39m
0092| 
0093| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯[22m[39m
0094| 
0095| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mAA-05: oracle output equals the hand-derived expected values
0096| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-05
0097| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0098| [39m
0099| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0100|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0101|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0102|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0103|     [90m   |[39m                  [31m^[39m
0104|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0105|     [90m 14|[39m }
0106| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m37:14[22m[39m
0107| 
0108| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯[22m[39m
0109| 
0110| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mAA-06: oracle output equals the hand-derived expected values
0111| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-06
0112| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0113| [39m
0114| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0115|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0116|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0117|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0118|     [90m   |[39m                  [31m^[39m
0119|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0120|     [90m 14|[39m }
0121| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m37:14[22m[39m
0122| 
0123| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯[22m[39m
0124| 
0125| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mAA-07: oracle output equals the hand-derived expected values
0126| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-07
0127| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0128| [39m
0129| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0130|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0131|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0132|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0133|     [90m   |[39m                  [31m^[39m
0134|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0135|     [90m 14|[39m }
0136| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m37:14[22m[39m
0137| 
0138| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯[22m[39m
0139| 
0140| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mAA-08: oracle output equals the hand-derived expected values
0141| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-08
0142| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0143| [39m
0144| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0145|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0146|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0147|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0148|     [90m   |[39m                  [31m^[39m
0149|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0150|     [90m 14|[39m }
0151| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m37:14[22m[39m
0152| 
0153| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯[22m[39m
0154| 
0155| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mis deterministic: repeated oracle runs are byte-identical
0156| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-05
0157| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0158| [39m
0159| [36m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m43:19[22m[39m
0160|     [90m 41|[39m   it('is deterministic: repeated oracle runs are byte-identical', () =…
0161|     [90m 42|[39m     [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m [32m'AA-05'[39m)[33m;[39m
0162|     [90m 43|[39m     const first = execFileSync('python3', [ORACLE, dir], { encoding: '…
0163|     [90m   |[39m                   [31m^[39m
0164|     [90m 44|[39m     const second = execFileSync('python3', [ORACLE, dir], { encoding: …
0165|     [90m 45|[39m     [34mexpect[39m(second)[33m.[39m[34mtoBe[39m(first)[33m;[39m
0166| 
0167| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯[22m[39m
0168| 
0169| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22mnever confirms a split without an action record (AA-03 guard)
0170| [31m[1mError[22m: Command failed: python3 /home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py /home/hatch/workspace/p048-establishment-t001/tests/fixtures/AA-03
0171| python3: can't open file '/home/hatch/workspace/p048-establishment-t001/oracle/reference_math.py': [Errno 2] No such file or directory
0172| [39m
0173| [36m [2m❯[22m runOracle tests/unit/oracle-parity.test.ts:[2m12:18[22m[39m
0174|     [90m 10|[39m [35mfunction[39m [34mrunOracle[39m(fixtureId[33m:[39m string)[33m:[39m unknown {
0175|     [90m 11|[39m   [35mconst[39m dir [33m=[39m [34mjoin[39m(process[33m.[39m[34mcwd[39m()[33m,[39m [32m'tests'[39m[33m,[39m [32m'fixtures'[39m[33m,[39m fixtureId)[33m;[39m
0176|     [90m 12|[39m   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
0177|     [90m   |[39m                  [31m^[39m
0178|     [90m 13|[39m   [35mreturn[39m [33mJSON[39m[33m.[39m[34mparse[39m(stdout)[33m;[39m
0179|     [90m 14|[39m }
0180| [90m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m53:20[22m[39m
0181| 
0182| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯[22m[39m
0183| 
0184| 
0185| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0186| [2m      Tests [22m [1m[31m10 failed[39m[22m[2m | [22m[1m[32m1 passed[39m[22m[90m (11)[39m
0187| [2m   Start at [22m 00:48:36
0188| [2m   Duration [22m 745ms[2m (tests 77%, transform 15%, import 6%, worker 2%)[22m
0189| 
0190| exit=1
````

## evidence/test_logs/T003-fix-fail-before.txt
SHA-256: c055dffed804c0a9f5cabb94352d44a67562d0c8935e71fac6af1feded185ff5
Bytes: 6557
Lines: 137

````text
0001| # T003-fix fail-before 2026-12-13T01:05:42Z — oracle aggregates intraday bars in file order, not timestamp order
0002| $ npm run test -- tests/unit/oracle-parity.test.ts
0003| 
0004| > actionaudit@0.1.0 test
0005| > vitest run tests/unit/oracle-parity.test.ts
0006| 
0007| 
0008| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0009| 
0010|  [31m❯[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m | [22m[31m2 failed[39m[2m)[22m[33m 927[2mms[22m[39m
0011|    [31m❯[39m independent Python oracle parity (T003) [2m(14)[22m
0012|      [32m✓[39m ships exactly the eight frozen fixtures with hand-written expectations[32m 6[2mms[22m[39m
0013|      [32m✓[39m AA-01: oracle output equals the hand-derived expected values[32m 68[2mms[22m[39m
0014|      [32m✓[39m AA-02: oracle output equals the hand-derived expected values[32m 59[2mms[22m[39m
0015|      [32m✓[39m AA-03: oracle output equals the hand-derived expected values[32m 60[2mms[22m[39m
0016|      [32m✓[39m AA-04: oracle output equals the hand-derived expected values[32m 61[2mms[22m[39m
0017|      [32m✓[39m AA-05: oracle output equals the hand-derived expected values[32m 54[2mms[22m[39m
0018|      [32m✓[39m AA-06: oracle output equals the hand-derived expected values[32m 54[2mms[22m[39m
0019|      [32m✓[39m AA-07: oracle output equals the hand-derived expected values[32m 57[2mms[22m[39m
0020|      [32m✓[39m AA-08: oracle output equals the hand-derived expected values[32m 66[2mms[22m[39m
0021|      [32m✓[39m is deterministic: repeated oracle runs are byte-identical[32m 113[2mms[22m[39m
0022| [31m     [31m×[31m aggregates AA-07 sessions by timestamp order when intraday rows are shuffled[39m[32m 76[2mms[22m[39m
0023| [31m     [31m×[31m orders bars by actual instant across differing UTC offsets[39m[32m 63[2mms[22m[39m
0024|      [32m✓[39m keeps file order for bars sharing the same instant[32m 131[2mms[22m[39m
0025|      [32m✓[39m never confirms a split without an action record (AA-03 guard)[32m 54[2mms[22m[39m
0026| 
0027| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 2 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0028| 
0029| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22maggregates AA-07 sessions by timestamp order when intraday rows are shuffled
0030| [31m[1mAssertionError[22m: expected [ { symbol: 'SYNTH', …(8) } ] to deeply equal [ { symbol: 'SYNTH', …(8) } ][39m
0031| 
0032| [32m- Expected[39m
0033| [31m+ Received[39m
0034| 
0035| [33m@@ -1,28 +1,28 @@[39m
0036| [2m  [[22m
0037| [2m    {[22m
0038| [2m      "allMatchesDaily": false,[22m
0039| [2m      "allSessions": {[22m
0040| [32m-       "close": "104",[39m
0041| [31m+       "close": "98.5",[39m
0042| [2m        "high": "105",[22m
0043| [2m        "low": "97",[22m
0044| [32m-       "open": "98",[39m
0045| [31m+       "open": "102",[39m
0046| [2m        "volume": "180000",[22m
0047| [2m      },[22m
0048| [2m      "daily": {[22m
0049| [2m        "close": "102",[22m
0050| [2m        "high": "103",[22m
0051| [2m        "low": "99",[22m
0052| [2m        "open": "100",[22m
0053| [2m        "volume": "150000",[22m
0054| [2m      },[22m
0055| [32m-     "regularMatchesDaily": true,[39m
0056| [31m+     "regularMatchesDaily": false,[39m
0057| [2m      "regularOnly": {[22m
0058| [32m-       "close": "102",[39m
0059| [31m+       "close": "101",[39m
0060| [2m        "high": "103",[22m
0061| [2m        "low": "99",[22m
0062| [32m-       "open": "100",[39m
0063| [31m+       "open": "101",[39m
0064| [2m        "volume": "150000",[22m
0065| [2m      },[22m
0066| [2m      "sessionDate": "2026-03-10",[22m
0067| [2m      "sessionVerifiable": true,[22m
0068| [2m      "symbol": "SYNTH",[22m
0069| 
0070| [36m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m81:52[22m[39m
0071|     [90m 79|[39m     // aggregation would take the post bar's open and the pre bar's cl…
0072|     [90m 80|[39m     const shuffled = [header, ...lines.slice(1).reverse()].join('\n') …
0073|     [90m 81|[39m     expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07Expecte…
0074|     [90m   |[39m                                                    [31m^[39m
0075|     [90m 82|[39m   })[33m;[39m
0076|     [90m 83|[39m
0077| 
0078| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m
0079| 
0080| [41m[1m FAIL [22m[49m tests/unit/oracle-parity.test.ts[2m > [22mindependent Python oracle parity (T003)[2m > [22morders bars by actual instant across differing UTC offsets
0081| [31m[1mAssertionError[22m: expected [ { symbol: 'SYNTH', …(8) } ] to deeply equal [ { symbol: 'SYNTH', …(8) } ][39m
0082| 
0083| [32m- Expected[39m
0084| [31m+ Received[39m
0085| 
0086| [33m@@ -1,28 +1,28 @@[39m
0087| [2m  [[22m
0088| [2m    {[22m
0089| [2m      "allMatchesDaily": false,[22m
0090| [2m      "allSessions": {[22m
0091| [32m-       "close": "104",[39m
0092| [31m+       "close": "98.5",[39m
0093| [2m        "high": "105",[22m
0094| [2m        "low": "97",[22m
0095| [32m-       "open": "98",[39m
0096| [31m+       "open": "102",[39m
0097| [2m        "volume": "180000",[22m
0098| [2m      },[22m
0099| [2m      "daily": {[22m
0100| [2m        "close": "102",[22m
0101| [2m        "high": "103",[22m
0102| [2m        "low": "99",[22m
0103| [2m        "open": "100",[22m
0104| [2m        "volume": "150000",[22m
0105| [2m      },[22m
0106| [32m-     "regularMatchesDaily": true,[39m
0107| [31m+     "regularMatchesDaily": false,[39m
0108| [2m      "regularOnly": {[22m
0109| [32m-       "close": "102",[39m
0110| [31m+       "close": "101",[39m
0111| [2m        "high": "103",[22m
0112| [2m        "low": "99",[22m
0113| [32m-       "open": "100",[39m
0114| [31m+       "open": "101",[39m
0115| [2m        "volume": "150000",[22m
0116| [2m      },[22m
0117| [2m      "sessionDate": "2026-03-10",[22m
0118| [2m      "sessionVerifiable": true,[22m
0119| [2m      "symbol": "SYNTH",[22m
0120| 
0121| [36m [2m❯[22m tests/unit/oracle-parity.test.ts:[2m97:52[22m[39m
0122|     [90m 95|[39m     )[33m;[39m
0123|     [90m 96|[39m     [35mconst[39m shuffled [33m=[39m [header[33m,[39m [33m...[39mrows[33m.[39m[34mreverse[39m()][33m.[39m[34mjoin[39m([32m'\n'[39m) [33m+[39m [32m'\n'[39m[33m;[39m
0124|     [90m 97|[39m     expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07Expecte…
0125|     [90m   |[39m                                                    [31m^[39m
0126|     [90m 98|[39m   })[33m;[39m
0127|     [90m 99|[39m
0128| 
0129| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m
0130| 
0131| 
0132| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0133| [2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m12 passed[39m[22m[90m (14)[39m
0134| [2m   Start at [22m 01:05:43
0135| [2m   Duration [22m 1.33s[2m (tests 91%, transform 6%, import 2%, worker 1%)[22m
0136| 
0137| exit=1
````

## evidence/test_logs/T003-fix-gates.txt
SHA-256: a48c80a6028de74ff5db93cb3df5b1699baa5e79d27751650737a75a611261f1
Bytes: 2654
Lines: 62

````text
0001| # T003-fix gate run 2026-12-13T01:05:52Z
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
0014| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0015| 
0016|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 952[2mms[22m[39m
0017|    [32m✓[39m prices parsing [2m(12)[22m
0018|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 693[2mms[22m[39m
0019|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 106[2mms[22m[39m
0020|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 2483[2mms[22m[39m
0021|    [32m✓[39m validateIntradayRows [2m(2)[22m
0022|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2414[2mms[22m[39m
0023|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 69[2mms[22m[39m
0024|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3135[2mms[22m[39m
0025|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0026|      [33m[2m✓[22m[39m AA-04: oracle output equals the hand-derived expected values[33m 306[2mms[22m[39m
0027|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 511[2mms[22m[39m
0028|      [33m[2m✓[22m[39m aggregates AA-07 sessions by timestamp order when intraday rows are shuffled[33m 406[2mms[22m[39m
0029| 
0030| [2m Test Files [22m [1m[32m5 passed[39m[22m[90m (5)[39m
0031| [2m      Tests [22m [1m[32m65 passed[39m[22m[90m (65)[39m
0032| [2m   Start at [22m 01:06:06
0033| [2m   Duration [22m 4.24s[2m (tests 89%, import 7%, worker 2%, transform 2%)[22m
0034| 
0035| [2m    Isolate [22m [33m5 workers spawned[39m[2m · ~797ms startup each (spawn + environment, per file)[22m
0036| [2m            [22m [2mat least ~531ms faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0037| 
0038| exit=0
0039| $ npm run build
0040| 
0041| > actionaudit@0.1.0 build
0042| > vite build
0043| 
0044| vite v7.3.8 building client environment for production...
0045| transforming...
0046| ✓ 28 modules transformed.
0047| rendering chunks...
0048| computing gzip size...
0049| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0050| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0051| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0052| ✓ built in 2.98s
0053| exit=0
0054| oracle AA-01 exit=0
0055| oracle AA-02 exit=0
0056| oracle AA-03 exit=0
0057| oracle AA-04 exit=0
0058| oracle AA-05 exit=0
0059| oracle AA-06 exit=0
0060| oracle AA-07 exit=0
0061| oracle AA-08 exit=0
0062| fixtures diff lines above (expect none)
````

## evidence/test_logs/T003-gates.txt
SHA-256: ad7cbfff25bb731b295a3f53b63cc8c5da729cd2db04bb09de9cc4e567264284
Bytes: 1611
Lines: 49

````text
0001| # T003 controller gate run 2026-12-13T00:51:50Z
0002| note: AA-07 candidateRatio hand value corrected 2 -> 0.5 after oracle recomputation (log-distance 0.6733 to 0.5 vs 0.7129 to 2); controller arithmetic error, oracle was right
0003| $ npm run typecheck
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| exit=0
0009| $ npm run test
0010| 
0011| > actionaudit@0.1.0 test
0012| > vitest run
0013| 
0014| 
0015| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0016| 
0017|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 60[2mms[22m[39m
0018|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m18 tests[22m[2m)[22m[32m 19[2mms[22m[39m
0019|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 1668[2mms[22m[39m
0020| 
0021| [2m Test Files [22m [1m[32m3 passed[39m[22m[90m (3)[39m
0022| [2m      Tests [22m [1m[32m31 passed[39m[22m[90m (31)[39m
0023| [2m   Start at [22m 00:52:05
0024| [2m   Duration [22m 2.83s[2m (tests 69%, import 16%, transform 8%, worker 7%)[22m
0025| 
0026| exit=0
0027| $ npm run build
0028| 
0029| > actionaudit@0.1.0 build
0030| > vite build
0031| 
0032| vite v7.3.8 building client environment for production...
0033| transforming...
0034| ✓ 28 modules transformed.
0035| rendering chunks...
0036| computing gzip size...
0037| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0038| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0039| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0040| ✓ built in 2.10s
0041| exit=0
0042| oracle AA-01 exit=0
0043| oracle AA-02 exit=0
0044| oracle AA-03 exit=0
0045| oracle AA-04 exit=0
0046| oracle AA-05 exit=0
0047| oracle AA-06 exit=0
0048| oracle AA-07 exit=0
0049| oracle AA-08 exit=0
````

## evidence/test_logs/T004-fail-before.txt
SHA-256: d2141eaf8cee114b8d94a0bb361cf383e5c72d7343087ec8ad1e88dcd19b2939
Bytes: 2511
Lines: 44

````text
0001| # T004 fail-before 2026-12-13T00:53:03Z — csv/validate tests written before implementation
0002| 
0003| > actionaudit@0.1.0 test
0004| > vitest run tests/unit/csv-parse.test.ts tests/unit/validate.test.ts
0005| 
0006| 
0007| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0008| 
0009|  [31m❯[39m tests/unit/validate.test.ts [2m([22m[2m0 test[22m[2m)[22m
0010|  [31m❯[39m tests/unit/csv-parse.test.ts [2m([22m[2m0 test[22m[2m)[22m
0011| 
0012| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Suites 2 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0013| 
0014| [41m[1m FAIL [22m[49m tests/unit/csv-parse.test.ts[2m [ tests/unit/csv-parse.test.ts ][22m
0015| [31m[1mError[22m: Cannot find module '../../src/io/csv' imported from /home/hatch/workspace/p048-establishment-t001/tests/unit/csv-parse.test.ts[39m
0016| [36m [2m❯[22m tests/unit/csv-parse.test.ts:[2m4:1[22m[39m
0017|     [90m  2|[39m [35mimport[39m { join } [35mfrom[39m [32m'node:path'[39m[33m;[39m
0018|     [90m  3|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0019|     [90m  4|[39m [35mimport[39m {
0020|     [90m   |[39m [31m^[39m
0021|     [90m  5|[39m   parseActionsCsv[33m,[39m
0022|     [90m  6|[39m   parseIntradayCsv[33m,[39m
0023| 
0024| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m
0025| 
0026| [41m[1m FAIL [22m[49m tests/unit/validate.test.ts[2m [ tests/unit/validate.test.ts ][22m
0027| [31m[1mError[22m: Cannot find module '../../src/core/validate' imported from /home/hatch/workspace/p048-establishment-t001/tests/unit/validate.test.ts[39m
0028| [36m [2m❯[22m tests/unit/validate.test.ts:[2m4:1[22m[39m
0029|     [90m  2|[39m [35mimport[39m [33mDecimal[39m [35mfrom[39m [32m'decimal.js'[39m[33m;[39m
0030|     [90m  3|[39m import type { CorporateAction, IntradayBar, PriceRow } from '../../src…
0031|     [90m  4|[39m import { validateActions, validateIntradayRows, validatePriceRows } fr…
0032|     [90m   |[39m [31m^[39m
0033|     [90m  5|[39m
0034|     [90m  6|[39m [35mfunction[39m [34mprice[39m(overrides[33m:[39m [33mPartial[39m[33m<[39m[33mPriceRow[39m[33m>[39m [33m=[39m {})[33m:[39m [33mPriceRow[39m {
0035| 
0036| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m
0037| 
0038| 
0039| [2m Test Files [22m [1m[31m2 failed[39m[22m[90m (2)[39m
0040| [2m      Tests [22m [2mno tests[22m
0041| [2m   Start at [22m 00:53:04
0042| [2m   Duration [22m 1.39s[2m (worker 97%, environment 3%)[22m
0043| 
0044| exit=1
````

## evidence/test_logs/T004-fix-fail-before.txt
SHA-256: 2ea0f0805cf5e3ddf1d09922aa868257bdf3db46df49e8945f508e27d6634f39
Bytes: 10365
Lines: 168

````text
0001| # T004-fix fail-before 2026-12-13T01:06:34Z — actions defaultSymbol unsupported, negative volume passes validation, stray split fields on cash rows unwarned
0002| $ npm run test -- tests/unit/csv-parse.test.ts tests/unit/validate.test.ts
0003| 
0004| > actionaudit@0.1.0 test
0005| > vitest run tests/unit/csv-parse.test.ts tests/unit/validate.test.ts
0006| 
0007| 
0008| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0009| 
0010|  [31m❯[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 594[2mms[22m[39m
0011|    [32m✓[39m prices parsing [2m(12)[22m
0012|      [32m✓[39m parses a flat UTF-8 CSV with physical line numbers[32m 8[2mms[22m[39m
0013|      [32m✓[39m handles CRLF, quoted commas and embedded newlines with correct line tracking[32m 2[2mms[22m[39m
0014|      [32m✓[39m supports explicit column mapping and header aliases[32m 2[2mms[22m[39m
0015|      [32m✓[39m uses defaultSymbol when the symbol column is absent, and errors without one[32m 1[2mms[22m[39m
0016|      [32m✓[39m rejects a missing required column[32m 1[2mms[22m[39m
0017|      [32m✓[39m rejects multi-layer headers[32m 1[2mms[22m[39m
0018|      [32m✓[39m rejects ambiguous wide multi-ticker structure[32m 2[2mms[22m[39m
0019|      [32m✓[39m warns on unknown columns without interpreting them[32m 1[2mms[22m[39m
0020|      [32m✓[39m rejects silent-coercion candidates: grouped numbers, decimal volume, bad dates[32m 5[2mms[22m[39m
0021|      [32m✓[39m rejects ragged rows and empty files[32m 1[2mms[22m[39m
0022|      [32m✓[39m rejects non-UTF-8 bytes and oversized files[32m 50[2mms[22m[39m
0023|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 480[2mms[22m[39m
0024|    [31m❯[39m actions parsing [2m(4)[22m
0025|      [32m✓[39m parses splits and cash distributions[32m 1[2mms[22m[39m
0026| [31m     [31m×[31m uses defaultSymbol when the symbol column is absent, and errors without one[39m[32m 27[2mms[22m[39m
0027|      [32m✓[39m rejects an empty symbol cell even when a default symbol is supplied[32m 1[2mms[22m[39m
0028|      [32m✓[39m rejects unknown action types instead of guessing[32m 1[2mms[22m[39m
0029|    [32m✓[39m intraday parsing [2m(4)[22m
0030|      [32m✓[39m parses labelled bars with offsets[32m 1[2mms[22m[39m
0031|      [32m✓[39m rejects timestamps without a UTC offset[32m 1[2mms[22m[39m
0032|      [32m✓[39m rejects missing or invalid session labels without guessing[32m 1[2mms[22m[39m
0033|      [32m✓[39m rejects an intraday file without session_date/timestamp/session columns[32m 0[2mms[22m[39m
0034|    [32m✓[39m fixture integration [2m(1)[22m
0035|      [32m✓[39m parses the AA-01 and AA-07 fixtures with full traceability[32m 2[2mms[22m[39m
0036|  [31m❯[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[33m 1475[2mms[22m[39m
0037|    [31m❯[39m validatePriceRows [2m(7)[22m
0038|      [32m✓[39m accepts clean rows[32m 8[2mms[22m[39m
0039|      [32m✓[39m rejects duplicate symbol+date, keeping the first occurrence[32m 1[2mms[22m[39m
0040|      [32m✓[39m rejects non-positive prices[32m 1[2mms[22m[39m
0041|      [32m✓[39m rejects illegal OHLC relations[32m 1[2mms[22m[39m
0042| [31m     [31m×[31m rejects negative volume on directly constructed rows[39m[32m 41[2mms[22m[39m
0043|      [32m✓[39m rejects currency conflicts within a symbol[32m 2[2mms[22m[39m
0044|      [32m✓[39m rejects more than 20 symbols[32m 1[2mms[22m[39m
0045|    [32m✓[39m validateActions [2m(3)[22m
0046|      [32m✓[39m accepts a valid 2:1 split and a valid reverse split[32m 1[2mms[22m[39m
0047|      [32m✓[39m rejects invalid split ratios[32m 7[2mms[22m[39m
0048|      [32m✓[39m requires positive cash amounts for cash distributions[32m 1[2mms[22m[39m
0049|    [31m❯[39m validateActions stray fields [2m(1)[22m
0050| [31m     [31m×[31m warns on stray split fields on cash rows and keeps the row[39m[32m 4[2mms[22m[39m
0051|    [31m❯[39m validateIntradayRows [2m(3)[22m
0052|      [32m✓[39m accepts clean bars and rejects illegal OHLC[32m 7[2mms[22m[39m
0053| [31m     [31m×[31m rejects negative volume on directly constructed bars[39m[32m 5[2mms[22m[39m
0054|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 1387[2mms[22m[39m
0055| 
0056| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 4 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0057| 
0058| [41m[1m FAIL [22m[49m tests/unit/csv-parse.test.ts[2m > [22mactions parsing[2m > [22muses defaultSymbol when the symbol column is absent, and errors without one
0059| [31m[1mAssertionError[22m: expected [] to have a length of 1 but got +0[39m
0060| 
0061| [32m- Expected[39m
0062| [31m+ Received[39m
0063| 
0064| [32m- 1[39m
0065| [31m+ 0[39m
0066| 
0067| [36m [2m❯[22m tests/unit/csv-parse.test.ts:[2m159:30[22m[39m
0068|     [90m157|[39m     const text = `ex_date,action_type,cash_amount,currency,split_num,s…
0069|     [90m158|[39m     const withDefault = parseActionsCsv(text, 'a.csv', { defaultSymbol…
0070|     [90m159|[39m     [34mexpect[39m(withDefault[33m.[39mrows)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0071|     [90m   |[39m                              [31m^[39m
0072|     [90m160|[39m     [34mexpect[39m(withDefault[33m.[39mrows[[34m0[39m][33m?.[39msymbol)[33m.[39m[34mtoBe[39m([32m'SYNTH'[39m)[33m;[39m
0073|     [90m161|[39m     [35mconst[39m noSymbol [33m=[39m [34mparseActionsCsv[39m(text[33m,[39m [32m'a.csv'[39m)[33m;[39m
0074| 
0075| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯[22m[39m
0076| 
0077| [41m[1m FAIL [22m[49m tests/unit/validate.test.ts[2m > [22mvalidatePriceRows[2m > [22mrejects negative volume on directly constructed rows
0078| [31m[1mAssertionError[22m: expected [ { symbol: 'SYNTH', …(10) } ] to deeply equal [][39m
0079| 
0080| [32m- Expected[39m
0081| [31m+ Received[39m
0082| 
0083| [32m- [][39m
0084| [31m+ [[39m
0085| [31m+   {[39m
0086| [31m+     "adjClose": "98",[39m
0087| [31m+     "close": "100",[39m
0088| [31m+     "currency": "USD",[39m
0089| [31m+     "date": "2026-03-09",[39m
0090| [31m+     "high": "101",[39m
0091| [31m+     "low": "98.5",[39m
0092| [31m+     "open": "99.5",[39m
0093| [31m+     "sourceFile": "prices.csv",[39m
0094| [31m+     "sourceRow": 2,[39m
0095| [31m+     "symbol": "SYNTH",[39m
0096| [31m+     "volume": -5n,[39m
0097| [31m+   },[39m
0098| [31m+ ][39m
0099| 
0100| [36m [2m❯[22m tests/unit/validate.test.ts:[2m89:25[22m[39m
0101|     [90m 87|[39m   [34mit[39m([32m'rejects negative volume on directly constructed rows'[39m[33m,[39m () [33m=>[39m {
0102|     [90m 88|[39m     [35mconst[39m result [33m=[39m [34mvalidatePriceRows[39m([[34mprice[39m({ volume[33m:[39m [33m-[39m[34m5n[39m })])[33m;[39m
0103|     [90m 89|[39m     [34mexpect[39m(result[33m.[39mrows)[33m.[39m[34mtoEqual[39m([])[33m;[39m
0104|     [90m   |[39m                         [31m^[39m
0105|     [90m 90|[39m     [34mexpect[39m([34mcodes[39m(result))[33m.[39m[34mtoContain[39m([32m'INVALID_VOLUME'[39m)[33m;[39m
0106|     [90m 91|[39m     [34mexpect[39m(result[33m.[39missues[[34m0[39m][33m?.[39mfield)[33m.[39m[34mtoBe[39m([32m'volume'[39m)[33m;[39m
0107| 
0108| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯[22m[39m
0109| 
0110| [41m[1m FAIL [22m[49m tests/unit/validate.test.ts[2m > [22mvalidateActions stray fields[2m > [22mwarns on stray split fields on cash rows and keeps the row
0111| [31m[1mAssertionError[22m: expected [] to have a length of 2 but got +0[39m
0112| 
0113| [32m- Expected[39m
0114| [31m+ Received[39m
0115| 
0116| [32m- 2[39m
0117| [31m+ 0[39m
0118| 
0119| [36m [2m❯[22m tests/unit/validate.test.ts:[2m160:22[22m[39m
0120|     [90m158|[39m     [34mexpect[39m(result[33m.[39mrows)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0121|     [90m159|[39m     const warnings = result.issues.filter((i) => i.code === 'UNEXPECTE…
0122|     [90m160|[39m     [34mexpect[39m(warnings)[33m.[39m[34mtoHaveLength[39m([34m2[39m)[33m;[39m
0123|     [90m   |[39m                      [31m^[39m
0124|     [90m161|[39m     [34mexpect[39m(warnings[33m.[39m[34mevery[39m((i) [33m=>[39m i[33m.[39mseverity [33m===[39m [32m'WARNING'[39m))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0125|     [90m162|[39m     expect(warnings.map((i) => i.field).sort()).toEqual(['split_den', …
0126| 
0127| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯[22m[39m
0128| 
0129| [41m[1m FAIL [22m[49m tests/unit/validate.test.ts[2m > [22mvalidateIntradayRows[2m > [22mrejects negative volume on directly constructed bars
0130| [31m[1mAssertionError[22m: expected [ { symbol: 'SYNTH', …(10) } ] to deeply equal [][39m
0131| 
0132| [32m- Expected[39m
0133| [31m+ Received[39m
0134| 
0135| [32m- [][39m
0136| [31m+ [[39m
0137| [31m+   {[39m
0138| [31m+     "close": "101",[39m
0139| [31m+     "high": "102",[39m
0140| [31m+     "low": "99",[39m
0141| [31m+     "open": "100",[39m
0142| [31m+     "session": "regular",[39m
0143| [31m+     "sessionDate": "2026-03-10",[39m
0144| [31m+     "sourceFile": "intraday.csv",[39m
0145| [31m+     "sourceRow": 2,[39m
0146| [31m+     "symbol": "SYNTH",[39m
0147| [31m+     "timestamp": "2026-03-10T09:30:00-04:00",[39m
0148| [31m+     "volume": -1n,[39m
0149| [31m+   },[39m
0150| [31m+ ][39m
0151| 
0152| [36m [2m❯[22m tests/unit/validate.test.ts:[2m184:25[22m[39m
0153|     [90m182|[39m   [34mit[39m([32m'rejects negative volume on directly constructed bars'[39m[33m,[39m () [33m=>[39m {
0154|     [90m183|[39m     [35mconst[39m result [33m=[39m [34mvalidateIntradayRows[39m([[34mbar[39m({ volume[33m:[39m [33m-[39m[34m1n[39m })])[33m;[39m
0155|     [90m184|[39m     [34mexpect[39m(result[33m.[39mrows)[33m.[39m[34mtoEqual[39m([])[33m;[39m
0156|     [90m   |[39m                         [31m^[39m
0157|     [90m185|[39m     [34mexpect[39m([34mcodes[39m(result))[33m.[39m[34mtoContain[39m([32m'INVALID_VOLUME'[39m)[33m;[39m
0158|     [90m186|[39m     [34mexpect[39m(result[33m.[39missues[[34m0[39m][33m?.[39mfield)[33m.[39m[34mtoBe[39m([32m'volume'[39m)[33m;[39m
0159| 
0160| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯[22m[39m
0161| 
0162| 
0163| [2m Test Files [22m [1m[31m2 failed[39m[22m[90m (2)[39m
0164| [2m      Tests [22m [1m[31m4 failed[39m[22m[2m | [22m[1m[32m31 passed[39m[22m[90m (35)[39m
0165| [2m   Start at [22m 01:06:34
0166| [2m   Duration [22m 2.23s[2m (tests 78%, transform 18%, import 2%, worker 1%)[22m
0167| 
0168| exit=1
````

## evidence/test_logs/T004-fix-gates.txt
SHA-256: f7d3687e98da7029d2c0d2e3fb5544ca1644d570f90738c0cf61621f48a87440
Bytes: 2428
Lines: 53

````text
0001| # T004-fix gate run 2026-12-13T01:06:51Z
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
0014| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0015| 
0016|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 898[2mms[22m[39m
0017|    [32m✓[39m prices parsing [2m(12)[22m
0018|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 503[2mms[22m[39m
0019|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 308[2mms[22m[39m
0020|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2836[2mms[22m[39m
0021|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0022|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 399[2mms[22m[39m
0023|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 475[2mms[22m[39m
0024|      [33m[2m✓[22m[39m never confirms a split without an action record (AA-03 guard)[33m 319[2mms[22m[39m
0025|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2689[2mms[22m[39m
0026|    [32m✓[39m validateIntradayRows [2m(3)[22m
0027|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 2597[2mms[22m[39m
0028|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0029| 
0030| [2m Test Files [22m [1m[32m5 passed[39m[22m[90m (5)[39m
0031| [2m      Tests [22m [1m[32m70 passed[39m[22m[90m (70)[39m
0032| [2m   Start at [22m 01:07:03
0033| [2m   Duration [22m 4.00s[2m (tests 86%, transform 8%, import 4%, worker 2%)[22m
0034| 
0035| [2m    Isolate [22m [33m5 workers spawned[39m[2m · ~628ms startup each (spawn + environment, per file)[22m
0036| [2m            [22m [2mat least ~419ms faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0037| 
0038| exit=0
0039| $ npm run build
0040| 
0041| > actionaudit@0.1.0 build
0042| > vite build
0043| 
0044| vite v7.3.8 building client environment for production...
0045| transforming...
0046| ✓ 28 modules transformed.
0047| rendering chunks...
0048| computing gzip size...
0049| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0050| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0051| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0052| ✓ built in 2.06s
0053| exit=0
````

## evidence/test_logs/T004-gates.txt
SHA-256: 2d2993d2e739ddbc070975ec617b0dc41246f03ee200cfc34698bc05589789eb
Bytes: 2730
Lines: 56

````text
0001| # T004 controller gate run 2026-12-13T00:59:15Z
0002| note: controller test/fixture comma bug (9-cell cash rows) fixed during T004; AA-04/05/06 actions.csv corrected to 8 cells, oracle outputs unchanged
0003| $ npm run typecheck
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| exit=0
0009| $ npm run test
0010| 
0011| > actionaudit@0.1.0 test
0012| > vitest run
0013| 
0014| 
0015| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t001[39m
0016| 
0017|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 1219[2mms[22m[39m
0018|    [32m✓[39m prices parsing [2m(12)[22m
0019|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 903[2mms[22m[39m
0020|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m18 tests[22m[2m)[22m[32m 86[2mms[22m[39m
0021|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 3793[2mms[22m[39m
0022|    [32m✓[39m validateIntradayRows [2m(2)[22m
0023|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3685[2mms[22m[39m
0024|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 3554[2mms[22m[39m
0025|    [32m✓[39m independent Python oracle parity (T003) [2m(11)[22m
0026|      [33m[2m✓[22m[39m AA-01: oracle output equals the hand-derived expected values[33m 326[2mms[22m[39m
0027|      [33m[2m✓[22m[39m AA-02: oracle output equals the hand-derived expected values[33m 302[2mms[22m[39m
0028|      [33m[2m✓[22m[39m AA-03: oracle output equals the hand-derived expected values[33m 778[2mms[22m[39m
0029|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 777[2mms[22m[39m
0030|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 8[2mms[22m[39m
0031| 
0032| [2m Test Files [22m [1m[32m5 passed[39m[22m[90m (5)[39m
0033| [2m      Tests [22m [1m[32m61 passed[39m[22m[90m (61)[39m
0034| [2m   Start at [22m 00:59:43
0035| [2m   Duration [22m 5.40s[2m (tests 88%, import 6%, transform 4%, worker 2%)[22m
0036| 
0037| [2m    Isolate [22m [33m5 workers spawned[39m[2m · ~999ms startup each (spawn + environment, per file)[22m
0038| [2m            [22m [2mat least ~666ms faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0039| 
0040| exit=0
0041| $ npm run build
0042| 
0043| > actionaudit@0.1.0 build
0044| > vite build
0045| 
0046| vite v7.3.8 building client environment for production...
0047| transforming...
0048| ✓ 28 modules transformed.
0049| rendering chunks...
0050| computing gzip size...
0051| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0052| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0053| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0054| ✓ built in 3.60s
0055| exit=0
0056| FROZEN_FILES_UNTOUCHED
````

## evidence/test_logs/T005-fail-before.txt
SHA-256: 6f7f407dfd4ec9bc5b4df152185f3343f81db347fe9fc62f32586f85701a2806
Bytes: 2060
Lines: 33

````text
0001| P048-T005 fail-before: tests written before src/core/decimal.ts and src/core/split-audit.ts exist
0002| date: 2026-12-13T01:14:51Z
0003| [41m[1m FAIL [22m[49m tests/unit/decimal.test.ts[2m [ tests/unit/decimal.test.ts ][22m
0004| [31m[1mError[22m: Cannot find module '../../src/core/decimal' imported from /home/hatch/workspace/p048-establishment-t005/tests/unit/decimal.test.ts[39m
0005| [36m [2m❯[22m tests/unit/decimal.test.ts:[2m3:1[22m[39m
0006|     [90m  1|[39m [35mimport[39m [33mDecimal[39m [35mfrom[39m [32m'decimal.js'[39m[33m;[39m
0007|     [90m  2|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0008|     [90m  3|[39m [35mimport[39m {
0009|     [90m   |[39m [31m^[39m
0010|     [90m  4|[39m   absoluteResidual[33m,[39m
0011|     [90m  5|[39m   decimalFromBigInt[33m,[39m
0012| 
0013| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m
0014| 
0015| [41m[1m FAIL [22m[49m tests/unit/split-audit.test.ts[2m [ tests/unit/split-audit.test.ts ][22m
0016| [31m[1mError[22m: Cannot find module '../../src/core/decimal' imported from /home/hatch/workspace/p048-establishment-t005/tests/unit/split-audit.test.ts[39m
0017| [36m [2m❯[22m tests/unit/split-audit.test.ts:[2m3:1[22m[39m
0018|     [90m  1|[39m [35mimport[39m [33mDecimal[39m [35mfrom[39m [32m'decimal.js'[39m[33m;[39m
0019|     [90m  2|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0020|     [90m  3|[39m [35mimport[39m { decimalToString } [35mfrom[39m [32m'../../src/core/decimal'[39m[33m;[39m
0021|     [90m   |[39m [31m^[39m
0022|     [90m  4|[39m [35mimport[39m {
0023|     [90m  5|[39m   [33mSPLIT_WINDOW_SIZE[39m[33m,[39m
0024| 
0025| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m
0026| 
0027| 
0028| [2m Test Files [22m [1m[31m2 failed[39m[22m[90m (2)[39m
0029| [2m      Tests [22m [2mno tests[22m
0030| [2m   Start at [22m 01:14:54
0031| [2m   Duration [22m 1.57s[2m (worker 99%, environment 1%)[22m
0032| 
0033| test exit=1
````

## evidence/test_logs/T005-gates.txt
SHA-256: 0b40e1d599c585ad8d3510cd1c725ffe2b4b4e2cc8eeaf601f1b7008edbc66cb
Bytes: 3026
Lines: 57

````text
0001| # T005 gate run 2026-12-13T01:20:31Z
0002| note: resume after VM restart; fixed cumulative-factor expectation to oracle sequential-rounding value (...334), spaced multi-event fixture 5 rows/segment so 5-day windows stay in-segment, and fail-closed volume UNKNOWN/zero-volume to INDETERMINATE per Plan §0.5
0003| $ npm run typecheck
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| exit=0
0009| $ npm run test
0010| 
0011| > actionaudit@0.1.0 test
0012| > vitest run
0013| 
0014| 
0015| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0016| 
0017|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 505[2mms[22m[39m
0018|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 920[2mms[22m[39m
0019|    [32m✓[39m prices parsing [2m(12)[22m
0020|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 708[2mms[22m[39m
0021|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3105[2mms[22m[39m
0022|    [32m✓[39m validateIntradayRows [2m(3)[22m
0023|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3018[2mms[22m[39m
0024|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3601[2mms[22m[39m
0025|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0026|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 509[2mms[22m[39m
0027|      [33m[2m✓[22m[39m aggregates AA-07 sessions by timestamp order when intraday rows are shuffled[33m 302[2mms[22m[39m
0028|      [33m[2m✓[22m[39m orders bars by actual instant across differing UTC offsets[33m 393[2mms[22m[39m
0029|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 407[2mms[22m[39m
0030|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 92[2mms[22m[39m
0031|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 25[2mms[22m[39m
0032|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
0033| 
0034| [2m Test Files [22m [1m[32m7 passed[39m[22m[90m (7)[39m
0035| [2m      Tests [22m [1m[32m92 passed[39m[22m[90m (92)[39m
0036| [2m   Start at [22m 01:20:52
0037| [2m   Duration [22m 5.58s[2m (tests 84%, transform 8%, import 6%, worker 2%)[22m
0038| 
0039| [2m    Isolate [22m [33m7 workers spawned[39m[2m · ~796ms startup each (spawn + environment, per file)[22m
0040| [2m            [22m [2mat least ~1.06s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0041| 
0042| exit=0
0043| $ npm run build
0044| 
0045| > actionaudit@0.1.0 build
0046| > vite build
0047| 
0048| vite v7.3.8 building client environment for production...
0049| transforming...
0050| ✓ 28 modules transformed.
0051| rendering chunks...
0052| computing gzip size...
0053| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0054| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0055| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0056| ✓ built in 2.56s
0057| exit=0
````

## evidence/test_logs/T006-fail-before.txt
SHA-256: 2918be033267707f254257bf3191ad1b88e7d2c99bfe21a662dd637c764b2922
Bytes: 15281
Lines: 189

````text
0001| P048-T006 fail-before: split-hypothesis tests written before candidate/hypothesis implementation exists
0002| date: 2026-12-13T01:21:33Z
0003| 
0004| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0005| 
0006|  [31m❯[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m | [22m[31m13 failed[39m[2m)[22m[32m 67[2mms[22m[39m
0007|    [31m❯[39m split candidate selection (T006) [2m(3)[22m
0008| [31m     [31m×[31m selects the frozen candidate with the smallest log residual[39m[32m 45[2mms[22m[39m
0009| [31m     [31m×[31m breaks exact log-residual ties by frozen candidate order[39m[32m 1[2mms[22m[39m
0010| [31m     [31m×[31m is deterministic across repeated selections[39m[32m 1[2mms[22m[39m
0011|    [31m❯[39m split-like hypotheses (T006) [2m(9)[22m
0012| [31m     [31m×[31m AA-03: price shock without a record caps at SUSPECTED_ANOMALY with full counter-evidence[39m[32m 7[2mms[22m[39m
0013| [31m     [31m×[31m AA-01: a jump with a matching action record assembles recorded evidence[39m[32m 3[2mms[22m[39m
0014| [31m     [31m×[31m caps a volume-supported 4:1 shape at SUSPECTED without a record[39m[32m 1[2mms[22m[39m
0015| [31m     [31m×[31m detects a reverse-split shape without a record[39m[32m 0[2mms[22m[39m
0016| [31m     [31m×[31m downgrades to INDETERMINATE when volume data is zero[39m[32m 0[2mms[22m[39m
0017| [31m     [31m×[31m notes an undeclared volume basis without confirming anything[39m[32m 1[2mms[22m[39m
0018| [31m     [31m×[31m confirms inconsistency only when a record exists and price contradicts it[39m[32m 2[2mms[22m[39m
0019| [31m     [31m×[31m emits no hypothesis for flat prices or sub-tolerance moves[39m[32m 0[2mms[22m[39m
0020| [31m     [31m×[31m status matrix: no-record hypotheses never reach CONFIRMED or CONSISTENT[39m[32m 1[2mms[22m[39m
0021|    [31m❯[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0022| [31m     [31m×[31m never upgrades a no-record jump to CONFIRMED or CONSISTENT[39m[32m 1[2mms[22m[39m
0023| 
0024| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 13 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0025| 
0026| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit candidate selection (T006)[2m > [22mselects the frozen candidate with the smallest log residual
0027| [31m[1mTypeError[22m: selectSplitCandidate is not a function[39m
0028| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m39:16[22m[39m
0029|     [90m 37|[39m [34mdescribe[39m([32m'split candidate selection (T006)'[39m[33m,[39m () [33m=>[39m {
0030|     [90m 38|[39m   it('selects the frozen candidate with the smallest log residual', ()…
0031|     [90m 39|[39m     expect(str(selectSplitCandidate(new Decimal('2')).factor.ratio)).t…
0032|     [90m   |[39m                [31m^[39m
0033|     [90m 40|[39m     expect(str(selectSplitCandidate(new Decimal('2.1')).factor.ratio))…
0034|     [90m 41|[39m     expect(str(selectSplitCandidate(new Decimal('3.9')).factor.ratio))…
0035| 
0036| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/13]⎯[22m[39m
0037| 
0038| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit candidate selection (T006)[2m > [22mbreaks exact log-residual ties by frozen candidate order
0039| [31m[1mTypeError[22m: selectSplitCandidate is not a function[39m
0040| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m49:23[22m[39m
0041|     [90m 47|[39m   it('breaks exact log-residual ties by frozen candidate order', () =>…
0042|     [90m 48|[39m     // Ratio 1 is equidistant in log space from 2 and 1/2; 2 comes fir…
0043|     [90m 49|[39m     [35mconst[39m selection [33m=[39m [34mselectSplitCandidate[39m([35mnew[39m [33mDecimal[39m([32m'1'[39m))[33m;[39m
0044|     [90m   |[39m                       [31m^[39m
0045|     [90m 50|[39m     [34mexpect[39m([34mstr[39m(selection[33m.[39mfactor[33m.[39mratio))[33m.[39m[34mtoBe[39m([32m'2'[39m)[33m;[39m
0046|     [90m 51|[39m     [34mexpect[39m(selection[33m.[39mfactor[33m.[39mnum)[33m.[39m[34mtoBe[39m([34m2n[39m)[33m;[39m
0047| 
0048| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/13]⎯[22m[39m
0049| 
0050| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit candidate selection (T006)[2m > [22mis deterministic across repeated selections
0051| [31m[1mTypeError[22m: selectSplitCandidate is not a function[39m
0052| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m56:19[22m[39m
0053|     [90m 54|[39m
0054|     [90m 55|[39m   [34mit[39m([32m'is deterministic across repeated selections'[39m[33m,[39m () [33m=>[39m {
0055|     [90m 56|[39m     const first = selectSplitCandidate(new Decimal('2.449489742783178'…
0056|     [90m   |[39m                   [31m^[39m
0057|     [90m 57|[39m     const second = selectSplitCandidate(new Decimal('2.449489742783178…
0058|     [90m 58|[39m     [34mexpect[39m([34mstr[39m(first[33m.[39mfactor[33m.[39mratio))[33m.[39m[34mtoBe[39m([34mstr[39m(second[33m.[39mfactor[33m.[39mratio))[33m;[39m
0059| 
0060| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/13]⎯[22m[39m
0061| 
0062| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22mAA-03: price shock without a record caps at SUSPECTED_ANOMALY with full counter-evidence
0063| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0064| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m66:24[22m[39m
0065|     [90m 64|[39m   it('AA-03: price shock without a record caps at SUSPECTED_ANOMALY wi…
0066|     [90m 65|[39m     [35mconst[39m fixture [33m=[39m [34mloadFixture[39m([32m'AA-03'[39m)[33m;[39m
0067|     [90m 66|[39m     const hypotheses = detectSplitHypotheses(fixture.prices, fixture.a…
0068|     [90m   |[39m                        [31m^[39m
0069|     [90m 67|[39m     [34mexpect[39m(hypotheses)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0070|     [90m 68|[39m     [35mconst[39m hypothesis [33m=[39m hypotheses[[34m0[39m][33m![39m[33m;[39m
0071| 
0072| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/13]⎯[22m[39m
0073| 
0074| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22mAA-01: a jump with a matching action record assembles recorded evidence
0075| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0076| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m95:24[22m[39m
0077|     [90m 93|[39m   it('AA-01: a jump with a matching action record assembles recorded e…
0078|     [90m 94|[39m     [35mconst[39m fixture [33m=[39m [34mloadFixture[39m([32m'AA-01'[39m)[33m;[39m
0079|     [90m 95|[39m     const hypotheses = detectSplitHypotheses(fixture.prices, fixture.a…
0080|     [90m   |[39m                        [31m^[39m
0081|     [90m 96|[39m     [34mexpect[39m(hypotheses)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0082|     [90m 97|[39m     [35mconst[39m hypothesis [33m=[39m hypotheses[[34m0[39m][33m![39m[33m;[39m
0083| 
0084| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/13]⎯[22m[39m
0085| 
0086| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22mcaps a volume-supported 4:1 shape at SUSPECTED without a record
0087| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0088| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m107:24[22m[39m
0089|     [90m105|[39m
0090|     [90m106|[39m   it('caps a volume-supported 4:1 shape at SUSPECTED without a record'…
0091|     [90m107|[39m     const hypotheses = detectSplitHypotheses(jumpRows('25', 4000000n),…
0092|     [90m   |[39m                        [31m^[39m
0093|     [90m108|[39m     [34mexpect[39m(hypotheses)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0094|     [90m109|[39m     [34mexpect[39m([34mstr[39m(hypotheses[[34m0[39m][33m![39m[33m.[39mcandidate[33m.[39mratio))[33m.[39m[34mtoBe[39m([32m'4'[39m)[33m;[39m
0095| 
0096| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/13]⎯[22m[39m
0097| 
0098| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22mdetects a reverse-split shape without a record
0099| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0100| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m116:24[22m[39m
0101|     [90m114|[39m   [34mit[39m([32m'detects a reverse-split shape without a record'[39m[33m,[39m () [33m=>[39m {
0102|     [90m115|[39m     [35mconst[39m rows [33m=[39m [34mjumpRows[39m([32m'500'[39m[33m,[39m [34m200000n[39m)[33m;[39m
0103|     [90m116|[39m     [35mconst[39m hypotheses [33m=[39m [34mdetectSplitHypotheses[39m(rows[33m,[39m [][33m,[39m [33mUNADJUSTED[39m)[33m;[39m
0104|     [90m   |[39m                        [31m^[39m
0105|     [90m117|[39m     [34mexpect[39m(hypotheses)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0106|     [90m118|[39m     [34mexpect[39m([34mstr[39m(hypotheses[[34m0[39m][33m![39m[33m.[39mcandidate[33m.[39mratio))[33m.[39m[34mtoBe[39m([32m'0.2'[39m)[33m;[39m
0107| 
0108| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/13]⎯[22m[39m
0109| 
0110| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22mdowngrades to INDETERMINATE when volume data is zero
0111| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0112| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m123:24[22m[39m
0113|     [90m121|[39m
0114|     [90m122|[39m   [34mit[39m([32m'downgrades to INDETERMINATE when volume data is zero'[39m[33m,[39m () [33m=>[39m {
0115|     [90m123|[39m     const hypotheses = detectSplitHypotheses(jumpRows('50', 2000000n, …
0116|     [90m   |[39m                        [31m^[39m
0117|     [90m124|[39m     [34mexpect[39m(hypotheses)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0118|     [90m125|[39m     [34mexpect[39m(hypotheses[[34m0[39m][33m![39m[33m.[39mvolumeSupport)[33m.[39m[34mtoBe[39m([32m'MISSING'[39m)[33m;[39m
0119| 
0120| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/13]⎯[22m[39m
0121| 
0122| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22mnotes an undeclared volume basis without confirming anything
0123| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0124| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m131:24[22m[39m
0125|     [90m129|[39m
0126|     [90m130|[39m   it('notes an undeclared volume basis without confirming anything', (…
0127|     [90m131|[39m     const hypotheses = detectSplitHypotheses(jumpRows('50', 2000000n),…
0128|     [90m   |[39m                        [31m^[39m
0129|     [90m132|[39m       [33m...[39m[33mUNADJUSTED[39m[33m,[39m volumeBasis[33m:[39m [32m'UNKNOWN'[39m[33m,[39m
0130|     [90m133|[39m     })[33m;[39m
0131| 
0132| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/13]⎯[22m[39m
0133| 
0134| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22mconfirms inconsistency only when a record exists and price contradicts it
0135| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0136| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m145:24[22m[39m
0137|     [90m143|[39m       row.date >= '2026-03-09' ? { ...row, close: new Decimal('60') } …
0138|     [90m144|[39m     )[33m;[39m
0139|     [90m145|[39m     const hypotheses = detectSplitHypotheses(wrong, fixture.actions, f…
0140|     [90m   |[39m                        [31m^[39m
0141|     [90m146|[39m     [34mexpect[39m(hypotheses)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0142|     [90m147|[39m     [34mexpect[39m(hypotheses[[34m0[39m][33m![39m[33m.[39mhasActionRecord)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0143| 
0144| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/13]⎯[22m[39m
0145| 
0146| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22memits no hypothesis for flat prices or sub-tolerance moves
0147| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0148| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m152:12[22m[39m
0149|     [90m150|[39m
0150|     [90m151|[39m   it('emits no hypothesis for flat prices or sub-tolerance moves', () …
0151|     [90m152|[39m     expect(detectSplitHypotheses(jumpRows('100', 1000000n), [], UNADJU…
0152|     [90m   |[39m            [31m^[39m
0153|     [90m153|[39m     expect(detectSplitHypotheses(jumpRows('95', 1000000n), [], UNADJUS…
0154|     [90m154|[39m     expect(detectSplitHypotheses(jumpRows('70', 1000000n), [], UNADJUS…
0155| 
0156| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/13]⎯[22m[39m
0157| 
0158| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22msplit-like hypotheses (T006)[2m > [22mstatus matrix: no-record hypotheses never reach CONFIRMED or CONSISTENT
0159| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0160| [36m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m176:26[22m[39m
0161|     [90m174|[39m     ][33m;[39m
0162|     [90m175|[39m     [35mfor[39m ([35mconst[39m { rows[33m,[39m config[33m,[39m expected } [35mof[39m cases) {
0163|     [90m176|[39m       [35mconst[39m hypotheses [33m=[39m [34mdetectSplitHypotheses[39m(rows[33m,[39m [][33m,[39m config)[33m;[39m
0164|     [90m   |[39m                          [31m^[39m
0165|     [90m177|[39m       [34mexpect[39m(hypotheses)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0166|     [90m178|[39m       [34mexpect[39m(hypotheses[[34m0[39m][33m![39m[33m.[39mconclusion)[33m.[39m[34mtoBe[39m(expected)[33m;[39m
0167| 
0168| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/13]⎯[22m[39m
0169| 
0170| [41m[1m FAIL [22m[49m tests/unit/split-hypothesis.test.ts[2m > [22m1000-case perturbation sweep (T006, seed 20261213)[2m > [22mnever upgrades a no-record jump to CONFIRMED or CONSISTENT
0171| [31m[1mTypeError[22m: detectSplitHypotheses is not a function[39m
0172| [36m [2m❯[22m runSweep tests/unit/split-hypothesis.test.ts:[2m236:21[22m[39m
0173|     [90m234|[39m       [35mconst[39m all[33m:[39m [33mSplitHypothesis[39m[] [33m=[39m [][33m;[39m
0174|     [90m235|[39m       [35mfor[39m ([35mlet[39m index [33m=[39m [34m0[39m[33m;[39m index [33m<[39m [34m1000[39m[33m;[39m index [33m+=[39m [34m1[39m) {
0175|     [90m236|[39m         all.push(...detectSplitHypotheses(perturbationCase(random), []…
0176|     [90m   |[39m                     [31m^[39m
0177|     [90m237|[39m       }
0178|     [90m238|[39m       [35mreturn[39m all[33m;[39m
0179| [90m [2m❯[22m tests/unit/split-hypothesis.test.ts:[2m240:24[22m[39m
0180| 
0181| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/13]⎯[22m[39m
0182| 
0183| 
0184| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0185| [2m      Tests [22m [1m[31m13 failed[39m[22m[90m (13)[39m
0186| [2m   Start at [22m 01:21:34
0187| [2m   Duration [22m 1.39s[2m (transform 79%, import 10%, tests 10%, worker 1%)[22m
0188| 
0189| test exit=1
````

## evidence/test_logs/T006-gates.txt
SHA-256: a354060b083ac50b02a01a8d57501f76a531256909b777675a84365c69819db5
Bytes: 3796
Lines: 65

````text
0001| # T006 gate run 2026-12-13T01:22:51Z
0002| note: recorded anchors bypass the window-candidate match so recorded contradictions surface with the T005 conclusion; volume support judged against the recorded ratio when a record exists; perturbation sweep test carries an explicit 60s timeout
0003| $ npm run typecheck
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| exit=0
0009| $ npm run test
0010| 
0011| > actionaudit@0.1.0 test
0012| > vitest run
0013| 
0014| 
0015| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0016| 
0017|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3593[2mms[22m[39m
0018|    [32m✓[39m validateIntradayRows [2m(3)[22m
0019|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3492[2mms[22m[39m
0020|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3813[2mms[22m[39m
0021|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0022|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 364[2mms[22m[39m
0023|      [33m[2m✓[22m[39m aggregates AA-07 sessions by timestamp order when intraday rows are shuffled[33m 326[2mms[22m[39m
0024|      [33m[2m✓[22m[39m orders bars by actual instant across differing UTC offsets[33m 408[2mms[22m[39m
0025|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 509[2mms[22m[39m
0026|      [33m[2m✓[22m[39m never confirms a split without an action record (AA-03 guard)[33m 383[2mms[22m[39m
0027|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 727[2mms[22m[39m
0028|    [32m✓[39m split event checks against fixtures and oracle (T005) [2m(11)[22m
0029|      [33m[2m✓[22m[39m matches oracle cumulative factors across multiple events[33m 377[2mms[22m[39m
0030|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 1347[2mms[22m[39m
0031|    [32m✓[39m prices parsing [2m(12)[22m
0032|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 1077[2mms[22m[39m
0033|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 199[2mms[22m[39m
0034|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 80[2mms[22m[39m
0035|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
0036|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 9333[2mms[22m[39m
0037|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0038|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 8832[2mms[22m[39m
0039| 
0040| [2m Test Files [22m [1m[32m8 passed[39m[22m[90m (8)[39m
0041| [2m      Tests [22m [1m[32m105 passed[39m[22m[90m (105)[39m
0042| [2m   Start at [22m 01:23:12
0043| [2m   Duration [22m 10.93s[2m (tests 88%, import 7%, transform 5%, worker 1%)[22m
0044| 
0045| [2m    Isolate [22m [33m8 workers spawned[39m[2m · ~987ms startup each (spawn + environment, per file)[22m
0046| [2m            [22m [2mat least ~1.64s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0047| 
0048| exit=0
0049| $ npm run build
0050| 
0051| > actionaudit@0.1.0 build
0052| > vite build
0053| 
0054| vite v7.3.8 building client environment for production...
0055| transforming...
0056| ✓ 28 modules transformed.
0057| rendering chunks...
0058| computing gzip size...
0059| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0060| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0061| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0062| ✓ built in 3.30s
0063| exit=0
0064| 
0065| perturbation sweep (seed 20261213, 1000 no-record cases): 507 hypotheses detected, 507 SUSPECTED_ANOMALY, 0 INDETERMINATE, 0 CONFIRMED_INCONSISTENCY, 0 CONSISTENT
````

## evidence/test_logs/T007-fail-before.txt
SHA-256: bf792e10d39af37816f68396a585b3b766cea4ae0f7efe75460e3077ad56a4c4
Bytes: 1538
Lines: 28

````text
0001| P048-T007 fail-before: distribution tests written before src/core/distribution-audit.ts exists
0002| date: 2026-12-13T01:24:07Z
0003| 
0004| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0005| 
0006|  [31m❯[39m tests/unit/distribution-audit.test.ts [2m([22m[2m0 test[22m[2m)[22m
0007| 
0008| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Suites 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0009| 
0010| [41m[1m FAIL [22m[49m tests/unit/distribution-audit.test.ts[2m [ tests/unit/distribution-audit.test.ts ][22m
0011| [31m[1mError[22m: Cannot find module '../../src/core/distribution-audit' imported from /home/hatch/workspace/p048-establishment-t005/tests/unit/distribution-audit.test.ts[39m
0012| [36m [2m❯[22m tests/unit/distribution-audit.test.ts:[2m4:1[22m[39m
0013|     [90m  2|[39m [35mimport[39m { describe[33m,[39m expect[33m,[39m it } [35mfrom[39m [32m'vitest'[39m[33m;[39m
0014|     [90m  3|[39m [35mimport[39m { decimalToString } [35mfrom[39m [32m'../../src/core/decimal'[39m[33m;[39m
0015|     [90m  4|[39m [35mimport[39m {
0016|     [90m   |[39m [31m^[39m
0017|     [90m  5|[39m   checkDistributionEvents[33m,[39m
0018|     [90m  6|[39m   type [33mDistributionCheck[39m[33m,[39m
0019| 
0020| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0021| 
0022| 
0023| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0024| [2m      Tests [22m [2mno tests[22m
0025| [2m   Start at [22m 01:24:08
0026| [2m   Duration [22m 511ms[2m (worker 96%, environment 4%)[22m
0027| 
0028| test exit=1
````

## evidence/test_logs/T007-fix-fail-before.txt
SHA-256: f0f9e5db521477db574710d998989f7864dc31ffacf2d6ebfb4ad94c15e83190
Bytes: 8099
Lines: 107

````text
0001| P048-T007 semantic fix: fail-before run (tests updated, implementation not yet changed)
0002| Command: npx vitest run tests/unit/distribution-audit.test.ts
0003| 
0004| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0005| 
0006|  [31m❯[39m tests/unit/distribution-audit.test.ts [2m([22m[2m19 tests[22m[2m | [22m[31m4 failed[39m[2m)[22m[32m 154[2mms[22m[39m
0007|    [31m❯[39m distribution checks against fixtures and oracle (T007) [2m(12)[22m
0008|      [32m✓[39m AA-04: ordinary dividend matches the oracle and is CONSISTENT[32m 15[2mms[22m[39m
0009|      [32m✓[39m AA-05: capital-gain ambiguity stays INDETERMINATE under UNKNOWN semantics[32m 2[2mms[22m[39m
0010| [31m     [31m×[31m AA-05 data is CONSISTENT under ORDINARY_ONLY: the field semantics do not narrow the total-return expectation[39m[32m 10[2mms[22m[39m
0011| [31m     [31m×[31m flags an unadjusted capital gain under both field-semantics declarations[39m[32m 2[2mms[22m[39m
0012| [31m     [31m×[31m flags a double-counted capital gain under ORDINARY_ONLY as well[39m[32m 2[2mms[22m[39m
0013|      [32m✓[39m treats a zero capital gain as ordinary equals total under INCLUDES_CAPITAL_GAINS[32m 2[2mms[22m[39m
0014| [31m     [31m×[31m stays CONSISTENT when a tiny capital gain puts TOTAL and DOUBLE_COUNT both within tolerance[39m[32m 2[2mms[22m[39m
0015|      [32m✓[39m AA-05 data is CONSISTENT under INCLUDES_CAPITAL_GAINS counted once[32m 2[2mms[22m[39m
0016|      [32m✓[39m flags a double-counted capital gain under INCLUDES_CAPITAL_GAINS[32m 1[2mms[22m[39m
0017|      [32m✓[39m AA-06: unknown distribution downgrades even when the counted interpretation matches[32m 1[2mms[22m[39m
0018|      [32m✓[39m unknown semantics downgrade 100%: never CONSISTENT, never CONFIRMED[32m 3[2mms[22m[39m
0019|      [32m✓[39m confirms inconsistency when the observed multiplier violates the declared semantics[32m 1[2mms[22m[39m
0020|    [32m✓[39m distribution downgrades and grouping (T007) [2m(7)[22m
0021|      [32m✓[39m is INDETERMINATE when adjClose is missing[32m 1[2mms[22m[39m
0022|      [32m✓[39m is INDETERMINATE when the previous close is missing[32m 0[2mms[22m[39m
0023|      [32m✓[39m is INDETERMINATE on a currency conflict[32m 1[2mms[22m[39m
0024|      [32m✓[39m does not equate return of capital with an ordinary dividend[32m 1[2mms[22m[39m
0025|      [32m✓[39m merges same-day distributions into one check[32m 1[2mms[22m[39m
0026|      [32m✓[39m accumulates multipliers across ex-dates in line with the oracle[32m 101[2mms[22m[39m
0027|      [32m✓[39m is deterministic across repeated runs[32m 2[2mms[22m[39m
0028| 
0029| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 4 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0030| 
0031| [41m[1m FAIL [22m[49m tests/unit/distribution-audit.test.ts[2m > [22mdistribution checks against fixtures and oracle (T007)[2m > [22mAA-05 data is CONSISTENT under ORDINARY_ONLY: the field semantics do not narrow the total-return expectation
0032| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' to be 'CONSISTENT' // Object.is equality[39m
0033| 
0034| Expected: [32m"CONSISTEN[7mT[27m"[39m
0035| Received: [31m"[7mCONFIRMED_IN[27mCONSISTEN[7mCY[27m"[39m
0036| 
0037| [36m [2m❯[22m tests/unit/distribution-audit.test.ts:[2m108:30[22m[39m
0038|     [90m106|[39m     // counts the total distribution once, and AA-05 observed matches …
0039|     [90m107|[39m     [34mexpect[39m([34minterpretation[39m(check[33m,[39m [32m'TOTAL'[39m)[33m.[39mmatches)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0040|     [90m108|[39m     [34mexpect[39m(check[33m.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0041|     [90m   |[39m                              [31m^[39m
0042|     [90m109|[39m     [34mexpect[39m(check[33m.[39mcode)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0043|     [90m110|[39m   })[33m;[39m
0044| 
0045| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯[22m[39m
0046| 
0047| [41m[1m FAIL [22m[49m tests/unit/distribution-audit.test.ts[2m > [22mdistribution checks against fixtures and oracle (T007)[2m > [22mflags an unadjusted capital gain under both field-semantics declarations
0048| [31m[1mAssertionError[22m: expected 'CONSISTENT' to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0049| 
0050| Expected: [32m"[7mCONFIRMED_IN[27mCONSISTEN[7mCY[27m"[39m
0051| Received: [31m"CONSISTEN[7mT[27m"[39m
0052| 
0053| [36m [2m❯[22m tests/unit/distribution-audit.test.ts:[2m128:32[22m[39m
0054|     [90m126|[39m       expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(true…
0055|     [90m127|[39m       [34mexpect[39m([34minterpretation[39m(check[33m,[39m [32m'TOTAL'[39m)[33m.[39mmatches)[33m.[39m[34mtoBe[39m([35mfalse[39m)[33m;[39m
0056|     [90m128|[39m       [34mexpect[39m(check[33m.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0057|     [90m   |[39m                                [31m^[39m
0058|     [90m129|[39m       [34mexpect[39m(check[33m.[39mcode)[33m.[39m[34mtoBe[39m([32m'CAPITAL_GAIN_NOT_ADJUSTED'[39m)[33m;[39m
0059|     [90m130|[39m       [35mconst[39m entry [33m=[39m check[33m.[39mcounterEvidence[33m.[39m[34mfind[39m(
0060| 
0061| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯[22m[39m
0062| 
0063| [41m[1m FAIL [22m[49m tests/unit/distribution-audit.test.ts[2m > [22mdistribution checks against fixtures and oracle (T007)[2m > [22mflags a double-counted capital gain under ORDINARY_ONLY as well
0064| [31m[1mAssertionError[22m: expected undefined to be 'CAPITAL_GAIN_DOUBLE_COUNT' // Object.is equality[39m
0065| 
0066| [32m- Expected:[39m
0067| "CAPITAL_GAIN_DOUBLE_COUNT"
0068| 
0069| [31m+ Received:[39m
0070| undefined
0071| 
0072| [36m [2m❯[22m tests/unit/distribution-audit.test.ts:[2m155:24[22m[39m
0073|     [90m153|[39m     [34mexpect[39m([34minterpretation[39m(check[33m,[39m [32m'TOTAL'[39m)[33m.[39mmatches)[33m.[39m[34mtoBe[39m([35mfalse[39m)[33m;[39m
0074|     [90m154|[39m     [34mexpect[39m(check[33m.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0075|     [90m155|[39m     [34mexpect[39m(check[33m.[39mcode)[33m.[39m[34mtoBe[39m([32m'CAPITAL_GAIN_DOUBLE_COUNT'[39m)[33m;[39m
0076|     [90m   |[39m                        [31m^[39m
0077|     [90m156|[39m   })[33m;[39m
0078|     [90m157|[39m
0079| 
0080| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯[22m[39m
0081| 
0082| [41m[1m FAIL [22m[49m tests/unit/distribution-audit.test.ts[2m > [22mdistribution checks against fixtures and oracle (T007)[2m > [22mstays CONSISTENT when a tiny capital gain puts TOTAL and DOUBLE_COUNT both within tolerance
0083| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0084| 
0085| [32m- Expected[39m
0086| [31m+ Received[39m
0087| 
0088| [32m- true[39m
0089| [31m+ false[39m
0090| 
0091| [36m [2m❯[22m tests/unit/distribution-audit.test.ts:[2m187:54[22m[39m
0092|     [90m185|[39m       [90m// are both within 0.1% of the observation, so the total-return[39m
0093|     [90m186|[39m       [90m// expectation is supported and no double-count verdict may fire.[39m
0094|     [90m187|[39m       [34mexpect[39m([34minterpretation[39m(check[33m,[39m [32m'TOTAL'[39m)[33m.[39mmatches)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0095|     [90m   |[39m                                                      [31m^[39m
0096|     [90m188|[39m       [34mexpect[39m([34minterpretation[39m(check[33m,[39m [32m'DOUBLE_COUNT'[39m)[33m.[39mmatches)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0097|     [90m189|[39m       expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(fals…
0098| 
0099| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯[22m[39m
0100| 
0101| 
0102| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0103| [2m      Tests [22m [1m[31m4 failed[39m[22m[2m | [22m[1m[32m15 passed[39m[22m[90m (19)[39m
0104| [2m   Start at [22m 01:34:29
0105| [2m   Duration [22m 722ms[2m (tests 43%, transform 41%, import 14%, worker 2%)[22m
0106| 
0107| exit=1
````

## evidence/test_logs/T007-fix-gates.txt
SHA-256: 6a342984eda76f46a6b2dfa80c0d0f6b62826e9af6f804ba01fcc174c2dddaa2
Bytes: 9487
Lines: 158

````text
0001| P048-T007 semantic fix: gates after fix
0002| == npm run typecheck ==
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| typecheck exit=0
0008| == npm test ==
0009| 
0010| > actionaudit@0.1.0 test
0011| > vitest run
0012| 
0013| 
0014| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0015| 
0016|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 528[2mms[22m[39m
0017|    [32m✓[39m distribution downgrades and grouping (T007) [2m(7)[22m
0018|      [33m[2m✓[22m[39m accumulates multipliers across ex-dates in line with the oracle[33m 345[2mms[22m[39m
0019|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 2981[2mms[22m[39m
0020|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0021|      [33m[2m✓[22m[39m AA-02: oracle output equals the hand-derived expected values[33m 422[2mms[22m[39m
0022|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 401[2mms[22m[39m
0023|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 336[2mms[22m[39m
0024|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 1226[2mms[22m[39m
0025|    [32m✓[39m prices parsing [2m(12)[22m
0026|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 1001[2mms[22m[39m
0027|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 592[2mms[22m[39m
0028|  [31m❯[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 6000[2mms[22m[39m
0029|    [32m✓[39m validatePriceRows [2m(7)[22m
0030|      [32m✓[39m accepts clean rows[32m 14[2mms[22m[39m
0031|      [32m✓[39m rejects duplicate symbol+date, keeping the first occurrence[32m 5[2mms[22m[39m
0032|      [32m✓[39m rejects non-positive prices[32m 4[2mms[22m[39m
0033|      [32m✓[39m rejects illegal OHLC relations[32m 66[2mms[22m[39m
0034|      [32m✓[39m rejects negative volume on directly constructed rows[32m 1[2mms[22m[39m
0035|      [32m✓[39m rejects currency conflicts within a symbol[32m 6[2mms[22m[39m
0036|      [32m✓[39m rejects more than 20 symbols[32m 5[2mms[22m[39m
0037|    [32m✓[39m validateActions [2m(3)[22m
0038|      [32m✓[39m accepts a valid 2:1 split and a valid reverse split[32m 1[2mms[22m[39m
0039|      [32m✓[39m rejects invalid split ratios[32m 5[2mms[22m[39m
0040|      [32m✓[39m requires positive cash amounts for cash distributions[32m 1[2mms[22m[39m
0041|    [32m✓[39m validateActions stray fields [2m(1)[22m
0042|      [32m✓[39m warns on stray split fields on cash rows and keeps the row[32m 1[2mms[22m[39m
0043|    [31m❯[39m validateIntradayRows [2m(3)[22m
0044|      [32m✓[39m accepts clean bars and rejects illegal OHLC[32m 1[2mms[22m[39m
0045|      [32m✓[39m rejects negative volume on directly constructed bars[32m 0[2mms[22m[39m
0046| [31m     [31m×[31m rejects more than 250,000 intraday rows[39m[33m 5810[2mms[22m[39m
0047|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 274[2mms[22m[39m
0048|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 162[2mms[22m[39m
0049|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 10011[2mms[22m[39m
0050|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0051|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 9247[2mms[22m[39m
0052|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 17[2mms[22m[39m
0053|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 46[2mms[22m[39m
0054| 
0055| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0056| 
0057| [41m[1m FAIL [22m[49m tests/unit/validate.test.ts[2m > [22mvalidateIntradayRows[2m > [22mrejects more than 250,000 intraday rows
0058| [31m[1mTestTimeoutError[22m: Test timed out in 5000ms.
0059| If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".[39m
0060| [36m [2m❯[22m tests/unit/validate.test.ts:[2m189:3[22m[39m
0061|     [90m187|[39m   })[33m;[39m
0062|     [90m188|[39m
0063|     [90m189|[39m   [34mit[39m([32m'rejects more than 250,000 intraday rows'[39m[33m,[39m () [33m=>[39m {
0064|     [90m   |[39m   [31m^[39m
0065|     [90m190|[39m     const rows = Array.from({ length: 250_001 }, (_, i) => bar({ sourc…
0066|     [90m191|[39m     [35mconst[39m result [33m=[39m [34mvalidateIntradayRows[39m(rows)[33m;[39m
0067| 
0068| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0069| 
0070| 
0071| [2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m9 passed[39m[22m[90m (10)[39m
0072| [2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m136 passed[39m[22m[90m (137)[39m
0073| [2m   Start at [22m 01:35:18
0074| [2m   Duration [22m 11.53s[2m (tests 90%, import 6%, transform 3%, worker 1%)[22m
0075| 
0076| [2m    Isolate [22m [33m10 workers spawned[39m[2m · ~898ms startup each (spawn + environment, per file)[22m
0077| [2m            [22m [2mat least ~2.09s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0078| 
0079| test exit=1
0080| == npm run build ==
0081| 
0082| > actionaudit@0.1.0 build
0083| > vite build
0084| 
0085| vite v7.3.8 building client environment for production...
0086| transforming...
0087| ✓ 28 modules transformed.
0088| rendering chunks...
0089| computing gzip size...
0090| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0091| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0092| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0093| ✓ built in 2.90s
0094| build exit=0
0095| 
0096| == RERUN (first full-suite run hit a 5000ms TestTimeoutError in validate.test.ts 'rejects more than 250,000 intraday rows' under 10-worker contention; the same test passes in 1435ms when run alone and passed in T008 gates 133/133; unrelated to T007 distribution logic) ==
0097| == npm run typecheck ==
0098| 
0099| > actionaudit@0.1.0 typecheck
0100| > tsc --noEmit
0101| 
0102| typecheck exit=0
0103| == npm test ==
0104| 
0105| > actionaudit@0.1.0 test
0106| > vitest run
0107| 
0108| 
0109| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0110| 
0111|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3496[2mms[22m[39m
0112|    [32m✓[39m validateIntradayRows [2m(3)[22m
0113|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3407[2mms[22m[39m
0114|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3690[2mms[22m[39m
0115|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0116|      [33m[2m✓[22m[39m AA-04: oracle output equals the hand-derived expected values[33m 410[2mms[22m[39m
0117|      [33m[2m✓[22m[39m AA-08: oracle output equals the hand-derived expected values[33m 309[2mms[22m[39m
0118|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 776[2mms[22m[39m
0119|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 316[2mms[22m[39m
0120|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 1025[2mms[22m[39m
0121|    [32m✓[39m prices parsing [2m(12)[22m
0122|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 793[2mms[22m[39m
0123|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 922[2mms[22m[39m
0124|    [32m✓[39m split event checks against fixtures and oracle (T005) [2m(11)[22m
0125|      [33m[2m✓[22m[39m matches the oracle on a reverse split[33m 496[2mms[22m[39m
0126|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 371[2mms[22m[39m
0127|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 172[2mms[22m[39m
0128|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 27[2mms[22m[39m
0129|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 20[2mms[22m[39m
0130|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
0131|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 9181[2mms[22m[39m
0132|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0133|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 8510[2mms[22m[39m
0134| 
0135| [2m Test Files [22m [1m[32m10 passed[39m[22m[90m (10)[39m
0136| [2m      Tests [22m [1m[32m137 passed[39m[22m[90m (137)[39m
0137| [2m   Start at [22m 01:36:02
0138| [2m   Duration [22m 10.20s[2m (tests 91%, import 5%, transform 2%, worker 1%)[22m
0139| 
0140| [2m    Isolate [22m [33m10 workers spawned[39m[2m · ~733ms startup each (spawn + environment, per file)[22m
0141| [2m            [22m [2mat least ~1.71s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0142| 
0143| test exit=0
0144| == npm run build ==
0145| 
0146| > actionaudit@0.1.0 build
0147| > vite build
0148| 
0149| vite v7.3.8 building client environment for production...
0150| transforming...
0151| ✓ 28 modules transformed.
0152| rendering chunks...
0153| computing gzip size...
0154| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0155| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0156| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0157| ✓ built in 2.94s
0158| build exit=0
````

## evidence/test_logs/T007-gates.txt
SHA-256: e02700f2d66accfe64741421b4b69af51354986bc5a5db4ba582695f3d6b9024
Bytes: 3432
Lines: 62

````text
0001| # T007 gate run 2026-12-13T01:24:50Z
0002| note: multiplier matching uses DISTRIBUTION_MATCH_TOLERANCE_PCT=0.1 (relative) plus closest-interpretation rule; the 8% split-window tolerance is too wide for multipliers near 1
0003| $ npm run typecheck
0004| 
0005| > actionaudit@0.1.0 typecheck
0006| > tsc --noEmit
0007| 
0008| exit=0
0009| $ npm run test
0010| 
0011| > actionaudit@0.1.0 test
0012| > vitest run
0013| 
0014| 
0015| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t005[39m
0016| 
0017|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m15 tests[22m[2m)[22m[32m 231[2mms[22m[39m
0018|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3108[2mms[22m[39m
0019|    [32m✓[39m independent Python oracle parity (T003) [2m(14)[22m
0020|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 312[2mms[22m[39m
0021|      [33m[2m✓[22m[39m aggregates AA-07 sessions by timestamp order when intraday rows are shuffled[33m 306[2mms[22m[39m
0022|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 311[2mms[22m[39m
0023|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3097[2mms[22m[39m
0024|    [32m✓[39m validateIntradayRows [2m(3)[22m
0025|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3016[2mms[22m[39m
0026|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 816[2mms[22m[39m
0027|    [32m✓[39m prices parsing [2m(12)[22m
0028|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 607[2mms[22m[39m
0029|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 375[2mms[22m[39m
0030|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 689[2mms[22m[39m
0031|    [32m✓[39m split event checks against fixtures and oracle (T005) [2m(11)[22m
0032|      [33m[2m✓[22m[39m matches the oracle on a reverse split[33m 306[2mms[22m[39m
0033|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 31[2mms[22m[39m
0034|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 6[2mms[22m[39m
0035|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m13 tests[22m[2m)[22m[33m 7641[2mms[22m[39m
0036|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0037|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 7246[2mms[22m[39m
0038| 
0039| [2m Test Files [22m [1m[32m9 passed[39m[22m[90m (9)[39m
0040| [2m      Tests [22m [1m[32m120 passed[39m[22m[90m (120)[39m
0041| [2m   Start at [22m 01:25:02
0042| [2m   Duration [22m 8.71s[2m (tests 88%, import 6%, transform 4%, worker 1%)[22m
0043| 
0044| [2m    Isolate [22m [33m9 workers spawned[39m[2m · ~696ms startup each (spawn + environment, per file)[22m
0045| [2m            [22m [2mat least ~1.39s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0046| 
0047| exit=0
0048| $ npm run build
0049| 
0050| > actionaudit@0.1.0 build
0051| > vite build
0052| 
0053| vite v7.3.8 building client environment for production...
0054| transforming...
0055| ✓ 28 modules transformed.
0056| rendering chunks...
0057| computing gzip size...
0058| dist/index.html                   0.40 kB │ gzip:  0.27 kB
0059| dist/assets/index-BCPc-QaO.css    0.20 kB │ gzip:  0.17 kB
0060| dist/assets/index-K8AWmAMj.js   222.84 kB │ gzip: 69.48 kB
0061| ✓ built in 1.95s
0062| exit=0
````

