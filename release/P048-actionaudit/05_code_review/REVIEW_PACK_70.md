## evidence/review/repro_run_r1.txt (part 2/2)
SHA-256: 06f6553711877c5b726051c4ddc7d81574094cd0a51756176d301b3676de42d2
Bytes: 46769
Lines: 637
Part: 2/2, lines 111-637

````text
0111| [22m[39mR-24 parsed=2 valid=0 issues=["NON_POSITIVE_PRICE@2","NON_POSITIVE_PRICE@2","NON_POSITIVE_PRICE@2","NON_POSITIVE_PRICE@2","NON_POSITIVE_PRICE@2","DUPLICATE_SYMBOL_DATE@3"]
0112| 
0113|  [31m❯[39m evidence/review/repro-r22-r23-r24-input.test.ts [2m([22m[2m3 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[32m 91[2mms[22m[39m
0114|    [31m❯[39m R-22 unmapped optional field is still auto-matched [2m(1)[22m
0115| [31m     [31m×[31m a field the user unmapped contributes no values[39m[32m 28[2mms[22m[39m
0116|    [31m❯[39m R-23 header preview disagrees with the real parser [2m(1)[22m
0117| [31m     [31m×[31m preview keeps a quoted comma header as one column[39m[32m 11[2mms[22m[39m
0118|    [31m❯[39m R-24 invalid first row occupies the dedupe key [2m(1)[22m
0119| [31m     [31m×[31m the valid second row for the same symbol+date survives validation[39m[32m 7[2mms[22m[39m
0120| [90mstdout[2m | evidence/review/repro-decimal-exponent.test.ts[2m > [22m[2mextreme decimal exponent handling[2m > [22m[2mbounds serialized evidence strings for extreme exponents
0121| [22m[39mrows=2 issues=[]
0122| serialized length=1000000
0123| 
0124|  [31m❯[39m evidence/review/repro-decimal-exponent.test.ts [2m([22m[2m1 test[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 824[2mms[22m[39m
0125|    [31m❯[39m extreme decimal exponent handling [2m(1)[22m
0126| [31m     [31m×[31m bounds serialized evidence strings for extreme exponents[39m[33m 818[2mms[22m[39m
0127| [90mstdout[2m | evidence/review/repro-csv-quote-scan.test.ts[2m > [22m[2mphysical line scan vs parser agreement[2m > [22m[2mparses rows whose unquoted symbol contains a quote character
0128| [22m[39mrows=0 issues=["PARSE_STRUCTURE_MISMATCH"]
0129| 
0130|  [31m❯[39m evidence/review/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m | [22m[31m1 failed[39m[2m)[22m[32m 146[2mms[22m[39m
0131|    [31m❯[39m physical line scan vs parser agreement [2m(1)[22m
0132| [31m     [31m×[31m parses rows whose unquoted symbol contains a quote character[39m[32m 119[2mms[22m[39m
0133| [90mstdout[2m | evidence/review/repro-split-rally.test.ts[2m > [22m[2mrecorded split with post-window rally[2m > [22m[2mcontrol: flat post-split prices are CONSISTENT
0134| [22m[39mcontrol conclusion=CONSISTENT
0135| 
0136| [90mstdout[2m | evidence/review/repro-split-rally.test.ts[2m > [22m[2mrecorded split with post-window rally[2m > [22m[2mrally inside the post window is not a confirmed inconsistency
0137| [22m[39mrally conclusion=CONFIRMED_INCONSISTENCY priceRatio=1.818181818181818181818181818 volumeSupported=true
0138| 
0139|  [31m❯[39m evidence/review/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[32m 101[2mms[22m[39m
0140|    [31m❯[39m recorded split with post-window rally [2m(2)[22m
0141|      [32m✓[39m control: flat post-split prices are CONSISTENT[32m 15[2mms[22m[39m
0142| [31m     [31m×[31m rally inside the post window is not a confirmed inconsistency[39m[32m 77[2mms[22m[39m
0143| [90mstdout[2m | evidence/review/repro-distribution-weekend.test.ts[2m > [22m[2mdistribution weekend overlap[2m > [22m[2mdoes not confirm inconsistency when the factor reflects both weekend distributions
0144| [22m[39mexDate=2026-03-07 mObserved=0.95 conclusion=CONFIRMED_INCONSISTENCY
0145| 
0146|  [31m❯[39m evidence/review/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m | [22m[31m1 failed[39m[2m)[22m[32m 37[2mms[22m[39m
0147|    [31m❯[39m distribution weekend overlap [2m(1)[22m
0148| [31m     [31m×[31m does not confirm inconsistency when the factor reflects both weekend distributions[39m[32m 32[2mms[22m[39m
0149| [90mstdout[2m | evidence/review/repro-export-guard.test.ts[2m > [22m[2mcsv formula-lead guard[2m > [22m[2mguards a leading newline before a formula lead
0150| [22m[39mnewline lead -> "\"\n=2+5\""
0151| 
0152| [90mstdout[2m | evidence/review/repro-export-guard.test.ts[2m > [22m[2mcsv formula-lead guard[2m > [22m[2mguards leading vertical-tab / form-feed before a formula lead
0153| [22m[39mlead U+b -> "\u000b=2+5"
0154| 
0155|  [31m❯[39m evidence/review/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m | [22m[31m2 failed[39m[2m)[22m[32m 19[2mms[22m[39m
0156|    [31m❯[39m csv formula-lead guard [2m(3)[22m
0157| [31m     [31m×[31m guards a leading newline before a formula lead[39m[32m 12[2mms[22m[39m
0158| [31m     [31m×[31m guards leading vertical-tab / form-feed before a formula lead[39m[32m 2[2mms[22m[39m
0159|      [32m✓[39m control: known leads stay guarded[32m 1[2mms[22m[39m
0160| [90mstdout[2m | evidence/review/repro-hypothesis-duplicates.test.ts[2m > [22m[2msplit-like hypothesis anchoring[2m > [22m[2memits one hypothesis for one two-day split-like move
0161| [22m[39meventDate=2026-03-09 fromDate=2026-03-06 priceRatio=2 conclusion=SUSPECTED_ANOMALY
0162| 
0163| [90mstdout[2m | evidence/review/repro-hypothesis-duplicates.test.ts[2m > [22m[2msplit-like hypothesis anchoring[2m > [22m[2memits one hypothesis for two consecutive halvings (100 -> 50 -> 25)
0164| [22m[39mhalvings eventDate=2026-03-09 candidate=4:1 priceRatio=4 conclusion=SUSPECTED_ANOMALY
0165| halvings eventDate=2026-03-10 candidate=4:1 priceRatio=4 conclusion=SUSPECTED_ANOMALY
0166| 
0167|  [31m❯[39m evidence/review/repro-hypothesis-duplicates.test.ts [2m([22m[2m2 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[32m 99[2mms[22m[39m
0168|    [31m❯[39m split-like hypothesis anchoring [2m(2)[22m
0169|      [32m✓[39m emits one hypothesis for one two-day split-like move[32m 37[2mms[22m[39m
0170| [31m     [31m×[31m emits one hypothesis for two consecutive halvings (100 -> 50 -> 25)[39m[32m 59[2mms[22m[39m
0171| 
0172| [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 28 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0173| 
0174| [41m[1m FAIL [22m[49m evidence/review/repro-csv-quote-scan.test.ts[2m > [22mphysical line scan vs parser agreement[2m > [22mparses rows whose unquoted symbol contains a quote character
0175| [31m[1mAssertionError[22m: expected [ 'PARSE_STRUCTURE_MISMATCH' ] to not include 'PARSE_STRUCTURE_MISMATCH'[39m
0176| [36m [2m❯[22m evidence/review/repro-csv-quote-scan.test.ts:[2m21:50[22m[39m
0177|     [90m 19|[39m       `rows=${result.rows.length} issues=${JSON.stringify(result.issue…
0178|     [90m 20|[39m     )[33m;[39m
0179|     [90m 21|[39m     expect(result.issues.map((i) => i.code)).not.toContain('PARSE_STRU…
0180|     [90m   |[39m                                                  [31m^[39m
0181|     [90m 22|[39m     [34mexpect[39m(result[33m.[39mrows)[33m.[39m[34mtoHaveLength[39m([34m3[39m)[33m;[39m
0182|     [90m 23|[39m   })[33m;[39m
0183| 
0184| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/28]⎯[22m[39m
0185| 
0186| [41m[1m FAIL [22m[49m evidence/review/repro-decimal-exponent.test.ts[2m > [22mextreme decimal exponent handling[2m > [22mbounds serialized evidence strings for extreme exponents
0187| [31m[1mAssertionError[22m: expected 1000000 to be less than 1000[39m
0188| [36m [2m❯[22m evidence/review/repro-decimal-exponent.test.ts:[2m26:25[22m[39m
0189|     [90m 24|[39m     [35mconst[39m text [33m=[39m [34mdecimalToString[39m(adj[33m![39m)[33m;[39m
0190|     [90m 25|[39m     console[33m.[39m[34mlog[39m([32m`serialized length=[39m[36m${[39mtext[33m.[39mlength[36m}[39m[32m`[39m)[33m;[39m
0191|     [90m 26|[39m     [34mexpect[39m(text[33m.[39mlength)[33m.[39m[34mtoBeLessThan[39m([34m1000[39m)[33m;[39m
0192|     [90m   |[39m                         [31m^[39m
0193|     [90m 27|[39m   })[33m;[39m
0194|     [90m 28|[39m })[33m;[39m
0195| 
0196| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/28]⎯[22m[39m
0197| 
0198| [41m[1m FAIL [22m[49m evidence/review/repro-distribution-weekend.test.ts[2m > [22mdistribution weekend overlap[2m > [22mdoes not confirm inconsistency when the factor reflects both weekend distributions
0199| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' not to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0200| [36m [2m❯[22m evidence/review/repro-distribution-weekend.test.ts:[2m49:36[22m[39m
0201|     [90m 47|[39m       // Spec-correct outcome: the combined multiplier matches, so nei…
0202|     [90m 48|[39m       // check may be CONFIRMED_INCONSISTENCY (Book §11 clean-negative…
0203|     [90m 49|[39m       [34mexpect[39m(check[33m.[39mconclusion)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0204|     [90m   |[39m                                    [31m^[39m
0205|     [90m 50|[39m     }
0206|     [90m 51|[39m   })[33m;[39m
0207| 
0208| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/28]⎯[22m[39m
0209| 
0210| [41m[1m FAIL [22m[49m evidence/review/repro-export-guard.test.ts[2m > [22mcsv formula-lead guard[2m > [22mguards a leading newline before a formula lead
0211| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0212| 
0213| [32m- Expected[39m
0214| [31m+ Received[39m
0215| 
0216| [32m- true[39m
0217| [31m+ false[39m
0218| 
0219| [36m [2m❯[22m evidence/review/repro-export-guard.test.ts:[2m11:58[22m[39m
0220|     [90m  9|[39m     [35mconst[39m out [33m=[39m [34mcsvField[39m([32m'\n=2+5'[39m)[33m;[39m
0221|     [90m 10|[39m     console[33m.[39m[34mlog[39m([32m`newline lead -> [39m[36m${[39m[33mJSON[39m[33m.[39m[34mstringify[39m(out)[36m}[39m[32m`[39m)[33m;[39m
0222|     [90m 11|[39m     [34mexpect[39m(out[33m.[39m[34mstartsWith[39m([32m"\"'"[39m) [33m||[39m out[33m.[39m[34mstartsWith[39m([32m"'"[39m))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0223|     [90m   |[39m                                                          [31m^[39m
0224|     [90m 12|[39m   })[33m;[39m
0225|     [90m 13|[39m
0226| 
0227| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/28]⎯[22m[39m
0228| 
0229| [41m[1m FAIL [22m[49m evidence/review/repro-export-guard.test.ts[2m > [22mcsv formula-lead guard[2m > [22mguards leading vertical-tab / form-feed before a formula lead
0230| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0231| 
0232| [32m- Expected[39m
0233| [31m+ Received[39m
0234| 
0235| [32m- true[39m
0236| [31m+ false[39m
0237| 
0238| [36m [2m❯[22m evidence/review/repro-export-guard.test.ts:[2m18:60[22m[39m
0239|     [90m 16|[39m       [35mconst[39m out [33m=[39m [34mcsvField[39m([32m`[39m[36m${[39mlead[36m}[39m[32m=2+5`[39m)[33m;[39m
0240|     [90m 17|[39m       console.log(`lead U+${lead.charCodeAt(0).toString(16)} -> ${JSON…
0241|     [90m 18|[39m       [34mexpect[39m(out[33m.[39m[34mstartsWith[39m([32m"'"[39m) [33m||[39m out[33m.[39m[34mstartsWith[39m([32m"\"'"[39m))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0242|     [90m   |[39m                                                            [31m^[39m
0243|     [90m 19|[39m     }
0244|     [90m 20|[39m   })[33m;[39m
0245| 
0246| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/28]⎯[22m[39m
0247| 
0248| [41m[1m FAIL [22m[49m evidence/review/repro-hypothesis-duplicates.test.ts[2m > [22msplit-like hypothesis anchoring[2m > [22memits one hypothesis for two consecutive halvings (100 -> 50 -> 25)
0249| [31m[1mAssertionError[22m: expected [ { symbol: 'SYN', …(16) }, …(1) ] to have a length of 1 but got 2[39m
0250| 
0251| [32m- Expected[39m
0252| [31m+ Received[39m
0253| 
0254| [32m- 1[39m
0255| [31m+ 2[39m
0256| 
0257| [36m [2m❯[22m evidence/review/repro-hypothesis-duplicates.test.ts:[2m65:24[22m[39m
0258|     [90m 63|[39m       )[33m;[39m
0259|     [90m 64|[39m     }
0260|     [90m 65|[39m     [34mexpect[39m(hypotheses)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0261|     [90m   |[39m                        [31m^[39m
0262|     [90m 66|[39m   })[33m;[39m
0263|     [90m 67|[39m })[33m;[39m
0264| 
0265| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/28]⎯[22m[39m
0266| 
0267| [41m[1m FAIL [22m[49m evidence/review/repro-r01-r13-r15-splits.test.ts[2m > [22mR-01 adjacent splits contaminate median windows[2m > [22mtwo correct consecutive 2:1 splits produce no confirmed inconsistency
0268| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0269| 
0270| [32m- Expected[39m
0271| [31m+ Received[39m
0272| 
0273| [32m- false[39m
0274| [31m+ true[39m
0275| 
0276| [36m [2m❯[22m evidence/review/repro-r01-r13-r15-splits.test.ts:[2m63:72[22m[39m
0277|     [90m 61|[39m     const splits = report.findings.filter((f) => f.category === 'SPLIT…
0278|     [90m 62|[39m     for (const f of splits) console.log(`R-01 ${f.eventDate} ${f.statu…
0279|     [90m 63|[39m     expect(splits.some((f) => f.status === 'CONFIRMED_INCONSISTENCY'))…
0280|     [90m   |[39m                                                                        [31m^[39m
0281|     [90m 64|[39m   })[33m;[39m
0282|     [90m 65|[39m })[33m;[39m
0283| 
0284| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/28]⎯[22m[39m
0285| 
0286| [41m[1m FAIL [22m[49m evidence/review/repro-r01-r13-r15-splits.test.ts[2m > [22mR-15 non-trading-day split exDate is replaced in the finding[2m > [22mfinding eventDate keeps the declared exDate 2026-03-07
0287| [31m[1mAssertionError[22m: expected '2026-03-09' to be '2026-03-07' // Object.is equality[39m
0288| 
0289| Expected: [32m"2026-03-0[7m7[27m"[39m
0290| Received: [31m"2026-03-0[7m9[27m"[39m
0291| 
0292| [36m [2m❯[22m evidence/review/repro-r01-r13-r15-splits.test.ts:[2m85:34[22m[39m
0293|     [90m 83|[39m     for (const f of splits) console.log(`R-15 eventDate=${f.eventDate}…
0294|     [90m 84|[39m     [34mexpect[39m(splits)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0295|     [90m 85|[39m     [34mexpect[39m(splits[[34m0[39m][33m?.[39meventDate)[33m.[39m[34mtoBe[39m([32m'2026-03-07'[39m)[33m;[39m
0296|     [90m   |[39m                                  [31m^[39m
0297|     [90m 86|[39m   })[33m;[39m
0298|     [90m 87|[39m })[33m;[39m
0299| 
0300| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/28]⎯[22m[39m
0301| 
0302| [41m[1m FAIL [22m[49m evidence/review/repro-r01-r13-r15-splits.test.ts[2m > [22mR-13 UNKNOWN bases drop price row references from split evidence[2m > [22mobserved ratio evidence cites the price rows it was computed from
0303| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0304| 
0305| [32m- Expected[39m
0306| [31m+ Received[39m
0307| 
0308| [32m- true[39m
0309| [31m+ false[39m
0310| 
0311| [36m [2m❯[22m evidence/review/repro-r01-r13-r15-splits.test.ts:[2m109:59[22m[39m
0312|     [90m107|[39m     console.log(`R-13 status=${split?.status} refs=${JSON.stringify(re…
0313|     [90m108|[39m     [34mexpect[39m(split[33m?.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0314|     [90m109|[39m     [34mexpect[39m(refs[33m.[39m[34msome[39m((r) [33m=>[39m r[33m.[39m[34mstartsWith[39m([32m'prices.csv:'[39m)))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0315|     [90m   |[39m                                                           [31m^[39m
0316|     [90m110|[39m   })[33m;[39m
0317|     [90m111|[39m })[33m;[39m
0318| 
0319| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/28]⎯[22m[39m
0320| 
0321| [41m[1m FAIL [22m[49m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22mR-02 split and cash distribution on the same ex-date[2m > [22mcombined split+dividend factor 0.49 is not a confirmed inconsistency
0322| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' not to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0323| [36m [2m❯[22m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts:[2m65:30[22m[39m
0324|     [90m 63|[39m     for (const f of report.findings) console.log(`R-02 ${f.category} $…
0325|     [90m 64|[39m     const dist = report.findings.find((f) => f.category === 'DISTRIBUT…
0326|     [90m 65|[39m     [34mexpect[39m(dist[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0327|     [90m   |[39m                              [31m^[39m
0328|     [90m 66|[39m   })[33m;[39m
0329|     [90m 67|[39m })[33m;[39m
0330| 
0331| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/28]⎯[22m[39m
0332| 
0333| [41m[1m FAIL [22m[49m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22mR-03 two ex-dates reuse one observation interval[2m > [22mtwo weekend distributions of 2 are not both consistent on one 0.98 move
0334| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0335| 
0336| [32m- Expected[39m
0337| [31m+ Received[39m
0338| 
0339| [32m- false[39m
0340| [31m+ true[39m
0341| 
0342| [36m [2m❯[22m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts:[2m88:64[22m[39m
0343|     [90m 86|[39m     // One observed 0.98 interval cannot independently verify two sepa…
0344|     [90m 87|[39m     [90m// distributions of 2 (combined expectation 0.96).[39m
0345|     [90m 88|[39m     expect(checks.every((c) => c.conclusion === 'CONSISTENT')).toBe(fa…
0346|     [90m   |[39m                                                                [31m^[39m
0347|     [90m 89|[39m   })[33m;[39m
0348|     [90m 90|[39m })[33m;[39m
0349| 
0350| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/28]⎯[22m[39m
0351| 
0352| [41m[1m FAIL [22m[49m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22mR-05 same-day distribution with a missing amount[2m > [22mdistribution stays indeterminate when a same-day amount is missing
0353| [31m[1mAssertionError[22m: expected 'CONSISTENT' to be 'INDETERMINATE' // Object.is equality[39m
0354| 
0355| Expected: [32m"INDETERMINATE"[39m
0356| Received: [31m"CONSISTENT"[39m
0357| 
0358| [36m [2m❯[22m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts:[2m112:26[22m[39m
0359|     [90m110|[39m     for (const f of report.findings) console.log(`R-05 ${f.category} $…
0360|     [90m111|[39m     const dist = report.findings.find((f) => f.category === 'DISTRIBUT…
0361|     [90m112|[39m     [34mexpect[39m(dist[33m?.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0362|     [90m   |[39m                          [31m^[39m
0363|     [90m113|[39m   })[33m;[39m
0364|     [90m114|[39m })[33m;[39m
0365| 
0366| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/28]⎯[22m[39m
0367| 
0368| [41m[1m FAIL [22m[49m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22mR-06 INCLUDES_CAPITAL_GAINS source field counted once[2m > [22mcorrect total-once factor 0.958 is consistent
0369| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' to be 'CONSISTENT' // Object.is equality[39m
0370| 
0371| Expected: [32m"CONSISTEN[7mT[27m"[39m
0372| Received: [31m"[7mCONFIRMED_IN[27mCONSISTEN[7mCY[27m"[39m
0373| 
0374| [36m [2m❯[22m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts:[2m130:31[22m[39m
0375|     [90m128|[39m     const [check] = checkDistributionEvents(prices.rows, actions.rows,…
0376|     [90m129|[39m     console.log(`R-06a mObserved=${check?.mObserved?.toString()} concl…
0377|     [90m130|[39m     [34mexpect[39m(check[33m?.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0378|     [90m   |[39m                               [31m^[39m
0379|     [90m131|[39m   })[33m;[39m
0380|     [90m132|[39m
0381| 
0382| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/28]⎯[22m[39m
0383| 
0384| [41m[1m FAIL [22m[49m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22mR-06 INCLUDES_CAPITAL_GAINS source field counted once[2m > [22mdouble-counted factor 0.928 is a confirmed double count
0385| [31m[1mAssertionError[22m: expected 'CONSISTENT' to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0386| 
0387| Expected: [32m"[7mCONFIRMED_IN[27mCONSISTEN[7mCY[27m"[39m
0388| Received: [31m"CONSISTEN[7mT[27m"[39m
0389| 
0390| [36m [2m❯[22m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts:[2m140:31[22m[39m
0391|     [90m138|[39m     const [check] = checkDistributionEvents(prices.rows, actions.rows,…
0392|     [90m139|[39m     console.log(`R-06b mObserved=${check?.mObserved?.toString()} concl…
0393|     [90m140|[39m     [34mexpect[39m(check[33m?.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0394|     [90m   |[39m                               [31m^[39m
0395|     [90m141|[39m     [34mexpect[39m(check[33m?.[39mcode)[33m.[39m[34mtoBe[39m([32m'CAPITAL_GAIN_DOUBLE_COUNT'[39m)[33m;[39m
0396|     [90m142|[39m   })[33m;[39m
0397| 
0398| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/28]⎯[22m[39m
0399| 
0400| [41m[1m FAIL [22m[49m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22mR-09 UNKNOWN price basis still yields distribution CONSISTENT[2m > [22munknown price basis keeps the distribution conclusion conditional
0401| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0402| [36m [2m❯[22m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts:[2m158:35[22m[39m
0403|     [90m156|[39m     })[33m;[39m
0404|     [90m157|[39m     console[33m.[39m[34mlog[39m([32m`R-09 conclusion=[39m[36m${[39mcheck[33m?.[39mconclusion[36m}[39m[32m`[39m)[33m;[39m
0405|     [90m158|[39m     [34mexpect[39m(check[33m?.[39mconclusion)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0406|     [90m   |[39m                                   [31m^[39m
0407|     [90m159|[39m   })[33m;[39m
0408|     [90m160|[39m })[33m;[39m
0409| 
0410| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/28]⎯[22m[39m
0411| 
0412| [41m[1m FAIL [22m[49m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts[2m > [22mR-16 cumulative theoretical chain restarts after a gap[2m > [22ma broken cumulative chain stays uncomputable
0413| [31m[1mAssertionError[22m: expected 0.98 to be undefined[39m
0414| 
0415| [32m- Expected:[39m
0416| undefined
0417| 
0418| [31m+ Received:[39m
0419| Decimal {
0420|   "constructor": [Function Decimal],
0421|   "d": [
0422|     9800000,
0423|   ],
0424|   "e": -1,
0425|   "s": 1,
0426| }
0427| 
0428| [36m [2m❯[22m evidence/review/repro-r02-r03-r05-r06-distributions.test.ts:[2m179:52[22m[39m
0429|     [90m177|[39m       + `cumulativeTheoretical=${total?.cumulativeTheoreticalMultiplie…
0430|     [90m178|[39m     )[33m;[39m
0431|     [90m179|[39m     [34mexpect[39m(total[33m?.[39mcumulativeTheoreticalMultiplier)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0432|     [90m   |[39m                                                    [31m^[39m
0433|     [90m180|[39m   })[33m;[39m
0434|     [90m181|[39m })[33m;[39m
0435| 
0436| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/28]⎯[22m[39m
0437| 
0438| [41m[1m FAIL [22m[49m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts[2m > [22mR-04 missing session label row is dropped before session check[2m > [22msession is not consistent when a same-day bar has no label
0439| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0440| [36m [2m❯[22m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts:[2m60:33[22m[39m
0441|     [90m 58|[39m     for (const f of report.findings) console.log(`R-04 ${f.category} $…
0442|     [90m 59|[39m     const session = report.findings.find((f) => f.category === 'SESSIO…
0443|     [90m 60|[39m     [34mexpect[39m(session[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0444|     [90m   |[39m                                 [31m^[39m
0445|     [90m 61|[39m   })[33m;[39m
0446|     [90m 62|[39m })[33m;[39m
0447| 
0448| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/28]⎯[22m[39m
0449| 
0450| [41m[1m FAIL [22m[49m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts[2m > [22mR-08 UNKNOWN price/volume bases still yield session CONSISTENT[2m > [22mdefault UNKNOWN config keeps the session conclusion conditional
0451| [31m[1mAssertionError[22m: expected 'CONSISTENT' not to be 'CONSISTENT' // Object.is equality[39m
0452| [36m [2m❯[22m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts:[2m77:33[22m[39m
0453|     [90m 75|[39m     const session = report.findings.find((f) => f.category === 'SESSIO…
0454|     [90m 76|[39m     console[33m.[39m[34mlog[39m([32m`R-08 session=[39m[36m${[39msession[33m?.[39mstatus[36m}[39m[32m`[39m)[33m;[39m
0455|     [90m 77|[39m     [34mexpect[39m(session[33m?.[39mstatus)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0456|     [90m   |[39m                                 [31m^[39m
0457|     [90m 78|[39m   })[33m;[39m
0458|     [90m 79|[39m })[33m;[39m
0459| 
0460| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[18/28]⎯[22m[39m
0461| 
0462| [41m[1m FAIL [22m[49m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts[2m > [22mR-10 sub-millisecond timestamps lose ordering precision[2m > [22mearlier sub-ms bar provides the open
0463| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' to be 'CONSISTENT' // Object.is equality[39m
0464| 
0465| Expected: [32m"CONSISTEN[7mT[27m"[39m
0466| Received: [31m"[7mCONFIRMED_IN[27mCONSISTEN[7mCY[27m"[39m
0467| 
0468| [36m [2m❯[22m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts:[2m99:31[22m[39m
0469|     [90m 97|[39m       [33m+[39m [32m`close=[39m[36m${[39mcheck[33m?.[39mregularOnly[33m?.[39mclose[33m.[39m[34mtoString[39m()[36m}[39m[32m`[39m[33m,[39m
0470|     [90m 98|[39m     )[33m;[39m
0471|     [90m 99|[39m     [34mexpect[39m(check[33m?.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0472|     [90m   |[39m                               [31m^[39m
0473|     [90m100|[39m   })[33m;[39m
0474|     [90m101|[39m })[33m;[39m
0475| 
0476| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[19/28]⎯[22m[39m
0477| 
0478| [41m[1m FAIL [22m[49m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts[2m > [22mR-17 session evidence text contradicts the comparison result[2m > [22mall-aggregate evidence does not claim regular differs when both match
0479| [31m[1mAssertionError[22m: expected 'The all-session aggregation matches t…' not to contain 'regular-only aggregation differs'[39m
0480| 
0481| Expected: [32m"regular-only aggregation differs"[39m
0482| Received: [31m"[7mThe all-session aggregation matches the daily bar, while the [27mregular-only aggregation differs[7m.[27m"[39m
0483| 
0484| [36m [2m❯[22m evidence/review/repro-r04-r08-r10-r17-sessions.test.ts:[2m120:34[22m[39m
0485|     [90m118|[39m     )[33m;[39m
0486|     [90m119|[39m     [34mexpect[39m(check[33m?.[39mconclusion)[33m.[39m[34mtoBe[39m([32m'CONSISTENT'[39m)[33m;[39m
0487|     [90m120|[39m     expect(all?.explanation).not.toContain('regular-only aggregation d…
0488|     [90m   |[39m                                  [31m^[39m
0489|     [90m121|[39m   })[33m;[39m
0490|     [90m122|[39m })[33m;[39m
0491| 
0492| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[20/28]⎯[22m[39m
0493| 
0494| [41m[1m FAIL [22m[49m evidence/review/repro-r11-r12-r14-traceability.test.ts[2m > [22mR-11 identical file names make RowRefs ambiguous[2m > [22mevery row ref resolves to exactly one manifest hash
0495| [31m[1mAssertionError[22m: expected 1 to be 2 // Object.is equality[39m
0496| 
0497| [32m- Expected[39m
0498| [31m+ Received[39m
0499| 
0500| [32m- 2[39m
0501| [31m+ 1[39m
0502| 
0503| [36m [2m❯[22m evidence/review/repro-r11-r12-r14-traceability.test.ts:[2m67:33[22m[39m
0504|     [90m 65|[39m     console[33m.[39m[34mlog[39m([32m`R-11 refs=[39m[36m${[39m[33mJSON[39m[33m.[39m[34mstringify[39m(refs)[36m}[39m[32m`[39m)[33m;[39m
0505|     [90m 66|[39m     [35mconst[39m names [33m=[39m report[33m.[39minputManifest[33m.[39m[34mmap[39m((m) [33m=>[39m m[33m.[39mfileName)[33m;[39m
0506|     [90m 67|[39m     [34mexpect[39m([35mnew[39m [33mSet[39m(names)[33m.[39msize)[33m.[39m[34mtoBe[39m(names[33m.[39mlength)[33m;[39m
0507|     [90m   |[39m                                 [31m^[39m
0508|     [90m 68|[39m   })[33m;[39m
0509|     [90m 69|[39m })[33m;[39m
0510| 
0511| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[21/28]⎯[22m[39m
0512| 
0513| [41m[1m FAIL [22m[49m evidence/review/repro-r11-r12-r14-traceability.test.ts[2m > [22mR-12 session finding omits daily and unknown-bar row refs[2m > [22mindeterminate session evidence cites the daily row and the unknown bar
0514| [31m[1mAssertionError[22m: expected [ 'intraday.csv:2', 'intraday.csv:2' ] to include 'prices.csv:2'[39m
0515| [36m [2m❯[22m evidence/review/repro-r11-r12-r14-traceability.test.ts:[2m91:18[22m[39m
0516|     [90m 89|[39m     console.log(`R-12 status=${session?.status} refs=${JSON.stringify(…
0517|     [90m 90|[39m     [34mexpect[39m(session[33m?.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0518|     [90m 91|[39m     [34mexpect[39m(refs)[33m.[39m[34mtoContain[39m([32m'prices.csv:2'[39m)[33m;[39m
0519|     [90m   |[39m                  [31m^[39m
0520|     [90m 92|[39m     [34mexpect[39m(refs)[33m.[39m[34mtoContain[39m([32m'intraday.csv:3'[39m)[33m;[39m
0521|     [90m 93|[39m   })[33m;[39m
0522| 
0523| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[22/28]⎯[22m[39m
0524| 
0525| [41m[1m FAIL [22m[49m evidence/review/repro-r11-r12-r14-traceability.test.ts[2m > [22mR-14 input-insufficiency errors become confirmed inconsistencies[2m > [22ma missing session label alone does not confirm an inconsistency
0526| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0527| 
0528| [32m- Expected[39m
0529| [31m+ Received[39m
0530| 
0531| [32m- true[39m
0532| [31m+ false[39m
0533| 
0534| [36m [2m❯[22m evidence/review/repro-r11-r12-r14-traceability.test.ts:[2m114:77[22m[39m
0535|     [90m112|[39m     const validation = report.findings.filter((f) => f.category === 'V…
0536|     [90m113|[39m     for (const f of validation) console.log(`R-14 ${f.code} ${f.status…
0537|     [90m114|[39m     expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTEN…
0538|     [90m   |[39m                                                                             [31m^[39m
0539|     [90m115|[39m   })[33m;[39m
0540|     [90m116|[39m
0541| 
0542| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[23/28]⎯[22m[39m
0543| 
0544| [41m[1m FAIL [22m[49m evidence/review/repro-r11-r12-r14-traceability.test.ts[2m > [22mR-14 input-insufficiency errors become confirmed inconsistencies[2m > [22man oversized-file error is indeterminate, not a formula violation
0545| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' to be 'INDETERMINATE' // Object.is equality[39m
0546| 
0547| Expected: [32m"INDETERMINATE"[39m
0548| Received: [31m"CONFIRMED_INCONSISTENCY"[39m
0549| 
0550| [36m [2m❯[22m evidence/review/repro-r11-r12-r14-traceability.test.ts:[2m123:31[22m[39m
0551|     [90m121|[39m     )[33m;[39m
0552|     [90m122|[39m     console[33m.[39m[34mlog[39m([32m`R-14 FILE_TOO_LARGE status=[39m[36m${[39mdrafts[[34m0[39m][33m?.[39mstatus[36m}[39m[32m`[39m)[33m;[39m
0553|     [90m123|[39m     [34mexpect[39m(drafts[[34m0[39m][33m?.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0554|     [90m   |[39m                               [31m^[39m
0555|     [90m124|[39m   })[33m;[39m
0556|     [90m125|[39m })[33m;[39m
0557| 
0558| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[24/28]⎯[22m[39m
0559| 
0560| [41m[1m FAIL [22m[49m evidence/review/repro-r22-r23-r24-input.test.ts[2m > [22mR-22 unmapped optional field is still auto-matched[2m > [22ma field the user unmapped contributes no values
0561| [31m[1mAssertionError[22m: expected 98 to be undefined[39m
0562| 
0563| [32m- Expected:[39m
0564| undefined
0565| 
0566| [31m+ Received:[39m
0567| Decimal {
0568|   "constructor": [Function Decimal],
0569|   "d": [
0570|     98,
0571|   ],
0572|   "e": 1,
0573|   "s": 1,
0574| }
0575| 
0576| [36m [2m❯[22m evidence/review/repro-r22-r23-r24-input.test.ts:[2m25:38[22m[39m
0577|     [90m 23|[39m       [33m+[39m [32m`issues=[39m[36m${[39m[33mJSON[39m[33m.[39m[34mstringify[39m(result[33m.[39missues[33m.[39m[34mmap[39m((i) [33m=>[39m i[33m.[39mcode))[36m}[39m[32m`[39m[33m,[39m
0578|     [90m 24|[39m     )[33m;[39m
0579|     [90m 25|[39m     [34mexpect[39m(result[33m.[39mrows[[34m0[39m][33m?.[39madjClose)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0580|     [90m   |[39m                                      [31m^[39m
0581|     [90m 26|[39m   })[33m;[39m
0582|     [90m 27|[39m })[33m;[39m
0583| 
0584| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[25/28]⎯[22m[39m
0585| 
0586| [41m[1m FAIL [22m[49m evidence/review/repro-r22-r23-r24-input.test.ts[2m > [22mR-23 header preview disagrees with the real parser[2m > [22mpreview keeps a quoted comma header as one column
0587| [31m[1mAssertionError[22m: expected [ 'symbol', 'date', 'open', …(5) ] to include 'Closing, Price'[39m
0588| [36m [2m❯[22m evidence/review/repro-r22-r23-r24-input.test.ts:[2m38:21[22m[39m
0589|     [90m 36|[39m     const parsed = parsePricesCsv(text, 'prices.csv', { mapping: { clo…
0590|     [90m 37|[39m     console.log(`R-23 preview=${JSON.stringify(preview)} parserHeader=…
0591|     [90m 38|[39m     [34mexpect[39m(preview)[33m.[39m[34mtoContain[39m([32m'Closing, Price'[39m)[33m;[39m
0592|     [90m   |[39m                     [31m^[39m
0593|     [90m 39|[39m   })[33m;[39m
0594|     [90m 40|[39m })[33m;[39m
0595| 
0596| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[26/28]⎯[22m[39m
0597| 
0598| [41m[1m FAIL [22m[49m evidence/review/repro-r22-r23-r24-input.test.ts[2m > [22mR-24 invalid first row occupies the dedupe key[2m > [22mthe valid second row for the same symbol+date survives validation
0599| [31m[1mAssertionError[22m: expected [] to have a length of 1 but got +0[39m
0600| 
0601| [32m- Expected[39m
0602| [31m+ Received[39m
0603| 
0604| [32m- 1[39m
0605| [31m+ 0[39m
0606| 
0607| [36m [2m❯[22m evidence/review/repro-r22-r23-r24-input.test.ts:[2m54:28[22m[39m
0608|     [90m 52|[39m       + `issues=${JSON.stringify(validated.issues.map((i) => `${i.code…
0609|     [90m 53|[39m     )[33m;[39m
0610|     [90m 54|[39m     [34mexpect[39m(validated[33m.[39mrows)[33m.[39m[34mtoHaveLength[39m([34m1[39m)[33m;[39m
0611|     [90m   |[39m                            [31m^[39m
0612|     [90m 55|[39m   })[33m;[39m
0613|     [90m 56|[39m })[33m;[39m
0614| 
0615| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[27/28]⎯[22m[39m
0616| 
0617| [41m[1m FAIL [22m[49m evidence/review/repro-split-rally.test.ts[2m > [22mrecorded split with post-window rally[2m > [22mrally inside the post window is not a confirmed inconsistency
0618| [31m[1mAssertionError[22m: expected 'CONFIRMED_INCONSISTENCY' not to be 'CONFIRMED_INCONSISTENCY' // Object.is equality[39m
0619| [36m [2m❯[22m evidence/review/repro-split-rally.test.ts:[2m51:35[22m[39m
0620|     [90m 49|[39m     )[33m;[39m
0621|     [90m 50|[39m     [34mexpect[39m(check[33m?.[39mvolume[33m.[39msupported)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0622|     [90m 51|[39m     [34mexpect[39m(check[33m?.[39mconclusion)[33m.[39mnot[33m.[39m[34mtoBe[39m([32m'CONFIRMED_INCONSISTENCY'[39m)[33m;[39m
0623|     [90m   |[39m                                   [31m^[39m
0624|     [90m 52|[39m   })[33m;[39m
0625|     [90m 53|[39m })[33m;[39m
0626| 
0627| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[28/28]⎯[22m[39m
0628| 
0629| 
0630| [2m Test Files [22m [1m[31m11 failed[39m[22m[90m (11)[39m
0631| [2m      Tests [22m [1m[31m28 failed[39m[22m[2m | [22m[1m[32m3 passed[39m[22m[90m (31)[39m
0632| [2m   Start at [22m 02:58:46
0633| [2m   Duration [22m 5.47s[2m (tests 38%, transform 33%, import 23%, worker 5%)[22m
0634| 
0635| [2m    Isolate [22m [33m11 workers spawned[39m[2m · ~806ms startup each (spawn + environment, per file)[22m
0636| [2m            [22m [2mat least ~2.15s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0637| 
````

## evidence/review/vitest.r11.config.ts
SHA-256: 161175d8a90a5ee62656d61c26007bd60af37512878babc3f24089764b5dfb5d
Bytes: 107
Lines: 1

````text
0001| export default {test:{include:['evidence/review/r11.test.ts','tests/unit/repro-r10-coordinator.test.ts']}}
````

## evidence/review/vitest.r12.config.ts
SHA-256: 8f4c3a127bc70bb77ad7d409ed8f53f2dcc4441e3cc36a519a40bf18acc1627a
Bytes: 64
Lines: 1

````text
0001| export default {test:{include:['evidence/review/r12.test.ts']}}
````

## evidence/review/vitest.r13.config.ts
SHA-256: 5c265613537ce5eff9c6b67e840eea64a79e46d81b0ead4d71ed7513df20a839
Bytes: 64
Lines: 1

````text
0001| export default {test:{include:['evidence/review/r13.test.ts']}}
````

## evidence/review/vitest.repro-r11.config.ts
SHA-256: 2ce982e94217c18db05d3ea17b875a706ed0d1701e4412361168becf8a892a33
Bytes: 82
Lines: 1

````text
0001| export default {test:{include:['evidence/review/repro-r11-coordinator.test.ts']}}
````

## evidence/review/vitest.repro-r12.config.ts
SHA-256: 15576b48fb1d7c5ab8af2c40c718c53cd1e9764bc2dd8cde3a52fa64677e5f64
Bytes: 160
Lines: 7

````text
0001| import { defineConfig } from 'vitest/config';
0002| 
0003| export default defineConfig({
0004|   test: {
0005|     include: ['evidence/review/repro-r12-coordinator.test.ts'],
0006|   },
0007| });
````

## evidence/review/vitest.repro-r13.config.ts
SHA-256: 27c3c3b314297e2a81b5c595f969b2a598cf23b699a1f061f4fb6b2a3b7c5a20
Bytes: 160
Lines: 7

````text
0001| import { defineConfig } from 'vitest/config';
0002| 
0003| export default defineConfig({
0004|   test: {
0005|     include: ['evidence/review/repro-r13-coordinator.test.ts'],
0006|   },
0007| });
````

## evidence/review/vitest.repro-r14.config.ts
SHA-256: 069ca7d0c6b870584966b99c68c3659743eab251575f3b7b9a4830f096356a66
Bytes: 160
Lines: 7

````text
0001| import { defineConfig } from 'vitest/config';
0002| 
0003| export default defineConfig({
0004|   test: {
0005|     include: ['evidence/review/repro-r14-coordinator.test.ts'],
0006|   },
0007| });
````

## evidence/screenshots/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## evidence/screenshots/FIX2-11-demo-race.png
SHA-256: f75abe3828661e5758f778f99cbcf62f1f65a6e35abca0e79453edb1e185adc0
Bytes: 151386
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/FIX2-12-findings-count.png
SHA-256: 29cd994c862303e513d65da90ee5ec9b8a30a4e558312abb6c390e92c55cc475
Bytes: 664364
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T010-01-import.png
SHA-256: 0965474b4ed053540a8a351951035c570f576a2a259e88e945e827aeee26f852
Bytes: 106502
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T010-02-profile.png
SHA-256: 1076ea2b397c9c87ea15f6c0fc532ecd1ba08442ce26d236b90338eb05b01c2f
Bytes: 121871
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T010-03-results.png
SHA-256: 0e9a7ef7aeccf38eac8313ae35f2d848d1f161fbd0777ead8c92dd3144259c27
Bytes: 451994
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T010-04-finding-detail.png
SHA-256: 55dfe5e7ce71e2ae62a912b37e4cc292cdfae284bbb04f0debd06956730b576d
Bytes: 194026
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T010-05-timeline.png
SHA-256: b8c6d7574e177a9f36e506487e10f7f5356eeb76b6bef80a83bafd2f6f21af9f
Bytes: 79657
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T011-01-inspector.png
SHA-256: 8aa50d0a07f20a5b4ff88c471e7a1c59ada69b82506172cbe210268573921097
Bytes: 114114
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T011-02-export.png
SHA-256: 4ee9c3f2da348ba4931861829af2c04c10261d1eadf5c0221d9461ee2b662a88
Bytes: 59306
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T011-03-timeline.png
SHA-256: c0b7220fe47d9ff2ac2e198d4b16f3c1afaa2b26ab6b93ddd5d28a1bed1dbc77
Bytes: 89045
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-01-aa01-split-consistent.png
SHA-256: 01106e3c2b2865d8524617c100513c8261069b36e93150b787814d607f11da14
Bytes: 405731
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-02-aa07-three-csv-session.png
SHA-256: 2426862c1fd5e5f3a81dcc233a46bf4bcd97aa357aa251794eb768485bed2102
Bytes: 434920
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-03a-aa05-unknown-indeterminate.png
SHA-256: 14d536ebb6bd0569783fcd22ad4bf9eb917e1ce62693c39620aad2af434249e3
Bytes: 426984
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-03b-aa05-ordinary-consistent.png
SHA-256: 208bc8cf272487fec9d6eaa1b207c2575638c95efd6191d3a005cea45a7d722a
Bytes: 420161
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-04a-progress.png
SHA-256: 8c3ebbeb09394d06ec71bff89320d9481625c2b8574cf24ace4386df8faa98ec
Bytes: 54056
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-04b-progress-done.png
SHA-256: b925f8971edeb7b12e0e49698e7e0f4cd9e4f343622244fc42f4c4b33a1dfa2e
Bytes: 309276
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-05-evidence-inspector.png
SHA-256: 30c96bfc7d5b87ff736c959e2355c20f287d133c7c7db7c7784e990d651e176f
Bytes: 406100
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-06-exports.png
SHA-256: 010ed8f7264d792249764ba1c81a68ee96d6403890ecb16e413504236128333a
Bytes: 408087
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-07-rerun-latest-wins.png
SHA-256: c4d954b87b303f8143c174610f9dd3d7f8b5c8e2f5136a87b30d5279776a6cf0
Bytes: 419757
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-08-aa08-session-indeterminate.png
SHA-256: 7d65869f4c578e29e020c728527c12eb1fd7ee0cc493bbcea128fdf26876ef1d
Bytes: 420297
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-perf-250000-intraday.png
SHA-256: ae75bc1a70d00db68859e7cf5cac4a8e0a2cbb0d977d77de215ec31c024cebb2
Bytes: 565439
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-perf-50000-daily.png
SHA-256: ef25efe5cfe2d6324605892b8a60bd48d04623de6e15374563872c287f32eff9
Bytes: 310766
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-privacy-network.png
SHA-256: 38a35c5a43947d8dc7421231d4d70cacd5c45feebf2783b40f45da22dc265f60
Bytes: 436619
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T012-privacy-storage.png
SHA-256: d4d54cc7b7ebe9ba06553016f08ac2952ee171deefcda52baec00045a4783815
Bytes: 405737
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T013-09-cancel-rerun-last-wins.png
SHA-256: 841c5da11fd370c05f4442c0597cc28e4798e5f50e602bb589379073567c278d
Bytes: 429750
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/screenshots/T013-10-import-race-manifest.png
SHA-256: 1b7523badeb2e78b0ed2f479e709e204e5c8ac313e8d1ee955d641889b0153a6
Bytes: 437630
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

## evidence/test_logs/FIX-1-gates.txt
SHA-256: acd1cbafe91a46f4b1f4016c06402684c1b36ec4fcaec7bea754c85ab6007617
Bytes: 1262
Lines: 27

````text
0001| FIX-1 gates 2026-12-13T03:15:40Z
0002| == repro fix-1 subset ==
0003| [2m   Duration [22m 4.73s[2m (tests 47%, import 35%, transform 11%, worker 6%, environment 1%)[22m
0004| 
0005| [2m    Isolate [22m [33m5 workers spawned[39m[2m · ~1.20s startup each (spawn + environment, per file)[22m
0006| [2m            [22m [2mat least ~802ms faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0007| 
0008| repro exit: 1 (R-06/R-08/R-09/R-10/R-13/R-15/R-17 belong to later fix groups and remain red)
0009| == typecheck ==
0010| 
0011| > actionaudit@0.1.0 typecheck
0012| > tsc --noEmit
0013| 
0014| typecheck exit: 0
0015| == unit ==
0016| [2m   Duration [22m 19.17s[2m (tests 82%, import 12%, transform 4%, worker 2%)[22m
0017| 
0018| [2m    Isolate [22m [33m14 workers spawned[39m[2m · ~1.25s startup each (spawn + environment, per file)[22m
0019| [2m            [22m [2mat least ~4.60s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0020| 
0021| == build ==
0022| dist/index.html                         0.40 kB │ gzip:   0.26 kB
0023| dist/assets/audit.worker-YvSBKJLv.js  108.70 kB
0024| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:   2.28 kB
0025| dist/assets/index-Da8qccpw.js         315.61 kB │ gzip: 102.84 kB
0026| ✓ built in 11.20s
0027| build exit: 0
````

## evidence/test_logs/FIX-2-gates.txt
SHA-256: cddae5c5eda3cd7418cf0c231138a883feb200cb7f5e64d7faa4f25704f26056
Bytes: 693
Lines: 19

````text
0001| FIX-2 gates 2026-12-13T03:21:20Z
0002| == typecheck ==
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| typecheck exit: 0
0008| == unit ==
0009| [2m   Start at [22m 03:22:56
0010| [2m   Duration [22m 45.04s[2m (tests 64%, import 16%, transform 16%, worker 4%)[22m
0011| 
0012| [2m    Isolate [22m [33m14 workers spawned[39m[2m · ~3.36s startup each (spawn + environment, per file)[22m
0013| [2m            [22m [2mat least ~12.30s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0014| 
0015| == build ==
0016| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:   2.28 kB
0017| dist/assets/index-BYTQjCcX.js         315.94 kB │ gzip: 102.99 kB
0018| ✓ built in 21.98s
0019| build exit: 0
````

## evidence/test_logs/FIX-3-gates.txt
SHA-256: 91807484400544d4043841a1fac0478e834273ea32330565a4262f2633d37885
Bytes: 1649
Lines: 28

````text
0001| FIX-3 gates 2026-12-13T03:42:27Z
0002| == typecheck ==
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| npm notice
0008| npm notice New major version of npm available! 10.9.4 -> 12.2.3
0009| npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
0010| npm notice To update run: npm install -g npm@12.2.3
0011| npm notice
0012| typecheck exit: 0
0013| == unit ==
0014| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0015| [41m[1m FAIL [22m[49m tests/unit/validate.test.ts[2m > [22mvalidateIntradayRows[2m > [22mrejects more than 250,000 intraday rows
0016| [2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m13 passed[39m[22m[90m (14)[39m
0017| [2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m181 passed[39m[22m[90m (182)[39m
0018| note: sole failure is the 250k-row TestTimeoutError under VM load (baseline flake, review report section 1); passes with --testTimeout=60000
0019| == repro fix-3 subset ==
0020| [31m     [31m×[31m bounds serialized evidence strings for extreme exponents[39m[32m 88[2mms[22m[39m
0021| [31m     [31m×[31m a field the user unmapped contributes no values[39m[32m 79[2mms[22m[39m
0022| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 2 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0023| [2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m22 passed[39m[22m[90m (24)[39m
0024| note: 2 reds are the documented ruling divergences (R-22 '' sentinel setup, C-03 parse rejection); migrated in fix-5 with ruling-conformant setups, assertions kept/strengthened
0025| == build ==
0026| dist/assets/index-Ba5T-Ff1.js         316.61 kB │ gzip: 103.30 kB
0027| ✓ built in 11.19s
0028| build exit: 0
````

## evidence/test_logs/FIX-4-gates.txt
SHA-256: 159593d1335f39f9b402703248e87d205e8a87dddb50599b40b8f79c564865f3
Bytes: 1825
Lines: 42

````text
0001| FIX-4 gates 2026-12-13T03:46:13Z
0002| == typecheck ==
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| typecheck exit: 0
0008| == unit ==
0009| [2m Test Files [22m [1m[32m14 passed[39m[22m[90m (14)[39m
0010| [2m      Tests [22m [1m[32m182 passed[39m[22m[90m (182)[39m
0011| == build ==
0012| dist/assets/index-awaHIyK9.js         317.36 kB │ gzip: 103.58 kB
0013| ✓ built in 4.83s
0014| build exit: 0
0015| == verify:fixtures ==
0016| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0017| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0018| verify:fixtures OK (all checks passed)
0019| verify exit: 0
0020| == e2e ==
0021|       81 |   );
0022|       82 |   expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
0023|     > 83 |     .toBeLessThanOrEqual(limitMs);
0024|          |      ^
0025|       84 | }
0026|       85 |
0027|       86 | test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
0028|         at perfGate (/home/hatch/workspace/p048-establishment-fix/tests/privacy/perf.spec.ts:83:6)
0029|         at /home/hatch/workspace/p048-establishment-fix/tests/privacy/perf.spec.ts:97:3
0030| 
0031|     Error Context: test-results/privacy-perf-perf-250-000-intraday-rows-audit-within-8s/error-context.md
0032| 
0033|   1 failed
0034|     tests/privacy/perf.spec.ts:94:1 › perf: 250,000 intraday rows audit within 8s ──────────────────
0035|   14 passed (1.7m)
0036| e2e exit: 0
0037| 
0038| == perf gate analysis ==
0039| E2E: 14 passed, 1 failed (perf 250k intraday min-of-3 9452-10561ms vs 8000ms limit, loadavg 13-14).
0040| Node bench of parse+validate+audit on the same dataset: parseIntraday=3482ms validate=349ms audit=1239ms total=5128ms (load 10).
0041| T012 baseline (BUILD_LOG): 250k attempts 12802/5503/8574 at loadavg 7-8.6, worker compute 4.3-4.6s.
0042| Conclusion: environmental load, not a regression; final gates in fix-5 re-run E2E and disclose attempts/load.
````

## evidence/test_logs/FIX-5-gates.txt
SHA-256: 32eec81505b479bc4237595d52d14a5f934e5ed6b9cada93ab81a43001b52b38
Bytes: 1435
Lines: 33

````text
0001| FIX-5 gates 2026-12-13T04:09:09Z loadavg 2.11 5.90 6.85
0002| == typecheck ==
0003| 
0004| > actionaudit@0.1.0 typecheck
0005| > tsc --noEmit
0006| 
0007| typecheck exit: 0
0008| == unit ==
0009| [2m Test Files [22m [1m[32m26 passed[39m[22m[90m (26)[39m
0010| [2m      Tests [22m [1m[32m224 passed[39m[22m[90m (224)[39m
0011| == build ==
0012| dist/assets/index-D7hQkSGj.js         298.34 kB │ gzip: 96.91 kB
0013| ✓ built in 7.17s
0014| build exit: 0
0015| == verify:fixtures ==
0016| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0017| verify:fixtures OK (all checks passed)
0018| verify exit: 0
0019| == privacy ==
0020| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0021| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0022| verify-privacy OK (no storage/telemetry literals)
0023| privacy exit: 0
0024| == e2e ==
0025|   ✓  11 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.8s)
0026|   ✓  12 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (2.3s)
0027|   ✓  13 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (5.9s)
0028|   ✓  14 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (21.7s)
0029|   ✓  15 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.8s)
0030|   ✓  16 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (225ms)
0031| 
0032|   16 passed (1.0m)
0033| e2e exit: 0
````

## evidence/test_logs/FIX10-1-gates.txt
SHA-256: 73c56f3d2ebbc9a6c4b7febef2060a9684b1007d99e11f861986b832f378db25
Bytes: 24721
Lines: 356

````text
0001| == repro-r10 (fix10-1) ==
0002| 
0003| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-fix10[39m
0004| 
0005|  [31m❯[39m evidence/review/repro-r10-coordinator.test.ts [2m([22m[2m15 tests[22m[2m | [22m[31m6 failed[39m[2m)[22m[32m 162[2mms[22m[39m
0006|    [31m❯[39m R10 coordinator repro: candidate defects (failure = defect reproduced) [2m(9)[22m
0007|      [32m✓[39m E-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop[32m 41[2mms[22m[39m
0008|      [32m✓[39m E-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop[32m 16[2mms[22m[39m
0009|      [32m✓[39m E-02 a joint finding names the sibling unknown category instead of claiming completeness[32m 7[2mms[22m[39m
0010| [31m     [31m×[31m E-03 a displayed joint per-event multiplier discloses the common-basis assumption[39m[32m 10[2mms[22m[39m
0011| [31m     [31m×[31m E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption[39m[32m 2[2mms[22m[39m
0012| [31m     [31m×[31m E-04 a declared currency conflict identifies the conflicting rows[39m[32m 5[2mms[22m[39m
0013| [31m     [31m×[31m X-01 two undeclared cash rows are not summed into a proven undeclared subtotal[39m[32m 2[2mms[22m[39m
0014| [31m     [31m×[31m X-02 a zero pre-split median still discloses common-basis reliance (core API)[39m[32m 3[2mms[22m[39m
0015| [31m     [31m×[31m X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day[39m[32m 57[2mms[22m[39m
0016|    [32m✓[39m R10 coordinator controls (expected to pass) [2m(6)[22m
0017|      [32m✓[39m C1 Worker conflict interior drop gates the merged hypothesis and dates the event to the drop[32m 5[2mms[22m[39m
0018|      [32m✓[39m C2 a sibling proven-negative contradiction is named in the joint evidence[32m 1[2mms[22m[39m
0019|      [32m✓[39m C3 a currency-conflict price drop inside the distribution interval downgrades and is named[32m 4[2mms[22m[39m
0020|      [32m✓[39m C4 a reliably typed split dropped for a bad ratio makes the stripped factor unknown[32m 1[2mms[22m[39m
0021|      [32m✓[39m C5 an all-undeclared CONSISTENT distribution discloses the assumption and qualifies completeness[32m 2[2mms[22m[39m
0022|      [32m✓[39m C6 serialization is byte-identical across runs on the joint-unknown scenario[32m 2[2mms[22m[39m
0023| 
0024| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 6 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0025| 
0026| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-03 a displayed joint per-event multiplier discloses the common-basis assumption
0027| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0028| 
0029| [32m- Expected[39m
0030| [31m+ Received[39m
0031| 
0032| [32m- true[39m
0033| [31m+ false[39m
0034| 
0035| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m132:23[22m[39m
0036|     [90m130|[39m     [35mconst[39m disclosed [33m=[39m report[33m.[39mlimitations[33m.[39m[34mjoin[39m([32m' '[39m)[33m.[39m[34mincludes[39m([33mASSUMPTION[39m)
0037|     [90m131|[39m       || finding.missingEvidence.join(' ').includes('common currency b…
0038|     [90m132|[39m     [34mexpect[39m(disclosed)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0039|     [90m   |[39m                       [31m^[39m
0040|     [90m133|[39m   })[33m;[39m
0041|     [90m134|[39m
0042| 
0043| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/6]⎯[22m[39m
0044| 
0045| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption
0046| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0047| 
0048| [32m- Expected[39m
0049| [31m+ Received[39m
0050| 
0051| [32m- true[39m
0052| [31m+ false[39m
0053| 
0054| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m147:23[22m[39m
0055|     [90m145|[39m     [35mconst[39m disclosed [33m=[39m report[33m.[39mlimitations[33m.[39m[34mjoin[39m([32m' '[39m)[33m.[39m[34mincludes[39m([33mASSUMPTION[39m)
0056|     [90m146|[39m       || finding.missingEvidence.join(' ').includes('common currency b…
0057|     [90m147|[39m     [34mexpect[39m(disclosed)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0058|     [90m   |[39m                       [31m^[39m
0059|     [90m148|[39m   })[33m;[39m
0060|     [90m149|[39m
0061| 
0062| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/6]⎯[22m[39m
0063| 
0064| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-04 a declared currency conflict identifies the conflicting rows
0065| [31m[1mAssertionError[22m: expected 'Conflicting currencies (EUR, USD) pre…' to contain 'actions:actions.csv:2'[39m
0066| 
0067| Expected: [32m"actions:actions.csv:2"[39m
0068| Received: [31m"Conflicting currencies (EUR, USD) prevent comparing amounts with prices."[39m
0069| 
0070| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m156:41[22m[39m
0071|     [90m154|[39m     const b = distFinding(coreReport(usdEndpoint, [action('cash_divide…
0072|     [90m155|[39m     // Audit A: the USD participant is the action row; audit B: the en…
0073|     [90m156|[39m     expect(a.missingEvidence.join(' ')).toContain('actions:actions.csv…
0074|     [90m   |[39m                                         [31m^[39m
0075|     [90m157|[39m     expect(b.missingEvidence.join(' ')).toContain('prices:prices.csv:3…
0076|     [90m158|[39m     [34mexpect[39m(a[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m' '[39m))[33m.[39m[34mtoContain[39m([32m'USD'[39m)[33m;[39m
0077| 
0078| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/6]⎯[22m[39m
0079| 
0080| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mX-01 two undeclared cash rows are not summed into a proven undeclared subtotal
0081| [31m[1mAssertionError[22m: expected 'cashDividend=EUR 2 + undeclared 2, or…' not to contain 'undeclared 2'[39m
0082| 
0083| Expected: [32m"undeclared 2"[39m
0084| Received: [31m"cashDividend=EUR 2 + undeclared 2, ordinary=not computable (currency not declared for actions:actions.csv:3, actions:actions.csv:4), capitalGain=0, returnOfCapital=0, unknown=0"[39m
0085| 
0086| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m174:33[22m[39m
0087|     [90m172|[39m     // Two rows with undeclared currency are not a proven same-currenc…
0088|     [90m173|[39m     [90m// presenting their sum as "undeclared 2" states an unproven total.[39m
0089|     [90m174|[39m     [34mexpect[39m(record[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'undeclared 2'[39m)[33m;[39m
0090|     [90m   |[39m                                 [31m^[39m
0091|     [90m175|[39m   })[33m;[39m
0092|     [90m176|[39m
0093| 
0094| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/6]⎯[22m[39m
0095| 
0096| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mX-02 a zero pre-split median still discloses common-basis reliance (core API)
0097| [31m[1mAssertionError[22m: expected 0 to be undefined[39m
0098| 
0099| [32m- Expected:[39m
0100| undefined
0101| 
0102| [31m+ Received:[39m
0103| Decimal {
0104|   "constructor": [Function Decimal],
0105|   "d": [
0106|     0,
0107|   ],
0108|   "e": 0,
0109|   "s": 1,
0110| }
0111| 
0112| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m189:39[22m[39m
0113|     [90m187|[39m     [35mconst[39m check [33m=[39m [34mcheckSplitEvent[39m(prices[33m,[39m split[33m,[39m [33mCONFIG[39m)[33m;[39m
0114|     [90m188|[39m     [34mexpect[39m(check[33m.[39mexpectedPostClose)[33m.[39m[34mtoBeDefined[39m()[33m;[39m
0115|     [90m189|[39m     [34mexpect[39m(check[33m.[39mprice[33m.[39mobservedRatio)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0116|     [90m   |[39m                                       [31m^[39m
0117|     [90m190|[39m     [35mconst[39m report [33m=[39m [34mcoreReport[39m(prices[33m,[39m [split])[33m;[39m
0118|     [90m191|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0119| 
0120| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/6]⎯[22m[39m
0121| 
0122| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mX-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day
0123| [31m[1mAssertionError[22m: expected 'Single-day close ratio into 2026-03-1…' to match /dropped|gap|surviving/[39m
0124| 
0125| [32m- Expected:[39m
0126| /dropped|gap|surviving/
0127| 
0128| [31m+ Received:[39m
0129| "Single-day close ratio into 2026-03-11; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
0130| 
0131| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m218:34[22m[39m
0132|     [90m216|[39m     // row; calling it a single-day ratio without qualification overst…
0133|     [90m217|[39m     const gapRatio = singleDay.find((e) => e.explanation.includes('202…
0134|     [90m218|[39m     [34mexpect[39m(gapRatio[33m.[39mexplanation)[33m.[39m[34mtoMatch[39m([36m/dropped|gap|surviving/[39m)[33m;[39m
0135|     [90m   |[39m                                  [31m^[39m
0136|     [90m219|[39m   })[33m;[39m
0137|     [90m220|[39m })[33m;[39m
0138| 
0139| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/6]⎯[22m[39m
0140| 
0141| 
0142| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0143| [2m      Tests [22m [1m[31m6 failed[39m[22m[2m | [22m[1m[32m9 passed[39m[22m[90m (15)[39m
0144| [2m   Start at [22m 08:54:15
0145| [2m   Duration [22m 797ms[2m (tests 42%, transform 40%, import 14%, worker 4%)[22m
0146| 
0147| repro exit=1
0148| == typecheck ==
0149| 
0150| > actionaudit@0.1.0 typecheck
0151| > tsc --noEmit
0152| 
0153| typecheck exit=0
0154| == unit ==
0155| 
0156| > actionaudit@0.1.0 test
0157| > vitest run
0158| 
0159| 
0160| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-fix10[39m
0161| 
0162|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 4106[2mms[22m[39m
0163|    [32m✓[39m independent Python oracle parity (T003) [2m(19)[22m
0164|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 375[2mms[22m[39m
0165|      [33m[2m✓[22m[39m N-09 missing-amount chain break and AdjClose-independent theory chain agree[33m 509[2mms[22m[39m
0166|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 7875[2mms[22m[39m
0167|    [32m✓[39m 1000-case perturbation sweep through the Worker (R-19, seed 20261213) [2m(1)[22m
0168|      [33m[2m✓[22m[39m never produces a CONFIRMED or CONSISTENT SPLIT finding[33m 7770[2mms[22m[39m
0169|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 8569[2mms[22m[39m
0170|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0171|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 7370[2mms[22m[39m
0172|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3490[2mms[22m[39m
0173|    [32m✓[39m validateIntradayRows [2m(3)[22m
0174|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3382[2mms[22m[39m
0175|  [32m✓[39m tests/unit/repro-r4-coordinator.test.ts [2m([22m[2m28 tests[22m[2m)[22m[33m 1600[2mms[22m[39m
0176|    [32m✓[39m R4 additional probes: file-unavailable split events and rowCount reconciliation [2m(4)[22m
0177|      [33m[2m✓[22m[39m Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)[33m 680[2mms[22m[39m
0178|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 1233[2mms[22m[39m
0179|    [32m✓[39m prices parsing [2m(12)[22m
0180|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 1019[2mms[22m[39m
0181|  [32m✓[39m tests/unit/repro-r5-coordinator.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 1715[2mms[22m[39m
0182|    [32m✓[39m R5 coordinator: rowCount reconciliation [2m(2)[22m
0183|      [33m[2m✓[22m[39m Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped[33m 739[2mms[22m[39m
0184|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 1050[2mms[22m[39m
0185|  [32m✓[39m tests/unit/fix4-regressions.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 432[2mms[22m[39m
0186|  [32m✓[39m tests/unit/repro-r6-coordinator.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 732[2mms[22m[39m
0187|  [32m✓[39m tests/unit/repro-r3-coordinator.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 660[2mms[22m[39m
0188|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 781[2mms[22m[39m
0189|  [32m✓[39m tests/unit/repro-r6-astra.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 419[2mms[22m[39m
0190|  [32m✓[39m tests/unit/repro-r7-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 394[2mms[22m[39m
0191|  [32m✓[39m tests/unit/fix5-regressions.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 705[2mms[22m[39m
0192|  [32m✓[39m tests/unit/fix8-regressions.test.ts [2m([22m[2m33 tests[22m[2m)[22m[33m 519[2mms[22m[39m
0193|  [32m✓[39m tests/unit/repro-r4-astra.test.ts [2m([22m[2m12 tests[22m[2m)[22m[33m 392[2mms[22m[39m
0194|  [32m✓[39m tests/unit/fix9-regressions.test.ts [2m([22m[2m27 tests[22m[2m)[22m[33m 390[2mms[22m[39m
0195|  [32m✓[39m tests/unit/fix6-regressions.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 430[2mms[22m[39m
0196|  [32m✓[39m tests/unit/repro-r8-coordinator.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 311[2mms[22m[39m
0197|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 473[2mms[22m[39m
0198|  [32m✓[39m tests/unit/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 306[2mms[22m[39m
0199|  [32m✓[39m tests/unit/fix7-regressions.test.ts [2m([22m[2m17 tests[22m[2m)[22m[32m 300[2mms[22m[39m
0200|  [32m✓[39m tests/unit/repro-r5-astra.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 392[2mms[22m[39m
0201|  [32m✓[39m tests/unit/repro-r3-astra.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 404[2mms[22m[39m
0202|  [32m✓[39m tests/unit/repro-r2-dropped.test.ts [2m([22m[2m15 tests[22m[2m)[22m[32m 216[2mms[22m[39m
0203|  [32m✓[39m tests/unit/fix10-regressions.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 387[2mms[22m[39m
0204|  [32m✓[39m tests/unit/repro-r01-r13-r15-splits.test.ts [2m([22m[2m3 tests[22m[2m)[22m[33m 414[2mms[22m[39m
0205|  [32m✓[39m tests/unit/repro-r2-status.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 197[2mms[22m[39m
0206|  [32m✓[39m tests/unit/repro-r9-coordinator.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 505[2mms[22m[39m
0207|  [32m✓[39m tests/unit/repro-r02-r03-r05-r06-distributions.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 203[2mms[22m[39m
0208|  [32m✓[39m tests/unit/fix3-regressions.test.ts [2m([22m[2m11 tests[22m[2m)[22m[32m 130[2mms[22m[39m
0209|  [32m✓[39m tests/unit/repro-r8-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 102[2mms[22m[39m
0210|  [32m✓[39m tests/unit/repro-r2-csv.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 99[2mms[22m[39m
0211|  [32m✓[39m tests/unit/repro-r11-r12-r14-traceability.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 111[2mms[22m[39m
0212|  [32m✓[39m tests/unit/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 109[2mms[22m[39m
0213|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 28[2mms[22m[39m
0214|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 112[2mms[22m[39m
0215|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 31[2mms[22m[39m
0216|  [32m✓[39m tests/unit/repro-export-matrix.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 202[2mms[22m[39m
0217|  [32m✓[39m tests/unit/repro-hypothesis-duplicates.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 105[2mms[22m[39m
0218|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 91[2mms[22m[39m
0219|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 109[2mms[22m[39m
0220|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 79[2mms[22m[39m
0221|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 8[2mms[22m[39m
0222|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 12[2mms[22m[39m
0223|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 75[2mms[22m[39m
0224|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 10[2mms[22m[39m
0225|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 74[2mms[22m[39m
0226|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 66[2mms[22m[39m
0227|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0228| 
0229| [2m Test Files [22m [1m[32m51 passed[39m[22m[90m (51)[39m
0230| [2m      Tests [22m [1m[32m564 passed[39m[22m[90m (564)[39m
0231| [2m   Start at [22m 08:54:38
0232| [2m   Duration [22m 30.58s[2m (tests 78%, import 16%, transform 3%, worker 3%)[22m
0233| 
0234| [2m    Isolate [22m [33m51 workers spawned[39m[2m · ~705ms startup each (spawn + environment, per file)[22m
0235| [2m            [22m [2mat least ~11.27s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0236| 
0237| unit exit=0
0238| == build ==
0239| 
0240| > actionaudit@0.1.0 build
0241| > vite build
0242| 
0243| vite v7.3.8 building client environment for production...
0244| transforming...
0245| ✓ 42 modules transformed.
0246| rendering chunks...
0247| computing gzip size...
0248| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0249| dist/assets/audit.worker-Domvz7Z4.js  132.15 kB
0250| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0251| dist/assets/index-DGb7iKYe.js         299.16 kB │ gzip: 97.17 kB
0252| ✓ built in 4.34s
0253| build exit=0
0254| == verify:fixtures ==
0255| 
0256| > actionaudit@0.1.0 verify:fixtures
0257| > node scripts/verify-fixtures.mjs
0258| 
0259| PASS AA-01 fixture.json id
0260| PASS AA-01 fixture.json config complete
0261| PASS AA-01 fixture.json expectedStatus in four states
0262| PASS AA-01 fixture.json derivation present
0263| PASS AA-01 expected.json == oracle (field for field)
0264| PASS AA-02 fixture.json id
0265| PASS AA-02 fixture.json config complete
0266| PASS AA-02 fixture.json expectedStatus in four states
0267| PASS AA-02 fixture.json derivation present
0268| PASS AA-02 expected.json == oracle (field for field)
0269| PASS AA-03 fixture.json id
0270| PASS AA-03 fixture.json config complete
0271| PASS AA-03 fixture.json expectedStatus in four states
0272| PASS AA-03 fixture.json derivation present
0273| PASS AA-03 expected.json == oracle (field for field)
0274| PASS AA-04 fixture.json id
0275| PASS AA-04 fixture.json config complete
0276| PASS AA-04 fixture.json expectedStatus in four states
0277| PASS AA-04 fixture.json derivation present
0278| PASS AA-04 expected.json == oracle (field for field)
0279| PASS AA-05 fixture.json id
0280| PASS AA-05 fixture.json config complete
0281| PASS AA-05 fixture.json expectedStatus in four states
0282| PASS AA-05 fixture.json derivation present
0283| PASS AA-05 expected.json == oracle (field for field)
0284| PASS AA-06 fixture.json id
0285| PASS AA-06 fixture.json config complete
0286| PASS AA-06 fixture.json expectedStatus in four states
0287| PASS AA-06 fixture.json derivation present
0288| PASS AA-06 expected.json == oracle (field for field)
0289| PASS AA-07 fixture.json id
0290| PASS AA-07 fixture.json config complete
0291| PASS AA-07 fixture.json expectedStatus in four states
0292| PASS AA-07 fixture.json derivation present
0293| PASS AA-07 expected.json == oracle (field for field)
0294| PASS AA-08 fixture.json id
0295| PASS AA-08 fixture.json config complete
0296| PASS AA-08 fixture.json expectedStatus in four states
0297| PASS AA-08 fixture.json derivation present
0298| PASS AA-08 expected.json == oracle (field for field)
0299| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0300| PASS audit.ts rawDataModified literal false
0301| PASS types.ts rawDataModified: false type literal
0302| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0303| PASS types.ts LIMITS maxSymbols 20
0304| PASS types.ts LIMITS maxPriceRows 100000
0305| PASS types.ts LIMITS maxActionRows 10000
0306| PASS types.ts LIMITS maxIntradayRows 250000
0307| PASS types.ts LIMITS maxFileBytes 25 MiB
0308| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0309| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0310| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0311| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0312| verify:fixtures OK (all checks passed)
0313| verify exit=0
0314| == privacy ==
0315| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0316| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0317| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0318| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0319| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0320| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0321| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0322| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0323| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0324| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0325| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0326| verify-privacy OK (no storage/telemetry literals)
0327| privacy exit=0
0328| == e2e ==
0329| 
0330| > actionaudit@0.1.0 test:e2e
0331| > playwright test
0332| 
0333| 
0334| Running 18 tests using 1 worker
0335| 
0336|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (2.8s)
0337|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (1.5s)
0338|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (2.0s)
0339|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (3.2s)
0340|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.7s)
0341|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (2.3s)
0342|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (2.7s)
0343|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (2.4s)
0344|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (5.0s)
0345|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (2.6s)
0346|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.8s)
0347|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.8s)
0348|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.6s)
0349|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (2.5s)
0350|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (7.2s)
0351|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (22.1s)
0352|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.6s)
0353|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (244ms)
0354| 
0355|   18 passed (1.2m)
0356| e2e exit=0
````

## evidence/test_logs/FIX10-2-gates.txt
SHA-256: 5e93294eeb9ed429db963ebf5d03cba01e90173dd9c9a590fcd2c0eafc11d979
Bytes: 15610
Lines: 218

````text
0001| == typecheck ==
0002| 
0003| > actionaudit@0.1.0 typecheck
0004| > tsc --noEmit
0005| 
0006| typecheck exit=0
0007| == unit (incl migrated repro-r10) ==
0008| 
0009| > actionaudit@0.1.0 test
0010| > vitest run
0011| 
0012| 
0013| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-fix10[39m
0014| 
0015|  [32m✓[39m tests/unit/oracle-parity.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 4890[2mms[22m[39m
0016|    [32m✓[39m independent Python oracle parity (T003) [2m(19)[22m
0017|      [33m[2m✓[22m[39m is deterministic: repeated oracle runs are byte-identical[33m 308[2mms[22m[39m
0018|      [33m[2m✓[22m[39m keeps file order for bars sharing the same instant[33m 431[2mms[22m[39m
0019|      [33m[2m✓[22m[39m N-09 missing-amount chain break and AdjClose-independent theory chain agree[33m 497[2mms[22m[39m
0020|  [32m✓[39m tests/unit/worker.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 8885[2mms[22m[39m
0021|    [32m✓[39m 1000-case perturbation sweep through the Worker (R-19, seed 20261213) [2m(1)[22m
0022|      [33m[2m✓[22m[39m never produces a CONFIRMED or CONSISTENT SPLIT finding[33m 8701[2mms[22m[39m
0023|  [32m✓[39m tests/unit/split-hypothesis.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 8919[2mms[22m[39m
0024|    [32m✓[39m split-like hypotheses (T006) [2m(10)[22m
0025|      [33m[2m✓[22m[39m chooses the jump candidate from the window median, in line with the oracle (R-18)[33m 315[2mms[22m[39m
0026|    [32m✓[39m 1000-case perturbation sweep (T006, seed 20261213) [2m(1)[22m
0027|      [33m[2m✓[22m[39m never upgrades a no-record jump to CONFIRMED or CONSISTENT[33m 8023[2mms[22m[39m
0028|  [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 3183[2mms[22m[39m
0029|    [32m✓[39m validateIntradayRows [2m(3)[22m
0030|      [33m[2m✓[22m[39m rejects more than 250,000 intraday rows[33m 3073[2mms[22m[39m
0031|  [32m✓[39m tests/unit/split-audit.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 1113[2mms[22m[39m
0032|    [32m✓[39m split event checks against fixtures and oracle (T005) [2m(13)[22m
0033|      [33m[2m✓[22m[39m matches oracle cumulative factors across multiple events[33m 362[2mms[22m[39m
0034|      [33m[2m✓[22m[39m matches the oracle on a reverse split[33m 340[2mms[22m[39m
0035|  [32m✓[39m tests/unit/repro-r5-coordinator.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 1279[2mms[22m[39m
0036|    [32m✓[39m R5 coordinator: rowCount reconciliation [2m(2)[22m
0037|      [33m[2m✓[22m[39m Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped[33m 580[2mms[22m[39m
0038|  [32m✓[39m tests/unit/repro-r4-coordinator.test.ts [2m([22m[2m28 tests[22m[2m)[22m[33m 1708[2mms[22m[39m
0039|    [32m✓[39m R4 additional probes: file-unavailable split events and rowCount reconciliation [2m(4)[22m
0040|      [33m[2m✓[22m[39m Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)[33m 515[2mms[22m[39m
0041|  [32m✓[39m tests/unit/fix5-regressions.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 902[2mms[22m[39m
0042|  [32m✓[39m tests/unit/repro-r6-coordinator.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 917[2mms[22m[39m
0043|  [32m✓[39m tests/unit/repro-r8-coordinator.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 784[2mms[22m[39m
0044|  [32m✓[39m tests/unit/fix6-regressions.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 434[2mms[22m[39m
0045|  [32m✓[39m tests/unit/audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 891[2mms[22m[39m
0046|  [32m✓[39m tests/unit/repro-r7-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 639[2mms[22m[39m
0047|  [32m✓[39m tests/unit/fix4-regressions.test.ts [2m([22m[2m16 tests[22m[2m)[22m[33m 516[2mms[22m[39m
0048|  [32m✓[39m tests/unit/csv-parse.test.ts [2m([22m[2m21 tests[22m[2m)[22m[33m 806[2mms[22m[39m
0049|    [32m✓[39m prices parsing [2m(12)[22m
0050|      [33m[2m✓[22m[39m rejects more than 100,000 price rows[33m 680[2mms[22m[39m
0051|  [32m✓[39m tests/unit/repro-r6-astra.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 624[2mms[22m[39m
0052|  [32m✓[39m tests/unit/repro-r2-dropped.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 592[2mms[22m[39m
0053|  [32m✓[39m tests/unit/fix8-regressions.test.ts [2m([22m[2m33 tests[22m[2m)[22m[33m 1068[2mms[22m[39m
0054|  [32m✓[39m tests/unit/repro-r4-astra.test.ts [2m([22m[2m12 tests[22m[2m)[22m[33m 1125[2mms[22m[39m
0055|    [32m✓[39m K-01 ragged + unterminated quote defeats per-field reliability [2m(6)[22m
0056|      [33m[2m✓[22m[39m A: extra leading cell + unterminated last field must downgrade both symbols (split + session)[33m 310[2mms[22m[39m
0057|  [32m✓[39m tests/unit/fix9-regressions.test.ts [2m([22m[2m27 tests[22m[2m)[22m[33m 866[2mms[22m[39m
0058|  [32m✓[39m tests/unit/fix7-regressions.test.ts [2m([22m[2m17 tests[22m[2m)[22m[33m 416[2mms[22m[39m
0059|  [32m✓[39m tests/unit/repro-r3-coordinator.test.ts [2m([22m[2m19 tests[22m[2m)[22m[33m 807[2mms[22m[39m
0060|  [32m✓[39m tests/unit/repro-r7-coordinator.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 1206[2mms[22m[39m
0061|  [32m✓[39m tests/unit/distribution-audit.test.ts [2m([22m[2m20 tests[22m[2m)[22m[33m 597[2mms[22m[39m
0062|  [32m✓[39m tests/unit/repro-r3-astra.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 669[2mms[22m[39m
0063|  [32m✓[39m tests/unit/repro-r10-coordinator.test.ts [2m([22m[2m15 tests[22m[2m)[22m[33m 808[2mms[22m[39m
0064|  [32m✓[39m tests/unit/repro-r01-r13-r15-splits.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 233[2mms[22m[39m
0065|  [32m✓[39m tests/unit/fix10-regressions.test.ts [2m([22m[2m25 tests[22m[2m)[22m[33m 466[2mms[22m[39m
0066|  [32m✓[39m tests/unit/repro-r5-astra.test.ts [2m([22m[2m6 tests[22m[2m)[22m[33m 492[2mms[22m[39m
0067|  [32m✓[39m tests/unit/export-render.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 195[2mms[22m[39m
0068|  [32m✓[39m tests/unit/repro-r11-r12-r14-traceability.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 126[2mms[22m[39m
0069|  [32m✓[39m tests/unit/repro-r2-status.test.ts [2m([22m[2m9 tests[22m[2m)[22m[32m 208[2mms[22m[39m
0070|  [32m✓[39m tests/unit/repro-r9-coordinator.test.ts [2m([22m[2m14 tests[22m[2m)[22m[33m 320[2mms[22m[39m
0071|  [32m✓[39m tests/unit/repro-export-matrix.test.ts [2m([22m[2m5 tests[22m[2m)[22m[32m 282[2mms[22m[39m
0072|  [32m✓[39m tests/unit/repro-r02-r03-r05-r06-distributions.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 137[2mms[22m[39m
0073|  [32m✓[39m tests/unit/repro-hypothesis-duplicates.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 180[2mms[22m[39m
0074|  [32m✓[39m tests/unit/export.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 323[2mms[22m[39m
0075|  [32m✓[39m tests/unit/fix3-regressions.test.ts [2m([22m[2m11 tests[22m[2m)[22m[33m 376[2mms[22m[39m
0076|  [32m✓[39m tests/unit/session-audit.test.ts [2m([22m[2m13 tests[22m[2m)[22m[32m 193[2mms[22m[39m
0077|  [32m✓[39m tests/unit/repro-r2-csv.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 207[2mms[22m[39m
0078|  [32m✓[39m tests/unit/types-schema.test.ts [2m([22m[2m19 tests[22m[2m)[22m[32m 78[2mms[22m[39m
0079|  [32m✓[39m tests/unit/repro-r8-astra.test.ts [2m([22m[2m10 tests[22m[2m)[22m[32m 170[2mms[22m[39m
0080|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 11[2mms[22m[39m
0081|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 21[2mms[22m[39m
0082|  [32m✓[39m tests/unit/validation-codes.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 14[2mms[22m[39m
0083|  [32m✓[39m tests/unit/repro-r04-r08-r10-r17-sessions.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 80[2mms[22m[39m
0084|  [32m✓[39m tests/unit/repro-distribution-weekend.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 22[2mms[22m[39m
0085|  [32m✓[39m tests/unit/decimal.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 105[2mms[22m[39m
0086|  [32m✓[39m tests/unit/repro-r22-r23-r24-input.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 26[2mms[22m[39m
0087|  [32m✓[39m tests/unit/repro-split-rally.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 88[2mms[22m[39m
0088|  [32m✓[39m tests/unit/repro-decimal-exponent.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 15[2mms[22m[39m
0089|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
0090| 
0091| [2m Test Files [22m [1m[32m52 passed[39m[22m[90m (52)[39m
0092| [2m      Tests [22m [1m[32m594 passed[39m[22m[90m (594)[39m
0093| [2m   Start at [22m 09:04:53
0094| [2m   Duration [22m 39.69s[2m (tests 74%, import 19%, transform 4%, worker 3%)[22m
0095| 
0096| [2m    Isolate [22m [33m52 workers spawned[39m[2m · ~932ms startup each (spawn + environment, per file)[22m
0097| [2m            [22m [2mat least ~15.23s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0098| 
0099| unit exit=0
0100| == build ==
0101| 
0102| > actionaudit@0.1.0 build
0103| > vite build
0104| 
0105| vite v7.3.8 building client environment for production...
0106| transforming...
0107| ✓ 42 modules transformed.
0108| rendering chunks...
0109| computing gzip size...
0110| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0111| dist/assets/audit.worker-D9LR8sSJ.js  133.42 kB
0112| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0113| dist/assets/index-CYDm3ACq.js         299.16 kB │ gzip: 97.17 kB
0114| ✓ built in 7.22s
0115| build exit=0
0116| == verify:fixtures ==
0117| 
0118| > actionaudit@0.1.0 verify:fixtures
0119| > node scripts/verify-fixtures.mjs
0120| 
0121| PASS AA-01 fixture.json id
0122| PASS AA-01 fixture.json config complete
0123| PASS AA-01 fixture.json expectedStatus in four states
0124| PASS AA-01 fixture.json derivation present
0125| PASS AA-01 expected.json == oracle (field for field)
0126| PASS AA-02 fixture.json id
0127| PASS AA-02 fixture.json config complete
0128| PASS AA-02 fixture.json expectedStatus in four states
0129| PASS AA-02 fixture.json derivation present
0130| PASS AA-02 expected.json == oracle (field for field)
0131| PASS AA-03 fixture.json id
0132| PASS AA-03 fixture.json config complete
0133| PASS AA-03 fixture.json expectedStatus in four states
0134| PASS AA-03 fixture.json derivation present
0135| PASS AA-03 expected.json == oracle (field for field)
0136| PASS AA-04 fixture.json id
0137| PASS AA-04 fixture.json config complete
0138| PASS AA-04 fixture.json expectedStatus in four states
0139| PASS AA-04 fixture.json derivation present
0140| PASS AA-04 expected.json == oracle (field for field)
0141| PASS AA-05 fixture.json id
0142| PASS AA-05 fixture.json config complete
0143| PASS AA-05 fixture.json expectedStatus in four states
0144| PASS AA-05 fixture.json derivation present
0145| PASS AA-05 expected.json == oracle (field for field)
0146| PASS AA-06 fixture.json id
0147| PASS AA-06 fixture.json config complete
0148| PASS AA-06 fixture.json expectedStatus in four states
0149| PASS AA-06 fixture.json derivation present
0150| PASS AA-06 expected.json == oracle (field for field)
0151| PASS AA-07 fixture.json id
0152| PASS AA-07 fixture.json config complete
0153| PASS AA-07 fixture.json expectedStatus in four states
0154| PASS AA-07 fixture.json derivation present
0155| PASS AA-07 expected.json == oracle (field for field)
0156| PASS AA-08 fixture.json id
0157| PASS AA-08 fixture.json config complete
0158| PASS AA-08 fixture.json expectedStatus in four states
0159| PASS AA-08 fixture.json derivation present
0160| PASS AA-08 expected.json == oracle (field for field)
0161| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0162| PASS audit.ts rawDataModified literal false
0163| PASS types.ts rawDataModified: false type literal
0164| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0165| PASS types.ts LIMITS maxSymbols 20
0166| PASS types.ts LIMITS maxPriceRows 100000
0167| PASS types.ts LIMITS maxActionRows 10000
0168| PASS types.ts LIMITS maxIntradayRows 250000
0169| PASS types.ts LIMITS maxFileBytes 25 MiB
0170| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0171| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0172| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0173| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0174| verify:fixtures OK (all checks passed)
0175| verify exit=0
0176| == privacy ==
0177| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0178| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0179| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0180| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
0181| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
0182| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
0183| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
0184| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
0185| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
0186| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
0187| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
0188| verify-privacy OK (no storage/telemetry literals)
0189| privacy exit=0
0190| == e2e ==
0191| 
0192| > actionaudit@0.1.0 test:e2e
0193| > playwright test
0194| 
0195| 
0196| Running 18 tests using 1 worker
0197| 
0198|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (2.6s)
0199|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (2.0s)
0200|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (2.3s)
0201|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (2.9s)
0202|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.5s)
0203|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (1.7s)
0204|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (2.3s)
0205|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (2.6s)
0206|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (4.1s)
0207|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (2.3s)
0208|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.5s)
0209|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.5s)
0210|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (2.4s)
0211|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (2.9s)
0212|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (5.6s)
0213|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (22.7s)
0214|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (5.5s)
0215|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (1.8s)
0216| 
0217|   18 passed (1.3m)
0218| e2e exit=0
````

## evidence/test_logs/FIX11-1-gates.txt
SHA-256: 0f6d74fa1e61749a18189f5b2f39e2ca7b4d34273ab57a5eae2fdfc57c421175
Bytes: 3591
Lines: 77

````text
0001| === repro-r11 ===
0002| 
0003| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0004| [2m      Tests [22m [1m[31m4 failed[39m[22m[2m | [22m[1m[32m15 passed[39m[22m[90m (19)[39m
0005| [2m   Start at [22m 09:29:43
0006| [2m   Duration [22m 1.07s[2m (tests 65%, transform 14%, import 13%, worker 8%)[22m
0007| 
0008| repro exit: 1
0009| === npm run typecheck ===
0010| 
0011| > actionaudit@0.1.0 typecheck
0012| > tsc --noEmit
0013| 
0014| typecheck exit: 0
0015| === npm run test ===
0016| [2m Test Files [22m [1m[32m52 passed[39m[22m[90m (52)[39m
0017| [2m      Tests [22m [1m[32m594 passed[39m[22m[90m (594)[39m
0018| [2m   Start at [22m 09:30:08
0019| [2m   Duration [22m 32.23s[2m (tests 78%, import 16%, transform 4%, worker 3%)[22m
0020| 
0021| [2m    Isolate [22m [33m52 workers spawned[39m[2m · ~738ms startup each (spawn + environment, per file)[22m
0022| [2m            [22m [2mat least ~12.05s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0023| 
0024| test exit: 0
0025| === npm run build ===
0026| ✓ 42 modules transformed.
0027| rendering chunks...
0028| computing gzip size...
0029| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0030| dist/assets/audit.worker-DLiHIySm.js  134.09 kB
0031| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0032| dist/assets/index-CFS4yLS8.js         299.16 kB │ gzip: 97.17 kB
0033| ✓ built in 12.92s
0034| build exit: 0
0035| === npm run verify:fixtures ===
0036| PASS types.ts LIMITS maxActionRows 10000
0037| PASS types.ts LIMITS maxIntradayRows 250000
0038| PASS types.ts LIMITS maxFileBytes 25 MiB
0039| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0040| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0041| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0042| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0043| verify:fixtures OK (all checks passed)
0044| verify:fixtures exit: 0
0045| === npm run test:e2e ===
0046|       97 | }
0047|       98 |
0048|       99 | test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
0049|         at perfGate (/home/hatch/workspace/p048-establishment-fix11/tests/privacy/perf.spec.ts:96:6)
0050|         at /home/hatch/workspace/p048-establishment-fix11/tests/privacy/perf.spec.ts:116:3
0051| 
0052|     Error Context: test-results/privacy-perf-perf-250-000-intraday-rows-audit-within-8s/error-context.md
0053| 
0054|   2 failed
0055|     tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s ──────────────────────
0056|     tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s ─────────────────
0057|   16 passed (5.2m)
0058| e2e exit: 1
0059| === e2e perf rerun (load-noise retry) ===
0060|       94 |   );
0061|       95 |   expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
0062|     > 96 |     .toBeLessThanOrEqual(limitMs);
0063|          |      ^
0064|       97 | }
0065|       98 |
0066|       99 | test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
0067|         at perfGate (/home/hatch/workspace/p048-establishment-fix11/tests/privacy/perf.spec.ts:96:6)
0068|         at /home/hatch/workspace/p048-establishment-fix11/tests/privacy/perf.spec.ts:116:3
0069| 
0070|     Error Context: test-results/privacy-perf-perf-250-000-intraday-rows-audit-within-8s/error-context.md
0071| 
0072|   1 failed
0073|     tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s ─────────────────
0074|   1 passed (2.5m)
0075| perf rerun exit: 1
0076| 
0077| NOTE: e2e perf 250k failed under loadavg ~11 (min 25638ms vs 8000ms limit; 50k passed on rerun). fix11-1 diff is wording-only; perf to be rerun at fix11-2 gates and baseline-compared if still failing.
````

## evidence/test_logs/FIX11-2-gates.txt
SHA-256: 060beb55299f5ecda228cae8ed62997b0d285172e3f5b4bb8ad5223eea68c3ff
Bytes: 2909
Lines: 62

````text
0001| === repro-r11 coordinator ===
0002| [2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
0003| [2m      Tests [22m [1m[32m19 passed[39m[22m[90m (19)[39m
0004| [2m   Start at [22m 09:42:50
0005| [2m   Duration [22m 1.06s[2m (tests 52%, import 25%, transform 20%, worker 3%)[22m
0006| 
0007| exit: 0
0008| === r11 astra config ===
0009| [2m Test Files [22m [1m[32m2 passed[39m[22m[90m (2)[39m
0010| [2m      Tests [22m [1m[32m27 passed[39m[22m[90m (27)[39m
0011| [2m   Start at [22m 09:42:52
0012| [2m   Duration [22m 1.19s[2m (tests 55%, import 34%, transform 9%, worker 3%)[22m
0013| 
0014| exit: 0
0015| === npm run typecheck ===
0016| 
0017| > actionaudit@0.1.0 typecheck
0018| > tsc --noEmit
0019| 
0020| typecheck exit: 0
0021| === npm run test ===
0022| [2m   Start at [22m 09:43:10
0023| [2m   Duration [22m 28.46s[2m (tests 79%, import 16%, transform 3%, worker 2%)[22m
0024| 
0025| [2m    Isolate [22m [33m55 workers spawned[39m[2m · ~637ms startup each (spawn + environment, per file)[22m
0026| [2m            [22m [2mat least ~11.04s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0027| 
0028| test exit: 1
0029| === npm run build ===
0030| computing gzip size...
0031| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0032| dist/assets/audit.worker-jexLkwHh.js  134.21 kB
0033| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0034| dist/assets/index-CGUHyOwU.js         299.16 kB │ gzip: 97.17 kB
0035| ✓ built in 2.90s
0036| build exit: 0
0037| === npm run verify:fixtures ===
0038| PASS types.ts LIMITS maxFileBytes 25 MiB
0039| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0040| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0041| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0042| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0043| verify:fixtures OK (all checks passed)
0044| verify:fixtures exit: 0
0045| === npm test rerun ===
0046| [2m   Start at [22m 09:44:30
0047| [2m   Duration [22m 29.15s[2m (tests 78%, import 16%, transform 4%, worker 3%)[22m
0048| 
0049| [2m    Isolate [22m [33m55 workers spawned[39m[2m · ~639ms startup each (spawn + environment, per file)[22m
0050| [2m            [22m [2mat least ~11.07s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0051| 
0052| test exit: 0
0053| === e2e full rerun ===
0054|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.1s)
0055|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (2.2s)
0056|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (4.5s)
0057|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (15.6s)
0058|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.4s)
0059|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (178ms)
0060| 
0061|   18 passed (50.1s)
0062| e2e exit: 0
````

## evidence/test_logs/FIX12-1-gates.txt
SHA-256: a4e2bb2f5764a7698c1ac340f8d1e849c19ff3c040dd93f8a5478a765976d3f8
Bytes: 8624
Lines: 150

````text
0001| === fix12-1 gates 2026-12-13T10:00:46Z ===
0002| --- repro-r12 coordinator ---
0003|     [90m533|[39m     [90m// The anchor ratio is measured 2026-03-08 -> 2026-03-10 across the[39m
0004|     [90m534|[39m     [90m// dropped 2026-03-09 observation, so it is not a single-day ratio.[39m
0005|     [90m535|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'single-day ratio'[39m)[33m;[39m
0006|     [90m   |[39m                                    [31m^[39m
0007|     [90m536|[39m   })[33m;[39m
0008|     [90m537|[39m
0009| 
0010| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m
0011| 
0012| 
0013| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0014| [2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m24 passed[39m[22m[90m (26)[39m
0015| [2m   Start at [22m 10:00:48
0016| [2m   Duration [22m 872ms[2m (tests 55%, transform 35%, import 9%, worker 1%)[22m
0017| 
0018| --- r12 astra ---
0019|     [90m 78|[39m  [35mconst[39m f[33m=[39m[35mawait[39m [35mget[39m([[33m...[39mpre[33m,[39m[34mbad[39m([34m9[39m)[33m,[39m[34mp[39m([34m10[39m[33m,[39m[34m25[39m)[33m,[39m[33m...[39mpost][33m,[39mrecord)
0020|     [90m 79|[39m  expect(f.supportingEvidence.find(x=>x.formulaId==='SPLIT.ACTION_RECOR…
0021|     [90m 80|[39m  [34mexpect[39m(f[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'surviving-row ratio 4'[39m)
0022|     [90m   |[39m                       [31m^[39m
0023|     [90m 81|[39m })
0024|     [90m 82|[39m [34mit[39m([32m'zero and gap'[39m[33m,[39m[35masync[39m()[33m=>[39m{
0025| 
0026| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
0027| 
0028| 
0029| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0030| [2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m14 passed[39m[22m[90m (15)[39m
0031| [2m   Start at [22m 10:00:50
0032| [2m   Duration [22m 1.01s[2m (transform 49%, tests 43%, import 7%, worker 1%)[22m
0033| 
0034| --- typecheck ---
0035| 
0036| > actionaudit@0.1.0 typecheck
0037| > tsc --noEmit
0038| 
0039| typecheck exit:0
0040| --- test ---
0041|  [32m✓[39m tests/unit/repro-csv-quote-scan.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 8[2mms[22m[39m
0042|  [32m✓[39m tests/unit/repro-export-guard.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 9[2mms[22m[39m
0043|  [32m✓[39m tests/unit/smoke.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
0044| 
0045| [2m Test Files [22m [1m[32m55 passed[39m[22m[90m (55)[39m
0046| [2m      Tests [22m [1m[32m635 passed[39m[22m[90m (635)[39m
0047| [2m   Start at [22m 10:01:08
0048| [2m   Duration [22m 30.93s[2m (tests 85%, import 11%, transform 2%, worker 2%)[22m
0049| 
0050| [2m    Isolate [22m [33m55 workers spawned[39m[2m · ~592ms startup each (spawn + environment, per file)[22m
0051| [2m            [22m [2mat least ~10.26s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0052| 
0053| --- build ---
0054| 
0055| > actionaudit@0.1.0 build
0056| > vite build
0057| 
0058| vite v7.3.8 building client environment for production...
0059| transforming...
0060| ✓ 42 modules transformed.
0061| rendering chunks...
0062| computing gzip size...
0063| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0064| dist/assets/audit.worker-D31r1EV3.js  134.61 kB
0065| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0066| dist/assets/index-biU3dIGf.js         299.16 kB │ gzip: 97.17 kB
0067| ✓ built in 2.42s
0068| build exit:0
0069| --- verify:fixtures ---
0070| 
0071| > actionaudit@0.1.0 verify:fixtures
0072| > node scripts/verify-fixtures.mjs
0073| 
0074| PASS AA-01 fixture.json id
0075| PASS AA-01 fixture.json config complete
0076| PASS AA-01 fixture.json expectedStatus in four states
0077| PASS AA-01 fixture.json derivation present
0078| PASS AA-01 expected.json == oracle (field for field)
0079| PASS AA-02 fixture.json id
0080| PASS AA-02 fixture.json config complete
0081| PASS AA-02 fixture.json expectedStatus in four states
0082| PASS AA-02 fixture.json derivation present
0083| PASS AA-02 expected.json == oracle (field for field)
0084| PASS AA-03 fixture.json id
0085| PASS AA-03 fixture.json config complete
0086| PASS AA-03 fixture.json expectedStatus in four states
0087| PASS AA-03 fixture.json derivation present
0088| PASS AA-03 expected.json == oracle (field for field)
0089| PASS AA-04 fixture.json id
0090| PASS AA-04 fixture.json config complete
0091| PASS AA-04 fixture.json expectedStatus in four states
0092| PASS AA-04 fixture.json derivation present
0093| PASS AA-04 expected.json == oracle (field for field)
0094| PASS AA-05 fixture.json id
0095| PASS AA-05 fixture.json config complete
0096| PASS AA-05 fixture.json expectedStatus in four states
0097| PASS AA-05 fixture.json derivation present
0098| PASS AA-05 expected.json == oracle (field for field)
0099| PASS AA-06 fixture.json id
0100| PASS AA-06 fixture.json config complete
0101| PASS AA-06 fixture.json expectedStatus in four states
0102| PASS AA-06 fixture.json derivation present
0103| PASS AA-06 expected.json == oracle (field for field)
0104| PASS AA-07 fixture.json id
0105| PASS AA-07 fixture.json config complete
0106| PASS AA-07 fixture.json expectedStatus in four states
0107| PASS AA-07 fixture.json derivation present
0108| PASS AA-07 expected.json == oracle (field for field)
0109| PASS AA-08 fixture.json id
0110| PASS AA-08 fixture.json config complete
0111| PASS AA-08 fixture.json expectedStatus in four states
0112| PASS AA-08 fixture.json derivation present
0113| PASS AA-08 expected.json == oracle (field for field)
0114| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
0115| PASS audit.ts rawDataModified literal false
0116| PASS types.ts rawDataModified: false type literal
0117| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
0118| PASS types.ts LIMITS maxSymbols 20
0119| PASS types.ts LIMITS maxPriceRows 100000
0120| PASS types.ts LIMITS maxActionRows 10000
0121| PASS types.ts LIMITS maxIntradayRows 250000
0122| PASS types.ts LIMITS maxFileBytes 25 MiB
0123| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0124| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0125| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0126| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0127| verify:fixtures OK (all checks passed)
0128| verify exit:0
0129| --- test:e2e ---
0130|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (1.5s)
0131|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (1.4s)
0132|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (1.2s)
0133|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (1.4s)
0134|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (863ms)
0135|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (1.2s)
0136|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (1.1s)
0137|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (1.0s)
0138|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (3.0s)
0139|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (1.3s)
0140|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.3s)
0141|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.2s)
0142|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.1s)
0143|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (1.8s)
0144|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (3.9s)
0145|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (13.6s)
0146|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.1s)
0147|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (191ms)
0148| 
0149|   18 passed (45.0s)
0150| e2e pipe done
````

## evidence/test_logs/FIX12-2-gates.txt (part 1/2)
SHA-256: 964af402b60ad405d5c78e145cf710520c89d3926e693c7c32e62822b80059b3
Bytes: 3185
Lines: 71
Part: 1/2, lines 1-55

````text
0001| === fix12-2 gates 2026-12-13T10:05:21Z ===
0002| --- repro-r12 coordinator (evidence config) ---
0003| 
0004| [2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
0005| [2m      Tests [22m [1m[32m26 passed[39m[22m[90m (26)[39m
0006| [2m   Start at [22m 10:05:23
0007| [2m   Duration [22m 722ms[2m (tests 50%, transform 36%, import 12%, worker 2%)[22m
0008| 
0009| --- r12 astra (evidence config) ---
0010| 
0011| [2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
0012| [2m      Tests [22m [1m[32m15 passed[39m[22m[90m (15)[39m
0013| [2m   Start at [22m 10:05:24
0014| [2m   Duration [22m 715ms[2m (tests 60%, transform 26%, import 12%, worker 1%)[22m
0015| 
0016| --- typecheck ---
0017| 
0018| > actionaudit@0.1.0 typecheck
0019| > tsc --noEmit
0020| 
0021| typecheck exit:0
0022| --- test ---
0023| [2m Test Files [22m [1m[32m58 passed[39m[22m[90m (58)[39m
0024| [2m      Tests [22m [1m[32m684 passed[39m[22m[90m (684)[39m
0025| [2m   Start at [22m 10:05:40
0026| [2m   Duration [22m 29.67s[2m (tests 82%, import 14%, transform 3%, worker 1%)[22m
0027| 
0028| [2m    Isolate [22m [33m58 workers spawned[39m[2m · ~570ms startup each (spawn + environment, per file)[22m
0029| [2m            [22m [2mat least ~10.46s faster with [22m[33misolate: false[39m[2m — reuses workers across files instead of one per file[22m
0030| 
0031| --- build ---
0032| 
0033| > actionaudit@0.1.0 build
0034| > vite build
0035| 
0036| vite v7.3.8 building client environment for production...
0037| transforming...
0038| ✓ 42 modules transformed.
0039| rendering chunks...
0040| computing gzip size...
0041| dist/index.html                         0.40 kB │ gzip:  0.27 kB
0042| dist/assets/audit.worker-Cs6o6fP-.js  134.94 kB
0043| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
0044| dist/assets/index-CIc8N-pV.js         299.16 kB │ gzip: 97.17 kB
0045| ✓ built in 2.95s
0046| build exit:0
0047| --- verify:fixtures ---
0048| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0049| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0050| verify:fixtures OK (all checks passed)
0051| --- verify-privacy ---
0052| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
0053| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
0054| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
0055| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
````

