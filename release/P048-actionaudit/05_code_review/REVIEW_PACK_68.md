## evidence/review/repro_r12_coordinator_run.txt (part 2/2)
SHA-256: df313dfd878667e4ed41778d74950ae775db88f04f1533e64883a32a47910db9
Bytes: 10508
Lines: 125
Part: 2/2, lines 43-125

````text
0043| Expected: [32m"expected post-split median close 0"[39m
0044| Received: [31m"[7mX declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is unavailable, [27mexpected post-split median close 0[7m.[27m"[39m
0045| 
0046| [36m [2m❯[22m evidence/review/repro-r12-coordinator.test.ts:[2m139:36[22m[39m
0047|     [90m137|[39m     [35mconst[39m finding [33m=[39m [34msplitFinding[39m(report)[33m;[39m
0048|     [90m138|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0049|     [90m139|[39m     expect(finding.hypothesis).not.toContain('expected post-split medi…
0050|     [90m   |[39m                                    [31m^[39m
0051|     [90m140|[39m   })[33m;[39m
0052|     [90m141|[39m })[33m;[39m
0053| 
0054| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯[22m[39m
0055| 
0056| [41m[1m FAIL [22m[49m evidence/review/repro-r12-coordinator.test.ts[2m > [22mR12 coordinator probes: D-05/D-06 gap wording[2m > [22mP23 candidate (Astra C-01): single-anchor dated move uses the anchor ratio, not the window median
0057| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'ratio of 4 on 2026-03-11'[39m
0058| 
0059| Expected: [32m"ratio of 4 on 2026-03-11"[39m
0060| Received: [31m"X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 4) with no split action record. Dropped price data dated 2026-03-10 (prices:prices.csv:6) falls between the previous surviving row and 2026-03-11, so the first day of the move cannot be proven."[39m
0061| 
0062| [36m [2m❯[22m evidence/review/repro-r12-coordinator.test.ts:[2m484:36[22m[39m
0063|     [90m482|[39m     [90m// The dated movement on 2026-03-11 is 106 -> 25 (ratio 4.24); the[39m
0064|     [90m483|[39m     [90m// hypothesis must not date the window-median ratio 4 as that move.[39m
0065|     [90m484|[39m     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-11…
0066|     [90m   |[39m                                    [31m^[39m
0067|     [90m485|[39m   })[33m;[39m
0068|     [90m486|[39m
0069| 
0070| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯[22m[39m
0071| 
0072| [41m[1m FAIL [22m[49m evidence/review/repro-r12-coordinator.test.ts[2m > [22mR12 coordinator probes: D-05/D-06 gap wording[2m > [22mP24 candidate (C-01 scope): single-anchor dated move without a gap also uses the anchor ratio
0073| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'ratio of 4 on 2026-03-10'[39m
0074| 
0075| Expected: [32m"ratio of 4 on 2026-03-10"[39m
0076| Received: [31m"X close moved by a split-like ratio of 4 on 2026-03-10 (candidate 4:1, window-median volume ratio 4) with no split action record."[39m
0077| 
0078| [36m [2m❯[22m evidence/review/repro-r12-coordinator.test.ts:[2m499:36[22m[39m
0079|     [90m497|[39m     ][33m,[39m [])[33m;[39m
0080|     [90m498|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0081|     [90m499|[39m     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-10…
0082|     [90m   |[39m                                    [31m^[39m
0083|     [90m500|[39m   })[33m;[39m
0084|     [90m501|[39m
0085| 
0086| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯[22m[39m
0087| 
0088| [41m[1m FAIL [22m[49m evidence/review/repro-r12-coordinator.test.ts[2m > [22mR12 coordinator probes: D-05/D-06 gap wording[2m > [22mP25 candidate (Astra C-02): an unscored leg is not characterized as split-like
0089| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'split-like ratio of 0.909'[39m
0090| 
0091| Expected: [32m"split-like ratio of 0.909"[39m
0092| Received: [31m"[7mX close moved by a [27msplit-like ratio of 0.909[7m0909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11, a combined window ratio of 4 (candidate 4:1, window-median volume ratio 4) with no split action record.[27m"[39m
0093| 
0094| [36m [2m❯[22m evidence/review/repro-r12-coordinator.test.ts:[2m516:36[22m[39m
0095|     [90m514|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0096|     [90m515|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'combined window ratio of 4'[39m)[33m;[39m
0097|     [90m516|[39m     expect(finding.hypothesis).not.toContain('split-like ratio of 0.90…
0098|     [90m   |[39m                                    [31m^[39m
0099|     [90m517|[39m   })[33m;[39m
0100|     [90m518|[39m
0101| 
0102| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯[22m[39m
0103| 
0104| [41m[1m FAIL [22m[49m evidence/review/repro-r12-coordinator.test.ts[2m > [22mR12 coordinator probes: D-05/D-06 gap wording[2m > [22mP26 candidate (Astra C-03): recorded ratio spanning a pre-ex-date dropped row is not single-day
0105| [31m[1mAssertionError[22m: expected 'X declares a 4:1 split ex-date 2026-0…' not to contain 'single-day ratio'[39m
0106| 
0107| Expected: [32m"single-day ratio"[39m
0108| Received: [31m"[7mX declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 ([27msingle-day ratio[7m 4).[27m"[39m
0109| 
0110| [36m [2m❯[22m evidence/review/repro-r12-coordinator.test.ts:[2m535:36[22m[39m
0111|     [90m533|[39m     [90m// The anchor ratio is measured 2026-03-08 -> 2026-03-10 across the[39m
0112|     [90m534|[39m     [90m// dropped 2026-03-09 observation, so it is not a single-day ratio.[39m
0113|     [90m535|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'single-day ratio'[39m)[33m;[39m
0114|     [90m   |[39m                                    [31m^[39m
0115|     [90m536|[39m   })[33m;[39m
0116|     [90m537|[39m
0117| 
0118| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯[22m[39m
0119| 
0120| 
0121| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0122| [2m      Tests [22m [1m[31m5 failed[39m[22m[2m | [22m[1m[32m21 passed[39m[22m[90m (26)[39m
0123| [2m   Start at [22m 09:55:43
0124| [2m   Duration [22m 590ms[2m (tests 55%, import 21%, transform 21%, worker 3%)[22m
0125| 
````

## evidence/review/repro_r13_coordinator_run.txt
SHA-256: 7dced5b4c2a411e3334da333a0e5d178bf7766282e2e1cebb1e82c219e5d5587
Bytes: 11912
Lines: 143

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r13[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r13-coordinator.test.ts [2m([22m[2m15 tests[22m[2m | [22m[31m7 failed[39m[2m)[22m[32m 221[2mms[22m[39m
0005|    [31m❯[39m R13 coordinator probes: per-leg split-like criterion band (B-01 candidates) [2m(6)[22m
0006| [31m     [31m×[31m Q1 merged leg 1.5 (25% from candidate 2) is not labeled split-like[39m[32m 57[2mms[22m[39m
0007| [31m     [31m×[31m Q2 single-anchor leg 2.17 (8.5% from candidate 2) is not labeled split-like[39m[32m 11[2mms[22m[39m
0008| [31m     [31m×[31m Q3 three-leg merge: 2.5 leg (16.7% from candidate 3) is not labeled split-like[39m[32m 15[2mms[22m[39m
0009| [31m     [31m×[31m Q4 reverse-direction leg 0.6667 (33% from candidate 1/2) is not labeled split-like[39m[32m 9[2mms[22m[39m
0010|      [32m✓[39m Q5 control: leg 1.9 (within 8% of candidate 2) stays split-like[32m 9[2mms[22m[39m
0011|      [32m✓[39m Q6 control: leg 1.41 (below sqrt(2) threshold) stays neutral[32m 48[2mms[22m[39m
0012|    [31m❯[39m R13 coordinator probes: window-range bracket completeness (B-02 candidates) [2m(3)[22m
0013| [31m     [31m×[31m Q7 recorded-path window-median ratio carries its window range[39m[32m 16[2mms[22m[39m
0014| [31m     [31m×[31m Q8 check-only window-median ratio carries its window range[39m[32m 3[2mms[22m[39m
0015|      [32m✓[39m Q9 control: no-record bracket dates equal the median window row dates[32m 8[2mms[22m[39m
0016|    [31m❯[39m R13 coordinator probes: measurement-interval endpoints and zero-median channels [2m(6)[22m
0017|      [32m✓[39m Q10 control: dropped row on current date does not span the measurement interval[32m 7[2mms[22m[39m
0018|      [32m✓[39m Q11 control: zero pre median with post rows still discloses the common-basis assumption[32m 1[2mms[22m[39m
0019|      [32m✓[39m Q12 control: zero post median presents expected value with zero-post missing evidence[32m 1[2mms[22m[39m
0020|      [32m✓[39m Q13 control: deterministic serialization across two runs (merged legs + bracket)[32m 16[2mms[22m[39m
0021| [31m     [31m×[31m Q15 neutral-leg merge evidence does not describe the jumps as split-like (B-03)[39m[32m 11[2mms[22m[39m
0022|      [32m✓[39m Q14 control: C-01 gap variant dates the anchor ratio, window ratio scoped[32m 7[2mms[22m[39m
0023| 
0024| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 7 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0025| 
0026| [41m[1m FAIL [22m[49m evidence/review/repro-r13-coordinator.test.ts[2m > [22mR13 coordinator probes: per-leg split-like criterion band (B-01 candidates)[2m > [22mQ1 merged leg 1.5 (25% from candidate 2) is not labeled split-like
0027| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' to contain 'by a close ratio of 1.5 on 2026-03-10'[39m
0028| 
0029| Expected: [32m"by a close ratio of 1.5 on 2026-03-10"[39m
0030| Received: [31m"X close moved by a split-like ratio of 1.5 on 2026-03-10 and by a further split-like ratio of 2.666666666666666666666666667 on 2026-03-11, a combined window ratio of 4 (window 2026-03-06 to 2026-03-14; candidate 4:1, window-median volume ratio 4) with no split action record."[39m
0031| 
0032| [36m [2m❯[22m evidence/review/repro-r13-coordinator.test.ts:[2m92:32[22m[39m
0033|     [90m 90|[39m     ][33m,[39m [])[33m;[39m
0034|     [90m 91|[39m     [35mconst[39m finding [33m=[39m [34manySplitFinding[39m(report)[33m;[39m
0035|     [90m 92|[39m     expect(finding.hypothesis).toContain('by a close ratio of 1.5 on 2…
0036|     [90m   |[39m                                [31m^[39m
0037|     [90m 93|[39m     expect(finding.hypothesis).not.toContain('split-like ratio of 1.5'…
0038|     [90m 94|[39m   })[33m;[39m
0039| 
0040| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/7]⎯[22m[39m
0041| 
0042| [41m[1m FAIL [22m[49m evidence/review/repro-r13-coordinator.test.ts[2m > [22mR13 coordinator probes: per-leg split-like criterion band (B-01 candidates)[2m > [22mQ2 single-anchor leg 2.17 (8.5% from candidate 2) is not labeled split-like
0043| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' to contain 'by a close ratio of 2.17 on 2026-03-10'[39m
0044| 
0045| Expected: [32m"by a close ratio of 2.17 on 2026-03-10"[39m
0046| Received: [31m"X close moved by a split-like ratio of 2.17 on 2026-03-10, a window-median ratio of 2 (window 2026-03-06 to 2026-03-13; candidate 2:1, window-median volume ratio 2) with no split action record."[39m
0047| 
0048| [36m [2m❯[22m evidence/review/repro-r13-coordinator.test.ts:[2m111:32[22m[39m
0049|     [90m109|[39m     ][33m,[39m [])[33m;[39m
0050|     [90m110|[39m     [35mconst[39m finding [33m=[39m [34manySplitFinding[39m(report)[33m;[39m
0051|     [90m111|[39m     expect(finding.hypothesis).toContain('by a close ratio of 2.17 on …
0052|     [90m   |[39m                                [31m^[39m
0053|     [90m112|[39m     expect(finding.hypothesis).not.toContain('split-like ratio of 2.17…
0054|     [90m113|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'a window-median ratio of 2'[39m)[33m;[39m
0055| 
0056| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/7]⎯[22m[39m
0057| 
0058| [41m[1m FAIL [22m[49m evidence/review/repro-r13-coordinator.test.ts[2m > [22mR13 coordinator probes: per-leg split-like criterion band (B-01 candidates)[2m > [22mQ3 three-leg merge: 2.5 leg (16.7% from candidate 3) is not labeled split-like
0059| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' to contain 'further close ratio of 2.5 on 2026-03…'[39m
0060| 
0061| Expected: [32m"further close ratio of 2.5 on 2026-03-13"[39m
0062| Received: [31m"X close moved by a split-like ratio of 2 on 2026-03-11, by a further split-like ratio of 2 on 2026-03-12, and by a further split-like ratio of 2.5 on 2026-03-13, a combined window ratio of 10 (window 2026-03-06 to 2026-03-16; candidate 10:1, window-median volume ratio 10) with no split action record."[39m
0063| 
0064| [36m [2m❯[22m evidence/review/repro-r13-coordinator.test.ts:[2m132:32[22m[39m
0065|     [90m130|[39m     ][33m,[39m [])[33m;[39m
0066|     [90m131|[39m     [35mconst[39m finding [33m=[39m [34manySplitFinding[39m(report)[33m;[39m
0067|     [90m132|[39m     expect(finding.hypothesis).toContain('further close ratio of 2.5 o…
0068|     [90m   |[39m                                [31m^[39m
0069|     [90m133|[39m     expect(finding.hypothesis).not.toContain('split-like ratio of 2.5'…
0070|     [90m134|[39m   })[33m;[39m
0071| 
0072| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/7]⎯[22m[39m
0073| 
0074| [41m[1m FAIL [22m[49m evidence/review/repro-r13-coordinator.test.ts[2m > [22mR13 coordinator probes: per-leg split-like criterion band (B-01 candidates)[2m > [22mQ4 reverse-direction leg 0.6667 (33% from candidate 1/2) is not labeled split-like
0075| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' to contain 'by a close ratio of 0.666'[39m
0076| 
0077| Expected: [32m"by a close ratio of 0.666"[39m
0078| Received: [31m"X close moved by a split-like ratio of 0.6666666666666666666666666667 on 2026-03-10 and by a further split-like ratio of 6 on 2026-03-11, a combined window ratio of 4 (window 2026-03-06 to 2026-03-14; candidate 4:1, window-median volume ratio 4) with no split action record."[39m
0079| 
0080| [36m [2m❯[22m evidence/review/repro-r13-coordinator.test.ts:[2m150:32[22m[39m
0081|     [90m148|[39m     ][33m,[39m [])[33m;[39m
0082|     [90m149|[39m     [35mconst[39m finding [33m=[39m [34manySplitFinding[39m(report)[33m;[39m
0083|     [90m150|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'by a close ratio of 0.666'[39m)[33m;[39m
0084|     [90m   |[39m                                [31m^[39m
0085|     [90m151|[39m     expect(finding.hypothesis).not.toContain('split-like ratio of 0.66…
0086|     [90m152|[39m   })[33m;[39m
0087| 
0088| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/7]⎯[22m[39m
0089| 
0090| [41m[1m FAIL [22m[49m evidence/review/repro-r13-coordinator.test.ts[2m > [22mR13 coordinator probes: window-range bracket completeness (B-02 candidates)[2m > [22mQ7 recorded-path window-median ratio carries its window range
0091| [31m[1mAssertionError[22m: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'window 2026-03-06 to 2026-03-13'[39m
0092| 
0093| Expected: [32m"window 2026-03-06 to 2026-03-13"[39m
0094| Received: [31m"X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day ratio 4)."[39m
0095| 
0096| [36m [2m❯[22m evidence/review/repro-r13-coordinator.test.ts:[2m204:32[22m[39m
0097|     [90m202|[39m     [35mconst[39m finding [33m=[39m [34msplitFinding[39m(report)[33m;[39m
0098|     [90m203|[39m     expect(finding.hypothesis).toContain('window-median close ratio is…
0099|     [90m204|[39m     expect(finding.hypothesis).toContain('window 2026-03-06 to 2026-03…
0100|     [90m   |[39m                                [31m^[39m
0101|     [90m205|[39m   })[33m;[39m
0102|     [90m206|[39m
0103| 
0104| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/7]⎯[22m[39m
0105| 
0106| [41m[1m FAIL [22m[49m evidence/review/repro-r13-coordinator.test.ts[2m > [22mR13 coordinator probes: window-range bracket completeness (B-02 candidates)[2m > [22mQ8 check-only window-median ratio carries its window range
0107| [31m[1mAssertionError[22m: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'window 2026-03-06 to 2026-03-13'[39m
0108| 
0109| Expected: [32m"window 2026-03-06 to 2026-03-13"[39m
0110| Received: [31m"X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 1, expected post-split median close 25."[39m
0111| 
0112| [36m [2m❯[22m evidence/review/repro-r13-coordinator.test.ts:[2m217:32[22m[39m
0113|     [90m215|[39m     const finding = splitFinding(coreReport(prices, [splitAction(4n, 1…
0114|     [90m216|[39m     expect(finding.hypothesis).toContain('window-median close ratio is…
0115|     [90m217|[39m     expect(finding.hypothesis).toContain('window 2026-03-06 to 2026-03…
0116|     [90m   |[39m                                [31m^[39m
0117|     [90m218|[39m   })[33m;[39m
0118|     [90m219|[39m
0119| 
0120| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/7]⎯[22m[39m
0121| 
0122| [41m[1m FAIL [22m[49m evidence/review/repro-r13-coordinator.test.ts[2m > [22mR13 coordinator probes: measurement-interval endpoints and zero-median channels[2m > [22mQ15 neutral-leg merge evidence does not describe the jumps as split-like (B-03)
0123| [31m[1mAssertionError[22m: expected 'Single-day close ratio into 2026-03-1…' not to contain 'split-like jumps'[39m
0124| 
0125| Expected: [32m"split-like jumps"[39m
0126| Received: [31m"Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."[39m
0127| 
0128| [36m [2m❯[22m evidence/review/repro-r13-coordinator.test.ts:[2m318:40[22m[39m
0129|     [90m316|[39m     [34mexpect[39m(legEvidence[33m.[39mlength)[33m.[39m[34mtoBeGreaterThan[39m([34m0[39m)[33m;[39m
0130|     [90m317|[39m     const neutralLeg = legEvidence.find((e) => e.observed.startsWith('…
0131|     [90m318|[39m     [34mexpect[39m(neutralLeg[33m.[39mexplanation)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'split-like jumps'[39m)[33m;[39m
0132|     [90m   |[39m                                        [31m^[39m
0133|     [90m319|[39m   })[33m;[39m
0134|     [90m320|[39m
0135| 
0136| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/7]⎯[22m[39m
0137| 
0138| 
0139| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0140| [2m      Tests [22m [1m[31m7 failed[39m[22m[2m | [22m[1m[32m8 passed[39m[22m[90m (15)[39m
0141| [2m   Start at [22m 10:16:40
0142| [2m   Duration [22m 855ms[2m (transform 45%, tests 42%, import 12%, worker 1%)[22m
0143| 
````

## evidence/review/repro_r14_coordinator_run.txt
SHA-256: 8df1703dafd4d621dd08db97fa9f5d0d3aa80927fb0bfcc67444ca4763bfd801
Bytes: 3724
Lines: 46

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r14[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r14-coordinator.test.ts [2m([22m[2m12 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[32m 203[2mms[22m[39m
0005|    [32m✓[39m R14 B-01 boundary and config-follow [2m(4)[22m
0006|      [32m✓[39m R1: leg 1.83 (8.5% residual, just outside) is neutral; window ratio 2 still gates[32m 39[2mms[22m[39m
0007|      [32m✓[39m R2: leg 2.16 (exactly 8%) split-like; leg 2.17 (8.5%) neutral[32m 32[2mms[22m[39m
0008|      [32m✓[39m R3: tolerance 4% makes leg 1.9 (5% residual) neutral — criterion follows config downward[32m 11[2mms[22m[39m
0009|      [32m✓[39m R4: tolerance 31% — log-distance veto keeps leg 1.4 neutral (30% residual passes tolerance, closer to no-jump) while leg 2.857 qualifies[32m 10[2mms[22m[39m
0010|    [32m✓[39m R14 B-02 window range identity [2m(3)[22m
0011|      [32m✓[39m R5: record path window dates equal the actual median row set (6 pre rows, window 5)[32m 6[2mms[22m[39m
0012|      [32m✓[39m R6: check path with zero post median — ratio unavailable but window dates are the real row set[32m 1[2mms[22m[39m
0013|      [32m✓[39m R7: check path with no post rows — no window range, no undefined text[32m 1[2mms[22m[39m
0014|    [32m✓[39m R14 B-03 mixed cluster [2m(1)[22m
0015|      [32m✓[39m R8: mixed cluster — hypothesis text keeps per-leg labels; evidence sentence neutral[32m 11[2mms[22m[39m
0016|    [32m✓[39m R14 determinism and conservatism [2m(2)[22m
0017|      [32m✓[39m R9: double-run byte-identical on mixed-cluster + record + check shapes[32m 52[2mms[22m[39m
0018|      [32m✓[39m R10: no CONFIRMED conclusions across probe shapes[32m 8[2mms[22m[39m
0019|    [31m❯[39m R14 A-01 adjacent wording [2m(2)[22m
0020| [31m     [31m×[31m R11: anchors five rows apart with flat rows between — explanation must not call them adjacent jumps[39m[32m 20[2mms[22m[39m
0021|      [32m✓[39m R12 (control): consecutive-day anchors — adjacent wording is accurate[32m 7[2mms[22m[39m
0022| 
0023| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0024| 
0025| [41m[1m FAIL [22m[49m evidence/review/repro-r14-coordinator.test.ts[2m > [22mR14 A-01 adjacent wording[2m > [22mR11: anchors five rows apart with flat rows between — explanation must not call them adjacent jumps
0026| [31m[1mAssertionError[22m: expected 'Single-day close ratio into 2026-03-1…' not to contain 'adjacent split-like jumps'[39m
0027| 
0028| Expected: [32m"adjacent split-like jumps"[39m
0029| Received: [31m"Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."[39m
0030| 
0031| [36m [2m❯[22m evidence/review/repro-r14-coordinator.test.ts:[2m258:33[22m[39m
0032|     [90m256|[39m     [34mexpect[39m(legEvidence[33m.[39mlength)[33m.[39m[34mtoBe[39m([34m2[39m)[33m;[39m
0033|     [90m257|[39m     [35mfor[39m ([35mconst[39m e [35mof[39m legEvidence) {
0034|     [90m258|[39m       [34mexpect[39m(e[33m.[39mexplanation)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'adjacent split-like jumps'[39m)[33m;[39m
0035|     [90m   |[39m                                 [31m^[39m
0036|     [90m259|[39m     }
0037|     [90m260|[39m   })[33m;[39m
0038| 
0039| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0040| 
0041| 
0042| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0043| [2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m11 passed[39m[22m[90m (12)[39m
0044| [2m   Start at [22m 10:31:53
0045| [2m   Duration [22m 721ms[2m (tests 54%, transform 31%, import 14%, worker 2%)[22m
0046| 
````

## evidence/review/repro_r2_astra_run.txt
SHA-256: 23f9e31ca58f81e6a331ad5125b6d8265668fe978c2342910178f00d5782fc53
Bytes: 11741
Lines: 195

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r2[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r2-astra.test.ts [2m([22m[2m9 tests[22m[2m | [22m[31m9 failed[39m[2m)[22m[32m 95[2mms[22m[39m
0005|    [31m❯[39m N-01 dropped cash row in a shared observation interval [2m(1)[22m
0006| [31m     [31m×[31m both interval members downgrade when one member amount is missing[39m[32m 30[2mms[22m[39m
0007|    [31m❯[39m N-02A calendar-invalid session_date in a dropped row [2m(1)[22m
0008| [31m     [31m×[31m a 2026-02-30 intraday row downgrades the valid session day[39m[32m 11[2mms[22m[39m
0009|    [31m❯[39m N-02B empty symbol cell with defaultSymbol set [2m(1)[22m
0010| [31m     [31m×[31m the dropped row is not silently attributed to the default symbol only[39m[32m 4[2mms[22m[39m
0011|    [31m❯[39m N-03 synthetic group evidence refs [2m(1)[22m
0012| [31m     [31m×[31m report shape stays valid when every cash row of a date was dropped[39m[32m 4[2mms[22m[39m
0013|    [31m❯[39m N-06 non-numeric integer input classification [2m(2)[22m
0014| [31m     [31m×[31m volume "N/A" is input insufficiency, not a confirmed formula violation[39m[32m 2[2mms[22m[39m
0015| [31m     [31m×[31m split_num "unknown" is input insufficiency, not a confirmed formula violation[39m[32m 29[2mms[22m[39m
0016|    [31m❯[39m N-07 theoretical cumulative chain with a missing amount [2m(1)[22m
0017| [31m     [31m×[31m theoretical cumulative stays undefined after a missing-amount interval[39m[32m 4[2mms[22m[39m
0018|    [31m❯[39m N-08 alternative candidate separation condition [2m(1)[22m
0019| [31m     [31m×[31m recorded 21:10 with observed 1.9 confirms per the ruling literal text[39m[32m 5[2mms[22m[39m
0020|    [31m❯[39m N-11 malformed trailing quote error attribution [2m(1)[22m
0021| [31m     [31m×[31m valid row after a malformed-quote row survives with a row-level error[39m[32m 2[2mms[22m[39m
0022| 
0023| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 9 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0024| 
0025| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-01 dropped cash row in a shared observation interval[2m > [22mboth interval members downgrade when one member amount is missing
0026| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0027| 
0028| [32m- Expected[39m
0029| [31m+ Received[39m
0030| 
0031| [32m- true[39m
0032| [31m+ false[39m
0033| 
0034| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m73:59[22m[39m
0035|     [90m 71|[39m     [90m// so no member may be CONSISTENT.[39m
0036|     [90m 72|[39m     [34mexpect[39m(dists[33m.[39mlength)[33m.[39m[34mtoBeGreaterThan[39m([34m0[39m)[33m;[39m
0037|     [90m 73|[39m     [34mexpect[39m(dists[33m.[39m[34mevery[39m((f) [33m=>[39m f[33m.[39mstatus [33m!==[39m [32m'CONSISTENT'[39m))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0038|     [90m   |[39m                                                           [31m^[39m
0039|     [90m 74|[39m   })[33m;[39m
0040|     [90m 75|[39m })[33m;[39m
0041| 
0042| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/9]⎯[22m[39m
0043| 
0044| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-02A calendar-invalid session_date in a dropped row[2m > [22ma 2026-02-30 intraday row downgrades the valid session day
0045| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0046| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m97:33[22m[39m
0047|     [90m 95|[39m     // Spec-correct (§6.4/§6.5): the unattributable dropped row cannot…
0048|     [90m 96|[39m     [90m// ruled out for the valid day.[39m
0049|     [90m 97|[39m     [34mexpect[39m(session[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0050|     [90m   |[39m                                 [31m^[39m
0051|     [90m 98|[39m   })[33m;[39m
0052|     [90m 99|[39m })[33m;[39m
0053| 
0054| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/9]⎯[22m[39m
0055| 
0056| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-02B empty symbol cell with defaultSymbol set[2m > [22mthe dropped row is not silently attributed to the default symbol only
0057| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0058| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m121:33[22m[39m
0059|     [90m119|[39m     // Spec-correct: the symbol column is mapped, so an empty symbol c…
0060|     [90m120|[39m     [90m// is unattributable; BBB cannot be verified CONSISTENT.[39m
0061|     [90m121|[39m     [34mexpect[39m(session[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0062|     [90m   |[39m                                 [31m^[39m
0063|     [90m122|[39m   })[33m;[39m
0064|     [90m123|[39m })[33m;[39m
0065| 
0066| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/9]⎯[22m[39m
0067| 
0068| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-03 synthetic group evidence refs[2m > [22mreport shape stays valid when every cash row of a date was dropped
0069| [31m[1mAssertionError[22m: expected [ Array(1) ] to deeply equal [][39m
0070| 
0071| [32m- Expected[39m
0072| [31m+ Received[39m
0073| 
0074| [32m- [][39m
0075| [31m+ [[39m
0076| [31m+   "findings[0].supportingEvidence[0].rowRefs must be a non-empty array",[39m
0077| [31m+ ][39m
0078| 
0079| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m140:46[22m[39m
0080|     [90m138|[39m       }[33m,[39m
0081|     [90m139|[39m     ])[33m;[39m
0082|     [90m140|[39m     [34mexpect[39m([34mvalidateAuditReportShape[39m(report))[33m.[39m[34mtoEqual[39m([])[33m;[39m
0083|     [90m   |[39m                                              [31m^[39m
0084|     [90m141|[39m     const dist = report.findings.find((f) => f.category === 'DISTRIBUT…
0085|     [90m142|[39m     [34mexpect[39m(dist)[33m.[39m[34mtoBeDefined[39m()[33m;[39m
0086| 
0087| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/9]⎯[22m[39m
0088| 
0089| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-06 non-numeric integer input classification[2m > [22mvolume "N/A" is input insufficiency, not a confirmed formula violation
0090| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0091| 
0092| [32m- Expected[39m
0093| [31m+ Received[39m
0094| 
0095| [32m- true[39m
0096| [31m+ false[39m
0097| 
0098| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m159:77[22m[39m
0099|     [90m157|[39m     const validation = report.findings.filter((f) => f.category === 'V…
0100|     [90m158|[39m     [34mexpect[39m(validation[33m.[39mlength)[33m.[39m[34mtoBeGreaterThan[39m([34m0[39m)[33m;[39m
0101|     [90m159|[39m     expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTEN…
0102|     [90m   |[39m                                                                             [31m^[39m
0103|     [90m160|[39m   })[33m;[39m
0104|     [90m161|[39m
0105| 
0106| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/9]⎯[22m[39m
0107| 
0108| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-06 non-numeric integer input classification[2m > [22msplit_num "unknown" is input insufficiency, not a confirmed formula violation
0109| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0110| 
0111| [32m- Expected[39m
0112| [31m+ Received[39m
0113| 
0114| [32m- true[39m
0115| [31m+ false[39m
0116| 
0117| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m175:77[22m[39m
0118|     [90m173|[39m     const validation = report.findings.filter((f) => f.category === 'V…
0119|     [90m174|[39m     [34mexpect[39m(validation[33m.[39mlength)[33m.[39m[34mtoBeGreaterThan[39m([34m0[39m)[33m;[39m
0120|     [90m175|[39m     expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTEN…
0121|     [90m   |[39m                                                                             [31m^[39m
0122|     [90m176|[39m   })[33m;[39m
0123|     [90m177|[39m })[33m;[39m
0124| 
0125| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/9]⎯[22m[39m
0126| 
0127| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-07 theoretical cumulative chain with a missing amount[2m > [22mtheoretical cumulative stays undefined after a missing-amount interval
0128| [31m[1mAssertionError[22m: expected 0.9506 to be undefined[39m
0129| 
0130| [32m- Expected:[39m
0131| undefined
0132| 
0133| [31m+ Received:[39m
0134| Decimal {
0135|   "constructor": [Function Decimal],
0136|   "d": [
0137|     9506000,
0138|   ],
0139|   "e": -1,
0140|   "s": 1,
0141| }
0142| 
0143| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m204:52[22m[39m
0144|     [90m202|[39m     [90m// theoretical chain; it must not continue as if the amount were 0.[39m
0145|     [90m203|[39m     const total = third?.interpretations.find((i) => i.kind === 'TOTAL…
0146|     [90m204|[39m     [34mexpect[39m(total[33m?.[39mcumulativeTheoreticalMultiplier)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0147|     [90m   |[39m                                                    [31m^[39m
0148|     [90m205|[39m   })[33m;[39m
0149|     [90m206|[39m })[33m;[39m
0150| 
0151| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯[22m[39m
0152| 
0153| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-08 alternative candidate separation condition[2m > [22mrecorded 21:10 with observed 1.9 confirms per the ruling literal text
0154| [31m[1mAssertionError[22m: expected 'SUSPECTED_ANOMALY' to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0155| 
0156| Expected: [32m"[7mCONFIRMED_INCONSISTENC[27mY"[39m
0157| Received: [31m"[7mSUSPECTED_ANOMAL[27mY"[39m
0158| 
0159| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m223:30[22m[39m
0160|     [90m221|[39m     [90m// frozen candidate 2.0 within tolerance -> CONFIRMED. (Coordinator[39m
0161|     [90m222|[39m     [90m// adjudicates whether the extra separation condition is intended.)[39m
0162|     [90m223|[39m     [34mexpect[39m(check[33m.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0163|     [90m   |[39m                              [31m^[39m
0164|     [90m224|[39m   })[33m;[39m
0165|     [90m225|[39m })[33m;[39m
0166| 
0167| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯[22m[39m
0168| 
0169| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-11 malformed trailing quote error attribution[2m > [22mvalid row after a malformed-quote row survives with a row-level error
0170| [31m[1mAssertionError[22m: expected [] to deeply equal [ 'BBB' ][39m
0171| 
0172| [32m- Expected[39m
0173| [31m+ Received[39m
0174| 
0175| [32m- [[39m
0176| [32m-   "BBB",[39m
0177| [32m- ][39m
0178| [31m+ [][39m
0179| 
0180| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m234:46[22m[39m
0181|     [90m232|[39m       [32m'BBB,2026-03-02,cash_dividend,3'[39m[33m,[39m
0182|     [90m233|[39m     ][33m.[39m[34mjoin[39m([32m'\n'[39m)[33m,[39m [32m'actions.csv'[39m)[33m;[39m
0183|     [90m234|[39m     [34mexpect[39m(parsed[33m.[39mrows[33m.[39m[34mmap[39m((r) [33m=>[39m r[33m.[39msymbol))[33m.[39m[34mtoEqual[39m([[32m'BBB'[39m])[33m;[39m
0184|     [90m   |[39m                                              [31m^[39m
0185|     [90m235|[39m     expect(parsed.issues.some((i) => i.code === 'INVALID_CSV' && i.row…
0186|     [90m236|[39m   })[33m;[39m
0187| 
0188| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯[22m[39m
0189| 
0190| 
0191| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0192| [2m      Tests [22m [1m[31m9 failed[39m[22m[90m (9)[39m
0193| [2m   Start at [22m 04:20:59
0194| [2m   Duration [22m 712ms[2m (transform 57%, tests 26%, import 13%, worker 4%)[22m
0195| 
````

## evidence/review/repro_r2_run.txt
SHA-256: 6e5f10670a4faadf68d684bf1469b1cc770e91e1c0bf95978c001adf3df9c3a7
Bytes: 18196
Lines: 276

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r2[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r2-astra.test.ts [2m([22m[2m9 tests[22m[2m | [22m[31m9 failed[39m[2m)[22m[32m 187[2mms[22m[39m
0005|    [31m❯[39m N-01 dropped cash row in a shared observation interval [2m(1)[22m
0006| [31m     [31m×[31m both interval members downgrade when one member amount is missing[39m[32m 97[2mms[22m[39m
0007|    [31m❯[39m N-02A calendar-invalid session_date in a dropped row [2m(1)[22m
0008| [31m     [31m×[31m a 2026-02-30 intraday row downgrades the valid session day[39m[32m 11[2mms[22m[39m
0009|    [31m❯[39m N-02B empty symbol cell with defaultSymbol set [2m(1)[22m
0010| [31m     [31m×[31m the dropped row is not silently attributed to the default symbol only[39m[32m 7[2mms[22m[39m
0011|    [31m❯[39m N-03 synthetic group evidence refs [2m(1)[22m
0012| [31m     [31m×[31m report shape stays valid when every cash row of a date was dropped[39m[32m 4[2mms[22m[39m
0013|    [31m❯[39m N-06 non-numeric integer input classification [2m(2)[22m
0014| [31m     [31m×[31m volume "N/A" is input insufficiency, not a confirmed formula violation[39m[32m 11[2mms[22m[39m
0015| [31m     [31m×[31m split_num "unknown" is input insufficiency, not a confirmed formula violation[39m[32m 2[2mms[22m[39m
0016|    [31m❯[39m N-07 theoretical cumulative chain with a missing amount [2m(1)[22m
0017| [31m     [31m×[31m theoretical cumulative stays undefined after a missing-amount interval[39m[32m 42[2mms[22m[39m
0018|    [31m❯[39m N-08 alternative candidate separation condition [2m(1)[22m
0019| [31m     [31m×[31m recorded 21:10 with observed 1.9 confirms per the ruling literal text[39m[32m 5[2mms[22m[39m
0020|    [31m❯[39m N-11 malformed trailing quote error attribution [2m(1)[22m
0021| [31m     [31m×[31m valid row after a malformed-quote row survives with a row-level error[39m[32m 2[2mms[22m[39m
0022|  [31m❯[39m evidence/review/repro-r2-candidates.test.ts [2m([22m[2m7 tests[22m[2m | [22m[31m5 failed[39m[2m)[22m[32m 119[2mms[22m[39m
0023|    [31m❯[39m N-13 dropped split record inside a distribution interval [2m(1)[22m
0024| [31m     [31m×[31m distribution is not CONFIRMED when the interval split record was dropped as unusable[39m[32m 49[2mms[22m[39m
0025|    [31m❯[39m N-14 dropped action row with unrecognized action_type [2m(1)[22m
0026| [31m     [31m×[31m distribution is not CONSISTENT when a same-date row of unknown type was dropped[39m[32m 44[2mms[22m[39m
0027|    [31m❯[39m N-05 (coordinator repro) file identity double collision [2m(1)[22m
0028| [31m     [31m×[31m manifest file names stay unique when a literal name equals a disambiguated identity[39m[32m 9[2mms[22m[39m
0029|    [31m❯[39m N-04 (coordinator repro) distribution CONFIRMED under undeclared price basis [2m(1)[22m
0030| [31m     [31m×[31m double-count match does not CONFIRM while priceBasis is UNKNOWN[39m[32m 3[2mms[22m[39m
0031|    [31m❯[39m N-15 dropped price row inside a split window [2m(1)[22m
0032| [31m     [31m×[31m split is not CONSISTENT when a post-window price row was dropped[39m[32m 10[2mms[22m[39m
0033|    [32m✓[39m CSV parser boundary (no-finding evidence) physical lines with CR-only separators and quotes [2m(2)[22m
0034|      [32m✓[39m CR-only file with a quoted field parses with correct physical rows[32m 1[2mms[22m[39m
0035|      [32m✓[39m quoted field with embedded CRLF keeps later physical rows correct[32m 1[2mms[22m[39m
0036| 
0037| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 14 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0038| 
0039| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-01 dropped cash row in a shared observation interval[2m > [22mboth interval members downgrade when one member amount is missing
0040| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0041| 
0042| [32m- Expected[39m
0043| [31m+ Received[39m
0044| 
0045| [32m- true[39m
0046| [31m+ false[39m
0047| 
0048| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m73:59[22m[39m
0049|     [90m 71|[39m     [90m// so no member may be CONSISTENT.[39m
0050|     [90m 72|[39m     [34mexpect[39m(dists[33m.[39mlength)[33m.[39m[34mtoBeGreaterThan[39m([34m0[39m)[33m;[39m
0051|     [90m 73|[39m     [34mexpect[39m(dists[33m.[39m[34mevery[39m((f) [33m=>[39m f[33m.[39mstatus [33m!==[39m [32m'CONSISTENT'[39m))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0052|     [90m   |[39m                                                           [31m^[39m
0053|     [90m 74|[39m   })[33m;[39m
0054|     [90m 75|[39m })[33m;[39m
0055| 
0056| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/14]⎯[22m[39m
0057| 
0058| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-02A calendar-invalid session_date in a dropped row[2m > [22ma 2026-02-30 intraday row downgrades the valid session day
0059| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0060| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m97:33[22m[39m
0061|     [90m 95|[39m     // Spec-correct (§6.4/§6.5): the unattributable dropped row cannot…
0062|     [90m 96|[39m     [90m// ruled out for the valid day.[39m
0063|     [90m 97|[39m     [34mexpect[39m(session[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0064|     [90m   |[39m                                 [31m^[39m
0065|     [90m 98|[39m   })[33m;[39m
0066|     [90m 99|[39m })[33m;[39m
0067| 
0068| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/14]⎯[22m[39m
0069| 
0070| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-02B empty symbol cell with defaultSymbol set[2m > [22mthe dropped row is not silently attributed to the default symbol only
0071| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0072| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m121:33[22m[39m
0073|     [90m119|[39m     // Spec-correct: the symbol column is mapped, so an empty symbol c…
0074|     [90m120|[39m     [90m// is unattributable; BBB cannot be verified CONSISTENT.[39m
0075|     [90m121|[39m     [34mexpect[39m(session[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0076|     [90m   |[39m                                 [31m^[39m
0077|     [90m122|[39m   })[33m;[39m
0078|     [90m123|[39m })[33m;[39m
0079| 
0080| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/14]⎯[22m[39m
0081| 
0082| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-03 synthetic group evidence refs[2m > [22mreport shape stays valid when every cash row of a date was dropped
0083| [31m[1mAssertionError[22m: expected [ Array(1) ] to deeply equal [][39m
0084| 
0085| [32m- Expected[39m
0086| [31m+ Received[39m
0087| 
0088| [32m- [][39m
0089| [31m+ [[39m
0090| [31m+   "findings[0].supportingEvidence[0].rowRefs must be a non-empty array",[39m
0091| [31m+ ][39m
0092| 
0093| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m140:46[22m[39m
0094|     [90m138|[39m       }[33m,[39m
0095|     [90m139|[39m     ])[33m;[39m
0096|     [90m140|[39m     [34mexpect[39m([34mvalidateAuditReportShape[39m(report))[33m.[39m[34mtoEqual[39m([])[33m;[39m
0097|     [90m   |[39m                                              [31m^[39m
0098|     [90m141|[39m     const dist = report.findings.find((f) => f.category === 'DISTRIBUT…
0099|     [90m142|[39m     [34mexpect[39m(dist)[33m.[39m[34mtoBeDefined[39m()[33m;[39m
0100| 
0101| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/14]⎯[22m[39m
0102| 
0103| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-06 non-numeric integer input classification[2m > [22mvolume "N/A" is input insufficiency, not a confirmed formula violation
0104| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0105| 
0106| [32m- Expected[39m
0107| [31m+ Received[39m
0108| 
0109| [32m- true[39m
0110| [31m+ false[39m
0111| 
0112| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m159:77[22m[39m
0113|     [90m157|[39m     const validation = report.findings.filter((f) => f.category === 'V…
0114|     [90m158|[39m     [34mexpect[39m(validation[33m.[39mlength)[33m.[39m[34mtoBeGreaterThan[39m([34m0[39m)[33m;[39m
0115|     [90m159|[39m     expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTEN…
0116|     [90m   |[39m                                                                             [31m^[39m
0117|     [90m160|[39m   })[33m;[39m
0118|     [90m161|[39m
0119| 
0120| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/14]⎯[22m[39m
0121| 
0122| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-06 non-numeric integer input classification[2m > [22msplit_num "unknown" is input insufficiency, not a confirmed formula violation
0123| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0124| 
0125| [32m- Expected[39m
0126| [31m+ Received[39m
0127| 
0128| [32m- true[39m
0129| [31m+ false[39m
0130| 
0131| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m175:77[22m[39m
0132|     [90m173|[39m     const validation = report.findings.filter((f) => f.category === 'V…
0133|     [90m174|[39m     [34mexpect[39m(validation[33m.[39mlength)[33m.[39m[34mtoBeGreaterThan[39m([34m0[39m)[33m;[39m
0134|     [90m175|[39m     expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTEN…
0135|     [90m   |[39m                                                                             [31m^[39m
0136|     [90m176|[39m   })[33m;[39m
0137|     [90m177|[39m })[33m;[39m
0138| 
0139| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/14]⎯[22m[39m
0140| 
0141| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-07 theoretical cumulative chain with a missing amount[2m > [22mtheoretical cumulative stays undefined after a missing-amount interval
0142| [31m[1mAssertionError[22m: expected 0.9506 to be undefined[39m
0143| 
0144| [32m- Expected:[39m
0145| undefined
0146| 
0147| [31m+ Received:[39m
0148| Decimal {
0149|   "constructor": [Function Decimal],
0150|   "d": [
0151|     9506000,
0152|   ],
0153|   "e": -1,
0154|   "s": 1,
0155| }
0156| 
0157| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m204:52[22m[39m
0158|     [90m202|[39m     [90m// theoretical chain; it must not continue as if the amount were 0.[39m
0159|     [90m203|[39m     const total = third?.interpretations.find((i) => i.kind === 'TOTAL…
0160|     [90m204|[39m     [34mexpect[39m(total[33m?.[39mcumulativeTheoreticalMultiplier)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0161|     [90m   |[39m                                                    [31m^[39m
0162|     [90m205|[39m   })[33m;[39m
0163|     [90m206|[39m })[33m;[39m
0164| 
0165| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/14]⎯[22m[39m
0166| 
0167| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-08 alternative candidate separation condition[2m > [22mrecorded 21:10 with observed 1.9 confirms per the ruling literal text
0168| [31m[1mAssertionError[22m: expected 'SUSPECTED_ANOMALY' to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0169| 
0170| Expected: [32m"[7mCONFIRMED_INCONSISTENC[27mY"[39m
0171| Received: [31m"[7mSUSPECTED_ANOMAL[27mY"[39m
0172| 
0173| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m223:30[22m[39m
0174|     [90m221|[39m     [90m// frozen candidate 2.0 within tolerance -> CONFIRMED. (Coordinator[39m
0175|     [90m222|[39m     [90m// adjudicates whether the extra separation condition is intended.)[39m
0176|     [90m223|[39m     [34mexpect[39m(check[33m.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0177|     [90m   |[39m                              [31m^[39m
0178|     [90m224|[39m   })[33m;[39m
0179|     [90m225|[39m })[33m;[39m
0180| 
0181| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/14]⎯[22m[39m
0182| 
0183| [41m[1m FAIL [22m[49m evidence/review/repro-r2-astra.test.ts[2m > [22mN-11 malformed trailing quote error attribution[2m > [22mvalid row after a malformed-quote row survives with a row-level error
0184| [31m[1mAssertionError[22m: expected [] to deeply equal [ 'BBB' ][39m
0185| 
0186| [32m- Expected[39m
0187| [31m+ Received[39m
0188| 
0189| [32m- [[39m
0190| [32m-   "BBB",[39m
0191| [32m- ][39m
0192| [31m+ [][39m
0193| 
0194| [36m [2m❯[22m evidence/review/repro-r2-astra.test.ts:[2m234:46[22m[39m
0195|     [90m232|[39m       [32m'BBB,2026-03-02,cash_dividend,3'[39m[33m,[39m
0196|     [90m233|[39m     ][33m.[39m[34mjoin[39m([32m'\n'[39m)[33m,[39m [32m'actions.csv'[39m)[33m;[39m
0197|     [90m234|[39m     [34mexpect[39m(parsed[33m.[39mrows[33m.[39m[34mmap[39m((r) [33m=>[39m r[33m.[39msymbol))[33m.[39m[34mtoEqual[39m([[32m'BBB'[39m])[33m;[39m
0198|     [90m   |[39m                                              [31m^[39m
0199|     [90m235|[39m     expect(parsed.issues.some((i) => i.code === 'INVALID_CSV' && i.row…
0200|     [90m236|[39m   })[33m;[39m
0201| 
0202| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/14]⎯[22m[39m
0203| 
0204| [41m[1m FAIL [22m[49m evidence/review/repro-r2-candidates.test.ts[2m > [22mN-13 dropped split record inside a distribution interval[2m > [22mdistribution is not CONFIRMED when the interval split record was dropped as unusable
0205| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' not to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0206| [36m [2m❯[22m evidence/review/repro-r2-candidates.test.ts:[2m68:30[22m[39m
0207|     [90m 66|[39m     // Spec-correct: the split factor in the interval is unknown, so t…
0208|     [90m 67|[39m     [90m// distribution cannot be confirmed inconsistent (§6.5).[39m
0209|     [90m 68|[39m     [34mexpect[39m(dist[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0210|     [90m   |[39m                              [31m^[39m
0211|     [90m 69|[39m   })[33m;[39m
0212|     [90m 70|[39m })[33m;[39m
0213| 
0214| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/14]⎯[22m[39m
0215| 
0216| [41m[1m FAIL [22m[49m evidence/review/repro-r2-candidates.test.ts[2m > [22mN-14 dropped action row with unrecognized action_type[2m > [22mdistribution is not CONSISTENT when a same-date row of unknown type was dropped
0217| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0218| [36m [2m❯[22m evidence/review/repro-r2-candidates.test.ts:[2m93:30[22m[39m
0219|     [90m 91|[39m     // Spec-correct: the dropped row may be a cash distribution of unk…
0220|     [90m 92|[39m     // amount; the same-date total is unknown (§6.3/§6.5, R-05 princip…
0221|     [90m 93|[39m     [34mexpect[39m(dist[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0222|     [90m   |[39m                              [31m^[39m
0223|     [90m 94|[39m   })[33m;[39m
0224|     [90m 95|[39m })[33m;[39m
0225| 
0226| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/14]⎯[22m[39m
0227| 
0228| [41m[1m FAIL [22m[49m evidence/review/repro-r2-candidates.test.ts[2m > [22mN-05 (coordinator repro) file identity double collision[2m > [22mmanifest file names stay unique when a literal name equals a disambiguated identity
0229| [31m[1mAssertionError[22m: expected 2 to be 3 // Object.is equality[39m
0230| 
0231| [32m- Expected[39m
0232| [31m+ Received[39m
0233| 
0234| [32m- 3[39m
0235| [31m+ 2[39m
0236| 
0237| [36m [2m❯[22m evidence/review/repro-r2-candidates.test.ts:[2m116:33[22m[39m
0238|     [90m114|[39m     // Spec-correct (§7.4): every manifest identity is unique so a Row…
0239|     [90m115|[39m     [90m// maps to exactly one SHA-256.[39m
0240|     [90m116|[39m     [34mexpect[39m([35mnew[39m [33mSet[39m(names)[33m.[39msize)[33m.[39m[34mtoBe[39m(names[33m.[39mlength)[33m;[39m
0241|     [90m   |[39m                                 [31m^[39m
0242|     [90m117|[39m   })[33m;[39m
0243|     [90m118|[39m })[33m;[39m
0244| 
0245| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/14]⎯[22m[39m
0246| 
0247| [41m[1m FAIL [22m[49m evidence/review/repro-r2-candidates.test.ts[2m > [22mN-04 (coordinator repro) distribution CONFIRMED under undeclared price basis[2m > [22mdouble-count match does not CONFIRM while priceBasis is UNKNOWN
0248| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' not to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0249| [36m [2m❯[22m evidence/review/repro-r2-candidates.test.ts:[2m144:30[22m[39m
0250|     [90m142|[39m     ])[33m;[39m
0251|     [90m143|[39m     const dist = report.findings.find((f) => f.category === 'DISTRIBUT…
0252|     [90m144|[39m     [34mexpect[39m(dist[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0253|     [90m   |[39m                              [31m^[39m
0254|     [90m145|[39m   })[33m;[39m
0255|     [90m146|[39m })[33m;[39m
0256| 
0257| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/14]⎯[22m[39m
0258| 
0259| [41m[1m FAIL [22m[49m evidence/review/repro-r2-candidates.test.ts[2m > [22mN-15 dropped price row inside a split window[2m > [22msplit is not CONSISTENT when a post-window price row was dropped
0260| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0261| [36m [2m❯[22m evidence/review/repro-r2-candidates.test.ts:[2m169:31[22m[39m
0262|     [90m167|[39m     [90m// Spec-correct (§6.5 sufficient input): a dropped row inside the[39m
0263|     [90m168|[39m     [90m// judged window means the window input is incomplete.[39m
0264|     [90m169|[39m     [34mexpect[39m(split[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0265|     [90m   |[39m                               [31m^[39m
0266|     [90m170|[39m   })[33m;[39m
0267|     [90m171|[39m })[33m;[39m
0268| 
0269| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/14]⎯[22m[39m
0270| 
0271| 
0272| [2m Test Files [22m [1m[31m2 failed[39m[22m[90m (2)[39m
0273| [2m      Tests [22m [1m[31m14 failed[39m[22m[2m | [22m[1m[32m2 passed[39m[22m[90m (16)[39m
0274| [2m   Start at [22m 04:21:35
0275| [2m   Duration [22m 912ms[2m (transform 41%, tests 32%, import 21%, worker 6%)[22m
0276| 
````

## evidence/review/repro_r3_astra_run.txt
SHA-256: ca2065acc967c255ac1cb3889761d82285d9e80da87f56e595f5e649289f2f39
Bytes: 12122
Lines: 189

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r3[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r3-astra.test.ts [2m([22m[2m9 tests[22m[2m | [22m[31m9 failed[39m[2m)[22m[33m 768[2mms[22m[39m
0005|    [31m❯[39m M-01 multiple malformed fields in one record [2m(2)[22m
0006| [31m     [31m×[31m second malformed field (symbol) must not be trusted for session attribution[39m[32m 189[2mms[22m[39m
0007| [31m     [31m×[31m second malformed field (action_type) must not be trusted as known cash[39m[32m 187[2mms[22m[39m
0008|    [31m❯[39m M-02 unterminated quote swallowing later records [2m(1)[22m
0009| [31m     [31m×[31m a swallowed conflicting bar must not leave the session CONSISTENT[39m[32m 13[2mms[22m[39m
0010|    [31m❯[39m M-03 dropped daily bar must reach the session check [2m(1)[22m
0011| [31m     [31m×[31m conflicting duplicate daily bars: session is INDETERMINATE in both orders[39m[32m 14[2mms[22m[39m
0012|    [31m❯[39m M-04 whole-file rejection evidence [2m(1)[22m
0013| [31m     [31m×[31m an over-limit actions file marks split hypotheses as lacking action input[39m[32m 268[2mms[22m[39m
0014|    [31m❯[39m M-05 reliable date must bound unattributable cash propagation [2m(1)[22m
0015| [31m     [31m×[31m dropped cash row dated after the interval does not downgrade it[39m[32m 10[2mms[22m[39m
0016|    [31m❯[39m M-06 unattributable split row evidence wording [2m(1)[22m
0017| [31m     [31m×[31m missingEvidence does not claim the row is certainly inside the interval[39m[32m 8[2mms[22m[39m
0018|    [31m❯[39m M-07 manifest row count for blank-but-erroneous records [2m(1)[22m
0019| [31m     [31m×[31m an unterminated lone quote counts as a data record[39m[32m 7[2mms[22m[39m
0020|    [31m❯[39m M-10 signed integer classification (coordinator elevation of Astra observation) [2m(1)[22m
0021| [31m     [31m×[31m volume=-1 is a parsed domain violation (CONFIRMED), not a parse failure[39m[32m 68[2mms[22m[39m
0022| 
0023| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 9 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0024| 
0025| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-01 multiple malformed fields in one record[2m > [22msecond malformed field (symbol) must not be trusted for session attribution
0026| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0027| 
0028| [32m- Expected[39m
0029| [31m+ Received[39m
0030| 
0031| [32m- true[39m
0032| [31m+ false[39m
0033| 
0034| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m69:62[22m[39m
0035|     [90m 67|[39m     [90m// The recovered symbol "Yz" is a guess; the row is unattributable[39m
0036|     [90m 68|[39m     [90m// and must downgrade X's session check too.[39m
0037|     [90m 69|[39m     expect(xSession.every((f) => f.status !== 'CONSISTENT')).toBe(true…
0038|     [90m   |[39m                                                              [31m^[39m
0039|     [90m 70|[39m   })[33m;[39m
0040|     [90m 71|[39m
0041| 
0042| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/9]⎯[22m[39m
0043| 
0044| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-01 multiple malformed fields in one record[2m > [22msecond malformed field (action_type) must not be trusted as known cash
0045| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0046| 
0047| [32m- Expected[39m
0048| [31m+ Received[39m
0049| 
0050| [32m- true[39m
0051| [31m+ false[39m
0052| 
0053| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m87:86[22m[39m
0054|     [90m 85|[39m     [90m// action_type recovered as cash_dividend is a guess; the row may[39m
0055|     [90m 86|[39m     [90m// be a split, so the split check must downgrade as well.[39m
0056|     [90m 87|[39m     expect(byCategory(report, 'SPLIT', 'X').every((f) => f.status !== …
0057|     [90m   |[39m                                                                                      [31m^[39m
0058|     [90m 88|[39m     expect(byCategory(report, 'DISTRIBUTION', 'X').every((f) => f.stat…
0059|     [90m 89|[39m   })[33m;[39m
0060| 
0061| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/9]⎯[22m[39m
0062| 
0063| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-02 unterminated quote swallowing later records[2m > [22ma swallowed conflicting bar must not leave the session CONSISTENT
0064| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0065| 
0066| [32m- Expected[39m
0067| [31m+ Received[39m
0068| 
0069| [32m- true[39m
0070| [31m+ false[39m
0071| 
0072| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m117:88[22m[39m
0073|     [90m115|[39m     ])[33m;[39m
0074|     [90m116|[39m     [90m// The unparsed tail may contain X records; X cannot be verified.[39m
0075|     [90m117|[39m     expect(byCategory(report, 'SESSION', 'X').every((f) => f.status !=…
0076|     [90m   |[39m                                                                                        [31m^[39m
0077|     [90m118|[39m   })[33m;[39m
0078|     [90m119|[39m })[33m;[39m
0079| 
0080| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/9]⎯[22m[39m
0081| 
0082| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-03 dropped daily bar must reach the session check[2m > [22mconflicting duplicate daily bars: session is INDETERMINATE in both orders
0083| [31m[1mAssertionError[22m: expected 'CONSISTENT' to be 'INDETERMINATE' // Object.is equality[39m
0084| 
0085| Expected: [32m"INDETERMINATE"[39m
0086| Received: [31m"CONSISTENT"[39m
0087| 
0088| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m134:31[22m[39m
0089|     [90m132|[39m       ])[33m;[39m
0090|     [90m133|[39m       [35mconst[39m session [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'SESSION'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m;[39m
0091|     [90m134|[39m       [34mexpect[39m(session[33m?.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0092|     [90m   |[39m                               [31m^[39m
0093|     [90m135|[39m       [35mconst[39m refs [33m=[39m [
0094|     [90m136|[39m         [33m...[39msession[33m![39m[33m.[39msupportingEvidence[33m.[39m[34mflatMap[39m((e) [33m=>[39m e[33m.[39mrowRefs)[33m,[39m
0095| 
0096| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/9]⎯[22m[39m
0097| 
0098| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-04 whole-file rejection evidence[2m > [22man over-limit actions file marks split hypotheses as lacking action input
0099| [31m[1mAssertionError[22m: expected 'A corporate action record for the sus…' to match /unavailable|rejected|over.*limit|TOO…/i[39m
0100| 
0101| [32m- Expected:[39m
0102| /unavailable|rejected|over.*limit|TOO_MANY_ROWS/i
0103| 
0104| [31m+ Received:[39m
0105| "A corporate action record for the suspected split is missing."
0106| 
0107| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m163:21[22m[39m
0108|     [90m161|[39m     [90m// The hypothesis must not assert that no record exists when the[39m
0109|     [90m162|[39m     [90m// actions file was rejected unread.[39m
0110|     [90m163|[39m     expect(missing).toMatch(/unavailable|rejected|over.*limit|TOO_MANY…
0111|     [90m   |[39m                     [31m^[39m
0112|     [90m164|[39m   })[33m;[39m
0113|     [90m165|[39m })[33m;[39m
0114| 
0115| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/9]⎯[22m[39m
0116| 
0117| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-05 reliable date must bound unattributable cash propagation[2m > [22mdropped cash row dated after the interval does not downgrade it
0118| [31m[1mAssertionError[22m: expected 'INDETERMINATE' to be 'CONSISTENT' // Object.is equality[39m
0119| 
0120| Expected: [32m"CONSISTENT"[39m
0121| Received: [31m"INDETERMINATE"[39m
0122| 
0123| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m185:26[22m[39m
0124|     [90m183|[39m     [35mconst[39m dist [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'DISTRIBUTION'[39m[33m,[39m [32m'X'[39m)
0125|     [90m184|[39m       [33m.[39m[34mfind[39m((f) [33m=>[39m f[33m.[39meventDate [33m===[39m [32m'2026-03-10'[39m)[33m;[39m
0126|     [90m185|[39m     [34mexpect[39m(dist[33m?.[39mstatus)[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0127|     [90m   |[39m                          [31m^[39m
0128|     [90m186|[39m   })[33m;[39m
0129|     [90m187|[39m })[33m;[39m
0130| 
0131| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/9]⎯[22m[39m
0132| 
0133| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-06 unattributable split row evidence wording[2m > [22mmissingEvidence does not claim the row is certainly inside the interval
0134| [31m[1mAssertionError[22m: expected '1 split record(s) inside the observat…' not to contain 'inside the observation interval were …'[39m
0135| 
0136| Expected: [32m"inside the observation interval were dropped"[39m
0137| Received: [31m"[7m1 split record(s) [27minside the observation interval were dropped[7m before the audit (INVALID_DATE); the split factor is unknown.[27m"[39m
0138| 
0139| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m207:49[22m[39m
0140|     [90m205|[39m     [35mconst[39m dist [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'DISTRIBUTION'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m;[39m
0141|     [90m206|[39m     [34mexpect[39m(dist[33m?.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0142|     [90m207|[39m     expect(dist!.missingEvidence.join(' ')).not.toContain('inside the …
0143|     [90m   |[39m                                                 [31m^[39m
0144|     [90m208|[39m   })[33m;[39m
0145|     [90m209|[39m })[33m;[39m
0146| 
0147| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯[22m[39m
0148| 
0149| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-07 manifest row count for blank-but-erroneous records[2m > [22man unterminated lone quote counts as a data record
0150| [31m[1mAssertionError[22m: expected 1 to be 2 // Object.is equality[39m
0151| 
0152| [32m- Expected[39m
0153| [31m+ Received[39m
0154| 
0155| [32m- 2[39m
0156| [31m+ 1[39m
0157| 
0158| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m226:29[22m[39m
0159|     [90m224|[39m     ])[33m;[39m
0160|     [90m225|[39m     const entry = report.inputManifest.find((e) => e.role === 'intrada…
0161|     [90m226|[39m     [34mexpect[39m(entry[33m?.[39mrowCount)[33m.[39m[34mtoBe[39m([34m2[39m)[33m;[39m
0162|     [90m   |[39m                             [31m^[39m
0163|     [90m227|[39m     [34mexpect[39m([34mvalidateAuditReportShape[39m(report))[33m.[39m[34mtoEqual[39m([])[33m;[39m
0164|     [90m228|[39m   })[33m;[39m
0165| 
0166| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯[22m[39m
0167| 
0168| [41m[1m FAIL [22m[49m evidence/review/repro-r3-astra.test.ts[2m > [22mM-10 signed integer classification (coordinator elevation of Astra observation)[2m > [22mvolume=-1 is a parsed domain violation (CONFIRMED), not a parse failure
0169| [31m[1mAssertionError[22m: expected 'INVALID_NUMBER' to be 'INVALID_VOLUME' // Object.is equality[39m
0170| 
0171| Expected: [32m"INVALID_[7mVOLUME[27m"[39m
0172| Received: [31m"INVALID_[7mNUMBER[27m"[39m
0173| 
0174| [36m [2m❯[22m evidence/review/repro-r3-astra.test.ts:[2m240:30[22m[39m
0175|     [90m238|[39m     ])[33m;[39m
0176|     [90m239|[39m     const validation = report.findings.find((f) => f.category === 'VAL…
0177|     [90m240|[39m     [34mexpect[39m(validation[33m?.[39mcode)[33m.[39m[34mtoBe[39m([32m'INVALID_VOLUME'[39m)[33m;[39m
0178|     [90m   |[39m                              [31m^[39m
0179|     [90m241|[39m     [34mexpect[39m(validation[33m?.[39mstatus)[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0180|     [90m242|[39m   })[33m;[39m
0181| 
0182| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯[22m[39m
0183| 
0184| 
0185| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0186| [2m      Tests [22m [1m[31m9 failed[39m[22m[90m (9)[39m
0187| [2m   Start at [22m 04:53:48
0188| [2m   Duration [22m 4.30s[2m (tests 41%, transform 37%, import 17%, worker 5%)[22m
0189| 
````

## evidence/review/repro_r3_coordinator_run.txt
SHA-256: 0710b8e8ab1a20d44807b12c9d529195af99b99c9fa5276318b43b4898b78bb2
Bytes: 6610
Lines: 90

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r3[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r3-coordinator.test.ts [2m([22m[2m19 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[33m 1233[2mms[22m[39m
0005|    [31m❯[39m P1 candidate: RAGGED_ROW attribution reliability [2m(2)[22m
0006| [31m     [31m×[31m extra leading cell must not misattribute a dropped price row to another symbol[39m[32m 297[2mms[22m[39m
0007| [31m     [31m×[31m extra date-like cell must not move a dropped price row outside the window[39m[32m 87[2mms[22m[39m
0008|    [32m✓[39m P3 boundary controls: window-edge and interval-edge dropped rows [2m(4)[22m
0009|      [32m✓[39m dropped price row before a full pre window does not downgrade the split[32m 29[2mms[22m[39m
0010|      [32m✓[39m dropped price row inside a short pre-window span downgrades the split[32m 32[2mms[22m[39m
0011|      [32m✓[39m dropped cash row after the interval does not downgrade the interval conclusion[32m 179[2mms[22m[39m
0012|      [32m✓[39m dropped split record on the prevRow date does not downgrade the distribution[32m 15[2mms[22m[39m
0013|    [32m✓[39m P8/P9 downgrade direction: CONFIRMED becomes SUSPECTED, never INDETERMINATE or stays [2m(2)[22m
0014|      [32m✓[39m split confirmation downgrades to SUSPECTED when a window price row was dropped[32m 83[2mms[22m[39m
0015|      [32m✓[39m distribution confirmation downgrades to SUSPECTED when an interval price row was dropped[32m 16[2mms[22m[39m
0016|    [32m✓[39m P6 validation-channel dropped price row [2m(1)[22m
0017|      [32m✓[39m INVALID_OHLC price row inside the split window downgrades like a parse drop[32m 12[2mms[22m[39m
0018|    [32m✓[39m P7/P10/P11/P12 session and cross-symbol propagation [2m(4)[22m
0019|      [32m✓[39m dropped intraday row with calendar-invalid session_date downgrades only its symbol[32m 69[2mms[22m[39m
0020|      [32m✓[39m dropped daily bar leaves the session check INDETERMINATE, never CONSISTENT[32m 9[2mms[22m[39m
0021|      [32m✓[39m unattributable dropped action row downgrades distribution checks of every symbol[32m 9[2mms[22m[39m
0022|      [32m✓[39m dropped price row for X does not downgrade the Y split check[32m 95[2mms[22m[39m
0023|    [32m✓[39m P4 tokenizer probes [2m(4)[22m
0024|      [32m✓[39m unterminated quote in the symbol field makes the action row unattributable[32m 81[2mms[22m[39m
0025|      [32m✓[39m malformed quote on the amount field keeps symbol/date attribution[32m 22[2mms[22m[39m
0026|      [32m✓[39m BOM + CRLF + quoted CRLF keep physical row numbers[32m 6[2mms[22m[39m
0027|      [32m✓[39m empty prices file and header-only actions file fail closed without crashing[32m 65[2mms[22m[39m
0028|    [32m✓[39m P5 file identity with literal role-prefix names [2m(1)[22m
0029|      [32m✓[39m every RowRef resolves to exactly one manifest entry[32m 16[2mms[22m[39m
0030|    [31m❯[39m P2 candidate: cumulative chain through a dropped-price interval [2m(1)[22m
0031| [31m     [31m×[31m theoretical cumulative breaks when an interval endpoint may be displaced[39m[32m 24[2mms[22m[39m
0032| 
0033| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 3 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0034| 
0035| [41m[1m FAIL [22m[49m evidence/review/repro-r3-coordinator.test.ts[2m > [22mP1 candidate: RAGGED_ROW attribution reliability[2m > [22mextra leading cell must not misattribute a dropped price row to another symbol
0036| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0037| [36m [2m❯[22m evidence/review/repro-r3-coordinator.test.ts:[2m91:33[22m[39m
0038|     [90m 89|[39m     [35mconst[39m finding [33m=[39m [34msplitFinding[39m(report)[33m;[39m
0039|     [90m 90|[39m     [34mexpect[39m(finding)[33m.[39m[34mtoBeDefined[39m()[33m;[39m
0040|     [90m 91|[39m     [34mexpect[39m(finding[33m![39m[33m.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0041|     [90m   |[39m                                 [31m^[39m
0042|     [90m 92|[39m   })[33m;[39m
0043|     [90m 93|[39m
0044| 
0045| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯[22m[39m
0046| 
0047| [41m[1m FAIL [22m[49m evidence/review/repro-r3-coordinator.test.ts[2m > [22mP1 candidate: RAGGED_ROW attribution reliability[2m > [22mextra date-like cell must not move a dropped price row outside the window
0048| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0049| [36m [2m❯[22m evidence/review/repro-r3-coordinator.test.ts:[2m110:33[22m[39m
0050|     [90m108|[39m     [35mconst[39m finding [33m=[39m [34msplitFinding[39m(report)[33m;[39m
0051|     [90m109|[39m     [34mexpect[39m(finding)[33m.[39m[34mtoBeDefined[39m()[33m;[39m
0052|     [90m110|[39m     [34mexpect[39m(finding[33m![39m[33m.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0053|     [90m   |[39m                                 [31m^[39m
0054|     [90m111|[39m   })[33m;[39m
0055|     [90m112|[39m })[33m;[39m
0056| 
0057| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯[22m[39m
0058| 
0059| [41m[1m FAIL [22m[49m evidence/review/repro-r3-coordinator.test.ts[2m > [22mP2 candidate: cumulative chain through a dropped-price interval[2m > [22mtheoretical cumulative breaks when an interval endpoint may be displaced
0060| [31m[1mAssertionError[22m: expected 0.9506 to be undefined[39m
0061| 
0062| [32m- Expected:[39m
0063| undefined
0064| 
0065| [31m+ Received:[39m
0066| Decimal {
0067|   "constructor": [Function Decimal],
0068|   "d": [
0069|     9506000,
0070|   ],
0071|   "e": -1,
0072|   "s": 1,
0073| }
0074| 
0075| [36m [2m❯[22m evidence/review/repro-r3-coordinator.test.ts:[2m485:52[22m[39m
0076|     [90m483|[39m     [34mexpect[39m(second)[33m.[39m[34mtoBeDefined[39m()[33m;[39m
0077|     [90m484|[39m     const total = second!.interpretations.find((i) => i.kind === 'TOTA…
0078|     [90m485|[39m     [34mexpect[39m(total[33m?.[39mcumulativeTheoreticalMultiplier)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0079|     [90m   |[39m                                                    [31m^[39m
0080|     [90m486|[39m   })[33m;[39m
0081|     [90m487|[39m })[33m;[39m
0082| 
0083| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯[22m[39m
0084| 
0085| 
0086| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0087| [2m      Tests [22m [1m[31m3 failed[39m[22m[2m | [22m[1m[32m16 passed[39m[22m[90m (19)[39m
0088| [2m   Start at [22m 04:52:20
0089| [2m   Duration [22m 4.67s[2m (tests 46%, transform 37%, import 16%, worker 1%)[22m
0090| 
````

## evidence/review/repro_r4_astra_run.txt
SHA-256: 91b2d084f01e855c76364b13f39e11b1687ae42a4afce7a6ea63cc9e6bcd57b9
Bytes: 23595
Lines: 259

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r4[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r4-astra.test.ts [2m([22m[2m12 tests[22m[2m | [22m[31m12 failed[39m[2m)[22m[32m 206[2mms[22m[39m
0005|    [31m❯[39m K-01 ragged + unterminated quote defeats per-field reliability [2m(6)[22m
0006| [31m     [31m×[31m A: extra leading cell + unterminated last field must downgrade both symbols (split + session)[39m[32m 50[2mms[22m[39m
0007| [31m     [31m×[31m B: same row must downgrade CONFIRMED to SUSPECTED for both symbols[39m[32m 8[2mms[22m[39m
0008| [31m     [31m×[31m C: misaligned cash row + unterminated tail must downgrade X distribution[39m[32m 13[2mms[22m[39m
0009| [31m     [31m×[31m D: misaligned action_type must not be trusted as known cash[39m[32m 22[2mms[22m[39m
0010| [31m     [31m×[31m E: misaligned intraday row + unterminated tail must downgrade X session[39m[32m 10[2mms[22m[39m
0011| [31m     [31m×[31m F (coordinator extension): early unterminated quote with cells <= header still misaligns[39m[32m 44[2mms[22m[39m
0012|    [31m❯[39m K-02 dropped split record still described as nonexistent [2m(2)[22m
0013| [31m     [31m×[31m validation-dropped split record: hypothesis must not assert no record declares a split[39m[32m 21[2mms[22m[39m
0014| [31m     [31m×[31m unattributable split row: hypothesis must not assert record absence either[39m[32m 9[2mms[22m[39m
0015|    [31m❯[39m K-03 synthetic distribution group asserts cash identity for type-unreliable row [2m(1)[22m
0016| [31m     [31m×[31m type-unreliable sole action row: evidence must not claim cash distribution records[39m[32m 8[2mms[22m[39m
0017|    [31m❯[39m K-04 file-level unavailability degraded in limitations [2m(1)[22m
0018| [31m     [31m×[31m limitations name the unavailable file and its rejection code[39m[32m 13[2mms[22m[39m
0019|    [31m❯[39m K-05 mixed certain/possible coverage collapsed into may-fall [2m(1)[22m
0020| [31m     [31m×[31m certain and possible dropped rows are described separately[39m[32m 3[2mms[22m[39m
0021|    [31m❯[39m K-06 unrecognized action_type marked reliable [2m(1)[22m
0022| [31m     [31m×[31m enum-invalid action_type is not a reliable attribution field[39m[32m 2[2mms[22m[39m
0023| 
0024| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 12 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0025| 
0026| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-01 ragged + unterminated quote defeats per-field reliability[2m > [22mA: extra leading cell + unterminated last field must downgrade both symbols (split + session)
0027| [31m[1mAssertionError[22m: expected [ 'CONSISTENT' ] to deeply equal [ 'INDETERMINATE' ][39m
0028| 
0029| [32m- Expected[39m
0030| [31m+ Received[39m
0031| 
0032| [2m  [[22m
0033| [32m-   "INDETERMINATE",[39m
0034| [31m+   "CONSISTENT",[39m
0035| [2m  ][22m
0036| 
0037| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m94:44[22m[39m
0038|     [90m 92|[39m     [90m// 9 cells vs 8-column header: alignment is guesswork even though[39m
0039|     [90m 93|[39m     [90m// the last field is unterminated; the row may be X's.[39m
0040|     [90m 94|[39m     [34mexpect[39m([34mstatuses[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'X'[39m))[33m.[39m[34mtoEqual[39m([[32m'INDETERMINATE'[39m])[33m;[39m
0041|     [90m   |[39m                                            [31m^[39m
0042|     [90m 95|[39m     [34mexpect[39m([34mstatuses[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'Y'[39m))[33m.[39m[34mtoEqual[39m([[32m'INDETERMINATE'[39m])[33m;[39m
0043|     [90m 96|[39m     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']…
0044| 
0045| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/12]⎯[22m[39m
0046| 
0047| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-01 ragged + unterminated quote defeats per-field reliability[2m > [22mB: same row must downgrade CONFIRMED to SUSPECTED for both symbols
0048| [31m[1mAssertionError[22m: expected [ 'CONFIRMED_INCONSISTENCY' ] to deeply equal [ 'SUSPECTED_ANOMALY' ][39m
0049| 
0050| [32m- Expected[39m
0051| [31m+ Received[39m
0052| 
0053| [2m  [[22m
0054| [32m-   "SUSPECTED_ANOMALY",[39m
0055| [31m+   "CONFIRMED_INCONSISTENCY",[39m
0056| [2m  ][22m
0057| 
0058| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m105:44[22m[39m
0059|     [90m103|[39m       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS …
0060|     [90m104|[39m     ])[33m;[39m
0061|     [90m105|[39m     expect(statuses(report, 'SPLIT', 'X')).toEqual(['SUSPECTED_ANOMALY…
0062|     [90m   |[39m                                            [31m^[39m
0063|     [90m106|[39m     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['SUSPECTED_ANOMALY…
0064|     [90m107|[39m   })[33m;[39m
0065| 
0066| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/12]⎯[22m[39m
0067| 
0068| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-01 ragged + unterminated quote defeats per-field reliability[2m > [22mC: misaligned cash row + unterminated tail must downgrade X distribution
0069| [31m[1mAssertionError[22m: expected [ 'CONSISTENT' ] to deeply equal [ 'INDETERMINATE' ][39m
0070| 
0071| [32m- Expected[39m
0072| [31m+ Received[39m
0073| 
0074| [2m  [[22m
0075| [32m-   "INDETERMINATE",[39m
0076| [31m+   "CONSISTENT",[39m
0077| [2m  ][22m
0078| 
0079| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m127:51[22m[39m
0080|     [90m125|[39m       }[33m,[39m
0081|     [90m126|[39m     ])[33m;[39m
0082|     [90m127|[39m     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMIN…
0083|     [90m   |[39m                                                   [31m^[39m
0084|     [90m128|[39m     expect(statuses(report, 'DISTRIBUTION', 'Y')).toEqual(['INDETERMIN…
0085|     [90m129|[39m   })[33m;[39m
0086| 
0087| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/12]⎯[22m[39m
0088| 
0089| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-01 ragged + unterminated quote defeats per-field reliability[2m > [22mD: misaligned action_type must not be trusted as known cash
0090| [31m[1mAssertionError[22m: expected [ 'CONSISTENT' ] to deeply equal [ 'INDETERMINATE' ][39m
0091| 
0092| [32m- Expected[39m
0093| [31m+ Received[39m
0094| 
0095| [2m  [[22m
0096| [32m-   "INDETERMINATE",[39m
0097| [31m+   "CONSISTENT",[39m
0098| [2m  ][22m
0099| 
0100| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m144:44[22m[39m
0101|     [90m142|[39m     [90m// 7 cells vs 6-column header with unterminated tail: the[39m
0102|     [90m143|[39m     [90m// cash_dividend cell is shifted text, not a reliable type.[39m
0103|     [90m144|[39m     [34mexpect[39m([34mstatuses[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'X'[39m))[33m.[39m[34mtoEqual[39m([[32m'INDETERMINATE'[39m])[33m;[39m
0104|     [90m   |[39m                                            [31m^[39m
0105|     [90m145|[39m     [34mexpect[39m([34mstatuses[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'Y'[39m))[33m.[39m[34mtoEqual[39m([[32m'INDETERMINATE'[39m])[33m;[39m
0106|     [90m146|[39m   })[33m;[39m
0107| 
0108| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/12]⎯[22m[39m
0109| 
0110| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-01 ragged + unterminated quote defeats per-field reliability[2m > [22mE: misaligned intraday row + unterminated tail must downgrade X session
0111| [31m[1mAssertionError[22m: expected [ 'CONSISTENT' ] to deeply equal [ 'INDETERMINATE' ][39m
0112| 
0113| [32m- Expected[39m
0114| [31m+ Received[39m
0115| 
0116| [2m  [[22m
0117| [32m-   "INDETERMINATE",[39m
0118| [31m+   "CONSISTENT",[39m
0119| [2m  ][22m
0120| 
0121| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m158:46[22m[39m
0122|     [90m156|[39m       }[33m,[39m
0123|     [90m157|[39m     ])[33m;[39m
0124|     [90m158|[39m     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']…
0125|     [90m   |[39m                                              [31m^[39m
0126|     [90m159|[39m   })[33m;[39m
0127|     [90m160|[39m
0128| 
0129| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/12]⎯[22m[39m
0130| 
0131| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-01 ragged + unterminated quote defeats per-field reliability[2m > [22mF (coordinator extension): early unterminated quote with cells <= header still misaligns
0132| [31m[1mAssertionError[22m: expected [ 'CONSISTENT' ] to deeply equal [ 'INDETERMINATE' ][39m
0133| 
0134| [32m- Expected[39m
0135| [31m+ Received[39m
0136| 
0137| [2m  [[22m
0138| [32m-   "INDETERMINATE",[39m
0139| [31m+   "CONSISTENT",[39m
0140| [2m  ][22m
0141| 
0142| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m170:44[22m[39m
0143|     [90m168|[39m       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS …
0144|     [90m169|[39m     ])[33m;[39m
0145|     [90m170|[39m     [34mexpect[39m([34mstatuses[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'X'[39m))[33m.[39m[34mtoEqual[39m([[32m'INDETERMINATE'[39m])[33m;[39m
0146|     [90m   |[39m                                            [31m^[39m
0147|     [90m171|[39m     [34mexpect[39m([34mstatuses[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'Y'[39m))[33m.[39m[34mtoEqual[39m([[32m'INDETERMINATE'[39m])[33m;[39m
0148|     [90m172|[39m   })[33m;[39m
0149| 
0150| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/12]⎯[22m[39m
0151| 
0152| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-02 dropped split record still described as nonexistent[2m > [22mvalidation-dropped split record: hypothesis must not assert no record declares a split
0153| [31m[1mAssertionError[22m: expected '{"id":"F-0001","category":"SPLIT","co…' not to contain 'No corporate action record declares a…'[39m
0154| 
0155| Expected: [32m"No corporate action record declares a split at this date"[39m
0156| Received: [31m"{"id":"F-0001","category":"SPLIT","code":"SPLIT_LIKE_JUMP_NO_RECORD","status":"SUSPECTED_ANOMALY","severity":"MEDIUM","symbol":"X","eventDate":"2026-03-10","hypothesis":"X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record.","supportingEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.PRICE_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3}],"explanation":"The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split."},{"formulaId":"SPLIT.HYPOTHESIS.VOLUME_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3}],"explanation":"The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split."}],"counterEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.NO_ACTION_RECORD","observed":"no split action record","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3}],"explanation":"No corporate action record declares a split at this date, so the jump cannot be confirmed as a split."},{"formulaId":"SPLIT.DROPPED_ROWS","observed":"INVALID_SPLIT_RATIO at row 2","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input."}],"alternatives":["A genuine market price shock can move the price by a split-like ratio.","A currency or unit change in the source data can mimic a split ratio.","A provider basis change (adjusted vs unadjusted history) can mimic a split ratio."],"missingEvidence":["A corporate action record for the suspected split is missing.","1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete."]}"[39m
0157| 
0158| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m188:22[22m[39m
0159|     [90m186|[39m     [35mconst[39m hypothesis [33m=[39m [34mbyCategory[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'X'[39m)[[34m0[39m][33m![39m[33m;[39m
0160|     [90m187|[39m     [35mconst[39m text [33m=[39m [33mJSON[39m[33m.[39m[34mstringify[39m(hypothesis)[33m;[39m
0161|     [90m188|[39m     expect(text).not.toContain('No corporate action record declares a …
0162|     [90m   |[39m                      [31m^[39m
0163|     [90m189|[39m     expect(text).not.toContain('A corporate action record for the susp…
0164|     [90m190|[39m   })[33m;[39m
0165| 
0166| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/12]⎯[22m[39m
0167| 
0168| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-02 dropped split record still described as nonexistent[2m > [22munattributable split row: hypothesis must not assert record absence either
0169| [31m[1mAssertionError[22m: expected '{"id":"F-0001","category":"SPLIT","co…' not to contain 'No corporate action record declares a…'[39m
0170| 
0171| Expected: [32m"No corporate action record declares a split at this date"[39m
0172| Received: [31m"{"id":"F-0001","category":"SPLIT","code":"SPLIT_LIKE_JUMP_NO_RECORD","status":"SUSPECTED_ANOMALY","severity":"MEDIUM","symbol":"X","eventDate":"2026-03-10","hypothesis":"X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record.","supportingEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.PRICE_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3}],"explanation":"The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split."},{"formulaId":"SPLIT.HYPOTHESIS.VOLUME_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3}],"explanation":"The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split."}],"counterEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.NO_ACTION_RECORD","observed":"no split action record","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3}],"explanation":"No corporate action record declares a split at this date, so the jump cannot be confirmed as a split."},{"formulaId":"SPLIT.DROPPED_ROWS","observed":"MISSING_SYMBOL at row 2","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input."}],"alternatives":["A genuine market price shock can move the price by a split-like ratio.","A currency or unit change in the source data can mimic a split ratio.","A provider basis change (adjusted vs unadjusted history) can mimic a split ratio."],"missingEvidence":["A corporate action record for the suspected split is missing.","1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete."]}"[39m
0173| 
0174| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m203:22[22m[39m
0175|     [90m201|[39m     ])[33m;[39m
0176|     [90m202|[39m     [35mconst[39m text [33m=[39m [33mJSON[39m[33m.[39m[34mstringify[39m([34mbyCategory[39m(report[33m,[39m [32m'SPLIT'[39m[33m,[39m [32m'X'[39m)[[34m0[39m])[33m;[39m
0177|     [90m203|[39m     expect(text).not.toContain('No corporate action record declares a …
0178|     [90m   |[39m                      [31m^[39m
0179|     [90m204|[39m     expect(text).not.toContain('A corporate action record for the susp…
0180|     [90m205|[39m   })[33m;[39m
0181| 
0182| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/12]⎯[22m[39m
0183| 
0184| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-03 synthetic distribution group asserts cash identity for type-unreliable row[2m > [22mtype-unreliable sole action row: evidence must not claim cash distribution records
0185| [31m[1mAssertionError[22m: expected '{"id":"F-0002","category":"DISTRIBUTI…' not to contain 'Every cash distribution record for 20…'[39m
0186| 
0187| Expected: [32m"Every cash distribution record for 2026-03-10 was dropped"[39m
0188| Received: [31m"{"id":"F-0002","category":"DISTRIBUTION","status":"INDETERMINATE","severity":"LOW","symbol":"X","eventDate":"2026-03-10","hypothesis":"X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 0, capital gain 0).","supportingEvidence":[{"formulaId":"DIST.ACTION_RECORD","observed":"cashDividend=0, ordinary=0, capitalGain=0, returnOfCapital=0, unknown=0","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown."},{"formulaId":"DIST.ADJ_FACTOR","observed":"1","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3}],"explanation":"F_prev = AdjClose/Close = 1 and F_ex = 1, so m_observed = F_prev/F_ex."}],"counterEvidence":[{"formulaId":"DIST.DROPPED_ACTION","observed":"INVALID_CSV at row 2","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged."}],"alternatives":["The provider Adj Close semantics may differ from the declared semantics.","A distribution may be misclassified in the source records.","Close and Adj Close may come from different data vintages.","The ex-date may be misaligned with the price rows."],"missingEvidence":["A cash distribution record is missing its cash amount.","1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CSV); their amounts are unknown."]}"[39m
0189| 
0190| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m222:22[22m[39m
0191|     [90m220|[39m     [34mexpect[39m(distribution[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0192|     [90m221|[39m     [35mconst[39m text [33m=[39m [33mJSON[39m[33m.[39m[34mstringify[39m(distribution)[33m;[39m
0193|     [90m222|[39m     expect(text).not.toContain('Every cash distribution record for 202…
0194|     [90m   |[39m                      [31m^[39m
0195|     [90m223|[39m   })[33m;[39m
0196|     [90m224|[39m })[33m;[39m
0197| 
0198| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/12]⎯[22m[39m
0199| 
0200| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-04 file-level unavailability degraded in limitations[2m > [22mlimitations name the unavailable file and its rejection code
0201| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0202| 
0203| [32m- Expected[39m
0204| [31m+ Received[39m
0205| 
0206| [32m- true[39m
0207| [31m+ false[39m
0208| 
0209| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m234:73[22m[39m
0210|     [90m232|[39m       { role: 'actions', fileName: 'actions.csv', text: rows.join('\n'…
0211|     [90m233|[39m     ])[33m;[39m
0212|     [90m234|[39m     expect(report.limitations.some((l) => l.includes('TOO_MANY_ROWS'))…
0213|     [90m   |[39m                                                                         [31m^[39m
0214|     [90m235|[39m   })[33m;[39m
0215|     [90m236|[39m })[33m;[39m
0216| 
0217| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/12]⎯[22m[39m
0218| 
0219| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-05 mixed certain/possible coverage collapsed into may-fall[2m > [22mcertain and possible dropped rows are described separately
0220| [31m[1mAssertionError[22m: expected '{"id":"F-0001","category":"DISTRIBUTI…' to contain 'falls in the interval'[39m
0221| 
0222| Expected: [32m"falls in the interval"[39m
0223| Received: [31m"{"id":"F-0001","category":"DISTRIBUTION","status":"INDETERMINATE","severity":"LOW","symbol":"X","eventDate":"2026-03-10","hypothesis":"X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.9803921568627450980392156863 (ordinary 2, capital gain 0).","supportingEvidence":[{"formulaId":"DIST.ACTION_RECORD","observed":"cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"Cash distribution records declare distributions on 2026-03-10; same-day records are merged."},{"formulaId":"DIST.ADJ_FACTOR","observed":"0.9803921568627450980392156863","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3}],"explanation":"F_prev = AdjClose/Close = 1 and F_ex = 1.02, so m_observed = F_prev/F_ex."}],"counterEvidence":[{"formulaId":"DIST.DROPPED_ACTION","observed":"INVALID_NUMBER at row 3; MISSING_SYMBOL at row 4","rowRefs":[{"file":"actions:actions.csv","row":3},{"file":"actions:actions.csv","row":4}],"explanation":"2 dropped action row(s) may fall in the interval (attribution unknown) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged."}],"alternatives":["The provider Adj Close semantics may differ from the declared semantics.","A distribution may be misclassified in the source records.","Close and Adj Close may come from different data vintages.","The ex-date may be misaligned with the price rows."],"missingEvidence":["A cash distribution record is missing its cash amount.","2 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (INVALID_NUMBER, MISSING_SYMBOL); their amounts are unknown."]}"[39m
0224| 
0225| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m260:18[22m[39m
0226|     [90m258|[39m     [90m// Row 3 certainly falls in the interval; row 4 only possibly.[39m
0227|     [90m259|[39m     [90m// The evidence must keep the two apart (types.ts contract).[39m
0228|     [90m260|[39m     [34mexpect[39m(text)[33m.[39m[34mtoContain[39m([32m'falls in the interval'[39m)[33m;[39m
0229|     [90m   |[39m                  [31m^[39m
0230|     [90m261|[39m     [34mexpect[39m(text)[33m.[39m[34mtoContain[39m([32m'may fall in the interval'[39m)[33m;[39m
0231|     [90m262|[39m   })[33m;[39m
0232| 
0233| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/12]⎯[22m[39m
0234| 
0235| [41m[1m FAIL [22m[49m evidence/review/repro-r4-astra.test.ts[2m > [22mK-06 unrecognized action_type marked reliable[2m > [22menum-invalid action_type is not a reliable attribution field
0236| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0237| 
0238| [32m- Expected[39m
0239| [31m+ Received[39m
0240| 
0241| [32m- false[39m
0242| [31m+ true[39m
0243| 
0244| [36m [2m❯[22m evidence/review/repro-r4-astra.test.ts:[2m274:55[22m[39m
0245|     [90m272|[39m     [90m// Parallel with calendar-invalid dates: a value failing the[39m
0246|     [90m273|[39m     [90m// field's formal validation is unreliable attribution.[39m
0247|     [90m274|[39m     [34mexpect[39m(parsed[33m.[39mdroppedRows[[34m0[39m][33m?.[39mreliableActionType)[33m.[39m[34mtoBe[39m([35mfalse[39m)[33m;[39m
0248|     [90m   |[39m                                                       [31m^[39m
0249|     [90m275|[39m   })[33m;[39m
0250|     [90m276|[39m })[33m;[39m
0251| 
0252| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/12]⎯[22m[39m
0253| 
0254| 
0255| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0256| [2m      Tests [22m [1m[31m12 failed[39m[22m[90m (12)[39m
0257| [2m   Start at [22m 05:18:43
0258| [2m   Duration [22m 921ms[2m (tests 44%, transform 43%, import 10%, worker 3%)[22m
0259| 
````

## evidence/review/repro_r4_coordinator_run.txt
SHA-256: fd1f9669db2140dd862ecbbc23c915b4e336708da08fc0cdb27b9c7c7e49c876
Bytes: 6076
Lines: 68

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r4[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r4-coordinator.test.ts [2m([22m[2m28 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 449[2mms[22m[39m
0005|    [32m✓[39m R4 matrix: per-field reliability scoping (split checks) [2m(7)[22m
0006|      [32m✓[39m Q0 control: clean fixture splits are CONSISTENT[32m 37[2mms[22m[39m
0007|      [32m✓[39m Q1 symbol malformed + date reliable: date-bounded cross-symbol downgrade, disjoint window untouched[32m 20[2mms[22m[39m
0008|      [32m✓[39m Q2 symbol reliable + date calendar-invalid: symbol-bounded downgrade only[32m 27[2mms[22m[39m
0009|      [32m✓[39m Q3 ragged missing trailing fields: all attribution unreliable, every window downgrades[32m 7[2mms[22m[39m
0010|      [32m✓[39m Q4 ragged extra trailing field: all attribution unreliable[32m 7[2mms[22m[39m
0011|      [32m✓[39m Q5 reliable symbol+date outside full window: no over-downgrade, certain wording inside[32m 18[2mms[22m[39m
0012|      [32m✓[39m Q6 action_type malformed as sole error: split and distribution both downgrade[32m 5[2mms[22m[39m
0013|    [32m✓[39m R4 matrix: distribution interval scoping [2m(3)[22m
0014|      [32m✓[39m Q7 dropped cash, symbol unreliable + reliable date outside interval: no downgrade[32m 2[2mms[22m[39m
0015|      [32m✓[39m Q8 dropped cash, symbol unreliable + reliable date inside interval: downgrade with may-fall wording[32m 1[2mms[22m[39m
0016|      [32m✓[39m Q9 dropped cash, symbol reliable + date unreliable: only that symbol downgrades[32m 2[2mms[22m[39m
0017|    [32m✓[39m R4 new surface: tokenizer swallow propagation [2m(4)[22m
0018|      [32m✓[39m Q10 unterminated first data record swallows the tail; rowCount reconciles[32m 2[2mms[22m[39m
0019|      [32m✓[39m Q11 unterminated at tail with no swallowed lines: precise attribution, other symbol untouched[32m 11[2mms[22m[39m
0020|      [32m✓[39m Q12 swallowed lines with CRLF inside the quote keep physical line numbers[32m 1[2mms[22m[39m
0021|      [32m✓[39m Q13 deviation-1 combination: pre-quote fields reliable, swallowed tail still conservative[32m 35[2mms[22m[39m
0022|    [32m✓[39m R4 new surface: dropped daily bars reach session checks [2m(3)[22m
0023|      [32m✓[39m Q14 duplicate valid dailies: INDETERMINATE in both file orders, citing the dropped row[32m 3[2mms[22m[39m
0024|      [32m✓[39m Q15 first daily invalid (OHLC), second valid: session INDETERMINATE, validation CONFIRMED[32m 2[2mms[22m[39m
0025|      [32m✓[39m Q16 parse-dropped daily (bad volume) also reaches session, scoped by reliable date[32m 1[2mms[22m[39m
0026|    [32m✓[39m R4 new surface: file-level unavailability [2m(3)[22m
0027|      [32m✓[39m Q17 actions over row limit: hypothesis states unavailability, never asserts absence[32m 14[2mms[22m[39m
0028|      [32m✓[39m Q18 prices invalid UTF-8: report stays valid, checks INDETERMINATE with file-level evidence[32m 3[2mms[22m[39m
0029|      [32m✓[39m Q19 intraday header error: no session checks synthesized, file fact carried by validation + limitations[32m 1[2mms[22m[39m
0030|    [32m✓[39m R4 new surface: signed integers [2m(3)[22m
0031|      [32m✓[39m Q20 volume=-0 and volume=+5 parse as valid values[32m 1[2mms[22m[39m
0032|      [32m✓[39m Q21 split_num=-2 is a deterministic domain violation (CONFIRMED)[32m 1[2mms[22m[39m
0033|      [32m✓[39m Q22 30-digit volume parses exactly; 5.0 stays INVALID_NUMBER[32m 1[2mms[22m[39m
0034|    [31m❯[39m R4 additional probes: file-unavailable split events and rowCount reconciliation [2m(4)[22m
0035|      [32m✓[39m Q24 split event check with prices unavailable: INDETERMINATE with file-level evidence, shape valid[32m 1[2mms[22m[39m
0036| [31m     [31m×[31m Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)[39m[32m 218[2mms[22m[39m
0037|      [32m✓[39m Q26 dropped split-typed action, symbol unreliable + date reliable: distribution and split both downgrade[32m 16[2mms[22m[39m
0038|      [32m✓[39m Q27 dropped intraday row, date reliable + symbol unreliable: cross-symbol same-date downgrade only[32m 7[2mms[22m[39m
0039|    [32m✓[39m R4 regression: downgrade direction preserved under M-09 cumulative break [2m(1)[22m
0040|      [32m✓[39m Q23 CONFIRMED distribution downgrades to SUSPECTED (not INDETERMINATE) with dropped price in interval[32m 2[2mms[22m[39m
0041| 
0042| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0043| 
0044| [41m[1m FAIL [22m[49m evidence/review/repro-r4-coordinator.test.ts[2m > [22mR4 additional probes: file-unavailable split events and rowCount reconciliation[2m > [22mQ25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)
0045| [31m[1mAssertionError[22m: expected undefined to be 'TOO_MANY_ROWS' // Object.is equality[39m
0046| 
0047| [32m- Expected:[39m
0048| "TOO_MANY_ROWS"
0049| 
0050| [31m+ Received:[39m
0051| undefined
0052| 
0053| [36m [2m❯[22m evidence/review/repro-r4-coordinator.test.ts:[2m527:38[22m[39m
0054|     [90m525|[39m     for (let i = 0; i < 50001; i += 1) many.push('X,2026-03-09,100,100…
0055|     [90m526|[39m     [35mconst[39m rejected [33m=[39m [34mparsePricesCsv[39m(many[33m.[39m[34mjoin[39m([32m'\n'[39m)[33m,[39m [32m'prices.csv'[39m)[33m;[39m
0056|     [90m527|[39m     [34mexpect[39m(rejected[33m.[39munavailableCode)[33m.[39m[34mtoBe[39m([32m'TOO_MANY_ROWS'[39m)[33m;[39m
0057|     [90m   |[39m                                      [31m^[39m
0058|     [90m528|[39m     expect(rejected.dataRowCount).toBe(rejected.rows.length + rejected…
0059|     [90m529|[39m   })[33m;[39m
0060| 
0061| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0062| 
0063| 
0064| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0065| [2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m27 passed[39m[22m[90m (28)[39m
0066| [2m   Start at [22m 05:15:19
0067| [2m   Duration [22m 1.26s[2m (tests 55%, transform 37%, import 7%, worker 1%)[22m
0068| 
````

## evidence/review/repro_r5_astra_run.txt (part 1/2)
SHA-256: f5ab50ec838c58ebad74e0d945f5b0ff7082909dc03819465dd70e2f5d6b3020
Bytes: 14179
Lines: 129
Part: 1/2, lines 1-92

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r5[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r5-astra.test.ts [2m([22m[2m6 tests[22m[2m | [22m[31m6 failed[39m[2m)[22m[32m 168[2mms[22m[39m
0005|    [31m❯[39m L-01 window-scoped dropped split record stated as event-date record [2m(1)[22m
0006| [31m     [31m×[31m a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10[39m[32m 47[2mms[22m[39m
0007|    [31m❯[39m L-02 type-reliable but attribution-unreliable cash row proves date cash identity [2m(2)[22m
0008| [31m     [31m×[31m A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date[39m[32m 18[2mms[22m[39m
0009| [31m     [31m×[31m B: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date[39m[32m 55[2mms[22m[39m
0010|    [31m❯[39m L-03 cross-file same row number in mixed coverage wording [2m(1)[22m
0011| [31m     [31m×[31m row lists must distinguish files when physical row numbers collide[39m[32m 12[2mms[22m[39m
0012|    [31m❯[39m L-04 header rejection combined with row-limit overflow caps count silently [2m(1)[22m
0013| [31m     [31m×[31m multi-layer actions beyond the limit must report all encountered records or disclose the cap[39m[32m 10[2mms[22m[39m
0014|    [31m❯[39m L-05 actions file not provided stated as definite no-record [2m(1)[22m
0015| [31m     [31m×[31m no actions file must not produce the absent-tier definite wording[39m[32m 22[2mms[22m[39m
0016| 
0017| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 6 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0018| 
0019| [41m[1m FAIL [22m[49m evidence/review/repro-r5-astra.test.ts[2m > [22mL-01 window-scoped dropped split record stated as event-date record[2m > [22ma dropped split record dated 2026-03-09 must not prove a record at 2026-03-10
0020| [31m[1mAssertionError[22m: expected '{"id":"F-0001","category":"SPLIT","co…' not to contain 'declares a split at this date, but it…'[39m
0021| 
0022| Expected: [32m"declares a split at this date, but it was dropped"[39m
0023| Received: [31m"{"id":"F-0001","category":"SPLIT","code":"SPLIT_LIKE_JUMP_NO_RECORD","status":"SUSPECTED_ANOMALY","severity":"MEDIUM","symbol":"X","eventDate":"2026-03-10","hypothesis":"X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used.","supportingEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.PRICE_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split."},{"formulaId":"SPLIT.HYPOTHESIS.VOLUME_RATIO","observed":"2","expected":"2","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11}],"explanation":"The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split."}],"counterEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD","observed":"split action record provided but dropped (INVALID_SPLIT_RATIO at row 2)","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split."},{"formulaId":"SPLIT.DROPPED_ROWS","observed":"INVALID_SPLIT_RATIO at row 2","rowRefs":[{"file":"actions:actions.csv","row":2}],"explanation":"1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input."}],"alternatives":["A genuine market price shock can move the price by a split-like ratio.","A currency or unit change in the source data can mimic a split ratio.","A provider basis change (adjusted vs unadjusted history) can mimic a split ratio."],"missingEvidence":["A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at row 2); the record was provided but dropped before the audit, so its ratio is unknown.","1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete."]}"[39m
0024| 
0025| [36m [2m❯[22m evidence/review/repro-r5-astra.test.ts:[2m83:25[22m[39m
0026|     [90m 81|[39m     [90m// The only dropped split record is dated 2026-03-09; existence[39m
0027|     [90m 82|[39m     [90m// at 2026-03-10 must not be stated as provided-but-dropped.[39m
0028|     [90m 83|[39m     expect(allText).not.toContain('declares a split at this date, but …
0029|     [90m   |[39m                         [31m^[39m
0030|     [90m 84|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'provided but dropped'[39m)[33m;[39m
0031|     [90m 85|[39m   })[33m;[39m
0032| 
0033| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/6]⎯[22m[39m
0034| 
0035| [41m[1m FAIL [22m[49m evidence/review/repro-r5-astra.test.ts[2m > [22mL-02 type-reliable but attribution-unreliable cash row proves date cash identity[2m > [22mA: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date
0036| [31m[1mAssertionError[22m: expected 'Every usable cash distribution record…' not to contain 'cash distribution record for 2026-03-…'[39m
0037| 
0038| Expected: [32m"cash distribution record for 2026-03-10 was dropped"[39m
0039| Received: [31m"[7mEvery usable [27mcash distribution record for 2026-03-10 was dropped[7m during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.[27m"[39m
0040| 
0041| [36m [2m❯[22m evidence/review/repro-r5-astra.test.ts:[2m107:36[22m[39m
0042|     [90m105|[39m     const record = finding.supportingEvidence.find((e) => e.formulaId …
0043|     [90m106|[39m     [90m// No row proves cash-type at 2026-03-10 simultaneously.[39m
0044|     [90m107|[39m     expect(record.explanation).not.toContain('cash distribution record…
0045|     [90m   |[39m                                    [31m^[39m
0046|     [90m108|[39m     [34mexpect[39m(record[33m.[39mexplanation)[33m.[39m[34mtoContain[39m([32m'cannot be determined'[39m)[33m;[39m
0047|     [90m109|[39m   })[33m;[39m
0048| 
0049| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/6]⎯[22m[39m
0050| 
0051| [41m[1m FAIL [22m[49m evidence/review/repro-r5-astra.test.ts[2m > [22mL-02 type-reliable but attribution-unreliable cash row proves date cash identity[2m > [22mB: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date
0052| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0053| 
0054| [32m- Expected[39m
0055| [31m+ Received[39m
0056| 
0057| [32m- false[39m
0058| [31m+ true[39m
0059| 
0060| [36m [2m❯[22m evidence/review/repro-r5-astra.test.ts:[2m126:37[22m[39m
0061|     [90m124|[39m     const qualifies = record.explanation.includes('attribution unknown…
0062|     [90m125|[39m       [33m||[39m record[33m.[39mexplanation[33m.[39m[34mincludes[39m([32m'may also'[39m)[33m;[39m
0063|     [90m126|[39m     [34mexpect[39m(citesRow3 [33m&&[39m [33m![39mqualifies)[33m.[39m[34mtoBe[39m([35mfalse[39m)[33m;[39m
0064|     [90m   |[39m                                     [31m^[39m
0065|     [90m127|[39m   })[33m;[39m
0066|     [90m128|[39m })[33m;[39m
0067| 
0068| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/6]⎯[22m[39m
0069| 
0070| [41m[1m FAIL [22m[49m evidence/review/repro-r5-astra.test.ts[2m > [22mL-03 cross-file same row number in mixed coverage wording[2m > [22mrow lists must distinguish files when physical row numbers collide
0071| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0072| 
0073| [32m- Expected[39m
0074| [31m+ Received[39m
0075| 
0076| [32m- true[39m
0077| [31m+ false[39m
0078| 
0079| [36m [2m❯[22m evidence/review/repro-r5-astra.test.ts:[2m170:27[22m[39m
0080|     [90m168|[39m     const mentionsFiles = droppedEvidence.explanation.includes('prices…
0081|     [90m169|[39m       [33m||[39m droppedEvidence[33m.[39mexplanation[33m.[39m[34mincludes[39m([32m'actions:a'[39m)[33m;[39m
0082|     [90m170|[39m     [34mexpect[39m(mentionsFiles)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0083|     [90m   |[39m                           [31m^[39m
0084|     [90m171|[39m   })[33m;[39m
0085|     [90m172|[39m })[33m;[39m
0086| 
0087| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/6]⎯[22m[39m
0088| 
0089| [41m[1m FAIL [22m[49m evidence/review/repro-r5-astra.test.ts[2m > [22mL-04 header rejection combined with row-limit overflow caps count silently[2m > [22mmulti-layer actions beyond the limit must report all encountered records or disclose the cap
0090| [31m[1mAssertionError[22m: expected 10001 to be 10005 // Object.is equality[39m
0091| 
0092| [32m- Expected[39m
````

