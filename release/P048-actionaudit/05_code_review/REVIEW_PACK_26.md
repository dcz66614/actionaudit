## evidence/review/astra_output_round14.txt (part 2/2)
SHA-256: 3f946fd7891d16c1846f3d8d901f3693a1f2fa2539937be4bfb597d2fa21a9f8
Bytes: 102463
Lines: 1786
Part: 2/2, lines 757-1786

````text
0757|     if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
0758|     const record = actions
0759|       .filter(isValidSplitAction)
0760|       .filter((action) =>
0761|         action.symbol === current.symbol
0762|         && action.exDate > previous.date
0763|         && action.exDate <= current.date)
0764|       .sort((a, b) => a.sourceRow - b.sourceRow)[0];
0765| 
0766| exec
0767| /bin/bash -lc 'npm run verify:fixtures && npm test -- --no-cache tests/unit' in /home/hatch/workspace/p048-establishment-r14
0768| codex
0769| The sandbox blocked the Python oracle with `EPERM`. I’ve started an authorized rerun and will independently compare the TypeScript findings with the fixture expectations.
0770| exec
0771| /bin/bash -lc "cat tests/fixtures/AA-03/fixture.json | head -30; grep -nE 'expectedStatus|AA-0' tests/unit/audit.test.ts | head -24; nl -ba src/core/split-audit.ts | sed -n '425,445p;880,908p;990,1027p'; tail -6 /tmp/aa14-tests.log; git status --short" in /home/hatch/workspace/p048-establishment-r14
0772|  succeeded in 415ms:
0773| {
0774|   "id": "AA-03",
0775|   "title": "Real price shock that looks like a 2:1 split, no action record",
0776|   "config": {
0777|     "priceBasis": "UNADJUSTED",
0778|     "volumeBasis": "UNADJUSTED",
0779|     "adjCloseSemantics": "TOTAL_RETURN_ADJUSTED",
0780|     "dividendsFieldSemantics": "ORDINARY_ONLY",
0781|     "priceTolerancePct": 8,
0782|     "volumeSupportTolerancePct": 45,
0783|     "sessionPriceTolerancePct": 0.1,
0784|     "sessionVolumeTolerancePct": 0.5
0785|   },
0786|   "expectedStatus": "SUSPECTED_ANOMALY",
0787|   "derivation": "Close ratio across 2026-03-06 -> 2026-03-09 is 100/50 = 2, matching candidate ratio 2. But volume median ratio is 1050000/1000000 = 1.05 (only +5%, far from the x2 a split implies) and there is no split action record. Price ratio alone can never confirm a split -> at most SUSPECTED_ANOMALY, with real price shock as an alternative explanation."
0788| }18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
0789| 28:  expectedStatus: string;
0790| 32:    expectedStatus: string;
0791| 63:    expectedStatus: fixture.expectedStatus,
0792| 76:  'AA-01': ['SPLIT:CONSISTENT'],
0793| 77:  'AA-02': ['SPLIT:CONSISTENT'],
0794| 78:  'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
0795| 79:  'AA-04': ['DISTRIBUTION:CONSISTENT'],
0796| 80:  'AA-05': ['DISTRIBUTION:INDETERMINATE'],
0797| 81:  'AA-06': ['DISTRIBUTION:INDETERMINATE'],
0798| 82:  'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
0799| 83:  'AA-08': ['SESSION:INDETERMINATE'],
0800| 88:    const { expectedStatus } = await loadAuditFixture(id);
0801| 118:    expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
0802| 129:  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
0803| 130:    const report = await runFixture('AA-03');
0804| 137:  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
0805| 138:    const report = await runFixture('AA-06');
0806| 144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
0807| 145:    const report = await runFixture('AA-08');
0808| 151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
0809| 152:    const report = await runFixture('AA-01');
0810| 187:    const { config } = await loadAuditFixture('AA-01');
0811| 199:    const first = serializeReport(await runFixture('AA-05'));
0812|    425	      explanation: explanation.join(' '),
0813|    426	    },
0814|    427	    missing: missing.join(' '),
0815|    428	  };
0816|    429	}
0817|    430	
0818|    431	function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
0819|    432	  // Price support requires usable windows and proven price and currency bases.
0820|    433	  if (price.supported === undefined) return 'INDETERMINATE';
0821|    434	  if (!price.supported) {
0822|    435	    const { observedRatio, expectedRatio } = price;
0823|    436	    if (observedRatio !== undefined && expectedRatio !== undefined
0824|    437	      && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
0825|    438	      return 'CONFIRMED_INCONSISTENCY';
0826|    439	    }
0827|    440	    return 'SUSPECTED_ANOMALY';
0828|    441	  }
0829|    442	  // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
0830|    443	  // never be reported as CONSISTENT, even when the price factor checks out.
0831|    444	  if (volume.supported === undefined) return 'INDETERMINATE';
0832|    445	  if (volume.supported === false) return 'SUSPECTED_ANOMALY';
0833|    880	  let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
0834|    881	  // Neighboring recorded splits bound the window as well (R-01).
0835|    882	  const position = splitExDates.indexOf(record.exDate);
0836|    883	  const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
0837|    884	  const nextExDate = position >= 0 && position < splitExDates.length - 1
0838|    885	    ? splitExDates[position + 1]
0839|    886	    : undefined;
0840|    887	  if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
0841|    888	  if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
0842|    889	
0843|    890	  const preMedianClose = medianDecimal(pre.map((row) => row.close));
0844|    891	  const postMedianClose = medianDecimal(post.map((row) => row.close));
0845|    892	  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0846|    893	  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0847|    894	  if (priceRatio === undefined) return undefined;
0848|    895	
0849|    896	  const windowCandidate = selectSplitCandidate(priceRatio);
0850|    897	  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0851|    898	  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0852|    899	  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
0853|    900	    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
0854|    901	    : undefined;
0855|    902	  const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
0856|    903	  const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
0857|    904	
0858|    905	  const dropped = affectingDroppedRows(
0859|    906	    current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
0860|    907	  );
0861|    908	  const check = checkSplitWindow({ pre, post }, record, config, dropped);
0862|    990	  const priceCurrencyBasisProven = currencyEvidence === undefined;
0863|    991	  const commonCurrencyBasisAssumed = priceCurrencyBasisProven
0864|    992	    && gateRows.every((row) => row.currency === undefined);
0865|    993	  const anchorGap = (start: string, end: string) => {
0866|    994	    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
0867|    995	    return {
0868|    996	      definite: definite.sort((a, b) => compareText(a.date, b.date)),
0869|    997	      possible,
0870|    998	    };
0871|    999	  };
0872|   1000	  const firstGap = anchorGap(previous.date, current.date);
0873|   1001	  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
0874|   1002	  // Fix-9 F-01: a certain price row dropped inside the first anchor
0875|   1003	  // gap (between the last pre-jump row and the first post-jump row)
0876|   1004	  // for a currency conflict is a complete price observation rejected
0877|   1005	  // only for its currency declaration: the series contains an
0878|   1006	  // observation on that day, so the move's first leg is dated there.
0879|   1007	  // The event is dated to the earliest such day; firstObservedDate
0880|   1008	  // keeps the first surviving post-jump row, and the hypothesis text
0881|   1009	  // discloses the difference. Rows dropped for unusable values carry
0882|   1010	  // no observation to date a leg to and do not shift the event date.
0883|   1011	  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
0884|   1012	
0885|   1013	  // The scan locates potentially relevant windows by their raw close values.
0886|   1014	  // Candidate-based evidence requires a proven window currency basis.
0887|   1015	  const preMedianClose = medianDecimal(pre.map((row) => row.close));
0888|   1016	  const postMedianClose = medianDecimal(post.map((row) => row.close));
0889|   1017	  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0890|   1018	  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0891|   1019	  if (priceRatio === undefined) return undefined;
0892|   1020	
0893|   1021	  const windowCandidate = selectSplitCandidate(priceRatio);
0894|   1022	  if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
0895|   1023	    return undefined;
0896|   1024	  }
0897|   1025	  // The anchoring jump itself must sit closer to the candidate than to no
0898|   1026	  // jump. For a merged cluster the relevant jump is the combined overnight
0899|   1027	  // move (product of the single-day ratios): one leg of a two-day move can
0900|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 121ms
0901|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 192ms
0902|      × never confirms a split without an action record (AA-03 guard) 189ms
0903|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 12598ms
0904|    ❯ split-like hypotheses (T006) (10)
0905|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 205ms
0906| ?? evidence/review/astra_output_round14.txt
0907| ?? evidence/review/astra_prompt_round14.md
0908| 
0909|  succeeded in 39404ms:
0910| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0911| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0912| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0913| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0914| verify:fixtures FAILED (8 check(s))
0915| 
0916| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯
0917| 
0918| 
0919|  Test Files  4 failed | 57 passed (61)
0920|       Tests  23 failed | 714 passed (737)
0921|    Start at  10:28:39
0922|    Duration  37.17s (tests 76%, import 12%, transform 11%, worker 2%)
0923| 
0924|     Isolate  61 workers spawned · ~624ms startup each (spawn + environment, per file)
0925|              at least ~12.06s faster with isolate: false — reuses workers across files instead of one per file
0926| 
0927| 
0928| exec
0929| /bin/bash -lc "(sed -n '1,75p' tests/unit/repro-r13-astra.test.ts | grep -v vitest; cat <<'EOF'
0930| for(const [a,t] of [[1839999,8],[1840000,8],[2160000,8],[2160001,8],[1900000,4],[1900000,5],[1400000,31],[1420000,31]]){
0931| const rs=rows([a,a,a,a,a,1000000,a/4,a/4,a/4,a/4,a/4])
0932| const run=()=>coreReport(rs,[],{...CONFIG,priceTolerancePct:t})
0933| const r=run();console.log(t,serializeReport(r)===serializeReport(run()),finding(r)?.status,finding(r)?.hypothesis)
0934| }
0935| for(const ds of [[10,11],[8,9],[7,9,10,14]]){let f=finding(coreReport(ds.map(d=>price(day(d),100,d,'EUR')),[split()]));console.log(f.status,f.hypothesis,f.missingEvidence,f.evidence.map(e=>e.explanation))}
0936| EOF
0937| ) | node_modules/.bin/esbuild --bundle --platform=node --loader=ts --sourcefile=tests/unit/local.ts --log-level=error | node" in /home/hatch/workspace/p048-establishment-r14
0938|  succeeded in 412ms:
0939| ✘ [ERROR] Could not resolve "../../src/core/audit"
0940| 
0941|     tests/unit/local.ts:2:25:
0942|       2 │ import { runAudit } from '../../src/core/audit';
0943|         ╵                          ~~~~~~~~~~~~~~~~~~~~~~
0944| 
0945| ✘ [ERROR] Could not resolve "../../src/io/export"
0946| 
0947|     tests/unit/local.ts:3:32:
0948|       3 │ import { serializeReport } from '../../src/io/export';
0949|         ╵                                 ~~~~~~~~~~~~~~~~~~~~~
0950| 
0951| ✘ [ERROR] Could not resolve "../../src/core/types"
0952| 
0953|     tests/unit/local.ts:6:7:
0954|       6 │ } from '../../src/core/types';
0955|         ╵        ~~~~~~~~~~~~~~~~~~~~~~
0956| 
0957| ✘ [ERROR] Could not resolve "../../src/worker/audit.worker"
0958| 
0959|     tests/unit/local.ts:7:35:
0960|       7 │ import { handleAuditRequest } from '../../src/worker/audit.worker';
0961|         ╵                                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
0962| 
0963| 
0964| exec
0965| /bin/bash -lc "(sed -n '1,76p' tests/unit/repro-r13-astra.test.ts | grep -v vitest | sed 's|../../src|./src|g'; cat <<'EOF'
0966| for(const [a,t] of [[1839999,8],[1840000,8],[2160000,8],[2160001,8],[1900000,4],[1900000,5],[1400000,31],[1420000,31]]){
0967| const rs=rows([a,a,a,a,a,1000000,a/4,a/4,a/4,a/4,a/4])
0968| const run=()=>coreReport(rs,[],{...CONFIG,priceTolerancePct:t})
0969| const r=run();console.log(t,serializeReport(r)===serializeReport(run()),finding(r)?.status,finding(r)?.hypothesis)
0970| }
0971| for(const ds of [[10,11],[8,9],[7,9,10,14]]){let f=finding(coreReport(ds.map(d=>price(day(d),100,d,'EUR')),[split()]));console.log(f.status,f.hypothesis,f.missingEvidence,f.evidence.map(e=>e.explanation))}
0972| EOF
0973| ) | node_modules/.bin/esbuild --bundle --platform=node --loader=ts --sourcefile=tests/unit/local.ts --log-level=error | node" in /home/hatch/workspace/p048-establishment-r14
0974|  succeeded in 605ms:
0975| ✘ [ERROR] Unexpected end of file
0976| 
0977|     tests/unit/local.ts:82:0:
0978|       82 │ 
0979|          ╵ ^
0980| 
0981| 
0982| exec
0983| /bin/bash -lc "(sed -n '1,75p' tests/unit/repro-r13-astra.test.ts | grep -v vitest | sed 's|../../src|./src|g'; cat <<'EOF'
0984| for(const [a,t] of [[1839999,8],[1840000,8],[2160000,8],[2160001,8],[1900000,4],[1900000,5],[1400000,31],[1420000,31]]){
0985| const rs=rows([a,a,a,a,a,1000000,a/4,a/4,a/4,a/4,a/4])
0986| const run=()=>coreReport(rs,[],{...CONFIG,priceTolerancePct:t})
0987| const r=run();console.log(t,serializeReport(r)===serializeReport(run()),finding(r)?.status,finding(r)?.hypothesis)
0988| }
0989| for(const ds of [[10,11],[8,9],[7,9,10,14]]){let f=finding(coreReport(ds.map(d=>price(day(d),100,d,'EUR')),[split()]));console.log(f.status,f.hypothesis,f.missingEvidence,f.evidence.map(e=>e.explanation))}
0990| EOF
0991| ) | node_modules/.bin/esbuild --bundle --platform=node --loader=ts --sourcefile=tests/unit/local.ts --log-level=error | node" in /home/hatch/workspace/p048-establishment-r14
0992|  exited 1 in 2297ms:
0993| 8 true SUSPECTED_ANOMALY X close moved by a close ratio of 1.839999 on 2026-03-10 and by a further close ratio of 2.173914224953383126838655891 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0994| 8 true SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.84 on 2026-03-10 and by a further close ratio of 2.173913043478260869565217391 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0995| 8 true SUSPECTED_ANOMALY X close moved by a split-like ratio of 2.16 on 2026-03-10 and by a further split-like ratio of 1.851851851851851851851851852 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0996| 8 true SUSPECTED_ANOMALY X close moved by a close ratio of 2.160001 on 2026-03-10 and by a further split-like ratio of 1.851850994513428466005339812 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0997| 4 true SUSPECTED_ANOMALY X close moved by a close ratio of 1.9 on 2026-03-10 and by a further close ratio of 2.105263157894736842105263158 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0998| 5 true SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.9 on 2026-03-10 and by a further close ratio of 2.105263157894736842105263158 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
0999| 31 true SUSPECTED_ANOMALY X close moved by a close ratio of 1.4 on 2026-03-10 and by a further split-like ratio of 2.857142857142857142857142857 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1000| 31 true SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.42 on 2026-03-10 and by a further split-like ratio of 2.816901408450704225352112676 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1001| [stdin]:6198
1002|   console.log(f.status, f.hypothesis, f.missingEvidence, f.evidence.map((e) => e.explanation));
1003|                                                                     ^
1004| 
1005| TypeError: Cannot read properties of undefined (reading 'map')
1006|     at [stdin]:6198:69
1007|     at runScriptInThisContext (node:internal/vm:219:10)
1008|     at node:internal/process/execution:451:12
1009|     at [stdin]-wrapper:6:24
1010|     at runScriptInContext (node:internal/process/execution:449:60)
1011|     at evalFunction (node:internal/process/execution:283:30)
1012|     at evalTypeScript (node:internal/process/execution:295:3)
1013|     at node:internal/main/eval_stdin:51:5
1014|     at Socket.<anonymous> (node:internal/process/execution:205:5)
1015|     at Socket.emit (node:events:526:24)
1016| 
1017| Node.js v24.22.1
1018| 
1019| exec
1020| /bin/bash -lc "(sed -n '1,75p' tests/unit/repro-r13-astra.test.ts | grep -v vitest | sed 's|../../src|./src|g'; cat <<'EOF'
1021| for(const [a,t] of [[1839999,8],[1840000,8],[2160000,8],[2160001,8],[1900000,4],[1900000,5],[1400000,31],[1420000,31]]){
1022| const rs=rows([a,a,a,a,a,1000000,a/4,a/4,a/4,a/4,a/4])
1023| const run=()=>coreReport(rs,[],{...CONFIG,priceTolerancePct:t})
1024| const r=run();console.log(t,serializeReport(r)===serializeReport(run()),finding(r)?.status,finding(r)?.hypothesis)
1025| }
1026| for(const ds of [[10,11],[8,9],[7,9,10,14]]){let f=finding(coreReport(ds.map(d=>price(day(d),100,d,'EUR')),[split()]));console.log(f.status,f.hypothesis,f.missingEvidence,Object.keys(f))}
1027| EOF
1028| ) | node_modules/.bin/esbuild --bundle --platform=node --loader=ts --sourcefile=tests/unit/local.ts --log-level=error | node | tail -40; sed -n '90,119p' tests/unit/audit.test.ts; grep -n \"window\\|ratio\" src/core/split-audit.ts | grep -E \""'^(10[78]|11[0-9]|12[0-9])" | head -20' in /home/hatch/workspace/p048-establishment-r14
1029|  succeeded in 1891ms:
1030|   'status',
1031|   'severity',
1032|   'symbol',
1033|   'eventDate',
1034|   'hypothesis',
1035|   'supportingEvidence',
1036|   'counterEvidence',
1037|   'alternatives',
1038|   'missingEvidence'
1039| ]
1040| INDETERMINATE X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is unavailable, expected post-split median close 25. [
1041|   'The price window needs rows both before and on or after the ex-date.'
1042| ] [
1043|   'id',
1044|   'category',
1045|   'code',
1046|   'status',
1047|   'severity',
1048|   'symbol',
1049|   'eventDate',
1050|   'hypothesis',
1051|   'supportingEvidence',
1052|   'counterEvidence',
1053|   'alternatives',
1054|   'missingEvidence'
1055| ]
1056| CONFIRMED_INCONSISTENCY X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 1, expected post-split median close 25 (window 2026-03-07 to 2026-03-14). [ 'The window and basis declarations are complete.' ] [
1057|   'id',
1058|   'category',
1059|   'code',
1060|   'status',
1061|   'severity',
1062|   'symbol',
1063|   'eventDate',
1064|   'hypothesis',
1065|   'supportingEvidence',
1066|   'counterEvidence',
1067|   'alternatives',
1068|   'missingEvidence'
1069| ]
1070| 
1071|     expect(validateAuditReportShape(report)).toEqual([]);
1072|     expect(report.rawDataModified).toBe(false);
1073|     expect(report.appVersion).toBe(APP_VERSION);
1074|     expect(report.createdAt).toBe(CREATED_AT);
1075| 
1076|     const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
1077|     expect(summaryTotal).toBe(report.findings.length);
1078|     expect(report.findings.length).toBeGreaterThan(0);
1079| 
1080|     for (const finding of report.findings) {
1081|       expect(finding.supportingEvidence.length).toBeGreaterThan(0);
1082|       expect(finding.counterEvidence.length).toBeGreaterThan(0);
1083|       expect(finding.alternatives.length).toBeGreaterThan(0);
1084|       expect(finding.missingEvidence.length).toBeGreaterThan(0);
1085|       for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
1086|         expect(evidence.rowRefs.length).toBeGreaterThan(0);
1087|         expect(evidence.formulaId.length).toBeGreaterThan(0);
1088|       }
1089|       expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
1090|     }
1091| 
1092|     const multiset = report.findings
1093|       .map((finding) => `${finding.category}:${finding.status}`)
1094|       .sort();
1095|     expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
1096|     // The fixture's declared expected status is part of the multiset, and
1097|     // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
1098|     expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
1099|     const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
1100| 1070:      ? 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).'
1101| 1071:      : 'close-ratio jumps within one window are reported as one hypothesis (combined window ratio above).';
1102| 1080:        ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
1103| 1081:        : `Single-day close ratio into ${anchorRow.date}`;
1104| 1106:  // Fix-6 J-04: evidence inherits the main computation's window,
1105| 1107:  // symbol and type constraints. Within that window a reliable
1106| 1110:  // window input for this symbol incomplete.
1107| 1147:      + `and falls in the judged window; its reliable date excludes it as a record for the event date ${current.date}.`
1108| 1148:    : `A dropped record reliably dated ${entry.exDate} (${droppedRowIdentity(entry)}) has a date inside the judged window range; `
1109| 1164:      + `judged window; whether it relates to this ${priceCurrencyBasisProven ? 'jump' : 'observed price move'} is unknown.`)
1110| 1174:        + `during parsing or validation, so its declared ratio cannot be used and ${unconfirmed}.`,
1111| 1200:        rowRefs: windowRefs,
1112| 1209:  // Fix-5 L-01: window-internal dropped split records reliably
1113| 1210:  // dated on another date are window evidence only. They are
1114| 1216:      observed: `dropped split ${singleOffDateSplit ? 'record' : 'records'} dated inside the window `
1115| 1228:      observed: `dropped ${offDateUnknownRows.length === 1 ? 'record' : 'records'} reliably dated inside the window but not at this date, `
1116| 1241:      ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
1117| 1242:        + 'the record was provided but dropped before the audit, so its ratio is unknown.'
1118| 1265:      'No currency is declared for the window price rows; the window price ratios assume a common currency basis.',
1119| 1284:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
1120| 
1121|  succeeded in 45444ms:
1122| 
1123| > actionaudit@0.1.0 verify:fixtures
1124| > node scripts/verify-fixtures.mjs
1125| 
1126| PASS AA-01 fixture.json id
1127| PASS AA-01 fixture.json config complete
1128| PASS AA-01 fixture.json expectedStatus in four states
1129| PASS AA-01 fixture.json derivation present
1130| PASS AA-01 expected.json == oracle (field for field)
1131| PASS AA-02 fixture.json id
1132| PASS AA-02 fixture.json config complete
1133| PASS AA-02 fixture.json expectedStatus in four states
1134| PASS AA-02 fixture.json derivation present
1135| PASS AA-02 expected.json == oracle (field for field)
1136| PASS AA-03 fixture.json id
1137| PASS AA-03 fixture.json config complete
1138| PASS AA-03 fixture.json expectedStatus in four states
1139| PASS AA-03 fixture.json derivation present
1140| PASS AA-03 expected.json == oracle (field for field)
1141| PASS AA-04 fixture.json id
1142| PASS AA-04 fixture.json config complete
1143| PASS AA-04 fixture.json expectedStatus in four states
1144| PASS AA-04 fixture.json derivation present
1145| PASS AA-04 expected.json == oracle (field for field)
1146| PASS AA-05 fixture.json id
1147| PASS AA-05 fixture.json config complete
1148| PASS AA-05 fixture.json expectedStatus in four states
1149| PASS AA-05 fixture.json derivation present
1150| PASS AA-05 expected.json == oracle (field for field)
1151| PASS AA-06 fixture.json id
1152| PASS AA-06 fixture.json config complete
1153| PASS AA-06 fixture.json expectedStatus in four states
1154| PASS AA-06 fixture.json derivation present
1155| PASS AA-06 expected.json == oracle (field for field)
1156| PASS AA-07 fixture.json id
1157| PASS AA-07 fixture.json config complete
1158| PASS AA-07 fixture.json expectedStatus in four states
1159| PASS AA-07 fixture.json derivation present
1160| PASS AA-07 expected.json == oracle (field for field)
1161| PASS AA-08 fixture.json id
1162| PASS AA-08 fixture.json config complete
1163| PASS AA-08 fixture.json expectedStatus in four states
1164| PASS AA-08 fixture.json derivation present
1165| PASS AA-08 expected.json == oracle (field for field)
1166| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
1167| PASS audit.ts rawDataModified literal false
1168| PASS types.ts rawDataModified: false type literal
1169| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
1170| PASS types.ts LIMITS maxSymbols 20
1171| PASS types.ts LIMITS maxPriceRows 100000
1172| PASS types.ts LIMITS maxActionRows 10000
1173| PASS types.ts LIMITS maxIntradayRows 250000
1174| PASS types.ts LIMITS maxFileBytes 25 MiB
1175| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
1176| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
1177| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
1178| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
1179| verify:fixtures OK (all checks passed)
1180| 
1181| > actionaudit@0.1.0 test
1182| > vitest run --no-cache tests/unit
1183| 
1184| 
1185|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r14
1186| 
1187| 
1188|  Test Files  61 passed (61)
1189|       Tests  737 passed (737)
1190|    Start at  10:29:15
1191|    Duration  39.48s (tests 82%, import 13%, transform 3%, worker 2%)
1192| 
1193|     Isolate  61 workers spawned · ~692ms startup each (spawn + environment, per file)
1194|              at least ~13.38s faster with isolate: false — reuses workers across files instead of one per file
1195| 
1196| 
1197| exec
1198| /bin/bash -lc "(sed -n '1,75p' tests/unit/repro-r13-astra.test.ts | grep -v vitest | sed 's|../../src|./src|g'; cat <<'EOF'
1199| for(const [a,t] of [[1839999,8],[1840000,8],[2160000,8],[2160001,8],[1900000,4],[1900000,5],[1400000,31],[1420000,31]]){
1200| const rs=rows([a,a,a,a,a,1000000,a/4,a/4,a/4,a/4,a/4])
1201| const run=()=>coreReport(rs,[],{...CONFIG,priceTolerancePct:t})
1202| const r=run();if(a===2160001) console.log(JSON.stringify(finding(r)));else void(t,serializeReport(r)===serializeReport(run()),finding(r)?.status,finding(r)?.hypothesis)
1203| }
1204| for(const ds of [[10,11],[8,9],[7,9,10,14]]){let f=finding(coreReport(ds.map(d=>price(day(d),100,d,'EUR')),[split()]));console.log(f.status,f.hypothesis,f.missingEvidence,[...f.supportingEvidence,...f.counterEvidence].map(e=>e.explanation))}
1205| EOF
1206| ) | node_modules/.bin/esbuild --bundle --platform=node --loader=ts --sourcefile=tests/unit/local.ts --log-level=error | node | cut -c1-1900; npm test -- --no-cache --reporter=verbose tests/unit/repro-r13* tests/unit/fix13* tests/unit/audit.test.ts | awk '/✓/{a["'$2]++} /Tests  |Test Files/{print} END{for(i in a)print i,a[i]}'"' | tail -10" in /home/hatch/workspace/p048-establishment-r14
1207|  succeeded in 3184ms:
1208| {"id":"F-0001","category":"SPLIT","code":"SPLIT_LIKE_JUMP_NO_RECORD","status":"SUSPECTED_ANOMALY","severity":"MEDIUM","symbol":"X","eventDate":"2026-03-10","hypothesis":"X close moved by a close ratio of 2.160001 on 2026-03-10 and by a further split-like ratio of 1.851850994513428466005339812 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.","supportingEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.PRICE_RATIO","observed":"4","expected":"4","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"prices:prices.csv","row":3},{"file":"prices:prices.csv","row":4},{"file":"prices:prices.csv","row":5},{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":8},{"file":"prices:prices.csv","row":9},{"file":"prices:prices.csv","row":10},{"file":"prices:prices.csv","row":11},{"file":"prices:prices.csv","row":12}],"explanation":"The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split."},{"formulaId":"SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO","observed":"2.160001","rowRefs":[{"file":"prices:prices.csv","row":6},{"file":"prices:prices.csv","row":7}],"explanation":"Single-day close ratio into 2026-03-10; adjacent close-ratio jumps within one window are reported as one hypothesis (combined window ratio above)."},{"formulaId":"SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO","observed":"1.851850994513428466005339812","rowRefs":[{"file":"prices:prices.csv","row":7},{"file":"prices:prices.csv","row":8}],"explanation":"Single-day close ratio into 2026-03-11; adjacent close-ratio jumps within one window are reported as one hypothesis (combined window ratio above)."}],"counterEvidence":[{"formulaId":"SPLIT.HYPOTHESIS.NO_ACTION_RECORD","observed":"no split action record","rowRefs":[{"file":"prices:prices.csv","row":2},{"file":"pri
1209| INDETERMINATE X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is unavailable. [
1210|   'The price window needs rows both before and on or after the ex-date.'
1211| ] [
1212|   'The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.',
1213|   'The available factor comparisons yielded no counter-evidence.'
1214| ]
1215| INDETERMINATE X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is unavailable, expected post-split median close 25. [
1216|   'The price window needs rows both before and on or after the ex-date.'
1217| ] [
1218|   'The corporate action record declares a stock_split ex-date 2026-03-10.',
1219|   'The available factor comparisons yielded no counter-evidence.'
1220| ]
1221| CONFIRMED_INCONSISTENCY X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 1, expected post-split median close 25 (window 2026-03-07 to 2026-03-14). [ 'The window and basis declarations are complete.' ] [
1222|   'The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.',
1223|   'The median price ratio falls outside tolerance for the declared UNADJUSTED basis.',
1224|   'The median volume ratio falls outside tolerance for the declared UNADJUSTED basis.',
1225|   'The observed price ratio matches the alternative factor 1 within tolerance while refuting the recorded factor 4; the data deterministically follow a different concrete factor than the record declares.'
1226| ]
1227|  Test Files  4 passed (4)
1228|       Tests  73 passed (73)
1229| tests/unit/repro-r13-astra.test.ts 33
1230| tests/unit/repro-r13-coordinator.test.ts 15
1231| tests/unit/audit.test.ts 20
1232| tests/unit/fix13-regressions.test.ts 5
1233| 
1234| exec
1235| /bin/bash -lc "git status --short; nl -ba src/core/split-audit.ts | sed -n '1080,1097p'; grep -nE 'cluster|index -' src/core/split-audit.ts | tail -14; grep -n '0.909\\|neutral' tests/unit/fix12*" in /home/hatch/workspace/p048-establishment-r14
1236|  succeeded in 0ms:
1237| ?? evidence/review/astra_output_round14.txt
1238| ?? evidence/review/astra_prompt_round14.md
1239|   1080	        ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
1240|   1081	        : `Single-day close ratio into ${anchorRow.date}`;
1241|   1082	      if (definite.length > 0) {
1242|   1083	        explanation += `, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
1243|   1084	          + `(${definite.map(({ identity }) => identity).join(', ')})`;
1244|   1085	      }
1245|   1086	      if (possible.length > 0) {
1246|   1087	        explanation += '; dropped price data with unknown attribution '
1247|   1088	          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap`;
1248|   1089	      }
1249|   1090	      if (isMerged) {
1250|   1091	        explanation += possible.length > 0 ? `. Adjacent ${mergeNote}` : `; adjacent ${mergeNote}`;
1251|   1092	      } else {
1252|   1093	        explanation += '.';
1253|   1094	      }
1254|   1095	      supportingEvidence.push({
1255|   1096	        formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
1256|   1097	        observed: decimalToString(anchor.singleDayRatio),
1257| 1029:  const combinedJump = cluster.reduce(
1258| 1062:  const isMerged = cluster.length > 1;
1259| 1063:  const legs = cluster.map((anchor, index) => ({
1260| 1072:    for (const anchor of cluster) {
1261| 1073:      const previousRow = rows[anchor.index - 1]!;
1262| 1336:    singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
1263| 1394:    let cluster: JumpAnchor[] = [];
1264| 1396:      if (cluster.length === 0) return;
1265| 1397:      const firstPosition = anchors.indexOf(cluster[0]!);
1266| 1400:        rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
1267| 1404:      cluster = [];
1268| 1424:      const lastInCluster = cluster[cluster.length - 1];
1269| 1425:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
1270| 1428:      cluster.push(anchor);
1271| 121:    // R13 B-01 reclassifies 3.333 as neutral because it is 11.1% from candidate 3, outside the 8% tolerance.
1272| 141:    expect(finding.hypothesis).toContain('by a close ratio of 0.909');
1273| 142:    // R13 B-01 reclassifies 4.4 as neutral because it is 10% from candidate 4, outside the 8% tolerance.
1274| 145:    expect(finding.hypothesis).not.toContain('split-like ratio of 0.909');
1275| 
1276| exec
1277| /bin/bash -lc "grep -n 'adjacent\\|相邻' 05_code_review/REVIEW_REPORT_R13.md | cut -c1-220; (sed -n '1,75p' tests/unit/repro-r13-astra.test.ts | grep -v vitest | sed 's|../../src|./src|g'; cat <<'EOF'
1278| const f=finding(coreReport(rows([100,100,100,100,100,50,50,50,50,50,25,25,25,25,25]),[]));console.log(f.hypothesis,f.supportingEvidence.map(e=>e.explanation))
1279| EOF
1280| ) | node_modules/.bin/esbuild --bundle --platform=node --loader=ts --sourcefile=tests/unit/local.ts --log-level=error | node" in /home/hatch/workspace/p048-establishment-r14
1281|  succeeded in 70ms:
1282| 98:- **问题**：合并 finding 中中性腿（1.2，假设文本正确称 close ratio）的 SINGLE_DAY_RATIO 证据说明称「Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are rep
1283| 100:- **期望**（§6.2、§7.4）：合并含未获 split-like 资格的腿时分组句改中性措辞（如「adjacent close-ratio jumps …」），或逐腿按其 splitLike 资格选用措辞。
1284| X close moved by a split-like ratio of 2 on 2026-03-10 and by a further split-like ratio of 2 on 2026-03-15, a combined window ratio of 4 (window 2026-03-05 to 2026-03-19; candidate 4:1, window-median volume ratio 1) with no split action record. [
1285|   'The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.',
1286|   'Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).',
1287|   'Single-day close ratio into 2026-03-15; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).'
1288| ]
1289| 
1290| codex
1291| # ActionAudit — T013 Round 14, targeted B review
1292| 
1293| **Overall verdict: GO for release freeze.**
1294| 
1295| All five reviewed issues are **FIXED** within their Round 13 acceptance criteria. The full unit suite passed, the eight fixture conclusion sets remain exact, and no erroneous conclusion upgrades were identified.
1296| 
1297| | Severity | New findings |
1298| |---|---:|
1299| | P0 | 0 |
1300| | P1 | 0 |
1301| | P2 | 0 |
1302| | P3 | 1 |
1303| 
1304| Reviewed commit `e5ea9e5`, against base `757e345`, including fix-13 commit `7b869cb`. The review was read-only and local. No tracked files were modified.
1305| 
1306| ## 1. Adjudication
1307| 
1308| | ID | Verdict | Implementation evidence | Regression coverage |
1309| |---|---|---|---|
1310| | B-01 | **FIXED** | `src/core/split-audit.ts:720–725` combines configured relative tolerance with strict log-distance comparison. Both recorded and merged paths pass the configuration at `:931` and `:1063–1067`. | `tests/unit/repro-r13-coordinator.test.ts:78–186` (Q1–Q6), `tests/unit/repro-r13-astra.test.ts:76–88`, `tests/unit/fix13-regressions.test.ts:67` |
1311| | B-02 | **FIXED** | `src/core/evidence.ts:104–112,116–132,192–195` renders the window ranges. `src/core/split-audit.ts:623–626,922–923,1331–1332` derives endpoints from the selected median rows. | `tests/unit/repro-r13-coordinator.test.ts:191–244` (Q7–Q9), `tests/unit/fix13-regressions.test.ts:91,106` |
1312| | B-03 | **FIXED** | `src/core/split-audit.ts:1062–1072,1090–1092` selects the collective description through `legs.every(...)`. `src/core/evidence.ts:177–191` preserves individual leg classifications. | `tests/unit/repro-r13-coordinator.test.ts:298` (Q15), `tests/unit/repro-r13-astra.test.ts:121`, `tests/unit/fix13-regressions.test.ts:125,145` |
1313| | C-02 | **FIXED** | `src/core/split-audit.ts:720–725,1063–1067` closes the remaining tolerance gap. `src/core/evidence.ts:177–191` uses the resulting classification separately for each leg. | `tests/unit/fix12-regressions.test.ts:121–145`, coordinator Q1–Q6, Astra boundary matrix |
1314| | K-03 | **FIXED** | `src/core/split-audit.ts:880–908,1015–1024,1062–1097` and `src/core/evidence.ts:104–195` align median attribution, qualification and evidence descriptions across the three previously outstanding B issues. | Coordinator Q1–Q15, Astra 33-case suite, all five `fix13-regressions` tests |
1315| 
1316| The K-03 verdict concerns the specific residual defects carried forward from Round 13. A separate minor wording issue identified during this review is documented below.
1317| 
1318| ## 2. Acceptance-criteria checks
1319| 
1320| ### 2.1 B-01 — tolerance and log-distance boundaries
1321| 
1322| The current implementation is:
1323| 
1324| ```ts
1325| function legIsSplitLike(ratio: Decimal, tolerancePct: number): boolean {
1326|   const candidate = selectSplitCandidate(ratio);
1327|   return withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct)
1328|     && candidate.logResidual.lt(logResidual(ratio, new Decimal(1)));
1329| }
1330| ```
1331| 
1332| Source: `src/core/split-audit.ts:720–725`.
1333| 
1334| I executed additional in-memory local behavioral tests through `runAudit`, using merged hypotheses with a combined window ratio of 4 and no split record.
1335| 
1336| | Leg ratio | Configured tolerance | Residual against 2 | Actual qualification | Result |
1337| |---:|---:|---:|---|---|
1338| | 1.839999 | 8% | 8.00005% | `close ratio` | PASS |
1339| | 1.84 | 8% | 8% | `split-like ratio` | PASS |
1340| | 2.16 | 8% | 8% | `split-like ratio` | PASS |
1341| | 2.160001 | 8% | 8.00005% | `close ratio` | PASS |
1342| | 1.9 | 4% | 5% | `close ratio` | PASS |
1343| | 1.9 | 5% | 5% | `split-like ratio` | PASS |
1344| | 1.4 | 31% | 30% | `close ratio` | PASS |
1345| | 1.42 | 31% | 29% | `split-like ratio` | PASS |
1346| 
1347| All eight findings remained `SUSPECTED_ANOMALY`.
1348| 
1349| **Boundary assessment**
1350| 
1351| - Both exact 8% endpoints are inclusive.
1352| - Both immediately exterior values are rejected.
1353| - The classification follows `priceTolerancePct`.
1354| - The additional log-distance condition has observable independent effect at wider tolerances.
1355| 
1356| For candidate 2, the equal-log-distance boundary against 1 is √2 ≈ 1.414214. Consequently, 1.4 at 31% tolerance passes the relative-residual condition but correctly remains neutral because it is closer to no jump.
1357| 
1358| At the default 8% tolerance, the qualifying interval for candidate 2 is already entirely above √2. The additional condition therefore introduces no excessive rejection within that interval. The reciprocal direction has the corresponding geometric boundary.
1359| 
1360| The log-distance guard is appropriately conservative under the reviewed criteria.
1361| 
1362| ### 2.2 B-02 — window attribution
1363| 
1364| | Path | Implementation | Observed result |
1365| |---|---|---|
1366| | No record | `split-audit.ts:1015–1019,1331–1332`, `evidence.ts:192–195` | Range matches outer median-window endpoints. |
1367| | Recorded anchor | `split-audit.ts:880–908,922–923`, `evidence.ts:104–112` | Range follows the bounded pre/post arrays, including neighboring split restrictions. |
1368| | Check only | `split-audit.ts:620–626`, `evidence.ts:116–132` | Range appears only when both sides contain rows. |
1369| 
1370| Additional local behavioral tests used a declared 4:1 split dated `2026-03-10`, EUR prices and an unadjusted basis.
1371| 
1372| | Available price dates | Observed hypothesis | Status |
1373| |---|---|---|
1374| | March 10–11 only | `the window-median close ratio is unavailable.` | `INDETERMINATE` |
1375| | March 8–9 only | `the window-median close ratio is unavailable, expected post-split median close 25.` | `INDETERMINATE` |
1376| | March 7, 9, 10, 14, all closes 100 | Ratio 1, expected close 25, `(window 2026-03-07 to 2026-03-14)` | `CONFIRMED_INCONSISTENCY` |
1377| 
1378| Both empty-side cases correctly suppress the range and numerical observed ratio. The pre-only expected close is still computable from the available pre median and recorded factor.
1379| 
1380| The third case is a positive confirmation control. The recorded factor is 4 while the observed factor is exactly 1, with a declared unadjusted basis. The resulting confirmation is supported by the existing alternative-factor rule.
1381| 
1382| The zero-median cases also passed the existing regressions, including the respective expected-value withholding and missing-evidence disclosures.
1383| 
1384| ### 2.3 B-03 — mixed-cluster qualification
1385| 
1386| The collective sentence is selected using:
1387| 
1388| ```ts
1389| const mergeNote = legs.every((leg) => leg.splitLike)
1390|   ? 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).'
1391|   : 'close-ratio jumps within one window are reported as one hypothesis (combined window ratio above).';
1392| ```
1393| 
1394| Source: `src/core/split-audit.ts:1069–1071`.
1395| 
1396| A tested mixed cluster produced:
1397| 
1398| > X close moved by a close ratio of 2.160001 on 2026-03-10 and by a further split-like ratio of 1.851850994513428466005339812 on 2026-03-11, a combined window ratio of 4 …
1399| 
1400| Both `SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO` explanations used the neutral collective description.
1401| 
1402| This is an appropriate level of conservatism. The finding retains the qualified leg's individual designation, numerical value and date. The group description makes a claim valid for every constituent leg.
1403| 
1404| All-qualified clusters retain `split-like jumps`, as verified by `tests/unit/fix13-regressions.test.ts:125`.
1405| 
1406| ### 2.4 Evidence consistency and conclusion conservatism
1407| 
1408| The targeted inspection covered hypothesis text, supporting and counter-evidence explanations, missing evidence, currency disclosures and conclusion selection.
1409| 
1410| | Check | Assessment |
1411| |---|---|
1412| | Neutral individual leg versus collective split-like wording | PASS |
1413| | Window ratio versus dated anchor ratio | PASS |
1414| | Empty-side windows versus displayed observations | PASS |
1415| | Zero-median expected-value disclosures | PASS |
1416| | Missing currency and common-basis disclosures in regression cases | PASS |
1417| | No-record hypothesis confirmation ceiling | PASS |
1418| | Erroneous confirmation or status promotion in tested cases | None identified |
1419| 
1420| `src/core/split-audit.ts:431–445` retains the existing conclusion logic. The fix-13 production diff changes descriptive qualification and window metadata without changing the confirmation predicate.
1421| 
1422| The additional boundary tests also retained their original conservative statuses throughout classification changes.
1423| 
1424| ## 3. New findings
1425| 
1426| ### A-01 — P3 — “adjacent” can imply consecutive trading observations
1427| 
1428| **Location:** `src/core/split-audit.ts:1069–1071,1090–1092,1424–1428`
1429| 
1430| **Trigger:** Two qualifying anchors belong to the same cluster but have intervening non-jump price observations.
1431| 
1432| The clustering rule permits anchors separated by up to `SPLIT_WINDOW_SIZE` row positions. The explanation consistently calls them `adjacent` jumps. Although they are adjacent in the anchor sequence, a reader can interpret this as consecutive trading observations.
1433| 
1434| **Local behavioral test — executed**
1435| 
1436| Input using the default 8% tolerance, unadjusted prices, EUR currency, constant volume, no actions and consecutive dates from `2026-03-05`:
1437| 
1438| ```ts
1439| const closes = [
1440|   100, 100, 100, 100, 100,
1441|    50,  50,  50,  50,  50,
1442|    25,  25,  25,  25,  25,
1443| ];
1444| 
1445| const finding = coreReport(rows(closes), []).findings
1446|   .find(f => f.category === 'SPLIT');
1447| ```
1448| 
1449| **Observed**
1450| 
1451| - First split-like ratio 2 on March 10.
1452| - Second split-like ratio 2 on March 15.
1453| - Four intervening unchanged observations.
1454| - Combined ratio 4.
1455| - Both leg explanations contain `adjacent split-like jumps within one window`.
1456| 
1457| **Expected**
1458| 
1459| Preserve the merged finding, individual dates, ratios and status. Use wording that describes membership in the same window without implying consecutiveness, for example:
1460| 
1461| > Multiple split-like jumps within one window are reported as one hypothesis.
1462| 
1463| Apply the corresponding neutral wording for mixed clusters.
1464| 
1465| **Severity rationale:** P3. The finding supplies the correct dates and values. The ambiguity is confined to presentation and does not undermine the conclusion. This wording also predates fix-13.
1466| 
1467| ## 4. Regression verification
1468| 
1469| ### 4.1 Actual execution results
1470| 
1471| | Test | Result |
1472| |---|---:|
1473| | `npm run verify:fixtures` | PASS |
1474| | `tests/unit/repro-r13-coordinator.test.ts` | 15/15 |
1475| | `tests/unit/repro-r13-astra.test.ts` | 33/33 |
1476| | `tests/unit/fix13-regressions.test.ts` | 5/5 |
1477| | `tests/unit/audit.test.ts` | 20/20 |
1478| | Full `tests/unit` suite | **737/737**, 61 files |
1479| 
1480| The initial sandboxed fixture verification encountered `spawnSync python3 EPERM` for all eight oracle invocations. The initial full unit run reported 714 passed and 23 failed.
1481| 
1482| An authorized local rerun completed successfully outside that sandbox restriction:
1483| 
1484| ```text
1485| verify:fixtures OK (all checks passed)
1486| 
1487| Test Files  61 passed (61)
1488|      Tests  737 passed (737)
1489| ```
1490| 
1491| The targeted four-suite rerun also passed independently inside the sandbox, with 73/73 tests.
1492| 
1493| ### 4.2 AA-01 through AA-08 exact conclusion sets
1494| 
1495| The expected finding multisets are defined at `tests/unit/audit.test.ts:76–83` and compared using exact equality at `:112–115`.
1496| 
1497| | Fixture | Exact finding multiset | Result |
1498| |---|---|---|
1499| | AA-01 | `SPLIT:CONSISTENT` | PASS |
1500| | AA-02 | `SPLIT:CONSISTENT` | PASS |
1501| | AA-03 | `SPLIT:SUSPECTED_ANOMALY` | PASS |
1502| | AA-04 | `DISTRIBUTION:CONSISTENT` | PASS |
1503| | AA-05 | `DISTRIBUTION:INDETERMINATE` | PASS |
1504| | AA-06 | `DISTRIBUTION:INDETERMINATE` | PASS |
1505| | AA-07 | `SESSION:SUSPECTED_ANOMALY` | PASS |
1506| | AA-08 | `SESSION:INDETERMINATE` | PASS |
1507| 
1508| The diff from `757e345` to `e5ea9e5` contains no changes to the fixture expectations, fixture verification script, oracle or `audit.test.ts`.
1509| 
1510| **Erroneous `CONFIRMED_INCONSISTENCY` findings across AA-01–AA-08: 0.**
1511| 
1512| ### 4.3 Deterministic serialization
1513| 
1514| Verified through:
1515| 
1516| - `tests/unit/repro-r13-coordinator.test.ts:285` — Q13.
1517| - `tests/unit/repro-r13-astra.test.ts:111` — `stable mixed gap`.
1518| - Eight additional boundary/configuration cases, each audited twice using identical input and fixed `createdAt`.
1519| 
1520| All eight additional `serializeReport` comparisons returned exact string equality, establishing byte-identical output under identical serialization inputs.
1521| 
1522| ## 5. Limitations and release decision
1523| 
1524| `PROJECT_BOOK.md` was unavailable in the working tree. References to §6.2 and §7.4 therefore follow the previous review reports and supplied acceptance criteria. Independent verification against the original specification text was **not performed**.
1525| 
1526| The review covered the requested B-line implementation, inherited residuals, relevant evidence paths and local regression suites. Browser E2E and live-system testing were outside this review.
1527| 
1528| | Final metric | Result |
1529| |---|---:|
1530| | FIXED | 5 |
1531| | PARTIALLY_FIXED | 0 |
1532| | NOT_FIXED | 0 |
1533| | New P0 / P1 / P2 / P3 | 0 / 0 / 0 / 1 |
1534| | Release-blocking findings | 0 |
1535| | Release freeze | **GO** |
1536| 
1537| A-01 can be handled as a non-blocking wording refinement. No further numerical or conclusion-gating changes are indicated by this review.
1538| tokens used
1539| 30,972
1540| # ActionAudit — T013 Round 14, targeted B review
1541| 
1542| **Overall verdict: GO for release freeze.**
1543| 
1544| All five reviewed issues are **FIXED** within their Round 13 acceptance criteria. The full unit suite passed, the eight fixture conclusion sets remain exact, and no erroneous conclusion upgrades were identified.
1545| 
1546| | Severity | New findings |
1547| |---|---:|
1548| | P0 | 0 |
1549| | P1 | 0 |
1550| | P2 | 0 |
1551| | P3 | 1 |
1552| 
1553| Reviewed commit `e5ea9e5`, against base `757e345`, including fix-13 commit `7b869cb`. The review was read-only and local. No tracked files were modified.
1554| 
1555| ## 1. Adjudication
1556| 
1557| | ID | Verdict | Implementation evidence | Regression coverage |
1558| |---|---|---|---|
1559| | B-01 | **FIXED** | `src/core/split-audit.ts:720–725` combines configured relative tolerance with strict log-distance comparison. Both recorded and merged paths pass the configuration at `:931` and `:1063–1067`. | `tests/unit/repro-r13-coordinator.test.ts:78–186` (Q1–Q6), `tests/unit/repro-r13-astra.test.ts:76–88`, `tests/unit/fix13-regressions.test.ts:67` |
1560| | B-02 | **FIXED** | `src/core/evidence.ts:104–112,116–132,192–195` renders the window ranges. `src/core/split-audit.ts:623–626,922–923,1331–1332` derives endpoints from the selected median rows. | `tests/unit/repro-r13-coordinator.test.ts:191–244` (Q7–Q9), `tests/unit/fix13-regressions.test.ts:91,106` |
1561| | B-03 | **FIXED** | `src/core/split-audit.ts:1062–1072,1090–1092` selects the collective description through `legs.every(...)`. `src/core/evidence.ts:177–191` preserves individual leg classifications. | `tests/unit/repro-r13-coordinator.test.ts:298` (Q15), `tests/unit/repro-r13-astra.test.ts:121`, `tests/unit/fix13-regressions.test.ts:125,145` |
1562| | C-02 | **FIXED** | `src/core/split-audit.ts:720–725,1063–1067` closes the remaining tolerance gap. `src/core/evidence.ts:177–191` uses the resulting classification separately for each leg. | `tests/unit/fix12-regressions.test.ts:121–145`, coordinator Q1–Q6, Astra boundary matrix |
1563| | K-03 | **FIXED** | `src/core/split-audit.ts:880–908,1015–1024,1062–1097` and `src/core/evidence.ts:104–195` align median attribution, qualification and evidence descriptions across the three previously outstanding B issues. | Coordinator Q1–Q15, Astra 33-case suite, all five `fix13-regressions` tests |
1564| 
1565| The K-03 verdict concerns the specific residual defects carried forward from Round 13. A separate minor wording issue identified during this review is documented below.
1566| 
1567| ## 2. Acceptance-criteria checks
1568| 
1569| ### 2.1 B-01 — tolerance and log-distance boundaries
1570| 
1571| The current implementation is:
1572| 
1573| ```ts
1574| function legIsSplitLike(ratio: Decimal, tolerancePct: number): boolean {
1575|   const candidate = selectSplitCandidate(ratio);
1576|   return withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct)
1577|     && candidate.logResidual.lt(logResidual(ratio, new Decimal(1)));
1578| }
1579| ```
1580| 
1581| Source: `src/core/split-audit.ts:720–725`.
1582| 
1583| I executed additional in-memory local behavioral tests through `runAudit`, using merged hypotheses with a combined window ratio of 4 and no split record.
1584| 
1585| | Leg ratio | Configured tolerance | Residual against 2 | Actual qualification | Result |
1586| |---:|---:|---:|---|---|
1587| | 1.839999 | 8% | 8.00005% | `close ratio` | PASS |
1588| | 1.84 | 8% | 8% | `split-like ratio` | PASS |
1589| | 2.16 | 8% | 8% | `split-like ratio` | PASS |
1590| | 2.160001 | 8% | 8.00005% | `close ratio` | PASS |
1591| | 1.9 | 4% | 5% | `close ratio` | PASS |
1592| | 1.9 | 5% | 5% | `split-like ratio` | PASS |
1593| | 1.4 | 31% | 30% | `close ratio` | PASS |
1594| | 1.42 | 31% | 29% | `split-like ratio` | PASS |
1595| 
1596| All eight findings remained `SUSPECTED_ANOMALY`.
1597| 
1598| **Boundary assessment**
1599| 
1600| - Both exact 8% endpoints are inclusive.
1601| - Both immediately exterior values are rejected.
1602| - The classification follows `priceTolerancePct`.
1603| - The additional log-distance condition has observable independent effect at wider tolerances.
1604| 
1605| For candidate 2, the equal-log-distance boundary against 1 is √2 ≈ 1.414214. Consequently, 1.4 at 31% tolerance passes the relative-residual condition but correctly remains neutral because it is closer to no jump.
1606| 
1607| At the default 8% tolerance, the qualifying interval for candidate 2 is already entirely above √2. The additional condition therefore introduces no excessive rejection within that interval. The reciprocal direction has the corresponding geometric boundary.
1608| 
1609| The log-distance guard is appropriately conservative under the reviewed criteria.
1610| 
1611| ### 2.2 B-02 — window attribution
1612| 
1613| | Path | Implementation | Observed result |
1614| |---|---|---|
1615| | No record | `split-audit.ts:1015–1019,1331–1332`, `evidence.ts:192–195` | Range matches outer median-window endpoints. |
1616| | Recorded anchor | `split-audit.ts:880–908,922–923`, `evidence.ts:104–112` | Range follows the bounded pre/post arrays, including neighboring split restrictions. |
1617| | Check only | `split-audit.ts:620–626`, `evidence.ts:116–132` | Range appears only when both sides contain rows. |
1618| 
1619| Additional local behavioral tests used a declared 4:1 split dated `2026-03-10`, EUR prices and an unadjusted basis.
1620| 
1621| | Available price dates | Observed hypothesis | Status |
1622| |---|---|---|
1623| | March 10–11 only | `the window-median close ratio is unavailable.` | `INDETERMINATE` |
1624| | March 8–9 only | `the window-median close ratio is unavailable, expected post-split median close 25.` | `INDETERMINATE` |
1625| | March 7, 9, 10, 14, all closes 100 | Ratio 1, expected close 25, `(window 2026-03-07 to 2026-03-14)` | `CONFIRMED_INCONSISTENCY` |
1626| 
1627| Both empty-side cases correctly suppress the range and numerical observed ratio. The pre-only expected close is still computable from the available pre median and recorded factor.
1628| 
1629| The third case is a positive confirmation control. The recorded factor is 4 while the observed factor is exactly 1, with a declared unadjusted basis. The resulting confirmation is supported by the existing alternative-factor rule.
1630| 
1631| The zero-median cases also passed the existing regressions, including the respective expected-value withholding and missing-evidence disclosures.
1632| 
1633| ### 2.3 B-03 — mixed-cluster qualification
1634| 
1635| The collective sentence is selected using:
1636| 
1637| ```ts
1638| const mergeNote = legs.every((leg) => leg.splitLike)
1639|   ? 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).'
1640|   : 'close-ratio jumps within one window are reported as one hypothesis (combined window ratio above).';
1641| ```
1642| 
1643| Source: `src/core/split-audit.ts:1069–1071`.
1644| 
1645| A tested mixed cluster produced:
1646| 
1647| > X close moved by a close ratio of 2.160001 on 2026-03-10 and by a further split-like ratio of 1.851850994513428466005339812 on 2026-03-11, a combined window ratio of 4 …
1648| 
1649| Both `SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO` explanations used the neutral collective description.
1650| 
1651| This is an appropriate level of conservatism. The finding retains the qualified leg's individual designation, numerical value and date. The group description makes a claim valid for every constituent leg.
1652| 
1653| All-qualified clusters retain `split-like jumps`, as verified by `tests/unit/fix13-regressions.test.ts:125`.
1654| 
1655| ### 2.4 Evidence consistency and conclusion conservatism
1656| 
1657| The targeted inspection covered hypothesis text, supporting and counter-evidence explanations, missing evidence, currency disclosures and conclusion selection.
1658| 
1659| | Check | Assessment |
1660| |---|---|
1661| | Neutral individual leg versus collective split-like wording | PASS |
1662| | Window ratio versus dated anchor ratio | PASS |
1663| | Empty-side windows versus displayed observations | PASS |
1664| | Zero-median expected-value disclosures | PASS |
1665| | Missing currency and common-basis disclosures in regression cases | PASS |
1666| | No-record hypothesis confirmation ceiling | PASS |
1667| | Erroneous confirmation or status promotion in tested cases | None identified |
1668| 
1669| `src/core/split-audit.ts:431–445` retains the existing conclusion logic. The fix-13 production diff changes descriptive qualification and window metadata without changing the confirmation predicate.
1670| 
1671| The additional boundary tests also retained their original conservative statuses throughout classification changes.
1672| 
1673| ## 3. New findings
1674| 
1675| ### A-01 — P3 — “adjacent” can imply consecutive trading observations
1676| 
1677| **Location:** `src/core/split-audit.ts:1069–1071,1090–1092,1424–1428`
1678| 
1679| **Trigger:** Two qualifying anchors belong to the same cluster but have intervening non-jump price observations.
1680| 
1681| The clustering rule permits anchors separated by up to `SPLIT_WINDOW_SIZE` row positions. The explanation consistently calls them `adjacent` jumps. Although they are adjacent in the anchor sequence, a reader can interpret this as consecutive trading observations.
1682| 
1683| **Local behavioral test — executed**
1684| 
1685| Input using the default 8% tolerance, unadjusted prices, EUR currency, constant volume, no actions and consecutive dates from `2026-03-05`:
1686| 
1687| ```ts
1688| const closes = [
1689|   100, 100, 100, 100, 100,
1690|    50,  50,  50,  50,  50,
1691|    25,  25,  25,  25,  25,
1692| ];
1693| 
1694| const finding = coreReport(rows(closes), []).findings
1695|   .find(f => f.category === 'SPLIT');
1696| ```
1697| 
1698| **Observed**
1699| 
1700| - First split-like ratio 2 on March 10.
1701| - Second split-like ratio 2 on March 15.
1702| - Four intervening unchanged observations.
1703| - Combined ratio 4.
1704| - Both leg explanations contain `adjacent split-like jumps within one window`.
1705| 
1706| **Expected**
1707| 
1708| Preserve the merged finding, individual dates, ratios and status. Use wording that describes membership in the same window without implying consecutiveness, for example:
1709| 
1710| > Multiple split-like jumps within one window are reported as one hypothesis.
1711| 
1712| Apply the corresponding neutral wording for mixed clusters.
1713| 
1714| **Severity rationale:** P3. The finding supplies the correct dates and values. The ambiguity is confined to presentation and does not undermine the conclusion. This wording also predates fix-13.
1715| 
1716| ## 4. Regression verification
1717| 
1718| ### 4.1 Actual execution results
1719| 
1720| | Test | Result |
1721| |---|---:|
1722| | `npm run verify:fixtures` | PASS |
1723| | `tests/unit/repro-r13-coordinator.test.ts` | 15/15 |
1724| | `tests/unit/repro-r13-astra.test.ts` | 33/33 |
1725| | `tests/unit/fix13-regressions.test.ts` | 5/5 |
1726| | `tests/unit/audit.test.ts` | 20/20 |
1727| | Full `tests/unit` suite | **737/737**, 61 files |
1728| 
1729| The initial sandboxed fixture verification encountered `spawnSync python3 EPERM` for all eight oracle invocations. The initial full unit run reported 714 passed and 23 failed.
1730| 
1731| An authorized local rerun completed successfully outside that sandbox restriction:
1732| 
1733| ```text
1734| verify:fixtures OK (all checks passed)
1735| 
1736| Test Files  61 passed (61)
1737|      Tests  737 passed (737)
1738| ```
1739| 
1740| The targeted four-suite rerun also passed independently inside the sandbox, with 73/73 tests.
1741| 
1742| ### 4.2 AA-01 through AA-08 exact conclusion sets
1743| 
1744| The expected finding multisets are defined at `tests/unit/audit.test.ts:76–83` and compared using exact equality at `:112–115`.
1745| 
1746| | Fixture | Exact finding multiset | Result |
1747| |---|---|---|
1748| | AA-01 | `SPLIT:CONSISTENT` | PASS |
1749| | AA-02 | `SPLIT:CONSISTENT` | PASS |
1750| | AA-03 | `SPLIT:SUSPECTED_ANOMALY` | PASS |
1751| | AA-04 | `DISTRIBUTION:CONSISTENT` | PASS |
1752| | AA-05 | `DISTRIBUTION:INDETERMINATE` | PASS |
1753| | AA-06 | `DISTRIBUTION:INDETERMINATE` | PASS |
1754| | AA-07 | `SESSION:SUSPECTED_ANOMALY` | PASS |
1755| | AA-08 | `SESSION:INDETERMINATE` | PASS |
1756| 
1757| The diff from `757e345` to `e5ea9e5` contains no changes to the fixture expectations, fixture verification script, oracle or `audit.test.ts`.
1758| 
1759| **Erroneous `CONFIRMED_INCONSISTENCY` findings across AA-01–AA-08: 0.**
1760| 
1761| ### 4.3 Deterministic serialization
1762| 
1763| Verified through:
1764| 
1765| - `tests/unit/repro-r13-coordinator.test.ts:285` — Q13.
1766| - `tests/unit/repro-r13-astra.test.ts:111` — `stable mixed gap`.
1767| - Eight additional boundary/configuration cases, each audited twice using identical input and fixed `createdAt`.
1768| 
1769| All eight additional `serializeReport` comparisons returned exact string equality, establishing byte-identical output under identical serialization inputs.
1770| 
1771| ## 5. Limitations and release decision
1772| 
1773| `PROJECT_BOOK.md` was unavailable in the working tree. References to §6.2 and §7.4 therefore follow the previous review reports and supplied acceptance criteria. Independent verification against the original specification text was **not performed**.
1774| 
1775| The review covered the requested B-line implementation, inherited residuals, relevant evidence paths and local regression suites. Browser E2E and live-system testing were outside this review.
1776| 
1777| | Final metric | Result |
1778| |---|---:|
1779| | FIXED | 5 |
1780| | PARTIALLY_FIXED | 0 |
1781| | NOT_FIXED | 0 |
1782| | New P0 / P1 / P2 / P3 | 0 / 0 / 0 / 1 |
1783| | Release-blocking findings | 0 |
1784| | Release freeze | **GO** |
1785| 
1786| A-01 can be handled as a non-blocking wording refinement. No further numerical or conclusion-gating changes are indicated by this review.
````

## evidence/review/astra_output_round2.txt (part 1/4)
SHA-256: 94644aad8289960c3c055b21d08b3473d34f49e0c7e83fc72c5c38932bc74b3b
Bytes: 298154
Lines: 4979
Part: 1/4, lines 1-509

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r2
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26d9c-092c-7093-adc0-06356ce9a8b4
0011| --------
0012| user
0013| This is an authorized defensive code review of our own open-source project ActionAudit, conducted in a responsible-disclosure spirit: the sole purpose is to find defects before release so they can be fixed. It is a read-only analysis of local code in this repository. Do not develop any offensive tooling, do not contact any live system, and do not create, modify, or delete any file. Any reproduction you describe must be a local behavioral test run against synthetic local inputs only. Output your findings as text in your final message only.
0014| 
0015| 你是独立代码审查员，做发布前复审（round 2）。被审对象是当前仓库 commit de5d22d 的 ActionAudit：纯浏览器本地运行的公司行动审计工具（日线 OHLCV + 公司行动 CSV + 可选 intraday CSV，输出四态 findings 报告）。请自己读取仓库文件完成审查，不要臆测未读代码。
0016| 
0017| 背景：round 1 审查产出 30 条发现（R-01–R-26、S-01、C-01–C-03），全部已修复并合并（fix commit d32645b、58a0f48、57df057、d210da8、efa0dd9、aecbd99）。round 1 报告在 05_code_review/REVIEW_REPORT.md，逐条修复说明在 05_code_review/FIX_REPORT.md，协调员裁定在 00_control/BUILD_LOG.md 末节。round 1 复现测试已迁入 tests/unit/repro-*.test.ts 作回归集。请先读这三份文件，再读当前源码。
0018| 
0019| ## 任务 A：逐条核对 round 1 的 30 条发现
0020| 
0021| 对 R-01–R-26、S-01、C-01–C-03 每一条，给出裁定 FIXED / PARTIALLY_FIXED / NOT_FIXED，附代码证据（文件:行号）与是否有回归测试覆盖（给出测试文件与用例名）。特别核对以下协调员裁定的实现是否与裁定原文一致：
0022| 
0023| - R-06 语义化合并：INCLUDES_CAPITAL_GAINS 时普通金额 = cash_dividend 总额 − 资本利得总额，为负 → INDETERMINATE；ORDINARY_ONLY 时普通 = cash 总额；解释由派生金额构造。
0024| - R-07 确认标准：已记录拆股价格偏差仅当观察比值在容差内匹配另一具体候选（冻结候选集 + 1.0 无效应）且超出容差反驳记录比例时才 CONFIRMED，否则 SUSPECTED。
0025| - R-01 窗口隔离：拆股事件窗按相邻拆股 exDate 截断，假设窗按相邻锚点截断。
0026| - C-01 假设合并：间距 ≤ 窗口的相邻无记录锚点合并为一条假设。
0027| - R-02 因子剥离：分配观察区间内的拆股因子从 m_observed 剥离（m_dist = m_obs × Πr）。
0028| - R-03 区间联合：按 (prevRow, exRow) 聚类，理论乘数连乘，累计链每区间只乘一次；R-16 断链保持 undefined。
0029| - R-04/R-05 droppedRows 通道：解析/验证丢弃行以结构化 droppedRows 传递进 session/分配检查，受影响日期降 INDETERMINATE 并引用被删行。
0030| - R-08/R-09 口径约束：session CONSISTENT 须双口径已声明；CONFIRMED 在任一口径 UNKNOWN 时降 SUSPECTED；分配 CONSISTENT 须 priceBasis 已声明。
0031| - R-14 分级代码集完整性：grep 全部 issue code，逐一核对是否都已归类（确定性矛盾类 → CONFIRMED；输入不足类 → INDETERMINATE；未归类默认 INDETERMINATE）。列出你 grep 到的全部 code 与其归类，指出任何遗漏或错归类。
0032| 
0033| ## 任务 B：新代码面审查（修复引入的新风险）
0034| 
0035| 1. 自研 CSV 解析器（src/io/csv.ts，替换 papaparse）：核查引号处理、双引号转义、CRLF 与混合行尾、BOM、引号内换行、尾随空行与尾随分隔符、超长字段、物理行号（起始行）与旧行为一致性、未闭合引号与畸形尾随引号的错误归属。构造与 RFC 4180 语义对照的边界用例描述（本地行为测试描述即可），指出任何与标准语义不符之处。
0036| 2. Findings 分页渲染（src/ui/Findings.tsx，250/页）：选中 finding 跨页可见性、筛选后分页是否重置、Show all 的性能与可达性、选中页外 finding 自动展开逻辑的正确性。
0037| 3. droppedRows 通道：被删行信息完整性——当 symbol 或日期提取失败时是否仍保守降级（而非静默放过）；无法归属的被删行如何处理；全部现金行被删的日期是否建合成组。
0038| 4. 文件身份消歧（role:fileName）：manifest、RowRef、lookupIssueRow 三者一致性；UI 显示是否为消歧名；无冲突时是否保持原名；同名但不同角色之外的同名场景（如同角色两文件）是否可能。
0039| 5. 区间联合检查：累计链在多区间组合下是否正确（每区间只乘一次、断链传播）；同区间多事件与跨区间事件混合时的理论乘数与证据。
0040| 6. 时间戳纳秒比较的偏移处理：不同 UTC offset 的同一时刻是否相等、负偏移、闰秒 60 秒输入、偏移缺失、小时级偏移非整点（如 +05:45）。
0041| 
0042| ## 任务 C：回归风险抽查
0043| 
0044| - AA-01..AA-08 结论与 fixture expectedStatus 一致性：读 tests/unit/audit.test.ts 的精确断言（category:status 多重集），核对每 fixture 恰一条 finding 的断言是否与规格期望一致。
0045| - oracle 独立重算：R-18 后 oracle（oracle/reference_math.py）的累计/窗口统计量与 TS 定义对齐验证——逐项对照 oracle 与 TS 的数学定义（窗口隔离、区间聚类、拆股剥离、累计断链），指出任何仍不一致之处。
0046| - 确定性：两次序列化字节一致在新代码下是否仍成立（读相关测试与 audit.ts/export.ts 的排序与键序逻辑）。
0047| 
0048| ## 规格锚点（判定对错的唯一依据，引用时写章节号）
0049| 
0050| - 项目书 §6.1：容差只标记支持/不支持，不把市场波动解释成数学恒等式；数值以十进制字符串解析。
0051| - §6.2 拆股：r=new/old；价格因子 1/r、量因子 r；多拆股累计；UNKNOWN 只报告观察变化；无记录封顶 SUSPECTED；候选集冻结 12 项。
0052| - §6.3 分配：F=AdjClose/Close；m_D=1−D/P_prev；m_observed=F_prev/F_ex；双解释（普通 / 普通+资本利得）；不同日期乘数按序累计；禁止未确认字段语义就机械相加。
0053| - §6.4 session：按 timestamp 实际时刻排序聚合；未知标签不得给出 regular 已验证结论。
0054| - §6.5 四态：CONFIRMED 须确定性公式违反 + 充分输入 + 已声明口径；启发式不得升级；输入不足 → INDETERMINATE。
0055| - §7.4 追溯：100% findings 能映射到原始文件哈希与物理行号。
0056| - §11/§12：clean/unknown 负例错误确认 0；零外部请求、零持久化；导出防护（CSV 字段首字符防护、HTML 转义）。
0057| - 计划 §0：未知口径不得判 CONSISTENT；被删记录不得静默消失。
0058| 
0059| ## 输出格式
0060| 
0061| 1. 逐条裁定表：ID | 裁定（FIXED/PARTIALLY_FIXED/NOT_FIXED）| 证据（文件:行号）| 回归测试（文件+用例名，或"无"）。
0062| 2. 新发现清单：N-01…，每条含严重度（P0–P3）、文件:行号、触发条件、期望行为（引规格章节）、复现描述（本地行为测试）。无新发现的审查面也要逐项声明"已查无发现"并简述查法。
0063| 3. 总评：P0/P1 计数（PARTIALLY_FIXED/NOT_FIXED 按其原严重度计入，新发现按其严重度计入）、是否可进入发布冻结。
0064| 4. 声明你实际读过的文件清单。
0065| 
0066| 严重度定义：P0 = 错误结论（误确认/误一致）或数据不可追溯；P1 = 规格验收项不满足；P2 = 纵深/证明力/边界缺陷；P3 = 呈现与粒度问题。
0067| 
0068| codex
0069| 我会先读三份复审材料，再核对源码、测试和 oracle。全程只读，复现只写成合成本地用例，不运行会生成文件的命令。审查范围限于功能、数据质量和可追溯性，不做安全漏洞挖掘。
0070| exec
0071| /bin/bash -lc "git rev-parse --short HEAD; wc -l 05_code_review/*.md; grep -E '"'^#|''^'"\\| [RSC]-' 05_code_review/REVIEW_REPORT.md; cat 05_code_review/FIX_REPORT.md; tail -25 00_control/BUILD_LOG.md" in /home/hatch/workspace/p048-establishment-r2
0072|  succeeded in 0ms:
0073| de5d22d
0074|    29 05_code_review/FIX_PROGRESS.md
0075|   108 05_code_review/FIX_REPORT.md
0076|   382 05_code_review/REVIEW_REPORT.md
0077|   519 total
0078| # P048 ActionAudit — T013 独立代码审查报告
0079| ## 1. 元信息
0080| ## 2. 总评：不可进入发布冻结
0081| ## 3. 七个重点覆盖结论
0082| ## 4. 发现明细
0083| ### 4.1 R-01 相邻拆股互相污染中位数窗口，正确数据被确认不一致
0084| ### 4.2 R-02 拆股与现金分配同日发生，分配公式未剥离拆股因素
0085| ### 4.3 R-03 不同除息日期复用同一观察区间，累计乘数被重复应用
0086| ### 4.4 R-04 缺失 session 标签的记录被删除，剩余记录仍可获得一致结论
0087| ### 4.5 R-05 同日分配金额缺失时，剩余分配仍可被判一致
0088| ### 4.6 R-06 已含资本利得的原始 Dividends 金额被再次加上 Capital Gains（设计质疑）
0089| ### 4.7 R-07 已记录拆股的中位数偏差被直接升级为确定性矛盾（设计质疑）
0090| ### 4.8 R-08 UNKNOWN 价格或成交量口径未约束 session 一致状态
0091| ### 4.9 R-09 分配检查不考虑未知价格口径
0092| ### 4.10 R-10 亚毫秒时间戳排序丢失精度，正确日线被判不一致
0093| ### 4.11 R-11 文件同名时 RowRef 无法唯一对应 SHA-256
0094| ### 4.12 R-12 session finding 丢失日线来源及未知标签来源
0095| ### 4.13 R-13 双口径 UNKNOWN 的拆股 finding 丢失观察价格来源
0096| ### 4.14 R-14 验证错误统一映射为确定性矛盾，混淆输入不足和公式违反
0097| ### 4.15 R-15 非交易日拆股的声明日期被替换为下一价格日期
0098| ### 4.16 R-16 分配累计链中断后，理论累计乘数错误重新开始
0099| ### 4.17 R-17 session 证据文本可能与实际比较结果相反
0100| ### 4.18 R-18 分配累计和跳变 oracle 存在独立性及一致性覆盖缺口
0101| ### 4.19 R-19 固定 fixture 的验收断言不足以排除额外错误确认
0102| ### 4.20 R-20 Worker 并发运行的请求身份分配晚于异步文件读取
0103| ### 4.21 R-21 导入界面异步读取可能覆盖已选择的其他文件
0104| ### 4.22 R-22 取消可选字段映射后，CSV 解析仍自动使用该字段
0105| ### 4.23 R-23 CSV 表头预览与实际解析规则不一致
0106| ### 4.24 R-24 无效价格行先占用唯一键，后续有效记录也被删除
0107| ### 4.25 R-25 性能验收没有证明 250,000 条 intraday 均进入审计
0108| ### 4.26 R-26 隐私验收的证明范围小于项目书要求
0109| ### 4.27 S-01 CSV 公式防护覆盖缺口（协调员补齐验证；重点 6）
0110| ### 4.28 C-01 连续两次减半产生两条重叠的拆股假设 finding（协调员新增）
0111| ### 4.29 C-02 未加引号字段内的引号字符导致整文件被拒（协调员新增）
0112| ### 4.30 C-03 极端十进制指数使证据字符串化膨胀或挂起（协调员新增）
0113| ## 5. 已查无发现项（避免误报）
0114| ## 6. 修复优先级建议（供修复会话，T013 不改源码）
0115| ## 7. 证据索引
0116| # P048 ActionAudit T013 修复报告
0117| 
0118| 独立审查（Codex gpt-6.3-astra）30 条问题（R-01–R-26、S-01、C-01–C-03）全部修复。修复按协调员裁定（`00_control/BUILD_LOG.md` 末节）实现；裁定与审查报告修复方向或 repro 字面 setup 冲突时以裁定为准，偏离逐项记录于 §4。
0119| 
0120| ## 1. 分组提交
0121| 
0122| | 组 | Commit | 内容 |
0123| | --- | --- | --- |
0124| | fix-1 状态正确性 | `d32645b` | R-01 R-02 R-03 R-04 R-05 R-16 C-01 |
0125| | fix-2 设计裁定 | `58a0f48` | R-06 R-07 R-08 R-09 R-14 |
0126| | fix-3 追溯与输入 | `57df057` | R-10 R-11 R-12 R-13 R-15 R-17 R-22 R-23 R-24 C-02 C-03 S-01 |
0127| | fix-4 UI 竞态 | `d210da8` | R-20 R-21 |
0128| | fix-5 门禁补强 | `efa0dd9` | R-18 R-19 R-25 R-26 + repro 迁入 tests/unit |
0129| 
0130| 每组门禁证据：`evidence/test_logs/FIX-<n>-gates.txt`。
0131| 
0132| ## 2. 逐条修复说明
0133| 
0134| ### fix-1（`d32645b`）
0135| 
0136| - **R-01 拆股窗口隔离**：`sortedPriceWindows` 增加 `WindowBounds`，同 symbol 相邻拆股 exDate 截断前后窗；假设检测改锚点式，窗口同时受相邻锚点与相邻拆股 exDate 双重截断。相邻两次正确 2:1 拆股不再互相污染中位数。
0137| - **C-01 假设合并**：索引间距 ≤ `SPLIT_WINDOW_SIZE`(5) 的相邻无记录锚点合并为一条假设，组合窗口选候选、eventDate 取首锚点、证据含各单日比值（`SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO`）。守卫用组合跳变（单日比值连乘）与对数残差比较——100→70→50 的第二腿单日比值离无跳变更近，逐锚点守卫会误杀合并假设；单锚点时组合跳变与旧守卫等价。
0138| - **R-02 拆股因子剥离**：分配观察区间 `(prevDate, exRowDate]` 内的拆股因子 Πr 从 m_observed 剥离，`mDistribution = mObserved × Πr`，证据新增 `DIST.SPLIT_FACTOR_STRIPPED`（含拆股行引用）。D 按 §6.3 相对 P_prev 口径登记于 DATA_DICTIONARY。
0139| - **R-03 区间联合**：按 `(symbol, prevRow, exRow)` 聚类同区间事件；每种解释的理论乘数改为各事件 `1 − D_kind_i/P_prev` 连乘；证据 `DIST.INTERVAL_JOINT` 列各事件金额与乘数；累计链每区间只乘一次。
0140| - **R-16 累计断链**：累计链用 `started` 标志区分未初始化与已断链，任一环不可计算后保持 undefined，不再 `?? 1` 重启。
0141| - **R-04/R-05 被删行传递**：`FileParseResult.droppedRows`（解析器从原始单元格提取 symbol/sessionDate/exDate/actionType）；Worker 以行号对照解析前后集合生成 validation dropped。`checkSessions` 接收 droppedIntraday（按 symbol+sessionDate 归属，无法归属者保守归属全部组）：有被删行则该日 INDETERMINATE，证据 `SESSION.DROPPED_ROWS` 引用被删行。`checkDistributionEvents` 接收 droppedActions（按 symbol+exDate）：现金类被删行存在则 INDETERMINATE，证据 `DIST.DROPPED_ACTION`；全部现金行被删的日期建合成组。签名保持向后兼容（可选参数）。
0142| 
0143| ### fix-2（`58a0f48`）
0144| 
0145| - **R-06 语义化合并**：`cash_dividend` 按供应商 Dividends 字段原样转录；INCLUDES_CAPITAL_GAINS 时派生普通金额 = cash 总额 − 资本利得总额，为负 → INDETERMINATE + `DIST.FIELD_SEMANTICS_CONTRADICTION` 证据；ORDINARY_ONLY 时普通 = cash 总额；UNKNOWN 解释照旧呈现。解释由派生金额构造（TOTAL = 普通+资本利得；DOUBLE_COUNT = 普通+2×资本利得；UNKNOWN_COUNTED = 普通+资本利得+未知）。ProfilePanel 旁注与 DATA_DICTIONARY 同步。AA-05（UNKNOWN）结论不变。
0146| - **R-07 确认标准**：已记录拆股价格偏差升级 CONFIRMED 仅当观察比值在 priceTolerance 内匹配另一具体候选（冻结候选集加 1.0 无效应候选）且超出容差反驳记录比例；否则 SUSPECTED。证据 `SPLIT.ALTERNATIVE_FACTOR_MATCH` / `SPLIT.PRICE_DEVIATION_UNCONFIRMED`。AA-02 反证用例（observed 1 vs expected 2）仍 CONFIRMED。
0147| - **R-08 Session 口径约束**：CONSISTENT 须 priceBasis 与 volumeBasis 均 ≠ UNKNOWN，否则 INDETERMINATE；CONFIRMED 在任一口径 UNKNOWN 时降 SUSPECTED；SUSPECTED 不变。missingEvidence 记录口径缺失。
0148| - **R-09 分配口径约束**：TOTAL 匹配分支在 priceBasis UNKNOWN 时降 INDETERMINATE，其余结论不变。
0149| - **R-14 验证分级**：`evidence.ts` 明示两代码集——确定性数据矛盾类（INVALID_OHLC、DUPLICATE_SYMBOL_DATE、NON_POSITIVE_PRICE、INVALID_VOLUME、INVALID_CASH_AMOUNT、INVALID_SPLIT_RATIO、CURRENCY_CONFLICT）→ CONFIRMED；输入不足类（21 个 code：MISSING_*、INVALID_UTF8、FILE_TOO_LARGE、TOO_MANY_*、RAGGED_ROW、INVALID_DATE、INVALID_TIMESTAMP、PARSE_STRUCTURE_MISMATCH 等）→ INDETERMINATE；未归类 code 默认 INDETERMINATE（fail-safe）；WARNING 维持 SUSPECTED/LOW。代码表写入 DATA_DICTIONARY。
0150| 
0151| ### fix-3（`57df057`）
0152| 
0153| - **R-10 纳秒级时间戳比较**：`orderBars` 改为正则拆（主体、小数位、偏移），毫秒主体 Date.parse，小数余部补齐 6 位（纳秒尺度）字符串比较；无法解析 → 原 INDETERMINATE 路径。.0001/.0002 倒序 parity 用例在 fix-5 补入 oracle-parity。
0154| - **R-11 文件身份**：Worker 检测同名文件，冲突时身份 `${role}:${fileName}`，贯穿 parser sourceFile、manifest fileName、RowRef；无冲突保持原名。`lookupIssueRow` 按身份精确匹配。
0155| - **R-12 Session 证据引用**：`SESSION.DAILY_BAR`（日线行引用，supporting）与 `SESSION.UNKNOWN_LABELS`（未知标签行引用，counter）进入 finding 证据。
0156| - **R-13 UNKNOWN 口径观察证据**：`SPLIT.PRICE_OBSERVED` / `SPLIT.VOLUME_OBSERVED` 在无期望因子可判时仍输出观察比值与窗口行引用。
0157| - **R-15 exDate 保留**：已记录拆股 finding eventDate = 声明 exDate；`SplitHypothesis` 增加 `declaredExDate`/`firstObservedDate`，hypothesis 文本与 `SPLIT.ACTION_RECORD` 证据注明首次观察交易日。Timeline 竖线/标签改锚定最近交易点（`anchor.time`），xTicks 标签仍为 eventDate——非交易日 exDate 标记不再消失。
0158| - **R-17 聚合文本**：`SESSION.ALL_AGGREGATE` 文本按 regular/all 双结果四组合生成，undefined 时用中性文本，不再误述。
0159| - **R-22 显式不映射哨兵**：`mapping[field]===''` → 不读列；必填字段 '' → `MISSING_REQUIRED_COLUMN`；symbol '' 走 defaultSymbol/MISSING_SYMBOL。UI (none) 传 '' 而非删键；`missingRequiredFields` 把 '' 计为缺失。DATA_DICTIONARY 登记。
0160| - **R-23 引号感知表头预览**：`csv.ts` 导出 `parseHeaderRecord`（scanRecords + 记录解析 preview 1）；ImportWizard 预览复用之。
0161| - **R-24 键占用**：`validatePriceRows` 先做 OHLC/volume/adjClose 检查，无 ERROR 才做 duplicate+currency 检查并注册键；首个有效行胜出，双有效行仍 DUPLICATE。
0162| - **C-02 引号扫描**：`scanRecords` 仅字段起始识别引号（跟踪 fieldStart，`""` 转义，闭合后 fieldStart=false），与解析器语义一致。
0163| - **C-03 数值界**：解析层 decimal 字段长度 ≤64 且 |exponent|≤30，超界 `INVALID_NUMBER`；integer 字段长度 ≤64。`decimalToString` 调整指数超出 ±30 改科学计数（`toExponential()`，非有限值守卫）。
0164| - **S-01 公式防护**：`csvField` 防护判定前剥离全部 Unicode 空白、零宽字符（ZWSP/ZWNJ/ZWJ/BOM）与控制字符（0x00–0x1F、0x7F）前缀；首个剩余字符 ∈ `= + - @ | %` → 前置单引号。矩阵 68 组合全绿。
0165| 
0166| ### fix-4（`d210da8`）
0167| 
0168| - **R-20 运行代次**：`App.runAudit` 点击即同步分配 requestId/代次并进入 running 态，快照 slots/config/defaultSymbol；文件读取完成后校验代次再取/建 Worker 发送。cancel/startOver 使代次失效，读取完成不得发送。
0169| - **R-21 导入竞态**：ImportWizard 函数式更新 slots（prop 改 SetStateAction），per-role 加载序号丢弃过期读取；加载状态上提 App（loadingRoles），加载中禁用 Continue/Run，槽位显示 `slot-loading-{role}` 指示；loadDemo 函数式合并。
0170| - **E2E 新增**：flow 9（读文件期取消→换 profile 重跑→末次胜出）、flow 10（大+小文件先后选→manifest 双文件）。
0171| 
0172| ### fix-5（`efa0dd9`）
0173| 
0174| - **R-18 Oracle 对齐**：拆股累计按 symbol 独立（`cumulativeBySymbol`，顶层字段保留单 symbol 兼容）；`splitWindows` 输出每个拆股的隔离窗口（`splitWindow` 保留首项）；跳变候选改窗口中位数 + Decimal `ln` 对数残差；分配按区间聚类、拆股剥离、新增累计 observed/理论乘数字段，断链为 null。8 个 fixture 的 `expected.json` 由 oracle 重生成，逐字段 diff 确认既有值零变化（仅新增字段）。Parity 测试改用 oracle 累计值独立断言（不再 TS 连乘代替）；新增多 symbol 累计、跳变窗口中位数、亚毫秒排序 parity 用例。
0175| - **R-19 精确断言**：`audit.test.ts` fixture 断言改精确 `category:status` 多重集（逐 fixture 对照 derivation 人工核验，每 fixture 恰一条 finding）+ 错误 CONFIRMED 计数 = 0。1000 扰动补 Worker 路径版本（经 `handleAuditRequest` 断言无 CONFIRMED/CONSISTENT SPLIT；生成器抽到 `fixture-helpers.ts` 与假设扫共用同一种子）。
0176| - **R-25 Perf 断言**：`gen-perf-data.mjs` 在 2500 日数据第 1250 日植入 2:1 拆股（拆股后 close 50、volume 2,000,000，intraday 同步后拆股值保持 session 一致）；perf 断言 manifest rowCount 精确值（Overview manifest 行加 `manifest-row-{role}`/`manifest-rowcount-{role}` testid）+ SPLIT finding 存在；50k 断言 manifest 50000。
0177| - **R-26 隐私门禁**：`verify-privacy.mjs` 针集补 `fetch(`、`XMLHttpRequest`、`WebSocket`、`EventSource`、`document.cookie`、`caches`（词边界匹配，避免 React 内部 `cacheSignal` 误报）；`storage.spec.ts` 加 Cookie 与 Cache API 运行时检查（页面 + Worker）；`network.spec.ts` 加导出 HTML 经 file:// 打开零网络断言。配套：Vite `modulePreload.polyfill=false`（polyfill 向 bundle 注入 `fetch(`）；papaparse 替换为自研 CSV 解析器并卸载（其 bundle 含 XHR NetworkStreamer 死代码）。
0178| - **性能修复（R-25 支撑）**：自研解析器采用 indexOf 切片扫描 + scanRecords 无引号/CR 快速路径；Decimal 字面量驻留缓存（有界 8192）；Findings 列表分页渲染（250 行/页 + Show all，选中页外 finding 自动展开）。250k intraday 解析快于 papaparse 基线。
0179| - **Repro 迁移**：12 个 repro 文件迁入 `tests/unit/`（共 38 个测试，含新增 2 个边界用例），原文件自 `evidence/review/` 删除（git 历史保留）；迁移时去除 console.log，断言未弱化。
0180| 
0181| ## 3. 既有单测改写与理由
0182| 
0183| | 测试 | 改写 | 理由 |
0184| | --- | --- | --- |
0185| | `split-audit.test.ts` 旧“post-split price violates factor → CONFIRMED” | 拆为候选匹配型（post close 100，ratio 1 匹配 1.0 候选）→ CONFIRMED + `SPLIT.ALTERNATIVE_FACTOR_MATCH`；市场波动型（post close 60，ratio 1.667 无候选）→ SUSPECTED + `SPLIT.PRICE_DEVIATION_UNCONFIRMED` | R-07 新确认标准 |
0186| | `split-hypothesis.test.ts` 记录型确认用例 | post close 改 33（ratio≈3.03 匹配 3:1）→ CONFIRMED；新增 post close 60 → SUSPECTED | R-07 |
0187| | `distribution-audit.test.ts` INCLUDES 臂 | 字段式记录 cash_dividend 4.20（=1.20+3.00）/ 1.25（=1.20+0.05）；“AA-05 CONSISTENT under INCLUDES”改字段式记录并断言派生 ordinary `'1.2'`；新增 AA-05 字面量记录与 INCLUDES 矛盾 → INDETERMINATE 用例 | R-06 语义化合并 |
0188| | `session-audit.test.ts` CONSISTENT/CONFIRMED 用例 | 改用已声明口径配置（UNADJUSTED/UNADJUSTED）；新增默认 UNKNOWN → INDETERMINATE / SUSPECTED 降级断言 | R-08 |
0189| | `audit.test.ts` 验证组装测试 | 伪 code `DUPLICATE_DATE` 改真实 `DUPLICATE_SYMBOL_DATE`（formulaId 同步） | R-14 分级后伪 code 默认 INDETERMINATE，断言须用真实确定性矛盾 code |
0190| | `audit.test.ts` fixture 断言 | “expected status present”改精确多重集 + 错误 CONFIRMED=0 | R-19（这是门禁加强本身） |
0191| | E2E flow 3/7 第二跑 | INCLUDES 期望 CONSISTENT 改 ORDINARY_ONLY → CONSISTENT；截图名 `T012-03b-aa05-includes-consistent.png` → `T012-03b-aa05-ordinary-consistent.png` | R-06：AA-05 原始记录与 INCLUDES 声明矛盾 → INDETERMINATE |
0192| | `distribution-audit.test.ts` 累计断言 | TS 连乘期望改 oracle `cumulativeObserved`/`cumulativeTheoreticalOrdinary` 直接断言 | R-18 |
0193| | `export-render.test.ts` Papa 往返解析 | 改自研独立 RFC4180 读取器（`fixture-helpers.parseCsvObjects`） | R-26：papaparse 卸载；独立实现避免与产品解析器同源 |
0194| 
0195| ## 4. 与裁定的偏离
0196| 
0197| 1. **R-22 repro setup**：原 repro 用“缺键”表示不映射；裁定定义 `''` 哨兵。迁移测试 setup 改为 `adj_close: ''`，断言（adjClose undefined）不变，并新增必填字段 `''` → `MISSING_REQUIRED_COLUMN` 断言。缺键仍为自动匹配（既有映射契约：部分映射时其余标准列按名读取），故不采纳原 repro 的字面 setup。
0198| 2. **C-03 repro 期望**：原 repro 期望 1e999999 行保留且序列化有界；裁定要求解析拒绝。迁移测试改为断言拒绝（`INVALID_NUMBER`、rows=1、dropped 记录）+ 直接 `Decimal('1e999999')` 序列化有界（更严），并加 1e30 接受 / 1e31 与 65 字符字段拒绝的边界用例。
0199| 3. **C-01 守卫形式**：裁定要求组合窗口选候选；守卫实现为组合跳变（单日比值连乘）的对数残差比较，而非逐锚点比较。逐锚点守卫在 100→70→50 情形会误杀合并假设（第二腿离无跳变更近）；组合形式在单锚点时与旧守卫等价，结论封顶不变。属实现形式选择，不改变裁定语义。
0200| 4. **R-26 针集匹配方式**：`caches` 等标识符针采用词边界正则匹配而非子串匹配。子串匹配命中 React 内部标识符 `cacheSignal`（与 Cache API 无关）；词边界仍命中任何真实 `caches` 全局使用。针集内容与裁定一致。
0201| 5. **papaparse 替换（R-26 配套）**：裁定未要求换解析器，但 `XMLHttpRequest` 针必然命中 papaparse 的 NetworkStreamer 死代码。自研解析器复刻其记录/引号语义（字段起始引号、`""` 转义、畸形尾随引号与未闭合引号的错误行归属、尾随分隔符的空记录），由既有 CSV 测试集 + 迁移 repro 全量验证；papaparse 依赖已卸载。
0202| 6. **Findings 分页渲染（R-25 支撑）**：裁定未要求 UI 改动。2501 条 finding 全量渲染使 perf 门禁在共享 VM 负载下超限；分页（250/页 + Show all + 选中自动展开）保留全部功能与可达性，perf 断言（manifest 精确行数 + SPLIT finding 存在）不变。
0203| 
0204| ## 5. 最终门禁（fix-5，`evidence/test_logs/FIX-5-gates.txt`）
0205| 
0206| | 命令 | Exit | 结果 |
0207| | --- | --- | --- |
0208| | `npm run typecheck` | 0 | — |
0209| | `npm run test` | 0 | 26 files / 224 tests 全过（含迁移 repro 38/38） |
0210| | `npm run build` | 0 | — |
0211| | `npm run test:e2e` | 0 | 16 passed（含 perf 两项） |
0212| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0213| | `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |
0214| 
0215| Repro 基线 30 failed / 6 passed（36 tests）→ 迁移后 38/38 全绿（36 原断言 + 2 新增边界用例）。
0216| 
0217| Perf 实测（min-of-3，全量 attempts 与负载披露于 `evidence/test_logs/T012-perf.txt`）：50k daily min 1491ms（限 5000）；250k intraday min 6873ms（限 8000；attempts 7009/8939/6873，loadavg 2.3–2.9）。
0218| 
0219| ## 6. 环境事件记录
0220| 
0221| - fix-2/fix-3 期间 VM load 14–19，250k 行单测出现 TestTimeoutError flake（与审查基线同类），隔离重跑通过；fix-5 全量运行 224/224 无 flake。
0222| - 2026-12-13 03:38 workspace 写入触发 Disk quota exceeded（文件系统尚有 37G，配额层拦截）；清理自有 npm/tmp/perf 缓存约 280M 后恢复。
0223| - fix-4 门禁时 perf 250k 在 loadavg 13–14 下超限；fix-5 以解析器/渲染优化解决，最终门禁通过。attempts 与负载全程披露，未放宽限额、未改 min-of-3 口径。
0224| 
0225| ## 2026-12-13 T013 独立审查与协调员裁定
0226| 
0227| - Astra（gpt-6.3-astra）主审查一次成功未被 flag，26 条发现协调员逐条复现全 CONFIRMED（零 REJECTED），另增 4 条（S-01、C-01..C-03）：P0×7、P1×12、P2×9、P3×2。结论不可冻结。审查 commit a8dab42 合并（merge e2d3cc0）。复现测试在 evidence/review/repro-*.test.ts（28 缺陷断言失败），修复后须转绿并迁入 tests/unit 作回归集。
0228| - 协调员裁定（修复会话照此执行）：
0229|   - **R-06 选语义化合并**：INCLUDES_CAPITAL_GAINS 时普通金额 = cash_dividend 总额 − 资本利得总额（为负→INDETERMINATE，记录与声明矛盾）；ORDINARY_ONLY 时普通 = cash_dividend 总额。解释由派生金额构造。UI ProfilePanel 旁注与数据字典同步说明 cash_dividend 记录转录供应商 Dividends 字段。AA-05（UNKNOWN）不变。
0230|   - **R-07 确认标准**：已记录拆股的价格中位数偏差仅当观察比值在容差内匹配另一冻结候选（含 1.0 无效应）且超出容差地反驳记录比例时才 CONFIRMED（数据确定性地符合另一具体因子）；其余偏差→SUSPECTED。仅量反驳维持 SUSPECTED。同步修订 split-audit.test.ts:161-170。
0231|   - **R-01 窗口隔离**：事件窗按相邻拆股 exDate 截断；假设窗按相邻锚点截断。**C-01**：相邻锚点（间距 ≤ 窗口）合并为一条假设（组合比值选候选、eventDate 取首锚点、证据含各单日比值）。
0232|   - **R-02**：分配区间内拆股因子从 m_observed 剥离（m_dist = m_obs × Πr），证据明示；D 按 §6.3 公式相对 P_prev 口径，数据字典登记。
0233|   - **R-03**：按 (prevRow, exRow) 区间联合检查，理论乘数为各事件乘数连乘，累计链每区间只乘一次；**R-16** 累计链断后保持 undefined 不重启。
0234|   - **R-04/R-05**：解析/验证丢弃行以结构化 droppedRows（symbol+日期+行号+code）传递进 session/分配检查，受影响日期降 INDETERMINATE 并引用被删行。
0235|   - **R-08/R-09**：session CONSISTENT 须双口径已声明，否则降 INDETERMINATE；session CONFIRMED 在任一口径 UNKNOWN 时降 SUSPECTED。分配 CONSISTENT 须 priceBasis 已声明。
0236|   - **R-10**：时间戳按纳秒字符串规范化比较（毫秒部分 Date.parse + 小数余部补齐比较），与 oracle 微秒对齐。
0237|   - **R-11**：Worker 对同名文件按角色消歧身份（`role:fileName`）贯穿 sourceFile 与 manifest，UI 显示消歧名。
0238|   - **R-14**：验证 ERROR 分级——公式违反类（OHLC 关系、重复键、非正价、负量、现金金额≤0 等）→CONFIRMED；输入不足类（缺失/结构/超限/编码）→INDETERMINATE。代码集在 evidence.ts 明示、数据字典登记。
0239|   - **R-15**：已记录拆股 finding eventDate 保留声明 exDate，首次观察交易日另记于证据文本。**R-22**：显式不映射用空字符串哨兵（mapping[field]===''→不读该列）。**R-24**：无效行不占唯一键，首个有效行胜出。**C-02**：扫描器仅在字段起始识别引号。**C-03**：解析层限制 |exponent|≤30 且字段长度 ≤64（超界 INVALID_NUMBER），decimalToString 超 ±30 调整指数改科学计数。**S-01**：公式防护判定前剥离全部 Unicode 空白/零宽/控制前缀。
0240|   - 门禁补强：R-18 oracle 按 symbol 独立重算（累计拆股/累计分配/窗口中位数统计量与 TS 对齐）；R-19 fixture 全报告断言（预期状态集合精确 + 错误 CONFIRMED 计数 0）；R-25 性能断言 manifest 行数 + 植入异常 finding 存在；R-26 隐私针集补 fetch/XHR/WebSocket/EventSource/cookie/Cache + 运行时 Cookie/Cache 检查 + 导出 HTML file:// 离线打开断言。
0241| - 修复后 Astra 复审（round 2）覆盖改动区 + 全 repro 转绿，P0/P1=0 方可进 T014。
0242| 
0243| ## 2026-12-13 T013 修复完成与合并
0244| 
0245| - 修复会话 6 commit：fix-1 `d32645b`（R-01/02/03/04/05/16、C-01）、fix-2 `58a0f48`（R-06/07/08/09/14）、fix-3 `57df057`（R-10/11/12/13/15/17/22/23/24、C-02/03、S-01）、fix-4 `d210da8`（R-20/21）、fix-5 `efa0dd9`（R-18/19/25/26 + repro 迁移）、`aecbd99`（FIX_REPORT）。30 条全修；repro 基线 30 failed/6 passed → 迁移后 38/38 全绿并迁入 tests/unit/repro-*.test.ts。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 224/224，e2e 16/16。逐 commit 合并（merge 51b3664…86a8356），树一致。
0246| - 修复期 notable 变更（终审须明示）：① papaparse 被自研 CSV 解析器替换并卸载依赖（其 bundle 含 XHR 死代码触发 R-26 针；自研解析器复刻语义且更快，package-lock 已更新，npm ci 正常）——依赖清单变化，T014 许可清单按新锁重算；② Findings 分页渲染 250 行/页（250k intraday 产生 2500 findings 时的渲染性能）；③ Vite modulepreload polyfill 关闭（消除 fetch 针误报面）。偏离裁定 6 项均在 FIX_REPORT §4 说明，协调员接受（R-22 哨兵 setup、C-03 更严拒绝、C-01 组合守卫、R-26 词边界针、papaparse 替换、分页渲染）。
0247| - 性能：250k intraday min 6873ms（attempts 7009/8939/6873，限 8000），50k min 1491ms；R-25 加强后断言 manifest 行数精确 + 植入拆股 finding 存在。
0248| - 下一步：Astra 复审 round 2（改动区 + 设计裁定实现核对 + 新代码面：自研 CSV 解析器、分页渲染、droppedRows 通道）；P0/P1=0 后进 T014。
0249| 
0250| exec
0251| /bin/bash -lc "grep -E 'P[0123]|现象' 05_code_review/REVIEW_REPORT.md | cut -c1-100; find src tests/e2e -type f; grep -nE '(it|test)\\(' tests/unit/repro*" in /home/hatch/workspace/p048-establishment-r2
0252|  succeeded in 0ms:
0253| # P048 ActionAudit — T013 独立代码审查报告
0254| **核实方法**：协调员逐条阅读了 Astra 26 条发现引用的源码行，并对每条 P0/P
0255| | P0 | 7 | R-01 – R-07 |
0256| | P1 | 12 | R-08 – R-15、R-18、R-19、R-21、R-22 |
0257| | P2 | 9 | R-16、R-17、R-20、R-23、R-25、R-26、C-02、C-03、S-01 |
0258| | P3 | 2 | R-24、C-01 |
0259| 严重度裁定说明：R-20 由 Astra 的 P1 调整为 P2（竞态窗口仅为文件读取时长，
0260| 上述问题直接违反项目书 §6.2–§6.5、§11 与计划 §0 的验收要求。按 T013 任�
0261| - **严重度**：P0（Astra P0，裁定 P0）｜**状态**：CONFIRMED
0262| - **严重度**：P0｜**状态**：CONFIRMED
0263| - **严重度**：P0｜**状态**：CONFIRMED（两个方向均复现）
0264| - **严重度**：P0｜**状态**：CONFIRMED
0265| - **严重度**：P0｜**状态**：CONFIRMED
0266| - **严重度**：P0（设计质疑，行为已复现）｜**状态**：CONFIRMED
0267| - **严重度**：P0（设计质疑，行为已复现）｜**状态**：CONFIRMED
0268| - **严重度**：P1｜**状态**：CONFIRMED
0269| - **严重度**：P1｜**状态**：CONFIRMED
0270| - **严重度**：P1｜**状态**：CONFIRMED
0271| - **严重度**：P1｜**状态**：CONFIRMED
0272| - **严重度**：P1｜**状态**：CONFIRMED
0273| - **严重度**：P1｜**状态**：CONFIRMED
0274| - **严重度**：P1｜**状态**：CONFIRMED
0275| - **严重度**：P1｜**状态**：CONFIRMED
0276| - **严重度**：P2｜**状态**：CONFIRMED
0277| - **严重度**：P2｜**状态**：CONFIRMED
0278| - **严重度**：P1｜**状态**：CONFIRMED（静态逐行确认）
0279| - **严重度**：P1｜**状态**：CONFIRMED（静态逐行确认）
0280| - **严重度**：P2（Astra P1，裁定 P2）｜**状态**：代码路径 CONFIRMED，浏览器时�
0281| - **裁定理由**：窗口仅为文件读取时长；相同输入重复点击结果一致；Worker 
0282| - **严重度**：P1｜**状态**：代码路径 CONFIRMED，浏览器时序 UNVERIFIED
0283| - **严重度**：P1｜**状态**：CONFIRMED
0284| - **严重度**：P2｜**状态**：CONFIRMED
0285| - **严重度**：P3（Astra P2，裁定 P3）｜**状态**：CONFIRMED（行为）
0286| - **严重度**：P2｜**状态**：CONFIRMED（静态确认）
0287| - **严重度**：P2｜**状态**：CONFIRMED（静态确认；未发现产品实际违规）
0288| - **严重度**：P2｜**状态**：CONFIRMED（函数级缺口 + 可达性分析）
0289| - **风险裁定**：主流电子表格（Excel/Sheets/LibreOffice）仅在可选前导空格/制表
0290| - **严重度**：P3｜**状态**：CONFIRMED
0291| - **严重度**：P2｜**状态**：CONFIRMED
0292| - **严重度**：P2｜**状态**：CONFIRMED
0293| 1. **先修 P0 的状态错误**：R-04/R-05 的「被删记录须传递未知标记」（同一机�
0294| 3. **P1 传递与追溯**：R-08/R-09 口径传递、R-11 文件身份唯一、R-12/R-13 证据引�
0295| 5. **P2/P3 随批**：R-16、R-17、R-20、R-23、R-24、C-01、C-02、C-03、S-01。
0296| src/core/.gitkeep
0297| src/core/audit.ts
0298| src/core/decimal.ts
0299| src/core/distribution-audit.ts
0300| src/core/evidence.ts
0301| src/core/session-audit.ts
0302| src/core/split-audit.ts
0303| src/core/types.ts
0304| src/core/validate.ts
0305| src/data/.gitkeep
0306| src/data/demo-aa05-actions.csv
0307| src/data/demo-aa05-prices.csv
0308| src/io/.gitkeep
0309| src/io/csv.ts
0310| src/io/export.ts
0311| src/main.tsx
0312| src/ui/App.tsx
0313| src/ui/EvidenceInspector.tsx
0314| src/ui/ExportPanel.tsx
0315| src/ui/Findings.tsx
0316| src/ui/ImportWizard.tsx
0317| src/ui/Overview.tsx
0318| src/ui/ProfilePanel.tsx
0319| src/ui/Timeline.tsx
0320| src/ui/styles.css
0321| src/worker/.gitkeep
0322| src/worker/audit.worker.ts
0323| src/worker/protocol.ts
0324| tests/e2e/.gitkeep
0325| tests/e2e/audit-flow.spec.ts
0326| tests/e2e/helpers.ts
0327| tests/unit/repro-csv-quote-scan.test.ts:16:  it('parses rows whose unquoted symbol contains a quote character', () => {
0328| tests/unit/repro-decimal-exponent.test.ts:23:  it('rejects an extreme-exponent field at parse time and bounds serialization', () => {
0329| tests/unit/repro-decimal-exponent.test.ts:35:  it('accepts exponent 30 and rejects exponent 31 and over-long fields', () => {
0330| tests/unit/repro-distribution-weekend.test.ts:36:  it('does not confirm inconsistency when the factor reflects both weekend distributions', () => {
0331| tests/unit/repro-export-guard.test.ts:8:  it('guards a leading newline before a formula lead', () => {
0332| tests/unit/repro-export-guard.test.ts:13:  it('guards leading vertical-tab / form-feed before a formula lead', () => {
0333| tests/unit/repro-export-guard.test.ts:20:  it('control: known leads stay guarded', () => {
0334| tests/unit/repro-export-matrix.test.ts:23:  it('guards every whitespace/control-prefixed formula lead', () => {
0335| tests/unit/repro-export-matrix.test.ts:41:  it('records fullwidth and pipe/percent leads for the report', () => {
0336| tests/unit/repro-export-matrix.test.ts:49:  it('parser trim reachability: control-prefixed symbol survives parsing', () => {
0337| tests/unit/repro-export-matrix.test.ts:62:  it('escapes markup-bearing symbol and file name everywhere', () => {
0338| tests/unit/repro-export-matrix.test.ts:70:    const report = runAudit(
0339| tests/unit/repro-export-matrix.test.ts:94:  it('keeps 12 columns when row-ref file names contain quotes and newlines', () => {
0340| tests/unit/repro-export-matrix.test.ts:100:    const report = runAudit(
0341| tests/unit/repro-hypothesis-duplicates.test.ts:31:  it('emits one hypothesis for one two-day split-like move', () => {
0342| tests/unit/repro-hypothesis-duplicates.test.ts:39:  it('emits one hypothesis for two consecutive halvings (100 -> 50 -> 25)', () => {
0343| tests/unit/repro-r01-r13-r15-splits.test.ts:43:  it('two correct consecutive 2:1 splits produce no confirmed inconsistency', async () => {
0344| tests/unit/repro-r01-r13-r15-splits.test.ts:67:  it('finding eventDate keeps the declared exDate 2026-03-07', async () => {
0345| tests/unit/repro-r01-r13-r15-splits.test.ts:88:  it('observed ratio evidence cites the price rows it was computed from', async () => {
0346| tests/unit/repro-r02-r03-r05-r06-distributions.test.ts:45:  it('combined split+dividend factor 0.49 is not a confirmed inconsistency', async () => {
0347| tests/unit/repro-r02-r03-r05-r06-distributions.test.ts:68:  it('two weekend distributions of 2 are not both consistent on one 0.98 move', () => {
0348| tests/unit/repro-r02-r03-r05-r06-distributions.test.ts:87:  it('distribution stays indeterminate when a same-day amount is missing', async () => {
0349| tests/unit/repro-r02-r03-r05-r06-distributions.test.ts:116:  it('correct total-once factor 0.958 is consistent', () => {
0350| tests/unit/repro-r02-r03-r05-r06-distributions.test.ts:125:  it('double-counted factor 0.928 is a confirmed double count', () => {
0351| tests/unit/repro-r02-r03-r05-r06-distributions.test.ts:137:  it('unknown price basis keeps the distribution conclusion conditional', () => {
0352| tests/unit/repro-r02-r03-r05-r06-distributions.test.ts:153:  it('a broken cumulative chain stays uncomputable', () => {
0353| tests/unit/repro-r04-r08-r10-r17-sessions.test.ts:47:  it('session is not consistent when a same-day bar has no label', async () => {
0354| tests/unit/repro-r04-r08-r10-r17-sessions.test.ts:64:  it('default UNKNOWN config keeps the session conclusion conditional', async () => {
0355| tests/unit/repro-r04-r08-r10-r17-sessions.test.ts:80:  it('earlier sub-ms bar provides the open', () => {
0356| tests/unit/repro-r04-r08-r10-r17-sessions.test.ts:94:  it('all-aggregate evidence does not claim regular differs when both match', () => {
0357| tests/unit/repro-r11-r12-r14-traceability.test.ts:45:  it('every row ref resolves to exactly one manifest hash', async () => {
0358| tests/unit/repro-r11-r12-r14-traceability.test.ts:68:  it('indeterminate session evidence cites the daily row and the unknown bar', async () => {
0359| tests/unit/repro-r11-r12-r14-traceability.test.ts:92:  it('a missing session label alone does not confirm an inconsistency', async () => {
0360| tests/unit/repro-r11-r12-r14-traceability.test.ts:110:  it('an oversized-file error is indeterminate, not a formula violation', () => {
0361| tests/unit/repro-r22-r23-r24-input.test.ts:15:  it('a field the user unmapped contributes no values', () => {
0362| tests/unit/repro-r22-r23-r24-input.test.ts:26:  it('a required field mapped to the sentinel is a missing-column error', () => {
0363| tests/unit/repro-r22-r23-r24-input.test.ts:36:  it('preview keeps a quoted comma header as one column', () => {
0364| tests/unit/repro-r22-r23-r24-input.test.ts:48:  it('the valid second row for the same symbol+date survives validation', () => {
0365| tests/unit/repro-split-rally.test.ts:32:  it('control: flat post-split prices are CONSISTENT', () => {
0366| tests/unit/repro-split-rally.test.ts:39:  it('rally inside the post window is not a confirmed inconsistency', () => {
0367| 
0368| exec
0369| /bin/bash -lc 'for f in src/core/{distribution,session,split}-audit.ts src/io/csv.ts src/worker/audit.worker.ts oracle/reference_math.py; do echo $f; grep -nE '"'function |"'^def |dropped|Dropped|cumul|bounds|anchor|[Ii]dentity|[Ii]nterval|Basis|[Ss]emantic|[Aa]lternative'"' "'$f; done' in /home/hatch/workspace/p048-establishment-r2
0370|  succeeded in 0ms:
0371| src/core/distribution-audit.ts
0372| 6:  AuditConfig, AuditStatus, CorporateAction, DroppedRow, EvidenceItem, PriceRow, RowRef,
0373| 11:// comes from adjCloseSemantics: under TOTAL_RETURN_ADJUSTED the expected
0374| 13:// transcribe the source Dividends field, and dividendsFieldSemantics declare
0375| 19:// DOUBLE_COUNT = ordinary + 2 x capital gain). Unknown semantics never
0376| 44:  cumulativeTheoreticalMultiplier?: Decimal;
0377| 57:  /** mObserved with in-interval split factors stripped (R-02); equals mObserved when no split falls in the interval. */
0378| 59:  /** Product of split ratios stripped from mObserved, when any split fell in the interval. */
0379| 62:  /** Ex-dates sharing this check's observation interval (R-03); includes exDate. */
0380| 63:  intervalExDates: string[];
0381| 64:  /** Action rows dropped before the audit that bear on this check (R-05). */
0382| 65:  droppedActionRefs: RowRef[];
0383| 68:  /** Ordinary amount derived under the declared field semantics (R-06). */
0384| 75:  cumulativeObservedMultiplier?: Decimal;
0385| 81:  alternatives: string[];
0386| 99:function compareText(a: string, b: string): number {
0387| 104:function rowRef(row: PriceRow | CorporateAction): RowRef {
0388| 114:function groupCashActions(actions: readonly CorporateAction[]): DistributionGroup[] {
0389| 127:function amountOf(actions: readonly CorporateAction[], actionType: string): Decimal {
0390| 141:function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
0391| 159: * Builds the four interpretations for one observation interval. When
0392| 160: * several ex-dates share the interval (R-03), each interpretation's
0393| 165:function buildInterpretations(
0394| 204:function isValidSplit(action: CorporateAction): boolean {
0395| 211:function matchingKinds(interpretations: readonly DistributionInterpretation[]): string {
0396| 222:function distributionConclusion(
0397| 242:        + 'contradict the declared field semantics and the distribution cannot be judged.',
0398| 246:  if (config.adjCloseSemantics === 'UNKNOWN') {
0399| 251:        + 'The Adj Close semantics are undeclared, so no interpretation can be '
0400| 255:  if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
0401| 260:        + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
0402| 279:  if (config.dividendsFieldSemantics === 'UNKNOWN') {
0403| 284:        + 'The Dividends field semantics are undeclared, so the matching '
0404| 288:  // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
0405| 290:  // way the Dividends field is declared. Field semantics only choose the
0406| 295:    if (config.priceBasis === 'UNKNOWN') {
0407| 315:interface IntervalCluster {
0408| 321:function buildCheck(
0409| 323:  cluster: IntervalCluster,
0410| 325:  dropped: readonly DroppedRow[],
0411| 331:  const intervalExDates = cluster.groups.map((entry) => entry.exDate);
0412| 342:  // R-06 semantic merge: cash_dividend records transcribe the source
0413| 349:    config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
0414| 354:  // Interval-level aggregates: ex-dates sharing one (prevRow, exRow)
0415| 355:  // observation interval are judged jointly (R-03), so the conclusion
0416| 374:    || dropped.length > 0;
0417| 400:  const intervalSplits = prevRow !== undefined && exRow !== undefined
0418| 409:  if (intervalSplits.length > 0 && mObserved !== undefined) {
0419| 410:    splitFactorProduct = intervalSplits.reduce(
0420| 418:  const splitActionRefs = intervalSplits.map(rowRef);
0421| 419:  const droppedActionRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0422| 442:    explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
0423| 465:        `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
0424| 482:        `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
0425| 484:        + 'multiplier; the interval is never counted twice.',
0426| 524:        + 'negative, so the records contradict the declared semantics.',
0427| 527:  if (dropped.length > 0) {
0428| 530:      observed: dropped.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
0429| 531:      rowRefs: droppedActionRefs,
0430| 533:        `${dropped.length} action row(s) bearing on this distribution were dropped during parsing `
0431| 558:      explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
0432| 576:      explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
0433| 610:  if (dropped.length > 0) {
0434| 612:      `${dropped.length} action row(s) for this distribution were dropped before the audit `
0435| 613:      + `(${dropped.map((entry) => entry.code).join(', ')}); their amounts are unknown.`,
0436| 621:  if (config.adjCloseSemantics === 'UNKNOWN') {
0437| 622:    missingEvidence.push('The Adj Close semantics are undeclared.');
0438| 624:  if (config.dividendsFieldSemantics === 'UNKNOWN') {
0439| 625:    missingEvidence.push('The Dividends field semantics are undeclared.');
0440| 627:  if (config.priceBasis === 'UNKNOWN') {
0441| 636:      + 'at least the capital-gain total), or a corrected field-semantics declaration.',
0442| 643:    missingEvidence.push('The distribution inputs and semantics declarations are complete.');
0443| 659:    intervalExDates,
0444| 660:    droppedActionRefs,
0445| 673:    alternatives: [
0446| 674:      'The provider Adj Close semantics may differ from the declared semantics.',
0447| 683:export function checkDistributionEvents(
0448| 687:  droppedActions: readonly DroppedRow[] = [],
0449| 701:  // R-05: dropped action rows whose amount is unknown must reach the
0450| 703:  // extracted) are attributed by symbol+exDate; a dropped row that cannot
0451| 705:  // to. A date whose cash rows were all dropped still gets a check.
0452| 706:  const cashDropped = droppedActions.filter((entry) =>
0453| 708:  const droppedByKey = new Map<string, DroppedRow[]>();
0454| 709:  const unattributable: DroppedRow[] = [];
0455| 710:  for (const entry of cashDropped) {
0456| 713:      const list = droppedByKey.get(key) ?? [];
0457| 715:      droppedByKey.set(key, list);
0458| 724:  const droppedFor = (group: DistributionGroup): DroppedRow[] => [
0459| 725:    ...(droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []),
0460| 729:  // R-03: cluster ex-dates by observation interval (prevRow, exRow). The
0461| 730:  // interval identity is the pair of price rows the ex-date maps to.
0462| 731:  const clusters = new Map<string, IntervalCluster>();
0463| 732:  const clusterOf = new Map<DistributionGroup, IntervalCluster>();
0464| 747:    group, clusterOf.get(group)!, actions, droppedFor(group), config,
0465| 750:  // Multi-interval accumulation per symbol, in ex-date order. Each
0466| 751:  // observation interval multiplies the chain exactly once (R-03), and a
0467| 752:  // broken chain stays broken: once a link is uncomputable the cumulative
0468| 759:  const cumulativeBySymbol = new Map<string, {
0469| 766:    const state = cumulativeBySymbol.get(symbol) ?? {
0470| 778:      const cumulative = previous !== undefined && interpretation.theoreticalMultiplier !== undefined
0471| 781:      state.theoretical.set(interpretation.kind, cumulative);
0472| 784:    cumulativeBySymbol.set(symbol, state);
0473| 787:      check.cumulativeObservedMultiplier = state.observed;
0474| 789:        interpretation.cumulativeTheoreticalMultiplier = state.theoretical.get(interpretation.kind);
0475| src/core/session-audit.ts
0476| 4:  AuditConfig, AuditStatus, DroppedRow, EvidenceItem, FindingCategory, IntradayBar, PriceRow, RowRef,
0477| 41:  /** Intraday rows dropped before this check ran (R-04). */
0478| 42:  droppedBarCount: number;
0479| 43:  droppedRowRefs: RowRef[];
0480| 50:  alternatives: string[];
0481| 56:function compareText(a: string, b: string): number {
0482| 61:function barRef(bar: IntradayBar): RowRef {
0483| 82:function instantKeyOf(timestamp: string): InstantKey | undefined {
0484| 97:function orderBars(bars: readonly IntradayBar[]): IntradayBar[] | undefined {
0485| 107:export function aggregateSessionBars(bars: readonly IntradayBar[]): SessionAggregate | undefined {
0486| 129:function aggregateMatchesDaily(
0487| 151:function buildFieldComparisons(
0488| 180:function aggregateText(aggregate: SessionAggregate): string {
0489| 186:function buildCheck(
0490| 192:  dropped: readonly DroppedRow[] = [],
0491| 206:  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0492| 215:    || dropped.length > 0
0493| 236:  const basisUnknown = config.priceBasis === 'UNKNOWN' || config.volumeBasis === 'UNKNOWN';
0494| 309:  if (dropped.length > 0) {
0495| 312:      observed: dropped.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
0496| 313:      rowRefs: droppedRowRefs,
0497| 315:        `${dropped.length} intraday row(s) for this session date were dropped during parsing or `
0498| 334:  const fallbackRefs = droppedRowRefs.length > 0
0499| 335:    ? droppedRowRefs
0500| 370:  if (dropped.length > 0) {
0501| 372:      `${dropped.length} intraday row(s) for this session date were dropped before the audit `
0502| 373:      + `(${dropped.map((entry) => entry.code).join(', ')}); their session labels and values are unavailable.`,
0503| 376:  if (config.priceBasis === 'UNKNOWN') {
0504| 382:  if (config.volumeBasis === 'UNKNOWN') {
0505| 402:    droppedBarCount: dropped.length,
0506| 403:    droppedRowRefs,
0507| 410:    alternatives: [
0508| 419:export function checkSessions(
0509| 423:  droppedIntraday: readonly DroppedRow[] = [],
````

