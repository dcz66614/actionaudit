## evidence/review/astra_output_round8.txt (part 3/4)
SHA-256: 341cfa154ac1b3e21cc70e8d588c7e1605a3f461ef311a17c3d3cebcfdfe01eb
Bytes: 319768
Lines: 4700
Part: 3/4, lines 2479-4199

````text
2479| /bin/bash -lc "sed -i \"s/{base:/{strip:'c2 m1 z_',uMix:'c2 u2 u3e',gMix:'c2 g2 g3e',base:/;s/s:'stock_split'/z:'stock_split',s:'stock_split'/;s/+(n==='_'?'':n)+',,,'/+(n==='_'?'':n)+(t==='z'?',2,1,':',,,')/;s/\\[\\.\\.\\.SPLIT_PRICES,'X,2025/['X,2026-03-03,100,100,100,100,100,1,USD','X,2026-03-04,100,100,100,100,100,1,USD',...SPLIT_PRICES,'X,2026-03-13,50,50,50,50,50,2,USD','X,2026-03-16,50,50,50,50,50,2,USD','X,2025/\" /tmp/r8src
2480| cd tests/unit; ../../node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r8.mjs < /tmp/r8src; node /tmp/r8.mjs >/tmp/probes; python3 - <<'PY'
2481| import json
2482| d=dict(map(json.loads,open('/tmp/probes')))
2483| print(len(d))
2484| for k in ['strip','outside','uMix','gMix','rocd','onlyroc','mix2']:
2485|  f=d[k][0];print(k,f['hypothesis'],[(e['formulaId'],e.get('observed'),e.get('explanation') if 'DROPPED' in e['formulaId'] else '') for e in f['supportingEvidence']+f['counterEvidence']][:5])
2486| PY
2487| sed -n '152,189p' fix7*; grep -nE 'it\\(' repro-r6-astra*|head -15; cd ../..; sed -n '684,694p;807,833p;375,387p' src/core/distribution-audit.ts; grep -n 'R-25\\|attempt' evidence/test_logs/FIX7*|head; git diff --stat 5184b0f 2b3cb6d -- src tests; grep -n 'cat\\|split' src/core/audit.ts|tail -10" in /home/hatch/workspace/p048-establishment-r8
2488|  succeeded in 1626ms:
2489| 
2490|   ../../../../../../tmp/r8.mjs  229.4kb
2491| 
2492| ⚡ Done in 32ms
2493| 39
2494| strip X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98, distribution multiplier after stripping the in-interval split factor 1.96 (ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)). [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', ''), ('DIST.ADJ_FACTOR', '0.98', ''), ('DIST.SPLIT_FACTOR_STRIPPED', '1.96', ''), ('DIST.DROPPED_ACTION', 'UNKNOWN_ACTION_TYPE at actions:actions.csv:3', '1 dropped action row(s) falls in the interval and were dropped during parsing or validation, so the total distribution amount across the observation interval is unknown and the interval comparison cannot be completed.')]
2495| outside X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). [('SPLIT.ACTION_RECORD', '2:1', ''), ('SPLIT.PRICE_FACTOR', '2', ''), ('SPLIT.VOLUME_FACTOR', '2', ''), ('SPLIT.COUNTER_EVIDENCE_SCAN', 'none', '')]
2496| uMix X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary 2, capital gain 0). [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=5', ''), ('DIST.ADJ_FACTOR', '0.98', ''), ('DIST.COUNTER_EVIDENCE_SCAN', 'none', '')]
2497| gMix X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary not computable (conflicting currencies), capital gain 5). [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=5, returnOfCapital=0, unknown=0', ''), ('DIST.ADJ_FACTOR', '0.98', ''), ('DIST.COUNTER_EVIDENCE_SCAN', 'none', '')]
2498| rocd X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary -1, capital gain 3). [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', ''), ('DIST.ADJ_FACTOR', '0.98', ''), ('DIST.FIELD_SEMANTICS_CONTRADICTION', 'cashDividend=2, capitalGain=3, derivedOrdinary=-1', ''), ('DIST.DROPPED_ACTION', 'INVALID_NUMBER at actions:actions.csv:4', '1 dropped action row(s) falls in the interval and were dropped during parsing or validation, so the total distribution amount across the observation interval is unknown and the interval comparison cannot be completed.')]
2499| onlyroc X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', ''), ('DIST.ADJ_FACTOR', '0.98', ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1', ''), ('DIST.DROPPED_ACTION', 'INVALID_NUMBER at actions:actions.csv:3', '1 dropped action row(s) falls in the interval and were dropped during parsing or validation, so the total distribution amount across the observation interval is unknown and the interval comparison cannot be completed.')]
2500| mix2 X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary not computable (conflicting currencies), capital gain 3). Ex-dates 2026-03-10, 2026-03-11, 2026-03-12 share one observation interval and are judged jointly. [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0', ''), ('DIST.ADJ_FACTOR', '0.98', ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown; 2026-03-12: D=unknown, multiplier=unknown', ''), ('DIST.DROPPED_ACTION', 'INVALID_NUMBER at actions:actions.csv:5', '1 dropped action row(s) falls in the interval and were dropped during parsing or validation, so the total distribution amount across the observation interval is unknown and the interval comparison cannot be completed.')]
2501|     expect(joint.explanation).toContain('Conflicting currencies prevent comparing amounts with prices.');
2502|     expect(joint.explanation).toContain('The INCLUDES_CAPITAL_GAINS theory is negated for ex-date 2026-03-11');
2503|     expect(joint.explanation).not.toContain('multiplied together and compared once');
2504|   });
2505| 
2506|   it.each([
2507|     { droppedType: 'cash_dividend', unknownTotal: 'the cash total is unknown' },
2508|     { droppedType: 'capital_gain_distribution', unknownTotal: 'the capital-gain total is unknown' },
2509|     { droppedType: 'mistyped', unknownTotal: 'the cash and capital-gain totals are unknown' },
2510|   ])('attributes unknown totals to a dropped $droppedType row', async ({ droppedType, unknownTotal }) => {
2511|     const [finding] = await runWorker(`fix7-dropped-${droppedType}`, [
2512|       'X,2026-03-10,cash_dividend,2,,,USD',
2513|       'X,2026-03-10,capital_gain_distribution,3,,,USD',
2514|       `X,2026-03-10,${droppedType},-1,,,USD`,
2515|     ]);
2516|     const reason = finding!.missingEvidence.find((text) => text.startsWith('Consistency with the INCLUDES_CAPITAL_GAINS'));
2517|     expect(reason).toContain(unknownTotal);
2518|     expect(reason).not.toContain('a usable record is missing its cash amount');
2519|     expect(finding!.counterEvidence.map((item) => item.formulaId))
2520|       .not.toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
2521|   });
2522| });
2523| 
2524| describe('fix7-2 distribution evidence scope', () => {
2525|   it.each([
2526|     { droppedType: 'return_of_capital', rocQualified: true, hypothesisQualified: false },
2527|     { droppedType: 'cash_dividend', rocQualified: false, hypothesisQualified: true },
2528|   ])('qualifies only the affected amounts with a same-date dropped $droppedType row', async ({
2529|     droppedType, rocQualified, hypothesisQualified,
2530|   }) => {
2531|     const [finding] = await runWorker(`fix7-same-date-${droppedType}`, [
2532|       'X,2026-03-10,cash_dividend,2,,,USD',
2533|       'X,2026-03-10,return_of_capital,1,,,USD',
2534|       `X,2026-03-10,${droppedType},bad,,,USD`,
2535|     ]);
2536|     const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
2537|     const roc = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.RETURN_OF_CAPITAL')!;
2538|     const qualifier = 'dropped rows may add unknown amounts';
2539| 74:  it('A: mistyped 03-10 + certain cash 03-11 — 03-10 text must not call the 03-11 row unprovable', async () => {
2540| 93:  it('B: certain cash both days — neither finding may say the other-date row may involve its date', async () => {
2541| 117:  it('both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed', async () => {
2542| 140:  it('one group usable, one unknown: only the usable group may show a numeric D', async () => {
2543| 164:  it('A: a positive group must not carry a negative-derivation contradiction', async () => {
2544| 192:  it('B: a dropped cash amount must not prove a semantics contradiction', async () => {
2545| 214:  it('B control: the same input with a usable cash amount of 4 derives positive and states no contradiction', async () => {
2546| 234:  it('A1: symbol-unreliable split row reliably dated 03-09 must not be implied to be a 03-10 candidate', async () => {
2547| 253:  it('A2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability', async () => {
2548| 268:  it('B: event-date unattributable row — missing evidence must distinguish usable from existing', async () => {
2549| 286:  it('the unknown-type clause must be scoped to the type-unknown row only', async () => {
2550| 
2551| function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
2552|   const byDate = new Map<string, AffectingDroppedRow[]>();
2553|   for (const row of rows) {
2554|     const date = row.entry.exDate!; // The caller supplies reliably dated action rows.
2555|     const datedRows = byDate.get(date) ?? [];
2556|     datedRows.push(row);
2557|     byDate.set(date, datedRows);
2558|   }
2559|   return [...byDate.entries()].sort(([a], [b]) => compareText(a, b));
2560| }
2561| 
2562| function droppedIdentities(rows: readonly AffectingDroppedRow[]): string {
2563|       + 'the references cite the dropped records, whose amounts are unknown.'
2564|       + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
2565|     : `No usable cash distribution record is available for ${exDate}; `
2566|       + `${syntheticClauses.join('; ')}, so whether a cash distribution record exists cannot be determined for ${exDate} `
2567|       + 'and any amount is unknown.';
2568|   const supportingEvidence: EvidenceItem[] = [{
2569|     formulaId: 'DIST.ACTION_RECORD',
2570|     observed: amountsUnknown
2571|       ? 'amounts unknown (no usable cash distribution record)'
2572|       : `cashDividend=${decimalToString(cashDividendAmount)}, `
2573|         + `ordinary=${ordinaryComputable ? decimalToString(ordinaryAmount) : 'not computable (conflicting currencies)'}, `
2574|       observed: decimalToString(returnOfCapitalAmount),
2575|       rowRefs: actionRefs,
2576|       explanation:
2577|         'The return of capital is reported separately and is not counted as an '
2578|         + 'ordinary dividend in any multiplier interpretation.'
2579|         + (currentEvent.rocDroppedUnknown
2580|           ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
2581|           : ''),
2582|     });
2583|   }
2584| 
2585|   const counterEvidence: EvidenceItem[] = [];
2586|   if (currentGroupProvenNegative) {
2587|     counterEvidence.push({
2588|       formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
2589|       observed:
2590|         `cashDividend=${decimalToString(cashDividendAmount)}, `
2591|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
2592|         + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
2593|       rowRefs: actionRefs,
2594|       explanation:
2595|         'The Dividends field is declared to include capital gains, yet the cash_dividend total '
2596|         + `is smaller than the capital-gain total for ex-date ${exDate}. Subtracting would make `
2597|         + 'the ordinary amount negative, so the records contradict the declared semantics.',
2598|     });
2599|   }
2600|   if (dropped.length > 0) {
2601| 5:  splitFindingDrafts,
2602| 10:import { checkSplitEvents, detectSplitHypotheses, SPLIT_WINDOW_SIZE } from './split-audit';
2603| 55: * Deterministic finding order: category (SPLIT, DISTRIBUTION, SESSION,
2604| 63:  return CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category]
2605| 90:    `Split windows use a ${SPLIT_WINDOW_SIZE}-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.`,
2606| 126:        + 'so split and distribution checks that depend on them cannot confirm records.'
2607| 174: * Runs the full audit: split hypotheses and event checks, distribution
2608| 189:    ...splitFindingDrafts(
2609| 
2610| exec
2611| /bin/bash -lc "sed -n '74,107p;154,191p' tests/unit/repro-r7-astra*; sed -n '520,526p;310,343p;736,739p;588,601p' src/core/distribution-audit.ts; grep -n 'SUSPECTED\\|CONFIRMED' src/core/split-audit.ts |tail -10; sed -n '1,33p' 05_code_review/FIX7_REPORT.md|tail -14; grep -n 'it(' tests/unit/fix4*|grep -iE 'amount|unknown|dropped'|head; grep -nE 'currency|币种' 05_code_review/astra_final_round6.md |head -4; grep -nE 'actions|notProvided' src/core/audit.ts|tail -14; grep -n 'manifest\\|key order' tests/unit/export.test*|head; git status --short" in /home/hatch/workspace/p048-establishment-r8
2612|  succeeded in 417ms:
2613|     );
2614|   }
2615|   return rows.join('\n');
2616| }
2617| 
2618| const JOINT_PRICES = [PRICE_HEADER,
2619|   'X,2026-03-09,100,100,100,100,100,1',
2620|   'X,2026-03-12,50,50,50,50,50,2'].join('\n');
2621| 
2622| describe('R7 Astra H-01 currency conflict', () => {
2623|   it('cross-currency amounts do not prove a negative ordinary amount or numeric multipliers', async () => {
2624|     const report = await runWorker('r7-h01', [
2625|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
2626|       {
2627|         role: 'actions', fileName: 'actions.csv',
2628|         text: ['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
2629|           'X,2026-03-10,cash_dividend,2,,,USD',
2630|           'X,2026-03-10,capital_gain_distribution,3,,,EUR',
2631|           'X,2026-03-11,cash_dividend,4,,,USD'].join('\n'),
2632|       },
2633|     ], INCLUDES);
2634|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
2635|       .find((f) => f.eventDate === '2026-03-10')!;
2636|     expect(finding.status).toBe('INDETERMINATE');
2637|     expect(allText(finding)).toContain('Conflicting currencies');
2638|     // Spec-correct: USD 2 minus EUR 3 proves nothing.
2639|     expect(finding.counterEvidence
2640|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
2641|     expect(allText(finding)).not.toContain('derivedOrdinary=-1');
2642|     const joint = finding.supportingEvidence
2643|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
2644|     expect(joint.observed).not.toContain('multiplier=0.98');
2645|   });
2646| });
2647| describe('R7 Astra H-04 off-date unknown variant scope', () => {
2648|   it('A1: observed scopes the unknown to symbol attribution, event date excluded', async () => {
2649|     const report = await runWorker('r7-h04a', [
2650|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
2651|       {
2652|         role: 'actions', fileName: 'actions.csv',
2653|         text: [ACTION_HEADER, ',2026-03-09,stock_split,,-2,1'].join('\n'),
2654|       },
2655|     ]);
2656|     const finding = byCategory(report, 'SPLIT', 'X')
2657|       .find((f) => f.eventDate === '2026-03-10')!;
2658|     const unknown = finding.counterEvidence
2659|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN')!;
2660|     // Explanation correctly excludes the event date; observed must too.
2661|     expect(unknown.explanation).toContain('excludes them as records for the event date 2026-03-10');
2662|     expect(unknown.observed).not.toContain('split record existence undetermined');
2663|     expect(allText(finding)).not.toContain('falls in the judged window; its reliable date excludes');
2664|   });
2665| 
2666|   it('B: hypothesis does not call one off-date set the only dropped candidates', async () => {
2667|     const report = await runWorker('r7-h04b', [
2668|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
2669|       {
2670|         role: 'actions', fileName: 'actions.csv',
2671|         text: [ACTION_HEADER,
2672|           'X,2026-03-09,stock_split,,-2,1',
2673|           ',2026-03-06,stock_split,,-2,1'].join('\n'),
2674|       },
2675|     ]);
2676|     const finding = byCategory(report, 'SPLIT', 'X')
2677|       .find((f) => f.eventDate === '2026-03-10')!;
2678|     expect(finding.counterEvidence
2679|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(true);
2680|     expect(finding.hypothesis).not.toContain('the only dropped candidate rows are reliably dated 2026-03-06');
2681|   });
2682| });
2683| 
2684| describe('R7 Astra H-05 median-input claim', () => {
2685|     };
2686|   }
2687|   // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
2688|   // expected multiplier always counts the total distribution once, whichever
2689|   // way the Dividends field is declared. Field semantics only choose the
2690|   // mechanism explanation attached to a failure code.
2691|   if (byKind('TOTAL').matches) {
2692|     // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
2693|     // undeclared price basis keeps the match conditional.
2694|     if (config.priceBasis === 'UNKNOWN') {
2695|       return {
2696|         conclusion: 'INDETERMINATE',
2697|         conditionalNote:
2698|           'The observed multiplier matches the total-distribution expectation, but the price '
2699|           + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
2700|           + 'cannot be verified.',
2701|       };
2702|     }
2703|     return { conclusion: 'CONSISTENT' };
2704|   }
2705|   // Fix-2 N-04: confirming an inconsistency requires a declared price
2706|   // basis (Book §6.5) — D/P_prev is meaningless if amounts and P_prev
2707|   // may sit on different bases. Under an UNKNOWN basis every would-be
2708|   // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
2709|   // R-08 rule; the mechanism code and conditional evidence are kept.
2710|   const confirm = (code?: string): ConclusionOutcome =>
2711|     config.priceBasis === 'UNKNOWN'
2712|       ? {
2713|         conclusion: 'SUSPECTED_ANOMALY',
2714|         code,
2715|         conditionalNote:
2716|           'The observed multiplier deviates from the total-distribution expectation, but the '
2717|           + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
2718|           + 'basis cannot be verified and the deviation cannot be confirmed.',
2719| 
2720|   const currencies = new Set<string>();
2721|   for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
2722|   if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
2723|   if (exRow?.currency !== undefined) currencies.add(exRow.currency);
2724|   const currencyConflict = currencies.size > 1;
2725| 
2726|   const conclusion = droppedPrices.length > 0
2727|     ? downgradeForDroppedRows(outcome.conclusion)
2728|     : outcome.conclusion;
2729| 
2730|   const priceRefs: RowRef[] = [];
2731|   if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
2732|   if (exRow !== undefined) priceRefs.push(rowRef(exRow));
2733|   const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
2734| 
2735|   // Fix-6 J-01/J-05: report the same date-scoped subsets the amount
2736|   // computation uses. Reliable dates exclude event-date candidacy
2737|   // even when the symbol or type is unknown.
2738|   const {
2739|     certainCashDropped, attributionUnknownCash, otherDateProvenCash,
2740|   }
2741|   if (joint && prevClose !== undefined && !prevClose.isZero()) {
2742|     const perEvent = clusterEvents.map((event) => {
2743|       if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
2744| 187: * (input is not sufficient) and cannot stay CONFIRMED (the deviation may
2745| 192:  if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
2746| 326:      return 'CONFIRMED_INCONSISTENCY';
2747| 328:    return 'SUSPECTED_ANOMALY';
2748| 333:  if (volume.supported === false) return 'SUSPECTED_ANOMALY';
2749| 422:        formulaId: 'SPLIT.PRICE_DEVIATION_UNCONFIRMED',
2750| 532:// can never exceed SUSPECTED_ANOMALY.
2751| 833:  // SUSPECTED or below, so the downgrade is recorded as evidence and
2752| 1061:    // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
2753| 1063:      volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
2754| - **H-02 被否定理论**：INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整组、不可相减组均呈现 `D=unknown, multiplier=unknown`；内部可比但区间币种冲突时保留数值 D、乘数 unknown。真实零组（现金=资本利得）保留 D=0。解释句仅在联合比较实际可算（theoryBroken 为假且 mDistribution 已定义）时使用「multiplied together and compared once」；不可算时改述组合方式并逐项点名原因（金额未知 / 币种冲突 / 理论被否定并点名 ex-date / 观测乘数不可用）。
2755| - **H-06 一致性句**：改按现金+资本利得完整性触发，逐类点名未知总额（仅现金 / 仅资本利得 / 两者），删行归因只加于被删行可追加的类别，纯可用行缺金额时保留原缺金额措辞。仅可靠 ROC 被删时该句不出现、FIELD_SEMANTICS_CONTRADICTION 照常生成。
2756| 
2757| ### fix7-2（本 commit）
2758| 
2759| - **H-03 限定收窄**：ACTION_RECORD 的 usable-only 限定（observed 后缀 + explanation 句）改以本组 `amountsDroppedUnknown` 触发；RETURN_OF_CAPITAL 限定改以 `rocDroppedUnknown`；假设文本限定改以 `cashCapGainDroppedUnknown`。missingEvidence 的「any cash distribution amount … beyond the usable records is unknown」子句删除（它恰在被删行全部被证明属于他日时触发，断言为假；逐子集子句已完整陈述未知项，既有测试只断言该子句不应出现）。同族复核：DROPPED_ACTION 改述为区间级断言（「total distribution amount across the observation interval is unknown」），不再暗示本组金额未知；missingAmount 与 INTERVAL_JOINT 的区间级计算门禁保持（计算守卫与证据限定分工不同）。
2760| - **H-04 异日 unknown 变体**：RECORD_EXISTENCE_UNKNOWN 的 observed 按 unknownOffDateOnly 分支——异日变体改述「no split record for the event date; symbol attribution of off-date dropped row(s) undetermined」，非异日变体保留存在性不可判定。`only` 集合限定改为实际集合：explanation、missingEvidence、假设文本统一为「dropped row(s) with unresolved symbol attribution」，日期名单只列 symbol 不可靠行（`offDateSymbolUnknownRows`），引用行同步收窄。symbol 不可靠行的窗口措辞改述日历事实（「has a date inside the judged window range」），不再确定断言其落入本 symbol 的判定窗口；symbol+日期双可靠行的确定措辞保留（fix5 既有断言文本不变）。
2761| - **H-05 中位数样本**：新增 `droppedWindowEvidence` 统一两处 SPLIT.DROPPED_ROWS，按 `entry.role` 拆分——价格删行 certain 落窗才断言「window medians were computed from incomplete input」，may-fall 价格行改述「may rest on incomplete input」，行动删行只陈述 corporate-action 输入不完整、不作中位数断言；missingEvidence 同步按价格样本/行动输入分别陈述。结论降级逻辑不变。对照（certain 价格删行）原句保留。
2762| - **H-07**：certain 分支 attributionUnknown 句补 `(${droppedIdentities(attributionUnknownCash)})`，与非 certain 分支一致。
2763| - **H-08**：otherDateProvenCash 与 unknownTypeOtherDate 的合成句及 missing 子句按行数单复数成句（主语、动词、record(s) 全部对应），大小写约定（certain 引导后 `. ` 连接大写、`; ` 连接小写）保持。
2764| - **repro-r7 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r7.config.ts` 删除（运行日志保留，同 fix-5/6 口径）。
2765| 
2766| ## 3. 回归测试位置与迁移映射
2767| 
2768| 116:  it('a dropped split record is stated as provided-but-dropped with its row', async () => {
2769| 150:  it('a type-unreliable sole action row presents amounts as unknown, never zero aggregates', async () => {
2770| 165:  it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
2771| 248:  it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
2772| 41:  actions: 1,
2773| 109:  notProvidedFiles: Partial<Record<InputManifestEntry['role'], true>> = {},
2774| 121:  for (const role of (Object.keys(notProvidedFiles) as InputManifestEntry['role'][])
2775| 123:    if (notProvidedFiles[role] !== true) continue;
2776| 124:    limitations.push(role === 'actions'
2777| 125:      ? 'No actions file was provided; corporate action records could not be consulted, '
2778| 187:  const notProvidedFiles = input.notProvidedFiles ?? {};
2779| 191:        input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
2780| 192:        unavailableFiles, notProvidedFiles,
2781| 195:        input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
2782| 201:        input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
2783| 226:    limitations: [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest, notProvidedFiles)],
2784| 29:    manifest: [
2785| 55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
2786| 86:      'input_manifest',
2787| 102:    const manifest = parsed.input_manifest as Record<string, unknown>[];
2788| 103:    expect(manifest[0]).toEqual({
2789| ?? evidence/review/astra_output_round8.txt
2790| ?? evidence/review/astra_prompt_round8.md
2791| ?? evidence/review/gates_round8_partial.txt
2792| 
2793| exec
2794| /bin/bash -lc "cat >> /tmp/r8src <<'EOF'
2795| for(const name of ['neg','cash','u','roc','conflict']){
2796| let a=acts.map((x,i)=>({...x,cashAmount:new Decimal(i?3:name==='neg'?2:4),currency:i&&name==='conflict'?'EUR':'USD',sourceRow:i+2,sourceFile:'a'}))
2797| let p=['09','13','16'].map((d,i)=>({date:'2026-03-'+d,symbol:'X',close:new Decimal(100),adjClose:new Decimal(i?100:98),currency:'USD',sourceRow:i+2,sourceFile:'p'}))
2798| let drop=['neg','conflict'].includes(name)?[]:[{role:'actions',file:'a',row:4,symbol:'X',exDate:'2026-03-10',actionType:types[name==='cash'?'c':name==='roc'?'r':'u'],reliableDate:true,reliableSymbol:true,reliableActionType:true,code:'INVALID_NUMBER'}]
2799| let checks=checkDistributionEvents(p,[...a,{...a[0],exDate:'2026-03-16'}],INCLUDES,drop)
2800| console.log(name,JSON.stringify(checks.map(c=>[c.conclusion,c.interpretations.map(t=>[t.kind,t.distributionAmount,t.theoreticalMultiplier,t.cumulativeTheoreticalMultiplier]),c.cumulativeObservedMultiplier])))
2801| }
2802| EOF
2803| cd tests/unit; ../../node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r8.mjs < /tmp/r8src; node /tmp/r8.mjs|tail -5; sed -n '110,128p' repro-r7-astra*; cd ../..; sed -n '186,202p;626,659p' src/core/distribution-audit.ts; sed -n '82,98p' src/core/audit.ts; grep -nE 'signature|unavailable|not-provided' tests/unit/fix6*|head" in /home/hatch/workspace/p048-establishment-r8
2804|  succeeded in 240ms:
2805| 
2806|   ../../../../../../tmp/r8.mjs  230.5kb
2807| 
2808| ⚡ Done in 17ms
2809| neg [["INDETERMINATE",[["ORDINARY_ONLY","-1",null,null],["TOTAL","2",null,null],["DOUBLE_COUNT","5",null,null],["UNKNOWN_COUNTED","2",null,null]],"0.98"],["CONFIRMED_INCONSISTENCY",[["ORDINARY_ONLY","2","0.98",null],["TOTAL","2","0.98",null],["DOUBLE_COUNT","2","0.98",null],["UNKNOWN_COUNTED","2","0.98",null]],"0.98"]]
2810| cash [["INDETERMINATE",[["ORDINARY_ONLY","1",null,null],["TOTAL","4",null,null],["DOUBLE_COUNT","7",null,null],["UNKNOWN_COUNTED","4",null,null]],"0.98"],["CONFIRMED_INCONSISTENCY",[["ORDINARY_ONLY","4","0.96",null],["TOTAL","4","0.96",null],["DOUBLE_COUNT","4","0.96",null],["UNKNOWN_COUNTED","4","0.96",null]],"0.98"]]
2811| u [["INDETERMINATE",[["ORDINARY_ONLY","1",null,null],["TOTAL","4",null,null],["DOUBLE_COUNT","7",null,null],["UNKNOWN_COUNTED","4",null,null]],"0.98"],["CONFIRMED_INCONSISTENCY",[["ORDINARY_ONLY","4","0.96",null],["TOTAL","4","0.96",null],["DOUBLE_COUNT","4","0.96",null],["UNKNOWN_COUNTED","4","0.96",null]],"0.98"]]
2812| roc [["INDETERMINATE",[["ORDINARY_ONLY","1",null,null],["TOTAL","4",null,null],["DOUBLE_COUNT","7",null,null],["UNKNOWN_COUNTED","4",null,null]],"0.98"],["CONFIRMED_INCONSISTENCY",[["ORDINARY_ONLY","4","0.96",null],["TOTAL","4","0.96",null],["DOUBLE_COUNT","4","0.96",null],["UNKNOWN_COUNTED","4","0.96",null]],"0.98"]]
2813| conflict [["INDETERMINATE",[["ORDINARY_ONLY",null,null,null],["TOTAL",null,null,null],["DOUBLE_COUNT",null,null,null],["UNKNOWN_COUNTED",null,null,null]],"0.98"],["CONFIRMED_INCONSISTENCY",[["ORDINARY_ONLY","4","0.96",null],["TOTAL","4","0.96",null],["DOUBLE_COUNT","4","0.96",null],["UNKNOWN_COUNTED","4","0.96",null]],"0.98"]]
2814|   it('a proven-negative group is not presented as a valid multiplier-1 event', async () => {
2815|     const report = await runWorker('r7-h02', [
2816|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
2817|       {
2818|         role: 'actions', fileName: 'actions.csv',
2819|         text: [ACTION_HEADER,
2820|           'X,2026-03-10,cash_dividend,2,,',
2821|           'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
2822|       },
2823|     ], INCLUDES);
2824|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
2825|       .find((f) => f.eventDate === '2026-03-11')!;
2826|     // Control: the contradiction itself is correctly proven here.
2827|     expect(finding.counterEvidence
2828|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
2829|     const joint = finding.supportingEvidence
2830|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
2831|     // Spec-correct: the negated group carries no valid theoretical multiplier.
2832|     expect(joint.observed).not.toContain('2026-03-11: D=0, multiplier=1');
2833|   theoryComputable = true,
2834| ): DistributionInterpretation[] {
2835|   const interpretations = INTERPRETATION_KINDS.map((kind) => {
2836|     const interpretation: DistributionInterpretation = {
2837|       kind,
2838|       distributionAmount: sumDecimals(events.map((event) => kindAmount(kind, event))),
2839|       matches: false,
2840|     };
2841|     // Fix-2 N-07: a missing amount (or another theory-breaking input)
2842|     // leaves the theoretical multiplier undefined so the cumulative
2843|     // theoretical chain breaks instead of continuing as if the unknown
2844|     // amount were 0.
2845|     if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
2846|       let product = new Decimal(1);
2847|       for (const event of events) {
2848|         product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
2849|       }
2850|     const certainRows = rows.filter(({ certain }) => certain);
2851|     const uncertainRows = rows.filter(({ certain }) => !certain);
2852|     if (certainRows.length > 0) {
2853|       const single = certainRows.length === 1;
2854|       syntheticClauses.push(
2855|         `${single ? `${article} dropped cash record` : `${droppedSubject} cash records`} `
2856|         + `dated ${date} (${droppedIdentities(certainRows)}) `
2857|         + `${single ? 'is' : 'are'} proven to belong to another ex-date of the joint interval`
2858|         + (hasCertainCash ? ` and ${single ? 'is not a record' : 'are not records'} for ${exDate}` : ''),
2859|       );
2860|       droppedMissingClauses.push(
2861|         single
2862|           ? `the dropped cash record dated ${date} belongs to another ex-date of the interval and its amount is unknown`
2863|           : `the dropped cash records dated ${date} belong to another ex-date of the interval and their amounts are unknown`,
2864|       );
2865|     }
2866|     if (uncertainRows.length > 0) {
2867|       const single = uncertainRows.length === 1;
2868|       syntheticClauses.push(
2869|         `${single ? `${article} dropped cash-type record` : `${droppedSubject} cash-type records`} `
2870|         + `reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
2871|         + `${single ? 'is not a record' : 'are not records'} for ${exDate}, `
2872|         + `although whether ${single ? 'it belongs' : 'they belong'} to this symbol cannot be proven`,
2873|       );
2874|       droppedMissingClauses.push(
2875|         single
2876|           ? `whether the dropped cash-type record reliably dated ${date} belongs to this symbol is unknown, `
2877|             + `and records reliably dated ${date} are not records for ${exDate}`
2878|           : `the dropped cash-type records reliably dated ${date} are not records for ${exDate}, `
2879|             + 'and whether they belong to this symbol is unknown',
2880|       );
2881|     }
2882|   }
2883|   if (unknownTypeCandidates.size > 0) {
2884|   };
2885|   for (const finding of findings) summary[finding.status] += 1;
2886|   return summary;
2887| }
2888| 
2889| function staticLimitations(): string[] {
2890|   return [
2891|     'Session labels are taken as given in the input and are never inferred.',
2892|     `Split windows use a ${SPLIT_WINDOW_SIZE}-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.`,
2893|     `Distribution multiplier matching uses a fixed ${DISTRIBUTION_MATCH_TOLERANCE_PCT}% relative tolerance.`,
2894|     'Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.',
2895|     'No external data is fetched; the audit uses only the supplied files.',
2896|     'Raw input data is not modified; the report only describes the supplied rows.',
2897|   ];
2898| }
2899| 
2900| /**
2901| 
2902| codex
2903| # ActionAudit T013 Round 8 定向复审报告
2904| 
2905| **审查结论：NO-GO，暂不进入发布冻结。**
2906| 
2907| 被审版本为 `2b3cb6d`。fix-7 已消除 R7 的八个具体触发场景，但公式可证性全域仍有反例。其中，**未声明币种与已声明币种混用时，可以得到错误方向的确定性结论**，应优先修复。
2908| 
2909| | 指标 | 本轮结果 |
2910| |---|---:|
2911| | FIXED | 10 |
2912| | PARTIALLY_FIXED | 1 |
2913| | NOT_FIXED | 0 |
2914| | P0 | 1 |
2915| | P1 | 4 |
2916| | P2 | 1 |
2917| | P3 | 1 |
2918| | 全量单测 | 462/462 |
2919| | R7 迁移回归 | 16/16 |
2920| | fix7 新增回归 | 17/17 |
2921| | AA fixture 错误 CONFIRMED | 0 |
2922| 
2923| 本轮只读审查仓库，补充行为测试在 `/tmp` 中运行，未修改项目源码、既有测试或规格。实际执行了 38 组补充 Worker 输入、1 组核心层缺金额输入，以及 5 组核心层跨区间计算检查。
2924| 
2925| **规格依据限制。** 工作树没有独立的冻结规格文件。本报告依据 R7 报告、`astra_final_round7.md` 保存的规格引用、历史报告和 `BUILD_LOG.md` 的协调员裁定，未独立核对规格哈希。特别是 G-01 的严重度依据本轮明确要求的公式可证性契约；若冻结规格另有明确的空币种继承规则，需要据原文重新裁定。
2926| 
2927| ---
2928| 
2929| ## 1. 逐条裁定
2930| 
2931| 为便于阅读，下文采用以下文件缩写。所有源码行号均对应 `2b3cb6d`。
2932| 
2933| | 缩写 | 文件 |
2934| |---|---|
2935| | D | `src/core/distribution-audit.ts` |
2936| | S | `src/core/split-audit.ts` |
2937| | E | `src/core/evidence.ts` |
2938| | A | `tests/unit/repro-r7-astra.test.ts` |
2939| | C | `tests/unit/repro-r7-coordinator.test.ts` |
2940| | F | `tests/unit/fix7-regressions.test.ts` |
2941| | R6A | `tests/unit/repro-r6-astra.test.ts` |
2942| 
2943| ### 1.1 裁定表
2944| 
2945| | ID | 裁定 | 代码证据 | 回归测试及证明力 | 理由 |
2946| |---|---|---|---|---|
2947| | H-01 | **FIXED** | D:479–511、521–525、576–580、693–698、739–744、789–791、819–830；E:258–281 | A:84 `cross-currency amounts do not prove a negative ordinary amount or numeric multipliers`；F:63 `withholds the derived ordinary amount and contradiction for a single mixed-currency group`；F:80 `retains D but withholds the multiplier…`。均检查实质属性，A 对乘数的否定断言稍窄 | 原始 USD 现金、EUR 资本利得触发已不能证明负值或输出跨币种理论乘数。同类金额聚合及空币种是独立通道，见 G-01、G-02 |
2948| | H-02 | **FIXED** | D:505–508、576–580、737–787 | A:110 `a proven-negative group is not presented as a valid multiplier-1 event`；F:92 `retains a genuine zero…`；F:136 `reports every applicable joint blocker…`。正反对照有效 | 原始矛盾组联合证据已经显示双 unknown，合法零组仍保留数值 |
2949| | H-03 | **FIXED** | D:464–498、698–711、804–814、833–842、945–950；E:276–281 | A:134 `a dropped split row does not make cash amounts possibly incomplete`；C:65、95、121、173、189，分别覆盖 C1、C2、C5、C4、C6；F:176–205 同日限定和区间措辞。有效 | 完整组不再继承他组或可靠拆股删行的金额限定 |
2950| | H-04 | **FIXED** | S:852–889、909–923、947–995；E:122–131 | A:155 `A1: observed scopes the unknown to symbol attribution…`、173 `B: hypothesis does not call one off-date set the only dropped candidates`；F:246 `scopes off-date existence evidence to rows with unresolved symbol attribution`。F 同时检查日期与 RowRef，证明力较强 | 异日变体的 observed、解释、假设及缺失证据已收窄到真正未决的 symbol |
2951| | H-05 | **FIXED** | S:237–262、281–312、435、1036 | A:192 `a dropped action row does not make price/volume medians incomplete`、206 `control: a dropped price row in the window does support the median claim`；F:230–244 `uses conditional median wording for a $kind split…`。覆盖两个调用点 | 行动输入与价格中位数输入已分开归因 |
2952| | H-06 | **FIXED** | D:464–508、739–759、819–830、989–1006 | A:222 `cash and capital-gain totals stay provable when only the ROC amount is missing`；F:106 `preserves complete D and proves negative ordinary…`、126 `still proves a same-currency negative ordinary amount`、157–172 `attributes unknown totals…`。有效 | 可靠 ROC 删行不能再抹去现金与资本利得的可证矛盾，整体结论保持 I |
2953| | H-07 | **FIXED** | D:387–388、612–623 | A:245 `H-07: certain-branch attribution-unknown clause names its rows`。直接验证子集身份 | certain 分支补入了对应删行身份 |
2954| | H-08 | **FIXED** | D:624–678 | A:264 `H-08: two same-date other-date records are not described in the singular`；F:207–227 `uses plural clauses for multiple other-date rows…`。验证复数、动词及大小写 | 原始他日多行句式已修复，外围模板另有语法问题，见 G-07 |
2955| | J-04 | **FIXED** | S:852–923、947–995；E:122–131 | R6A:234、253、268 的 A1/A2/B；A:155、173；F:246。覆盖异日排除和当日候选并存 | 可靠异日不再被当作事件日候选，未找到原契约的直接反例 |
2956| | K-02 | **FIXED** | S:237–312、852–923、968–995、1036、1060–1063；E:122–138 | R6A:234–284、A:155–220、F:230–269，另有 C:142 `R7-C3 certain cash row dropped at split event date stays absent tier` | 本轮六档及中位数范围复核未见直接反例 |
2957| | K-03 | **PARTIALLY_FIXED** | D:145–149、188–199、479–511、521–525、568–580、691–711、804–814；E:258–281 | `fix4-regressions.test.ts`:150、165；A:84–153、222–243；F:63–205。原测试验证了多个必要属性，但没有覆盖以下全域反例 | 空币种、类别内部跨币种合计、缺金额零代入、内部 interpretations 和未定类型对拆股因子的影响尚未完整处理 |
2958| 
2959| **裁定口径说明。** H-01 按原始明确异币种相减与联合乘数场景裁定 FIXED。G-01、G-02 对应此前未被该场景覆盖的输入维度。K-03 是全域公式契约，因此保留 PARTIALLY_FIXED。
2960| 
2961| ### 1.2 FIX7_REPORT §4 独立核对
2962| 
2963| 使用以下历史比较，分别检查两个提交。
2964| 
2965| ```bash
2966| git diff eca485c^ eca485c --numstat -- tests src
2967| git diff 5184b0f^ 5184b0f --numstat -- tests src
2968| git diff 5184b0f^ 5184b0f -- tests/unit/fix7-regressions.test.ts
2969| git diff --stat 5184b0f 2b3cb6d -- src tests
2970| ```
2971| 
2972| 核实结果如下。
2973| 
2974| | 检查项 | 结果 |
2975| |---|---|
2976| | `eca485c` 对既有 429 项单测的修改 | 无 |
2977| | `eca485c` 新增 `fix7-regressions.test.ts` | 158 行新增，0 行删除 |
2978| | `5184b0f` 对既有 429 项单测的修改 | 无 |
2979| | `5184b0f` 对 fix7 回归文件的修改 | 116 行新增，4 行删除 |
2980| | 删除的 `expect` 行 | 0 |
2981| | R7 Astra 迁移文件 | 281 行，逐字节一致 |
2982| | R7 Coordinator 迁移文件 | 206 行，逐字节一致 |
2983| | `5184b0f` 到合并后 HEAD 的源码与测试差异 | 无 |
2984| | `src/io/csv.ts` | 两次 fix7 提交均未修改 |
2985| 
2986| 逐字比较也实际执行了以下操作，两次 `cmp` 均成功。
2987| 
2988| ```bash
2989| git show eca485c^:evidence/review/repro-r7-astra.test.ts \
2990|   | cmp - tests/unit/repro-r7-astra.test.ts
2991| 
2992| git show eca485c^:evidence/review/repro-r7-coordinator.test.ts \
2993|   | cmp - tests/unit/repro-r7-coordinator.test.ts
2994| ```
2995| 
2996| fix7-2 删除的四行分别是 `runWorker` 的原函数签名、两条内联价格数据和固定 DISTRIBUTION 类别过滤。新版本将这些值参数化，默认行为保持一致。
2997| 
2998| **裁定：§4「断言改写为零」属实。**
2999| 
3000| ### 1.3 FIX7_REPORT §5 五项偏离与细化
3001| 
3002| | 项目 | 判断 | 独立核查 |
3003| |---|---|---|
3004| | ① 币种冲突时 interpretations 置空 | 原始场景成立，存在其他通道遗漏 | D:578–580 实际构造四个 `{kind, matches:false}` 对象。`distributionAmount`、理论乘数及残差均缺省。D:255、789–791、866–868、1241–1246 和 E:258–268 可安全消费。类别内部金额聚合仍不安全，见 G-02 |
3005| | ② 异日变体断言事件日无记录 | 成立 | S:656–664 的有效行动锚定先于无记录假设。S:866–872 将未提供、不可用、当日被删、当日候选置于异日变体之前。ragged 行不会被误作为可靠异日证据 |
3006| | ③ DROPPED_ACTION 区间级改述 | 成立，措辞仍可更精确 | D:833–842 明确指向 observation interval。完整组不再被说成本组有未知追加金额。ROC-only 情形建议进一步明确未知的是全部分配记录金额，而非特指 TOTAL 理论的 D |
3007| | ④ e2e 噪声不入提交 | 成立 | 两个提交的文件差异没有重生成的截图或 T012 计时日志，只有修复日志、审查材料、源码与回归文件等预期变化 |
3008| | ⑤ Oracle EPERM | 本轮独立复现并排除 | 沙箱首跑 439 通过、23 失败，均涉及 `spawnSync python3 EPERM`。获准在沙箱外运行同一命令后 462/462 通过。没有引入 preload 或源码变通 |
3009| 
3010| 另有一项报告自述需要纠正。FIX7_REPORT:20 将“现金等于资本利得”描述为 D=0，和实际公式不一致。D:158–168 中 `TOTAL = ordinary + capitalGain`。当现金 3、资本利得 3 时，ordinary=0，TOTAL D=3。F:92–104 也正确断言了 D=3，真正的 D=0 对照是 03-12 的纯 ROC 组。详见 G-06。
3011| 
3012| ---
3013| 
3014| ## 2. 公式可证性矩阵
3015| 
3016| ### 2.0 测试约定
3017| 
3018| 除复用原始 R7 用例外，补充 Worker 测试以 F:6–60 的配置和请求结构构造。
3019| 
3020| ```csv
3021| symbol,date,open,high,low,close,adj_close,volume,currency
3022| X,2026-03-09,100,100,100,100,98,1,USD
3023| X,2026-03-13,100,100,100,100,100,1,USD
3024| ```
3025| 
3026| 行动表头如下。
3027| 
3028| ```csv
3029| symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
3030| ```
3031| 
3032| 默认配置为 UNADJUSTED、TOTAL_RETURN_ADJUSTED、INCLUDES_CAPITAL_GAINS，观测乘数为 0.98。
3033| 
3034| 矩阵简写如下。
3035| 
3036| - `C` 表示 cash_dividend，`G` 表示 capital_gain_distribution。
3037| - `R` 表示 return_of_capital，`U` 表示 unknown_cash_distribution。
3038| - `×` 表示使用 `bad`、负值等输入导致该行被删。
3039| - 未注明时日期为 2026-03-10，币种为 USD。
3040| - `I`、`S`、`CST`、`F` 分别表示 INDETERMINATE、SUSPECTED、CONSISTENT、CONFIRMED。
3041| - 当前代码中的 SUSPECTED 枚举实际为 `SUSPECTED_ANOMALY`，见 `src/core/types.ts:4`。本报告沿用仓库实际枚举。
3042| 
3043| ### 2.1 币种冲突与四个公式呈现面
3044| 
3045| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
3046| |---|---|---|---|
3047| | 1A 原始 H-01，10 日 C2 USD、G3 EUR，11 日 C4 USD；负值矛盾 | 不证明负值 | D:479–508、819–830，无 `DIST.FIELD_SEMANTICS_CONTRADICTION`，无 `derivedOrdinary=-1` | 正确 |
3048| | 1B 同一输入，普通金额 | 普通金额不可计算 | D:693–708、E:278，`ordinary=not computable (conflicting currencies)` | 正确 |
3049| | 1C 同一输入，联合 D 和乘数 | 冲突组 D 未知，第二组可保留 D=4，两个乘数均未知 | D:737–744，`2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown` | 正确 |
3050| | 1D 同一输入，interpretations | 不存在跨币种 D 合计或有效理论乘数 | D:578–580，四种解释金额、乘数、累计理论值均缺省 | 正确 |
3051| | 1E 同一输入，原始分类金额与币种 | 原始 2、3 可分别保留，须能辨明各自币种 | D:693–697 显示 `cashDividend=2`、`capitalGain=3`；D:968 仅显示 `Conflicting currencies (EUR, USD)`，没有金额到币种的对应关系 | **有问题，G-02** |
3052| | 1F 单日 C2 USD、G3 EUR | 无跨币种普通金额、假设期望、匹配或资本利得机制判决 | D:255、576–583、789–791、879–910；E:258–281。仅保留观测 0.98，结论 I | 正确 |
3053| | 1G 10 日 C2 USD，11 日 C4 EUR | 两组 D 可计算，区间乘数不可比较 | D:739–762，`D=2, multiplier=unknown`、`D=4, multiplier=unknown`，解释点名冲突 | 正确 |
3054| | 1H C2 空币种、G3 EUR，价格 EUR | 共同计价基础未证，不能证明负值 | D:481–486、522–525 跳过空币种，实际 `derivedOrdinary=-1` | **错误，G-01** |
3055| | 1I C2 空币种、G1 EUR，价格 EUR | 无继承依据时不能确定匹配 | D:316–328，`total-distribution expectation 0.98`，实际 CST | **错误，G-01** |
3056| | 1J C4 空币种、G1 EUR，价格 EUR | 无继承依据时不能确定不一致 | D:330–367，`total-distribution expectation 0.96`，实际 F | **错误，G-01** |
3057| | 1K C2 USD、G3 EUR、C×，11 日 C4 | 金额缺失及币种冲突分别说明 | D:750–762、966–1006，同时出现 `marked ex-date amounts are unknown` 与 `Conflicting currencies prevent comparing amounts with prices.` | 正确 |
3058| | 1L C2 USD、G3 USD | 负值矛盾照常生成 | D:505–508、819–830，`cashDividend=2, capitalGain=3, derivedOrdinary=-1`，I | 正确 |
3059| | 1M 同日 C2 USD、C3 EUR、G1 USD | 不产生跨币种现金合计 | D:145–149、414、693，实际 `cashDividend=5` | **错误，G-02** |
3060| | 1N 同日分别构造 G2 USD+G3 EUR、R2 USD+R3 EUR、U2 USD+U3 EUR | 各类均须在同币种内聚合 | D:414–417、695–697、804–814，分别输出 `capitalGain=5`、`returnOfCapital=5`、`unknown=5` | **错误，G-02** |
3061| | 1O ORDINARY_ONLY，C2 USD、C3 EUR | 普通金额也不能跨币种合计 | D:500、510、694，实际 `ordinary=5`；E:278 显示 `ordinary 5` | **错误，G-02** |
3062| 
3063| **核心层累计链检查。** 在冲突区间之后追加 03-16 的完整事件，实测当前冲突区间四种理论累计值缺省，后续正常区间没有从 1 重启。观测累计值仍为 0.98，因为只使用可比的价格调整因子。D:1236–1246 的行为正确。
3064| 
3065| ### 2.2 被否定理论与有效零组
3066| 
3067| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
3068| |---|---|---|---|
3069| | 2A 原始 H-02，10 日 C2，11 日 G3 | 10 日正常，11 日理论被否定 | D:737–767，`03-10: D=2, multiplier=0.98`、`03-11: D=unknown, multiplier=unknown`，点名 11 日否定 | 正确 |
3070| | 2B C3、G3，同日 | ordinary=0，TOTAL D=3 | D:158–168、500、742–744；F:92–104 显示 `D=3, multiplier=0.97` | 代码正确，报告口径见 G-06 |
3071| | 2C 独立 ROC1 完整组 | TOTAL D=0，乘数 1 | F:92–104、D:158–168、742–744，`D=0, multiplier=1` | 正确 |
3072| | 2D 10 日 G3、11 日 G4 | 两组均否定，均不得显示有效理论事件 | D:505–508、739–740、763–767，两个 `D=unknown, multiplier=unknown`，使用复数 `ex-dates` | 正确 |
3073| | 2E 单日 C2、G3 | 可陈述真实负值推导，无理论匹配 | D:257–268、576–580、819–830，`ordinary=-1`、`derivedOrdinary=-1`，无 MATCH，I | 正确 |
3074| | 2F 10 日 C×、11 日 C2+G3、12 日 C4 EUR | 缺金额、理论否定、币种冲突同时披露 | D:750–785；F:136–154，三个原因均存在，12 日 D=4、乘数 unknown | 正确 |
3075| | 2G 10 日 C2+G3 EUR、11 日 G3、12 日 C× | 10 日不得证明负值，11 日可证明，12 日金额未知 | D:505–508、739–767，三个组均双 unknown，否定只点名 11 日 | 正确 |
3076| | 2H ORDINARY_ONLY，C2、G3 | 不生成 INCLUDES 否定 | D:428、500–508，ordinary=2，TOTAL D=5，无专属 contradiction | 正确 |
3077| | 2I 核心层单日 C2、G3 | 有效解释不得把已否定理论当作可用 D | D:188–199、578–580，四种 `distributionAmount` 仍为 `-1, 2, 5, 2`，乘数缺省 | **内部证明力缺口，G-04** |
3078| 
3079| 这里需要区分两件事。保留负值推导用于解释矛盾合法；向核心 API 消费方提供没有有效性标志的理论金额则需要更严格的契约。
3080| 
3081| ### 2.3 ROC、现金、资本利得及未知类别
3082| 
3083| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
3084| |---|---|---|---|
3085| | 3A C2、G3、R× | 负值可证，不出现现金与资本利得一致性无法核实句，整体 I | D:473–498、505–508、819–830、989–1006；实际 `derivedOrdinary=-1`，无错误一致性句 | 正确 |
3086| | 3B C2、G3、C× | 仅现金总额未知，资本利得 3 保留 | D:989–1006，`the cash total is unknown because dropped rows may add to the cash total`，无 contradiction | 正确 |
3087| | 3C C2、G3、G× | 仅资本利得总额未知 | D:989–1006，`the capital-gain total is unknown` | 正确 |
3088| | 3D C2、G3、mistyped | 四类均可追加，不能证明负值 | D:464–498，四个 coverage 均不完整，`the cash and capital-gain totals are unknown` | 正确，拆股因子另见 G-05 |
3089| | 3E Worker 输入 C2、G 空金额 | 验证删行并归因 | `validate.ts:133–136`、D:945–950，C2 保留，G 删行，附 usable-only | 正确 |
3090| | 3F 核心层可用 C 缺金额、G3 | 现金总额及 ordinary 未知，不能显示确定的 0 和 -3 | D:145–149、469–470、500、693–694、942–944，实际 `cashDividend=0, ordinary=-3, capitalGain=3`，同时称现金未知 | **错误，G-03** |
3091| | 3G 10 日 C2+R×、11 日 C4 | 可证 D、逐组乘数保留，联合比较受限 | D:739–759，`D=2, multiplier=0.98` 和 `D=4, multiplier=0.96`，解释 `Other distribution amounts are unknown.` | 正确 |
3092| | 3H C2、G3、U× | 未知分配类别独立影响，原负值可证 | D:476–498、505–508，`derivedOrdinary=-1` 保留，无现金类一致性未知句 | 正确 |
3093| | 3I 10 日 C2、11 日仅 R× | 11 日全部分配金额未知，现金+资本利得投影可为零 | D:473–498、691–698、739–759，11 日 `D=0, multiplier=1`，其 ACTION_RECORD 为 `amounts unknown` | 在 D 明确定义为现金+资本利得时成立 |
3094| | 3J 10 日 C2、11 日仅 U× | TOTAL 投影不受 U 影响，UNKNOWN_COUNTED 不可计算 | D:158–168、188–199、476–498，联合 TOTAL 为 0，但内部 UNKNOWN_COUNTED 留有确定金额 | **部分错误，G-04** |
3095| 
3096| **关于 usable-only 数值。** `C2、G3、C×` 在 Worker 报告中仍会出现 `ordinary=-1`，但同一记录和假设均明确限定为 usable records only，且没有据此证明原始语义矛盾。按本轮保留可用行小计的裁定，这一呈现可接受。核心层可用记录本身缺金额时不具备同样的限定，属于 G-03。
3097| 
3098| ### 2.4 逐类别完整性与限定隔离
3099| 
3100| | 场景及关键输入 | 契约预期 | 实际路径与陈述 | 判定 |
3101| |---|---|---|---|
3102| | 4A C2、R1、C× | ACTION_RECORD 和假设有限定，ROC 无限定 | D:698–711、812–814；E:280；F:176–194，分别为是、是、否 | 正确 |
3103| | 4B C2、R1、R× | ACTION_RECORD 与 ROC 有限定，假设无限定 | 同上，分别为是、是、否，受影响对象正确 | 正确 |
3104| | 4C 10 日 C2，11 日 C× | 10 日任何本组限定均不出现 | D:464–498、698–711、833–842、945–950；C:65。10 日 `D=2`，他日另行说明 | 正确 |
3105| | 4D C2 与可靠 stock_split 删行 | 金额保持完整，拆股因子未知 | D:1093–1097、571–572、844–853；E:280。`the split factor is unknown`，无金额限定 | 正确 |
3106| | 4E 日期可靠但 symbol 不可靠的异日 C× | 不能追加本组 | D:440–443、464–465、1141–1145；C:95。明确排除本日 | 正确 |
3107| | 4F 日期不可靠且 symbol 为 X 的 G× | 保守波及 X 的可达日期 | D:464–470、1141–1145，出现资本利得未知 | 正确 |
3108| | 4G 日期可靠、symbol 可靠、同类 C× | 精确作用于 C | D:464–476，现金 coverage 不完整，其他三类不变 | 正确 |
3109| | 4H 日期可靠、类型不可靠 | 同日四类均可追加 | D:467–476，`!row.reliableActionType` 对四类成立 | 正确 |
3110| | 4I 日期可靠、类型可靠为 R | 不能追加 C、G、U | D:467–498，仅 ROC coverage 不完整 | 正确 |
3111| | 4J 同组完整，区间只有其他可能归属的日期 | 本组不加限定，区间保持保守 | D:464–465、518–519、755–758，`Dropped distribution records leave the interval incomplete.` | 正确 |
3112| 
3113| ### 2.5 中位数样本、存在性、行身份
3114| 
3115| 拆股补充样本使用 03-10 前后价格从 100 跳至 50，成交量从 1 至 2。窗口外对照补齐前后各 5 条价格，避免短窗口边界产生歧义。
3116| 
3117| | 场景 | 契约预期 | 实际路径与陈述 | 判定 |
3118| |---|---|---|---|
3119| | 5A 价格完整，仅行动行被删 | 不断言中位数输入不完整 | S:281–307、435、1036；A:192。`The corporate-action input for the window is incomplete.` | 正确 |
3120| | 5B certain 落窗价格删行 | 保留确定性样本缺失句 | S:292–300；A:206。`window medians were computed from incomplete input` | 正确 |
3121| | 5C symbol 或日期不确定的价格删行 | 条件措辞 | S:292–300；F:230–244。`window medians may rest on incomplete input` | 正确 |
3122| | 5D 完整十条价格窗口之外，追加 2025-01-01 价格错误行 | 不影响该窗口 | S:205–212、237–245。未出现对应 `SPLIT.DROPPED_ROWS` | 正确 |
3123| | 5E 记录检查与无记录假设检查 | 两处措辞一致 | S:435、1036 共用 `droppedWindowEvidence`；F 两项参数化测试实际通过 | 正确 |
3124| | 5F H-04 A，03-09 symbol 不可靠拆股行 | 排除事件日，仅 symbol 未决 | S:872–879、912–920。`no split record for the event date; symbol attribution of off-date dropped row(s) undetermined` | 正确 |
3125| | 5G H-04 B，可靠 03-09 拆股删行、symbol 不可靠 03-06 拆股删行 | 两条通道分开，不能称 03-06 是所有候选 | S:858–879、947–963；A:173。存在 OFF_DATE_DROPPED_SPLIT，原错误 `only` 消失 | 正确 |
3126| | 5H 03-06 symbol 不可靠拆股行，03-09 symbol 可靠的 mistyped 行 | 未决 symbol 日期只列 03-06 | S:865、873–879、885–889；F:246。UNKNOWN 的 RowRef 仅 `actions:actions.csv:2`，03-09 单列 | 正确 |
3127| | 5I 上述异日行再加当日 mistyped | 回落标准 unknown | S:864–872、912–923。`split record existence undetermined`，引用当日候选，异日证据保留 | 正确 |
3128| | 5J 异日行再加 ragged 行 | 不得使用 ragged 行的表面日期排除事件日 | `csv.ts:575–584`、S:861–872。`split record existence undetermined`，引用 RAGGED_ROW | 正确 |
3129| | 5K symbol 不可靠、日期可靠 | 只断言日历事实 | S:885–889，`has a date inside the judged window range` | 正确 |
3130| | 5L symbol 与日期双可靠的他日行 | 确定窗口措辞可保留 | S:885–887，`falls in the judged window` | 正确 |
3131| | 5M certain 现金删行与 attributionUnknown 并存 | 后者须有自身身份 | D:612–623、A:245，`Additional dropped cash-type record(s) with attribution unknown (…)` 带对应身份 | 正确 |
3132| | 5N 他日多条 certain、uncertain 和未知类型行 | 复数与大小写一致 | D:624–678；A:264、F:207–227。`cash records … are`、`cash-type records … are not records`、`rows … have unknown type` | 正确 |
3133| 
3134| #### 异日证伪为什么成立
3135| 
3136| 本轮专门检查了出现“事件日没有记录”所需的先决条件。
3137| 
3138| 1. S:656–664 从可用行动记录中匹配 `(previous.date, current.date]` 内的有效拆股。
3139| 2. S:866–872 对未提供文件、不可用文件、确定当日拆股删行优先分档。
3140| 3. S:861–865 只有可靠日期且不同于事件日的行才可排除。
3141| 4. `csv.ts:575–584` 对字段数不匹配、被吞行及未终止引号位置施加可靠性限制。
3142| 5. S:1060–1063 无记录假设仍最多为 SUSPECTED。
3143| 
3144| 在本轮可构造的上述路径中，没有出现可用当日拆股记录或可能当日记录仍被断言不存在的反例。
3145| 
3146| ### 2.6 同 finding 内证据互斥扫描
3147| 
3148| | 交叉场景 | 同 finding 实际证据 | 判定 |
3149| |---|---|---|
3150| | 不同日期的币种冲突组 × 联合区间 × 真实负值组 × 缺金额组 | D:739–785、819–830。10 日不可比较，11 日理论被否定，12 日缺金额。联合项三个原因全部存在，负值证据只在其所属组出现 | 正确 |
3151| | ROC 不完整 × 负值矛盾 × 一致性句 | D:505–508、819–830、989–1006。存在 `derivedOrdinary=-1`，没有现金与资本利得总额未知句，I | 正确 |
3152| | 完整组 × 联合区间 × DROPPED_ACTION × missingEvidence | D:833–842、945–950。完整组 D=2，未知项指向其他 ex-date 和区间 | 正确 |
3153| | 币种冲突 × 同类金额聚合 | 同一 finding 同时存在 `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` 和 `cashDividend=5` | **错误，G-02** |
3154| | 核心层金额缺失 × 已确定普通金额 | `cashDividend=0, ordinary=-3` 与 `the cash total is unknown` 同现 | **错误，G-03** |
3155| | 类型未定行动删行 × 已知拆股 × 剥离乘数 | 类型未定行可能为拆股，但仍呈现 `distribution multiplier after stripping the in-interval split factor 1.96` | **错误，G-05** |
3156| | 未提供或不可用行动文件 × 无记录结论 | `audit.ts:121–143`、S:866–872、927–945、E:131–138 分开陈述未提供、不可用、可用而缺记录 | 本轮未见互斥 |
3157| 
3158| ### 2.7 结论方向与整体完整性等价性
3159| 
3160| #### 结论方向
3161| 
3162| | 输入类别 | 实际结论 | 判断 |
3163| |---|---|---|
3164| | 明确币种冲突 | I | 正确 |
3165| | 现金或资本利得不完整 | I | 正确 |
3166| | ROC-only 删行且负值可证 | I | 正确，恢复负值证据没有误升 |
3167| | 已否定 INCLUDES 理论 | I | 正确 |
3168| | 无记录拆股异日 unknown | S | 正确 |
3169| | 无记录拆股并存当日未知候选 | S | 正确 |
3170| | 可靠日期被 ragged 破坏 | S 或 I | 正确 |
3171| | 空币种现金与 EUR 金额混用，金额恰好匹配 | CST | **G-01** |
3172| | 空币种现金与 EUR 金额混用，金额不匹配 | F | **G-01** |
3173| 
3174| D:588–590 与 S:189–193 的显式降级函数没有被 fix-7 改写。未发现新增呈现分支直接导致升级。G-01 的问题来自比较资格判定本身。
3175| 
3176| #### 四类 OR 与修复前整体完整性的等价性
3177| 
3178| 本轮独立读取了 `eca485c^` 的 D:464–473，旧逻辑为以下四类集合的并集。
3179| 
3180| - 本日确定现金类型删行。
3181| - 本日或日期未知的归属不确定现金类型删行。
3182| - 可靠本日、类型未知删行。
3183| - 日期和类型均未定的删行。
3184| 
3185| 新逻辑位于 D:464–498。对任意已经进入 `droppedAffecting` 的行 \(r\)，记：
3186| 
3187| \[
3188| B(r,d)=\neg r.reliableDate\ \lor\ r.exDate=d
3189| \]
3190| 
3191| 对于类别 \(c\)：
3192| 
3193| \[
3194| T(r,c)=\neg r.reliableActionType\ \lor\ r.actionType=c
3195| \]
3196| 
3197| 则：
3198| 
3199| \[
3200| \mathrm{droppedUnknown}(c,d)
3201| =\exists r:\ B(r,d)\land T(r,c)
3202| \]
3203| 
3204| D:1093–1097 已经排除了可靠拆股类型。`csv.ts:611–614` 保证可靠类型必须属于合法枚举。因此进入现金候选集合的行，只要类型可靠，就必定属于四个现金类别之一。类型不可靠时四个 \(T(r,c)\) 都成立。
3205| 
3206| 所以：
3207| 
3208| \[
3209| \bigvee_c\mathrm{droppedUnknown}(c,d)
3210| =\exists r:\ B(r,d)
3211| \]
3212| 
3213| 这与旧四子集并集等价。四类可用行缺金额的 OR 也等价于旧的 `!entry.actions.every(action => action.cashAmount !== undefined)`。
3214| 
3215| | 边界 | 旧逻辑 | 新逻辑 |
3216| |---|---|---|
3217| | 日期可靠、他日、类型可靠 | 不追加 | 不追加 |
3218| | 日期可靠、他日、类型不可靠 | 不追加 | 不追加 |
3219| | 日期不可靠、类型可靠 | 追加 | 仅追加对应类别 |
3220| | 日期不可靠、类型不可靠 | 追加 | 四类均追加 |
3221| | symbol 不可靠、同日可靠 | 可能追加 | 按类型追加 |
3222| | 可靠拆股类型 | 在此集合外 | 在此集合外 |
3223| | 合法现金类别的可用行缺金额 | 不完整 | 对应类别不完整 |
3224| 
3225| **结论：在解析器与验证器可产生的合法数据结构内，未发现整体 `amountsComplete` 的等价性退化。** 新旧逻辑的差别在于逐类别证明精度，而非整体完整性方向。
3226| 
3227| ---
3228| 
3229| ## 3. 回归抽查
3230| 
3231| ### 3.1 AA-01 至 AA-08 精确集合
3232| 
3233| 实际运行了 `tests/unit/audit.test.ts`。其第 76–83 行为精确期望集合，第 113–117 行对完整 finding 多重集合排序后使用 `toEqual`，可以发现额外 finding，而非仅检查某条预期是否存在。
3234| 
3235| | Fixture | 期望 | 实际 | 错误 CONFIRMED |
3236| |---|---|---|---:|
3237| | AA-01 | SPLIT:CONSISTENT | 一致 | 0 |
3238| | AA-02 | SPLIT:CONSISTENT | 一致 | 0 |
3239| | AA-03 | SPLIT:SUSPECTED_ANOMALY | 一致 | 0 |
3240| | AA-04 | DISTRIBUTION:CONSISTENT | 一致 | 0 |
3241| | AA-05 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
3242| | AA-06 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
3243| | AA-07 | SESSION:SUSPECTED_ANOMALY | 一致 | 0 |
3244| | AA-08 | SESSION:INDETERMINATE | 一致 | 0 |
3245| 
3246| **正确，8/8，错误 CONFIRMED 为 0。**
3247| 
3248| ### 3.2 实际单测结果
3249| 
3250| 全量命令：
3251| 
3252| ```bash
3253| npm test -- --no-cache
3254| ```
3255| 
3256| 第一次在沙箱内执行：
3257| 
3258| ```text
3259| Test Files  4 failed | 41 passed (45)
3260| Tests       23 failed | 439 passed (462)
3261| Error: spawnSync python3 EPERM
3262| ```
3263| 
3264| 获准解除该执行限制后，原命令重跑：
3265| 
3266| ```text
3267| Test Files  45 passed (45)
3268| Tests       462 passed (462)
3269| Duration    21.80s
3270| ```
3271| 
3272| 另行执行定向测试：
3273| 
3274| ```bash
3275| npm test -- --no-cache \
3276|   tests/unit/repro-r7 \
3277|   tests/unit/fix7-regressions \
3278|   tests/unit/audit.test.ts
3279| ```
3280| 
3281| ```text
3282| Test Files  4 passed (4)
3283| Tests       53 passed (53)
3284| Duration    1.90s
3285| ```
3286| 
3287| 其中：
3288| 
3289| | 测试文件 | 项数 | 结果 |
3290| |---|---:|---|
3291| | repro-r7-astra | 10 | 全绿 |
3292| | repro-r7-coordinator | 6 | 全绿 |
3293| | fix7-regressions | 17 | 全绿 |
3294| | audit | 20 | 全绿 |
3295| 
3296| #### 17 项新增回归的证明力
3297| 
3298| | 覆盖内容 | 数量 | 判断 |
3299| |---|---:|---|
3300| | 单组明确币种冲突 | 1 | 正向检查不可计算表达和负值矛盾禁用，有效 |
3301| | 组内可比而区间币种冲突 | 1 | 检查 D 保留、乘数禁用，有效 |
3302| | 真实零组和完整联合比较 | 1 | 精确检查 2、3、0 三个 D 及对应乘数，有效 |
3303| | ROC 删行、完整 D 与可证负值共存 | 1 | 同时检查证据和 I，有效 |
3304| | 同币种负值 | 1 | 检查完整 `derivedOrdinary=-1`，有效 |
3305| | 三重联合阻断原因 | 1 | 精确检查组别、原因和禁止比较句，有效 |
3306| | 现金、资本利得、未知类型三种删行 | 3 | 检查未知类别和无错误 contradiction，有效 |
3307| | 同日现金与 ROC 两种限定 | 2 | 同时检查三个呈现位置，有效 |
3308| | 区间级 DROPPED_ACTION | 1 | 检查区间措辞及异日说明，有效 |
3309| | 他日多行两类引导方式 | 2 | 对复数和大小写有效 |
3310| | 有记录、无记录两种 may-fall 价格 | 2 | 对两个调用点有效 |
3311| | 异日 unresolved symbol 集合 | 1 | 同时验证引用身份、日期和措辞，有效 |
3312| 
3313| 17 项都验证了实际规格属性。未覆盖的关键维度是同类混币、空币种继承、可用行金额缺失的核心 API、内部 `distributionAmount` 有效性，以及类型未知行对拆股剥离公式的影响。
3314| 
3315| ### 3.3 K-01 对齐不退化
3316| 
3317| | 抽查 | 测试位置 | 结果 |
3318| |---|---|---|
3319| | 末列未终止引号、字段数相等 | `repro-r5-coordinator.test.ts:79`，Q1 | X 降级到 I，Y 保持 CONSISTENT |
3320| | 早引号，字段数小于表头 | `repro-r4-astra.test.ts:163`，F | 未误采用表面前缀 |
3321| | 字段数大于表头 | `repro-r5-coordinator.test.ts:88`，Q2 | X、Y 均降级 |
3322| | 可靠前缀的 CONFIRMED 降级 | `repro-r5-coordinator.test.ts:159`，Q17 | 仅相关 symbol 降级 |
3323| 
3324| 代码依据为 `src/io/csv.ts:575–584、594–614`。
3325| 
3326| ```ts
3327| const alignmentProvable =
3328|   detail?.swallowed !== true && fieldCount === header.length;
3329| ```
3330| 
3331| 并且字段索引必须严格小于 `unterminatedFieldIndex`。
3332| 
3333| **正确。fix-7 没有修改 csv.ts，对齐判定未退化。**
3334| 
3335| ### 3.4 确定性序列化
3336| 
3337| 本轮验证了两个层次。
3338| 
3339| - `audit.test.ts:198–213` 原有测试使用同一 createdAt 两次独立运行，并检查时间变化只影响相应输出位置。
3340| - 38 组补充 Worker 测试分别运行两次，将报告时间统一为同一个固定值，再调用 `serializeReport` 比较完整字符串，全部字节一致。后者验证除时间注入之外的整个输出路径。
3341| 
3342| | 维度 | 代码证据 | 判断 |
3343| |---|---|---|
3344| | finding 排序 | `audit.ts:55–70、215` | 明确比较 category、symbol、日期及引用 |
3345| | ID 分配 | `audit.ts:72–74、216` | 排序后按索引分配 |
3346| | manifest 顺序 | `audit.ts:167–170、222` | 角色顺序和文件名确定 |
3347| | 输出键序 | `src/io/export.ts:52–110`；`export.test.ts:86–110` | 显式构造并有回归 |
3348| | 四个类别 | D:473–476 | 固定调用顺序 |
3349| | 币种集合 | D:968 | 输出前使用 `sort(compareText)` |
3350| | 异日日期名单 | S:873–875 | 去重后排序 |
3351| | 他日分组 | D:376–385 | 明确按日期排序 |
3352| | 理论否定日期 | D:505–508、1114、1213–1216 | 基于确定的组别顺序 |
3353| | 行身份列表 | D:387–388、1128–1147 | 相同输入按确定迭代顺序生成 |
3354| 
3355| **正确，未发现 fix-7 新呈现引入非确定性。**
3356| 
3357| ### 3.5 性能门禁证明力
3358| 
3359| 检查了 `tests/privacy/perf.spec.ts` 和 `scripts/gen-perf-data.mjs`。
3360| 
3361| | 项目 | 代码证据 | 结论 |
3362| |---|---|---|
3363| | 50k daily | perf.spec.ts:99–112 | manifest 精确要求 50000 行，限额 5000ms |
3364| | 250k intraday | perf.spec.ts:114–128 | manifest 精确要求 prices 2500、intraday 250000，限额 8000ms |
3365| | 植入异常 | gen-perf-data.mjs:38–51；perf.spec.ts:70–73、124 | 250k 组植入价格 100→50，要求可见 SPLIT finding |
3366| | 50k 异常 | gen-perf-data.mjs:27–35 | 均一价格样本，没有植入异常，因此该组没有要求 SPLIT finding |
3367| | 三次尝试 | perf.spec.ts:84–96 | 保存每次原始耗时、负载和 min，按最小值判限 |
3368| | 防止仅运行价格文件 | perf.spec.ts:49–70 | 等待各输入完成映射，计时后再验证各 role 行数 |
3369| 
3370| **原有 R-25 门禁未退化。** 250k 的异常断言使用可见 SPLIT 类别，并没有精确锁定植入日期和比例。当前场景只有一个刻意植入的拆股样式跳变，具有实际证明力。
3371| 
3372| 但需要明确，此门禁没有覆盖大量分配行动和删行。
3373| 
3374| D:1199–1206 对每个 group 调用 `buildCheck`。D:460–476 在每次调用中再次遍历 cluster 全部组，并针对每组重新过滤删行。设同一区间有 \(g\) 个组、\(d\) 个相关删行，则这里的最坏扫描量包含：
3375| 
3376| \[
3377| O(g^2d)
3378| \]
3379| 
3380| 此外，D:1107–1110 为每条可确定删行调用 `groups.some`，本身也存在组别与删行的乘积扫描。
3381| 
3382| 四种类别数量是常数，但参与分类的行集合不是常数。fix7 之前已经存在嵌套组别分类，当前实现没有消除该复杂度。既有性能门禁没有行动文件，无法证明这部分性能。
3383| 
3384| 本轮没有重新执行浏览器性能测试，也没有测得违反冻结时限的实际样本。故此处记录为**已确认的复杂度与覆盖限制**，不另报实际性能超限。FIX7 提交保留的日志也不足以独立重建协调员当次三次原始 attempts。
3385| 
3386| ---
3387| 
3388| ## 4. 新发现
3389| 
3390| ### G-01 · P0 · 未声明币种参与确定性公式及结论
3391| 
3392| **位置**
3393| 
3394| - `src/io/csv.ts:797、814`
3395| - D:479–486、500、505–508、521–525、576–583、316–367
3396| - E:258–281
3397| 
3398| **触发条件**
3399| 
3400| 价格使用 EUR，其他配置采用上述完整声明。
3401| 
3402| ```csv
3403| symbol,date,open,high,low,close,adj_close,volume,currency
3404| X,2026-03-09,100,100,100,100,98,1,EUR
3405| X,2026-03-13,100,100,100,100,100,1,EUR
3406| ```
3407| 
3408| 分别执行三组行动数据。
3409| 
3410| ```csv
3411| X,2026-03-10,cash_dividend,2,,,
3412| X,2026-03-10,capital_gain_distribution,3,,,EUR
3413| ```
3414| 
3415| ```csv
3416| X,2026-03-10,cash_dividend,2,,,
3417| X,2026-03-10,capital_gain_distribution,1,,,EUR
3418| ```
3419| 
3420| ```csv
3421| X,2026-03-10,cash_dividend,4,,,
3422| X,2026-03-10,capital_gain_distribution,1,,,EUR
3423| ```
3424| 
3425| **期望行为**
3426| 
3427| 根据 §6.3、§6.5、§7.4 和计划 §0 的公式可证性要求，未声明金额的币种如果没有明确继承依据，就不能证明它与 EUR 金额、EUR 价格共享计价基础。
3428| 
3429| **本地行为测试**
3430| 
3431| 通过 `handleAuditRequest` 导入以上数据，读取 DISTRIBUTION finding。
3432| 
3433| | 输入 | 实际输出 |
3434| |---|---|
3435| | 空币种 2，EUR 3 | `cashDividend=2, capitalGain=3, derivedOrdinary=-1` |
3436| | 空币种 2，EUR 1 | `CONSISTENT`，`total-distribution expectation 0.98` |
3437| | 空币种 4，EUR 1 | `CONFIRMED_INCONSISTENCY`，`total-distribution expectation 0.96` |
3438| 
3439| 后两项还出现：
3440| 
3441| > The distribution inputs and semantics declarations are complete.
3442| 
3443| **根因**
3444| 
3445| `subtractionCurrencies` 和区间 `currencies` 都忽略 undefined。集合中只有 EUR 时，程序直接获得比较资格，没有证明未声明行也采用 EUR。
3446| 
3447| `docs/DATA_DICTIONARY.md:125、139` 表明 currency 是可选字段。可选不自动证明继承规则。当前源码及核查到的规格引用没有提供这种规则。
3448| 
3449| **严重度依据**
3450| 
3451| 本轮已实际得到正反两个方向的确定性结论，符合用户给出的 P0 定义。
3452| 
3453| **修复优先级：第一。** 建议先明确币种继承契约，区分全部未声明、部分未声明、明确一致及明确冲突。至少不能让部分未声明的金额在没有可证继承政策时直接进入确定性结论。
3454| 
3455| ---
3456| 
3457| ### G-02 · P1 · 分类金额在币种门禁之前已经跨币种相加
3458| 
3459| **位置**
3460| 
3461| D:145–149、414–417、462–463、479–500、510、693–697、804–814；E:278–280。
3462| 
3463| **触发条件**
3464| 
3465| ```csv
3466| X,2026-03-10,cash_dividend,2,,,USD
3467| X,2026-03-10,cash_dividend,3,,,EUR
3468| X,2026-03-10,capital_gain_distribution,1,,,USD
3469| ```
3470| 
3471| 同样将前两行替换为资本利得、ROC 或 unknown_cash_distribution，可触发对应类别问题。
3472| 
3473| **期望行为**
3474| 
3475| 根据 §6.3、§6.5、§7.4 和 K-03，原始金额可以按币种分别陈述，跨币种的类别总和不能呈现为单个确定数值。
3476| 
3477| **本地行为测试**
3478| 
3479| 通过 Worker 分别运行四类混币和 ORDINARY_ONLY 对照。
3480| 
3481| | 类别 | 实际错误输出 |
3482| |---|---|
3483| | cash_dividend | `cashDividend=5` |
3484| | capital_gain_distribution | `capitalGain=5` |
3485| | return_of_capital | `returnOfCapital=5`，另有 `DIST.RETURN_OF_CAPITAL observed=5` |
3486| | unknown_cash_distribution | `unknown=5` |
3487| | ORDINARY_ONLY 的 cash_dividend | `cashDividend=5, ordinary=5` |
3488| 
3489| 同一 finding 还会说明：
3490| 
3491| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
3492| 
3493| 报告没有给出分类金额和币种之间的对应关系。即便原始 H-01 的两个不同行类型没有同类相加，输出的币种集合也不能证明哪个金额属于哪个币种。
3494| 
3495| **根因**
3496| 
3497| `amountOf` 先按 `actionType` 过滤，再直接 `sumDecimals`。D:479–486 的币种判断发生在聚合之后。ORDINARY_ONLY 还可经 D:510 绕过普通金额的可比性表达。
3498| 
3499| **修复建议**
3500| 
3501| 按类别和币种共同建模。只有该类别自身可比时，才生成单一类别总额。不可比时保留分币种原始数值和 RowRef，并禁止相关派生普通金额。
3502| 
3503| ---
3504| 
3505| ### G-03 · P1 · 核心层可用记录缺金额仍被零代入，形成相互矛盾的证据
3506| 
3507| **位置**
3508| 
3509| D:145–149、464–471、500、510–511、691–711、942–944、989–1006。
3510| 
3511| **触发条件**
3512| 
3513| 直接调用公开核心函数 `checkDistributionEvents`，提供同日两条 CorporateAction：
3514| 
3515| ```text
3516| cash_dividend             cashAmount = undefined
3517| capital_gain_distribution cashAmount = 3
3518| ```
3519| 
3520| 配置为 INCLUDES。
3521| 
3522| **期望行为**
3523| 
3524| 依据 §6.3、§7.4 和 K-03，现金总额未知，资本利得 3 可证，普通金额未知。不得把缺失现金当作零。
3525| 
3526| **本地行为测试**
3527| 
3528| 本轮直接运行核心 API 的结果：
3529| 
3530| ```text
3531| cashDividend=0, ordinary=-3, capitalGain=3,
3532| returnOfCapital=0, unknown=0
3533| ```
3534| 
3535| 同一对象的 `missingEvidence` 同时包含：
3536| 
3537| > A cash distribution record is missing its cash amount.
3538| 
3539| > Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash total is unknown because a usable record is missing its cash amount.
3540| 
3541| **根因**
3542| 
3543| D:148 对缺金额使用 `?? new Decimal(0)`。虽然类别完整性会识别缺失，D:510 的 `ordinaryComputable` 没有要求金额完整，D:698 的限定也只考虑被删行。
3544| 
3545| **可达性说明**
3546| 
3547| 正常 Worker 流程中，`validate.ts:133–136` 会首先把此类记录作为验证失败处理。因此本次明确确认的是核心 API 证据契约缺陷，尚未证明可经正常 CSV Worker 路径得到同一未限定的错误结论。
3548| 
3549| **修复建议**
3550| 
3551| 将可用行本身的金额缺失传递给分类金额和普通金额的呈现条件，单独区分零、缺失、可用行小计。
3552| 
3553| ---
3554| 
3555| ### G-04 · P1 · theoryBroken 阻止了乘数，却仍向核心消费方返回不可证的 distributionAmount
3556| 
3557| **位置**
3558| 
3559| D:43–44、158–168、188–203、576–580、1036–1042。
3560| 
3561| **触发条件**
3562| 
3563| 核心层使用两组现金可见记录：
3564| 
3565| ```text
3566| 2026-03-10 C4、G3，同日另有可靠 C 删行
3567| ```
3568| 
3569| 以及：
3570| 
3571| ```text
3572| 2026-03-10 C4、G3，同日另有可靠 U 删行
3573| ```
3574| 
3575| 另以 C2、G3 的已否定理论作对照。
3576| 
3577| **期望行为**
3578| 
3579| §6.3、§7.4、K-03 要求按公式真正使用的分量控制确定性金额。现金总额可能追加时，不能将当前可用小计作为完整 D。U 未知时，依赖 U 的 UNKNOWN_COUNTED 解释不能获得完整 D。
3580| 
3581| **本地行为测试**
3582| 
3583| 直接读取 `checkDistributionEvents(...).interpretations`。
3584| 
3585| | 输入 | ORDINARY_ONLY | TOTAL | DOUBLE_COUNT | UNKNOWN_COUNTED |
3586| |---|---:|---:|---:|---:|
3587| | C4、G3、C× | 1 | 4 | 7 | 4 |
3588| | C4、G3、U× | 1 | 4 | 7 | 4 |
3589| | C2、G3，理论已否定 | -1 | 2 | 5 | 2 |
3590| | 核心层 C 缺金额、G3 | -3 | 0 | 3 | 0 |
3591| 
3592| 上述场景所有理论乘数均缺省，累计理论链也正确断开。但 `distributionAmount` 是确定的 Decimal，既没有有效性标记，也没有“仅可用记录小计”限定。
3593| 
3594| **根因**
3595| 
3596| D:191 在 `theoryComputable` 判断之前无条件生成 `distributionAmount`。D:578–580 仅对明确币种冲突提供真正缺省的金额。
3597| 
3598| **影响范围**
3599| 
3600| 当前报告层 MATCH/MISMATCH 消费路径会检查乘数，因此上述错误金额没有全部泄漏至最终 JSON 报告。不过 `DistributionCheck` 的直接消费方能够读到不可证的确定值，属于核心公式证明力缺口。
3601| 
3602| **修复建议**
3603| 
3604| 分别定义每一种解释的金额依赖和语义有效性。完整性不满足时令 `distributionAmount` 缺省；如需保留诊断小计，应使用含义明确的独立字段。
3605| 
3606| ---
3607| 
3608| ### G-05 · P1 · 类型不可靠行动删行没有传播至拆股剥离公式
3609| 
3610| **位置**
3611| 
3612| D:544–572、720–735、1093–1097、1149–1163；S:247–259；E:263–265。
3613| 
3614| **触发条件**
3615| 
3616| ```csv
3617| X,2026-03-10,cash_dividend,2,,,USD
3618| X,2026-03-10,mistyped,1,,,USD
3619| X,2026-03-10,stock_split,,2,1,USD
3620| ```
3621| 
3622| 使用前述观测乘数为 0.98 的价格数据。
3623| 
3624| **期望行为**
3625| 
3626| 根据 §6.2、§6.3、§6.5、§7.4 及逐字段可靠性契约，不可靠的 action_type 可能是现金类，也可能是拆股类。只要可能还有被删拆股因子，就不能将已知 2:1 因子当作完整因子积。
3627| 
3628| **本地行为测试**
3629| 
3630| Worker 输出的假设文本包含：
3631| 
3632| > distribution multiplier after stripping the in-interval split factor 1.96
3633| 
3634| 并生成：
3635| 
3636| ```text
3637| DIST.SPLIT_FACTOR_STRIPPED
3638| observed = 1.96
3639| ```
3640| 
3641| 同一 finding 的 DROPPED_ACTION 已引用：
3642| 
3643| ```text
3644| UNKNOWN_ACTION_TYPE at actions:actions.csv:3
3645| ```
3646| 
3647| 该 finding 保持 INDETERMINATE，但是剥离乘数表现为确定数值。
3648| 
3649| **根因**
3650| 
3651| S:247–259 对类型不可靠行保守地认为它可能影响拆股窗口。分配侧 D:1093–1097 将其划入 `cashDropped`，而 `splitDropped` 只接纳可靠、已识别的拆股类型。
3652| 
3653| D:571 于是得到 `splitFactorUnknown=false`，已有拆股因子积被视为完整。
3654| 
3655| **修复建议**
3656| 
3657| 将类型不确定的行动行同时传递给所有可能依赖该类型的公式，确保两类作用域分别使用可靠日期和 symbol 判断。保留原始 `mObserved`，完整剥离结果应标未知。检查相应观测累计链是否需要同步断开。
3658| 
3659| ---
3660| 
3661| ### G-06 · P2 · FIX7_REPORT 对真实零组的定义与实际公式不符
3662| 
3663| **位置**
3664| 
3665| - `05_code_review/FIX7_REPORT.md:20`
3666| - D:158–168、500、742–744
3667| - F:92–104
3668| 
3669| **报告表述**
3670| 
3671| > 真实零组（现金=资本利得）保留 D=0。
3672| 
3673| **本地行为测试**
3674| 
3675| ```csv
3676| X,2026-03-10,cash_dividend,2,,,USD
3677| X,2026-03-10,capital_gain_distribution,2,,,USD
3678| X,2026-03-11,cash_dividend,3,,,USD
3679| ```
3680| 
3681| 实际：
3682| 
3683| ```text
3684| cashDividend=2, ordinary=0, capitalGain=2
3685| 2026-03-10: D=2, multiplier=0.98
3686| ```
3687| 
3688| 这符合 §6.3 的解释公式：
3689| 
3690| \[
3691| ordinary = cash-capitalGain
3692| \]
3693| 
3694| \[
3695| D_{\text{TOTAL}} = ordinary+capitalGain = cash
3696| \]
3697| 
3698| F:92–104 中真正的 D=0 来自只有 ROC 的 03-12 组。
3699| 
3700| **裁定**
3701| 
3702| 程序与测试正确，修复报告和本轮请求中沿用的示例口径错误。这个差异容易导致下一轮引入错误的零值断言。
3703| 
3704| **修复建议**
3705| 
3706| 修正文档，将 ordinary=0 与 TOTAL D=0 分列说明。无需改动当前正确的公式测试。
3707| 
3708| ---
3709| 
3710| ### G-07 · P3 · 修复后的他日子句外围仍混用单复数
3711| 
3712| **位置**
3713| 
3714| D:833–842、945–950。
3715| 
3716| **触发条件**
3717| 
3718| 只有一条确定现金删行，例如：
3719| 
3720| ```csv
3721| X,2026-03-10,cash_dividend,2,,,USD
3722| X,2026-03-10,cash_dividend,bad,,,USD
3723| ```
3724| 
3725| **本地行为测试**
3726| 
3727| 实际 `missingEvidence` 为：
3728| 
3729| > 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-10 are unknown.
3730| 
3731| `falls` 与 `were` 在同一主语下不一致。DROPPED_ACTION 也有同类表达。
3732| 
3733| **期望行为**
3734| 
3735| 依据 §7.4 的证据可读性要求，单数记录使用 `row … falls … was dropped`，复数记录使用 `rows … fall … were dropped`。
3736| 
3737| H-08 原始针对的其他日期记录子句已经修复，本项属于其外围的独立模板问题。
3738| 
3739| ---
3740| 
3741| ## 5. 已查无发现项
3742| 
3743| 以下路径本轮已经核实，后续可保留作为回归基线。
3744| 
3745| 1. **明确异币种的现金与资本利得相减。** 原始 H-01 反例已消除。
3746| 2. **明确币种冲突时 interpretations 的 undefined 消费。** MATCH、MISMATCH、资本利得 verdict 及理论累计链未发现缺省金额回落为零的路径。
3747| 3. **被否定理论在 INTERVAL_JOINT 中作为有效零事件。** 原反例已消除。
3748| 4. **同币种负值及双负值的有效证据。** 数值、所属日期、理论否定原因正确。
3749| 5. **仅 ROC 删行时恢复负值矛盾。** 事实恢复没有导致 INDETERMINATE 误升。
3750| 6. **可靠日期排除本组、日期不可靠保守扩大。** 四类现金覆盖符合最小作用域。
3751| 7. **ACTION_RECORD、ROC、假设文本三处 usable-only 限定。** 已按各自依赖范围隔离。
3752| 8. **异日 symbol 未决集合。** observed、hypothesis、explanation、missingEvidence 和引用范围在检查场景内一致。
3753| 9. **当日候选与异日候选并存。** 能回落标准 unknown。
3754| 10. **未提供、不可用、被删行动文件的区分。** 本轮没有发现直接互斥陈述。
3755| 11. **两处中位数输入证据。** 行动删行、certain 价格删行、may-fall 价格删行和完整窗口外对照均正确。
3756| 12. **H-07 和 H-08 原始子集身份与复数表达。**
3757| 13. **整体金额完整性旧、新逻辑等价性。**
3758| 14. **AA-01 至 AA-08、K-01、R7 迁移及既有断言完整性。**
3759| 15. **确定性排序、ID、manifest、JSON 键序及新增呈现。**
3760| 16. **原有性能门禁限额及 min-of-3 机制。** 不包含大量行动组和删行的性能证明。
3761| 
3762| ---
3763| 
3764| ## 6. 总评与修复优先级
3765| 
3766| | 严重度 | ID | 数量 |
3767| |---|---|---:|
3768| | P0 | G-01 | 1 |
3769| | P1 | G-02、G-03、G-04、G-05 | 4 |
3770| | P2 | G-06 | 1 |
3771| | P3 | G-07 | 1 |
3772| | **合计** | | **7** |
3773| 
3774| ### 建议 fix-8 分组
3775| 
3776| **第一优先级 — G-01、G-02，统一金额计价基础。**
3777| 
3778| 先确定空币种继承规则，再将可比性检查前移至各类别聚合阶段。避免分类合计、普通金额、理论 D 和最终结论使用不同的币种资格标准。
3779| 
3780| **第二优先级 — G-03、G-04，统一公式分量完整性。**
3781| 
3782| 覆盖 Worker 与核心 API。每个派生金额都应能区分完整值、可用行小计、未知值以及已被语义否定的解释。保留可证的独立分量。
3783| 
3784| **第三优先级 — G-05，补齐类型不可靠行的拆股因子传播。**
3785| 
3786| 统一拆股审计与分配审计对未知行动类型的可能性判断，并覆盖已知拆股和不确定拆股候选并存时的剥离结果与累计链。
3787| 
3788| **第四优先级 — G-06、G-07，纠正公式说明和外围模板。**
3789| 
3790| 保留现有真实零组测试，同时补充“普通金额为零、TOTAL D 非零”的明确对照。
3791| 
3792| 性能方面，建议保留现有 50k/250k 门禁，另外测量包含大量同区间 ex-date 与被删行动行的输入，并保存原始 attempts。当前没有证据证明该路径已违反时间限额。
3793| 
3794| ### 最终裁定
3795| 
3796| **NO-GO。**
3797| 
3798| fix-7 的 462 项单测全部通过，R7 原始缺陷修复有效，测试迁移及断言完整性也得到独立确认。当前阻止冻结的主要原因是金额可比性仍有确定性结论反例，以及辅助公式和核心返回值仍存在证据超出可证明范围的路径。
3799| 
3800| 按照 P0/P1 均为零方可冻结的标准，建议完成 fix-8 后再进行定向复审。
3801| tokens used
3802| 83,875
3803| # ActionAudit T013 Round 8 定向复审报告
3804| 
3805| **审查结论：NO-GO，暂不进入发布冻结。**
3806| 
3807| 被审版本为 `2b3cb6d`。fix-7 已消除 R7 的八个具体触发场景，但公式可证性全域仍有反例。其中，**未声明币种与已声明币种混用时，可以得到错误方向的确定性结论**，应优先修复。
3808| 
3809| | 指标 | 本轮结果 |
3810| |---|---:|
3811| | FIXED | 10 |
3812| | PARTIALLY_FIXED | 1 |
3813| | NOT_FIXED | 0 |
3814| | P0 | 1 |
3815| | P1 | 4 |
3816| | P2 | 1 |
3817| | P3 | 1 |
3818| | 全量单测 | 462/462 |
3819| | R7 迁移回归 | 16/16 |
3820| | fix7 新增回归 | 17/17 |
3821| | AA fixture 错误 CONFIRMED | 0 |
3822| 
3823| 本轮只读审查仓库，补充行为测试在 `/tmp` 中运行，未修改项目源码、既有测试或规格。实际执行了 38 组补充 Worker 输入、1 组核心层缺金额输入，以及 5 组核心层跨区间计算检查。
3824| 
3825| **规格依据限制。** 工作树没有独立的冻结规格文件。本报告依据 R7 报告、`astra_final_round7.md` 保存的规格引用、历史报告和 `BUILD_LOG.md` 的协调员裁定，未独立核对规格哈希。特别是 G-01 的严重度依据本轮明确要求的公式可证性契约；若冻结规格另有明确的空币种继承规则，需要据原文重新裁定。
3826| 
3827| ---
3828| 
3829| ## 1. 逐条裁定
3830| 
3831| 为便于阅读，下文采用以下文件缩写。所有源码行号均对应 `2b3cb6d`。
3832| 
3833| | 缩写 | 文件 |
3834| |---|---|
3835| | D | `src/core/distribution-audit.ts` |
3836| | S | `src/core/split-audit.ts` |
3837| | E | `src/core/evidence.ts` |
3838| | A | `tests/unit/repro-r7-astra.test.ts` |
3839| | C | `tests/unit/repro-r7-coordinator.test.ts` |
3840| | F | `tests/unit/fix7-regressions.test.ts` |
3841| | R6A | `tests/unit/repro-r6-astra.test.ts` |
3842| 
3843| ### 1.1 裁定表
3844| 
3845| | ID | 裁定 | 代码证据 | 回归测试及证明力 | 理由 |
3846| |---|---|---|---|---|
3847| | H-01 | **FIXED** | D:479–511、521–525、576–580、693–698、739–744、789–791、819–830；E:258–281 | A:84 `cross-currency amounts do not prove a negative ordinary amount or numeric multipliers`；F:63 `withholds the derived ordinary amount and contradiction for a single mixed-currency group`；F:80 `retains D but withholds the multiplier…`。均检查实质属性，A 对乘数的否定断言稍窄 | 原始 USD 现金、EUR 资本利得触发已不能证明负值或输出跨币种理论乘数。同类金额聚合及空币种是独立通道，见 G-01、G-02 |
3848| | H-02 | **FIXED** | D:505–508、576–580、737–787 | A:110 `a proven-negative group is not presented as a valid multiplier-1 event`；F:92 `retains a genuine zero…`；F:136 `reports every applicable joint blocker…`。正反对照有效 | 原始矛盾组联合证据已经显示双 unknown，合法零组仍保留数值 |
3849| | H-03 | **FIXED** | D:464–498、698–711、804–814、833–842、945–950；E:276–281 | A:134 `a dropped split row does not make cash amounts possibly incomplete`；C:65、95、121、173、189，分别覆盖 C1、C2、C5、C4、C6；F:176–205 同日限定和区间措辞。有效 | 完整组不再继承他组或可靠拆股删行的金额限定 |
3850| | H-04 | **FIXED** | S:852–889、909–923、947–995；E:122–131 | A:155 `A1: observed scopes the unknown to symbol attribution…`、173 `B: hypothesis does not call one off-date set the only dropped candidates`；F:246 `scopes off-date existence evidence to rows with unresolved symbol attribution`。F 同时检查日期与 RowRef，证明力较强 | 异日变体的 observed、解释、假设及缺失证据已收窄到真正未决的 symbol |
3851| | H-05 | **FIXED** | S:237–262、281–312、435、1036 | A:192 `a dropped action row does not make price/volume medians incomplete`、206 `control: a dropped price row in the window does support the median claim`；F:230–244 `uses conditional median wording for a $kind split…`。覆盖两个调用点 | 行动输入与价格中位数输入已分开归因 |
3852| | H-06 | **FIXED** | D:464–508、739–759、819–830、989–1006 | A:222 `cash and capital-gain totals stay provable when only the ROC amount is missing`；F:106 `preserves complete D and proves negative ordinary…`、126 `still proves a same-currency negative ordinary amount`、157–172 `attributes unknown totals…`。有效 | 可靠 ROC 删行不能再抹去现金与资本利得的可证矛盾，整体结论保持 I |
3853| | H-07 | **FIXED** | D:387–388、612–623 | A:245 `H-07: certain-branch attribution-unknown clause names its rows`。直接验证子集身份 | certain 分支补入了对应删行身份 |
3854| | H-08 | **FIXED** | D:624–678 | A:264 `H-08: two same-date other-date records are not described in the singular`；F:207–227 `uses plural clauses for multiple other-date rows…`。验证复数、动词及大小写 | 原始他日多行句式已修复，外围模板另有语法问题，见 G-07 |
3855| | J-04 | **FIXED** | S:852–923、947–995；E:122–131 | R6A:234、253、268 的 A1/A2/B；A:155、173；F:246。覆盖异日排除和当日候选并存 | 可靠异日不再被当作事件日候选，未找到原契约的直接反例 |
3856| | K-02 | **FIXED** | S:237–312、852–923、968–995、1036、1060–1063；E:122–138 | R6A:234–284、A:155–220、F:230–269，另有 C:142 `R7-C3 certain cash row dropped at split event date stays absent tier` | 本轮六档及中位数范围复核未见直接反例 |
3857| | K-03 | **PARTIALLY_FIXED** | D:145–149、188–199、479–511、521–525、568–580、691–711、804–814；E:258–281 | `fix4-regressions.test.ts`:150、165；A:84–153、222–243；F:63–205。原测试验证了多个必要属性，但没有覆盖以下全域反例 | 空币种、类别内部跨币种合计、缺金额零代入、内部 interpretations 和未定类型对拆股因子的影响尚未完整处理 |
3858| 
3859| **裁定口径说明。** H-01 按原始明确异币种相减与联合乘数场景裁定 FIXED。G-01、G-02 对应此前未被该场景覆盖的输入维度。K-03 是全域公式契约，因此保留 PARTIALLY_FIXED。
3860| 
3861| ### 1.2 FIX7_REPORT §4 独立核对
3862| 
3863| 使用以下历史比较，分别检查两个提交。
3864| 
3865| ```bash
3866| git diff eca485c^ eca485c --numstat -- tests src
3867| git diff 5184b0f^ 5184b0f --numstat -- tests src
3868| git diff 5184b0f^ 5184b0f -- tests/unit/fix7-regressions.test.ts
3869| git diff --stat 5184b0f 2b3cb6d -- src tests
3870| ```
3871| 
3872| 核实结果如下。
3873| 
3874| | 检查项 | 结果 |
3875| |---|---|
3876| | `eca485c` 对既有 429 项单测的修改 | 无 |
3877| | `eca485c` 新增 `fix7-regressions.test.ts` | 158 行新增，0 行删除 |
3878| | `5184b0f` 对既有 429 项单测的修改 | 无 |
3879| | `5184b0f` 对 fix7 回归文件的修改 | 116 行新增，4 行删除 |
3880| | 删除的 `expect` 行 | 0 |
3881| | R7 Astra 迁移文件 | 281 行，逐字节一致 |
3882| | R7 Coordinator 迁移文件 | 206 行，逐字节一致 |
3883| | `5184b0f` 到合并后 HEAD 的源码与测试差异 | 无 |
3884| | `src/io/csv.ts` | 两次 fix7 提交均未修改 |
3885| 
3886| 逐字比较也实际执行了以下操作，两次 `cmp` 均成功。
3887| 
3888| ```bash
3889| git show eca485c^:evidence/review/repro-r7-astra.test.ts \
3890|   | cmp - tests/unit/repro-r7-astra.test.ts
3891| 
3892| git show eca485c^:evidence/review/repro-r7-coordinator.test.ts \
3893|   | cmp - tests/unit/repro-r7-coordinator.test.ts
3894| ```
3895| 
3896| fix7-2 删除的四行分别是 `runWorker` 的原函数签名、两条内联价格数据和固定 DISTRIBUTION 类别过滤。新版本将这些值参数化，默认行为保持一致。
3897| 
3898| **裁定：§4「断言改写为零」属实。**
3899| 
3900| ### 1.3 FIX7_REPORT §5 五项偏离与细化
3901| 
3902| | 项目 | 判断 | 独立核查 |
3903| |---|---|---|
3904| | ① 币种冲突时 interpretations 置空 | 原始场景成立，存在其他通道遗漏 | D:578–580 实际构造四个 `{kind, matches:false}` 对象。`distributionAmount`、理论乘数及残差均缺省。D:255、789–791、866–868、1241–1246 和 E:258–268 可安全消费。类别内部金额聚合仍不安全，见 G-02 |
3905| | ② 异日变体断言事件日无记录 | 成立 | S:656–664 的有效行动锚定先于无记录假设。S:866–872 将未提供、不可用、当日被删、当日候选置于异日变体之前。ragged 行不会被误作为可靠异日证据 |
3906| | ③ DROPPED_ACTION 区间级改述 | 成立，措辞仍可更精确 | D:833–842 明确指向 observation interval。完整组不再被说成本组有未知追加金额。ROC-only 情形建议进一步明确未知的是全部分配记录金额，而非特指 TOTAL 理论的 D |
3907| | ④ e2e 噪声不入提交 | 成立 | 两个提交的文件差异没有重生成的截图或 T012 计时日志，只有修复日志、审查材料、源码与回归文件等预期变化 |
3908| | ⑤ Oracle EPERM | 本轮独立复现并排除 | 沙箱首跑 439 通过、23 失败，均涉及 `spawnSync python3 EPERM`。获准在沙箱外运行同一命令后 462/462 通过。没有引入 preload 或源码变通 |
3909| 
3910| 另有一项报告自述需要纠正。FIX7_REPORT:20 将“现金等于资本利得”描述为 D=0，和实际公式不一致。D:158–168 中 `TOTAL = ordinary + capitalGain`。当现金 3、资本利得 3 时，ordinary=0，TOTAL D=3。F:92–104 也正确断言了 D=3，真正的 D=0 对照是 03-12 的纯 ROC 组。详见 G-06。
3911| 
3912| ---
3913| 
3914| ## 2. 公式可证性矩阵
3915| 
3916| ### 2.0 测试约定
3917| 
3918| 除复用原始 R7 用例外，补充 Worker 测试以 F:6–60 的配置和请求结构构造。
3919| 
3920| ```csv
3921| symbol,date,open,high,low,close,adj_close,volume,currency
3922| X,2026-03-09,100,100,100,100,98,1,USD
3923| X,2026-03-13,100,100,100,100,100,1,USD
3924| ```
3925| 
3926| 行动表头如下。
3927| 
3928| ```csv
3929| symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
3930| ```
3931| 
3932| 默认配置为 UNADJUSTED、TOTAL_RETURN_ADJUSTED、INCLUDES_CAPITAL_GAINS，观测乘数为 0.98。
3933| 
3934| 矩阵简写如下。
3935| 
3936| - `C` 表示 cash_dividend，`G` 表示 capital_gain_distribution。
3937| - `R` 表示 return_of_capital，`U` 表示 unknown_cash_distribution。
3938| - `×` 表示使用 `bad`、负值等输入导致该行被删。
3939| - 未注明时日期为 2026-03-10，币种为 USD。
3940| - `I`、`S`、`CST`、`F` 分别表示 INDETERMINATE、SUSPECTED、CONSISTENT、CONFIRMED。
3941| - 当前代码中的 SUSPECTED 枚举实际为 `SUSPECTED_ANOMALY`，见 `src/core/types.ts:4`。本报告沿用仓库实际枚举。
3942| 
3943| ### 2.1 币种冲突与四个公式呈现面
3944| 
3945| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
3946| |---|---|---|---|
3947| | 1A 原始 H-01，10 日 C2 USD、G3 EUR，11 日 C4 USD；负值矛盾 | 不证明负值 | D:479–508、819–830，无 `DIST.FIELD_SEMANTICS_CONTRADICTION`，无 `derivedOrdinary=-1` | 正确 |
3948| | 1B 同一输入，普通金额 | 普通金额不可计算 | D:693–708、E:278，`ordinary=not computable (conflicting currencies)` | 正确 |
3949| | 1C 同一输入，联合 D 和乘数 | 冲突组 D 未知，第二组可保留 D=4，两个乘数均未知 | D:737–744，`2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown` | 正确 |
3950| | 1D 同一输入，interpretations | 不存在跨币种 D 合计或有效理论乘数 | D:578–580，四种解释金额、乘数、累计理论值均缺省 | 正确 |
3951| | 1E 同一输入，原始分类金额与币种 | 原始 2、3 可分别保留，须能辨明各自币种 | D:693–697 显示 `cashDividend=2`、`capitalGain=3`；D:968 仅显示 `Conflicting currencies (EUR, USD)`，没有金额到币种的对应关系 | **有问题，G-02** |
3952| | 1F 单日 C2 USD、G3 EUR | 无跨币种普通金额、假设期望、匹配或资本利得机制判决 | D:255、576–583、789–791、879–910；E:258–281。仅保留观测 0.98，结论 I | 正确 |
3953| | 1G 10 日 C2 USD，11 日 C4 EUR | 两组 D 可计算，区间乘数不可比较 | D:739–762，`D=2, multiplier=unknown`、`D=4, multiplier=unknown`，解释点名冲突 | 正确 |
3954| | 1H C2 空币种、G3 EUR，价格 EUR | 共同计价基础未证，不能证明负值 | D:481–486、522–525 跳过空币种，实际 `derivedOrdinary=-1` | **错误，G-01** |
3955| | 1I C2 空币种、G1 EUR，价格 EUR | 无继承依据时不能确定匹配 | D:316–328，`total-distribution expectation 0.98`，实际 CST | **错误，G-01** |
3956| | 1J C4 空币种、G1 EUR，价格 EUR | 无继承依据时不能确定不一致 | D:330–367，`total-distribution expectation 0.96`，实际 F | **错误，G-01** |
3957| | 1K C2 USD、G3 EUR、C×，11 日 C4 | 金额缺失及币种冲突分别说明 | D:750–762、966–1006，同时出现 `marked ex-date amounts are unknown` 与 `Conflicting currencies prevent comparing amounts with prices.` | 正确 |
3958| | 1L C2 USD、G3 USD | 负值矛盾照常生成 | D:505–508、819–830，`cashDividend=2, capitalGain=3, derivedOrdinary=-1`，I | 正确 |
3959| | 1M 同日 C2 USD、C3 EUR、G1 USD | 不产生跨币种现金合计 | D:145–149、414、693，实际 `cashDividend=5` | **错误，G-02** |
3960| | 1N 同日分别构造 G2 USD+G3 EUR、R2 USD+R3 EUR、U2 USD+U3 EUR | 各类均须在同币种内聚合 | D:414–417、695–697、804–814，分别输出 `capitalGain=5`、`returnOfCapital=5`、`unknown=5` | **错误，G-02** |
3961| | 1O ORDINARY_ONLY，C2 USD、C3 EUR | 普通金额也不能跨币种合计 | D:500、510、694，实际 `ordinary=5`；E:278 显示 `ordinary 5` | **错误，G-02** |
3962| 
3963| **核心层累计链检查。** 在冲突区间之后追加 03-16 的完整事件，实测当前冲突区间四种理论累计值缺省，后续正常区间没有从 1 重启。观测累计值仍为 0.98，因为只使用可比的价格调整因子。D:1236–1246 的行为正确。
3964| 
3965| ### 2.2 被否定理论与有效零组
3966| 
3967| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
3968| |---|---|---|---|
3969| | 2A 原始 H-02，10 日 C2，11 日 G3 | 10 日正常，11 日理论被否定 | D:737–767，`03-10: D=2, multiplier=0.98`、`03-11: D=unknown, multiplier=unknown`，点名 11 日否定 | 正确 |
3970| | 2B C3、G3，同日 | ordinary=0，TOTAL D=3 | D:158–168、500、742–744；F:92–104 显示 `D=3, multiplier=0.97` | 代码正确，报告口径见 G-06 |
3971| | 2C 独立 ROC1 完整组 | TOTAL D=0，乘数 1 | F:92–104、D:158–168、742–744，`D=0, multiplier=1` | 正确 |
3972| | 2D 10 日 G3、11 日 G4 | 两组均否定，均不得显示有效理论事件 | D:505–508、739–740、763–767，两个 `D=unknown, multiplier=unknown`，使用复数 `ex-dates` | 正确 |
3973| | 2E 单日 C2、G3 | 可陈述真实负值推导，无理论匹配 | D:257–268、576–580、819–830，`ordinary=-1`、`derivedOrdinary=-1`，无 MATCH，I | 正确 |
3974| | 2F 10 日 C×、11 日 C2+G3、12 日 C4 EUR | 缺金额、理论否定、币种冲突同时披露 | D:750–785；F:136–154，三个原因均存在，12 日 D=4、乘数 unknown | 正确 |
3975| | 2G 10 日 C2+G3 EUR、11 日 G3、12 日 C× | 10 日不得证明负值，11 日可证明，12 日金额未知 | D:505–508、739–767，三个组均双 unknown，否定只点名 11 日 | 正确 |
3976| | 2H ORDINARY_ONLY，C2、G3 | 不生成 INCLUDES 否定 | D:428、500–508，ordinary=2，TOTAL D=5，无专属 contradiction | 正确 |
3977| | 2I 核心层单日 C2、G3 | 有效解释不得把已否定理论当作可用 D | D:188–199、578–580，四种 `distributionAmount` 仍为 `-1, 2, 5, 2`，乘数缺省 | **内部证明力缺口，G-04** |
3978| 
3979| 这里需要区分两件事。保留负值推导用于解释矛盾合法；向核心 API 消费方提供没有有效性标志的理论金额则需要更严格的契约。
3980| 
3981| ### 2.3 ROC、现金、资本利得及未知类别
3982| 
3983| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
3984| |---|---|---|---|
3985| | 3A C2、G3、R× | 负值可证，不出现现金与资本利得一致性无法核实句，整体 I | D:473–498、505–508、819–830、989–1006；实际 `derivedOrdinary=-1`，无错误一致性句 | 正确 |
3986| | 3B C2、G3、C× | 仅现金总额未知，资本利得 3 保留 | D:989–1006，`the cash total is unknown because dropped rows may add to the cash total`，无 contradiction | 正确 |
3987| | 3C C2、G3、G× | 仅资本利得总额未知 | D:989–1006，`the capital-gain total is unknown` | 正确 |
3988| | 3D C2、G3、mistyped | 四类均可追加，不能证明负值 | D:464–498，四个 coverage 均不完整，`the cash and capital-gain totals are unknown` | 正确，拆股因子另见 G-05 |
3989| | 3E Worker 输入 C2、G 空金额 | 验证删行并归因 | `validate.ts:133–136`、D:945–950，C2 保留，G 删行，附 usable-only | 正确 |
3990| | 3F 核心层可用 C 缺金额、G3 | 现金总额及 ordinary 未知，不能显示确定的 0 和 -3 | D:145–149、469–470、500、693–694、942–944，实际 `cashDividend=0, ordinary=-3, capitalGain=3`，同时称现金未知 | **错误，G-03** |
3991| | 3G 10 日 C2+R×、11 日 C4 | 可证 D、逐组乘数保留，联合比较受限 | D:739–759，`D=2, multiplier=0.98` 和 `D=4, multiplier=0.96`，解释 `Other distribution amounts are unknown.` | 正确 |
3992| | 3H C2、G3、U× | 未知分配类别独立影响，原负值可证 | D:476–498、505–508，`derivedOrdinary=-1` 保留，无现金类一致性未知句 | 正确 |
3993| | 3I 10 日 C2、11 日仅 R× | 11 日全部分配金额未知，现金+资本利得投影可为零 | D:473–498、691–698、739–759，11 日 `D=0, multiplier=1`，其 ACTION_RECORD 为 `amounts unknown` | 在 D 明确定义为现金+资本利得时成立 |
3994| | 3J 10 日 C2、11 日仅 U× | TOTAL 投影不受 U 影响，UNKNOWN_COUNTED 不可计算 | D:158–168、188–199、476–498，联合 TOTAL 为 0，但内部 UNKNOWN_COUNTED 留有确定金额 | **部分错误，G-04** |
3995| 
3996| **关于 usable-only 数值。** `C2、G3、C×` 在 Worker 报告中仍会出现 `ordinary=-1`，但同一记录和假设均明确限定为 usable records only，且没有据此证明原始语义矛盾。按本轮保留可用行小计的裁定，这一呈现可接受。核心层可用记录本身缺金额时不具备同样的限定，属于 G-03。
3997| 
3998| ### 2.4 逐类别完整性与限定隔离
3999| 
4000| | 场景及关键输入 | 契约预期 | 实际路径与陈述 | 判定 |
4001| |---|---|---|---|
4002| | 4A C2、R1、C× | ACTION_RECORD 和假设有限定，ROC 无限定 | D:698–711、812–814；E:280；F:176–194，分别为是、是、否 | 正确 |
4003| | 4B C2、R1、R× | ACTION_RECORD 与 ROC 有限定，假设无限定 | 同上，分别为是、是、否，受影响对象正确 | 正确 |
4004| | 4C 10 日 C2，11 日 C× | 10 日任何本组限定均不出现 | D:464–498、698–711、833–842、945–950；C:65。10 日 `D=2`，他日另行说明 | 正确 |
4005| | 4D C2 与可靠 stock_split 删行 | 金额保持完整，拆股因子未知 | D:1093–1097、571–572、844–853；E:280。`the split factor is unknown`，无金额限定 | 正确 |
4006| | 4E 日期可靠但 symbol 不可靠的异日 C× | 不能追加本组 | D:440–443、464–465、1141–1145；C:95。明确排除本日 | 正确 |
4007| | 4F 日期不可靠且 symbol 为 X 的 G× | 保守波及 X 的可达日期 | D:464–470、1141–1145，出现资本利得未知 | 正确 |
4008| | 4G 日期可靠、symbol 可靠、同类 C× | 精确作用于 C | D:464–476，现金 coverage 不完整，其他三类不变 | 正确 |
4009| | 4H 日期可靠、类型不可靠 | 同日四类均可追加 | D:467–476，`!row.reliableActionType` 对四类成立 | 正确 |
4010| | 4I 日期可靠、类型可靠为 R | 不能追加 C、G、U | D:467–498，仅 ROC coverage 不完整 | 正确 |
4011| | 4J 同组完整，区间只有其他可能归属的日期 | 本组不加限定，区间保持保守 | D:464–465、518–519、755–758，`Dropped distribution records leave the interval incomplete.` | 正确 |
4012| 
4013| ### 2.5 中位数样本、存在性、行身份
4014| 
4015| 拆股补充样本使用 03-10 前后价格从 100 跳至 50，成交量从 1 至 2。窗口外对照补齐前后各 5 条价格，避免短窗口边界产生歧义。
4016| 
4017| | 场景 | 契约预期 | 实际路径与陈述 | 判定 |
4018| |---|---|---|---|
4019| | 5A 价格完整，仅行动行被删 | 不断言中位数输入不完整 | S:281–307、435、1036；A:192。`The corporate-action input for the window is incomplete.` | 正确 |
4020| | 5B certain 落窗价格删行 | 保留确定性样本缺失句 | S:292–300；A:206。`window medians were computed from incomplete input` | 正确 |
4021| | 5C symbol 或日期不确定的价格删行 | 条件措辞 | S:292–300；F:230–244。`window medians may rest on incomplete input` | 正确 |
4022| | 5D 完整十条价格窗口之外，追加 2025-01-01 价格错误行 | 不影响该窗口 | S:205–212、237–245。未出现对应 `SPLIT.DROPPED_ROWS` | 正确 |
4023| | 5E 记录检查与无记录假设检查 | 两处措辞一致 | S:435、1036 共用 `droppedWindowEvidence`；F 两项参数化测试实际通过 | 正确 |
4024| | 5F H-04 A，03-09 symbol 不可靠拆股行 | 排除事件日，仅 symbol 未决 | S:872–879、912–920。`no split record for the event date; symbol attribution of off-date dropped row(s) undetermined` | 正确 |
4025| | 5G H-04 B，可靠 03-09 拆股删行、symbol 不可靠 03-06 拆股删行 | 两条通道分开，不能称 03-06 是所有候选 | S:858–879、947–963；A:173。存在 OFF_DATE_DROPPED_SPLIT，原错误 `only` 消失 | 正确 |
4026| | 5H 03-06 symbol 不可靠拆股行，03-09 symbol 可靠的 mistyped 行 | 未决 symbol 日期只列 03-06 | S:865、873–879、885–889；F:246。UNKNOWN 的 RowRef 仅 `actions:actions.csv:2`，03-09 单列 | 正确 |
4027| | 5I 上述异日行再加当日 mistyped | 回落标准 unknown | S:864–872、912–923。`split record existence undetermined`，引用当日候选，异日证据保留 | 正确 |
4028| | 5J 异日行再加 ragged 行 | 不得使用 ragged 行的表面日期排除事件日 | `csv.ts:575–584`、S:861–872。`split record existence undetermined`，引用 RAGGED_ROW | 正确 |
4029| | 5K symbol 不可靠、日期可靠 | 只断言日历事实 | S:885–889，`has a date inside the judged window range` | 正确 |
4030| | 5L symbol 与日期双可靠的他日行 | 确定窗口措辞可保留 | S:885–887，`falls in the judged window` | 正确 |
4031| | 5M certain 现金删行与 attributionUnknown 并存 | 后者须有自身身份 | D:612–623、A:245，`Additional dropped cash-type record(s) with attribution unknown (…)` 带对应身份 | 正确 |
4032| | 5N 他日多条 certain、uncertain 和未知类型行 | 复数与大小写一致 | D:624–678；A:264、F:207–227。`cash records … are`、`cash-type records … are not records`、`rows … have unknown type` | 正确 |
4033| 
4034| #### 异日证伪为什么成立
4035| 
4036| 本轮专门检查了出现“事件日没有记录”所需的先决条件。
4037| 
4038| 1. S:656–664 从可用行动记录中匹配 `(previous.date, current.date]` 内的有效拆股。
4039| 2. S:866–872 对未提供文件、不可用文件、确定当日拆股删行优先分档。
4040| 3. S:861–865 只有可靠日期且不同于事件日的行才可排除。
4041| 4. `csv.ts:575–584` 对字段数不匹配、被吞行及未终止引号位置施加可靠性限制。
4042| 5. S:1060–1063 无记录假设仍最多为 SUSPECTED。
4043| 
4044| 在本轮可构造的上述路径中，没有出现可用当日拆股记录或可能当日记录仍被断言不存在的反例。
4045| 
4046| ### 2.6 同 finding 内证据互斥扫描
4047| 
4048| | 交叉场景 | 同 finding 实际证据 | 判定 |
4049| |---|---|---|
4050| | 不同日期的币种冲突组 × 联合区间 × 真实负值组 × 缺金额组 | D:739–785、819–830。10 日不可比较，11 日理论被否定，12 日缺金额。联合项三个原因全部存在，负值证据只在其所属组出现 | 正确 |
4051| | ROC 不完整 × 负值矛盾 × 一致性句 | D:505–508、819–830、989–1006。存在 `derivedOrdinary=-1`，没有现金与资本利得总额未知句，I | 正确 |
4052| | 完整组 × 联合区间 × DROPPED_ACTION × missingEvidence | D:833–842、945–950。完整组 D=2，未知项指向其他 ex-date 和区间 | 正确 |
4053| | 币种冲突 × 同类金额聚合 | 同一 finding 同时存在 `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` 和 `cashDividend=5` | **错误，G-02** |
4054| | 核心层金额缺失 × 已确定普通金额 | `cashDividend=0, ordinary=-3` 与 `the cash total is unknown` 同现 | **错误，G-03** |
4055| | 类型未定行动删行 × 已知拆股 × 剥离乘数 | 类型未定行可能为拆股，但仍呈现 `distribution multiplier after stripping the in-interval split factor 1.96` | **错误，G-05** |
4056| | 未提供或不可用行动文件 × 无记录结论 | `audit.ts:121–143`、S:866–872、927–945、E:131–138 分开陈述未提供、不可用、可用而缺记录 | 本轮未见互斥 |
4057| 
4058| ### 2.7 结论方向与整体完整性等价性
4059| 
4060| #### 结论方向
4061| 
4062| | 输入类别 | 实际结论 | 判断 |
4063| |---|---|---|
4064| | 明确币种冲突 | I | 正确 |
4065| | 现金或资本利得不完整 | I | 正确 |
4066| | ROC-only 删行且负值可证 | I | 正确，恢复负值证据没有误升 |
4067| | 已否定 INCLUDES 理论 | I | 正确 |
4068| | 无记录拆股异日 unknown | S | 正确 |
4069| | 无记录拆股并存当日未知候选 | S | 正确 |
4070| | 可靠日期被 ragged 破坏 | S 或 I | 正确 |
4071| | 空币种现金与 EUR 金额混用，金额恰好匹配 | CST | **G-01** |
4072| | 空币种现金与 EUR 金额混用，金额不匹配 | F | **G-01** |
4073| 
4074| D:588–590 与 S:189–193 的显式降级函数没有被 fix-7 改写。未发现新增呈现分支直接导致升级。G-01 的问题来自比较资格判定本身。
4075| 
4076| #### 四类 OR 与修复前整体完整性的等价性
4077| 
4078| 本轮独立读取了 `eca485c^` 的 D:464–473，旧逻辑为以下四类集合的并集。
4079| 
4080| - 本日确定现金类型删行。
4081| - 本日或日期未知的归属不确定现金类型删行。
4082| - 可靠本日、类型未知删行。
4083| - 日期和类型均未定的删行。
4084| 
4085| 新逻辑位于 D:464–498。对任意已经进入 `droppedAffecting` 的行 \(r\)，记：
4086| 
4087| \[
4088| B(r,d)=\neg r.reliableDate\ \lor\ r.exDate=d
4089| \]
4090| 
4091| 对于类别 \(c\)：
4092| 
4093| \[
4094| T(r,c)=\neg r.reliableActionType\ \lor\ r.actionType=c
4095| \]
4096| 
4097| 则：
4098| 
4099| \[
4100| \mathrm{droppedUnknown}(c,d)
4101| =\exists r:\ B(r,d)\land T(r,c)
4102| \]
4103| 
4104| D:1093–1097 已经排除了可靠拆股类型。`csv.ts:611–614` 保证可靠类型必须属于合法枚举。因此进入现金候选集合的行，只要类型可靠，就必定属于四个现金类别之一。类型不可靠时四个 \(T(r,c)\) 都成立。
4105| 
4106| 所以：
4107| 
4108| \[
4109| \bigvee_c\mathrm{droppedUnknown}(c,d)
4110| =\exists r:\ B(r,d)
4111| \]
4112| 
4113| 这与旧四子集并集等价。四类可用行缺金额的 OR 也等价于旧的 `!entry.actions.every(action => action.cashAmount !== undefined)`。
4114| 
4115| | 边界 | 旧逻辑 | 新逻辑 |
4116| |---|---|---|
4117| | 日期可靠、他日、类型可靠 | 不追加 | 不追加 |
4118| | 日期可靠、他日、类型不可靠 | 不追加 | 不追加 |
4119| | 日期不可靠、类型可靠 | 追加 | 仅追加对应类别 |
4120| | 日期不可靠、类型不可靠 | 追加 | 四类均追加 |
4121| | symbol 不可靠、同日可靠 | 可能追加 | 按类型追加 |
4122| | 可靠拆股类型 | 在此集合外 | 在此集合外 |
4123| | 合法现金类别的可用行缺金额 | 不完整 | 对应类别不完整 |
4124| 
4125| **结论：在解析器与验证器可产生的合法数据结构内，未发现整体 `amountsComplete` 的等价性退化。** 新旧逻辑的差别在于逐类别证明精度，而非整体完整性方向。
4126| 
4127| ---
4128| 
4129| ## 3. 回归抽查
4130| 
4131| ### 3.1 AA-01 至 AA-08 精确集合
4132| 
4133| 实际运行了 `tests/unit/audit.test.ts`。其第 76–83 行为精确期望集合，第 113–117 行对完整 finding 多重集合排序后使用 `toEqual`，可以发现额外 finding，而非仅检查某条预期是否存在。
4134| 
4135| | Fixture | 期望 | 实际 | 错误 CONFIRMED |
4136| |---|---|---|---:|
4137| | AA-01 | SPLIT:CONSISTENT | 一致 | 0 |
4138| | AA-02 | SPLIT:CONSISTENT | 一致 | 0 |
4139| | AA-03 | SPLIT:SUSPECTED_ANOMALY | 一致 | 0 |
4140| | AA-04 | DISTRIBUTION:CONSISTENT | 一致 | 0 |
4141| | AA-05 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
4142| | AA-06 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
4143| | AA-07 | SESSION:SUSPECTED_ANOMALY | 一致 | 0 |
4144| | AA-08 | SESSION:INDETERMINATE | 一致 | 0 |
4145| 
4146| **正确，8/8，错误 CONFIRMED 为 0。**
4147| 
4148| ### 3.2 实际单测结果
4149| 
4150| 全量命令：
4151| 
4152| ```bash
4153| npm test -- --no-cache
4154| ```
4155| 
4156| 第一次在沙箱内执行：
4157| 
4158| ```text
4159| Test Files  4 failed | 41 passed (45)
4160| Tests       23 failed | 439 passed (462)
4161| Error: spawnSync python3 EPERM
4162| ```
4163| 
4164| 获准解除该执行限制后，原命令重跑：
4165| 
4166| ```text
4167| Test Files  45 passed (45)
4168| Tests       462 passed (462)
4169| Duration    21.80s
4170| ```
4171| 
4172| 另行执行定向测试：
4173| 
4174| ```bash
4175| npm test -- --no-cache \
4176|   tests/unit/repro-r7 \
4177|   tests/unit/fix7-regressions \
4178|   tests/unit/audit.test.ts
4179| ```
4180| 
4181| ```text
4182| Test Files  4 passed (4)
4183| Tests       53 passed (53)
4184| Duration    1.90s
4185| ```
4186| 
4187| 其中：
4188| 
4189| | 测试文件 | 项数 | 结果 |
4190| |---|---:|---|
4191| | repro-r7-astra | 10 | 全绿 |
4192| | repro-r7-coordinator | 6 | 全绿 |
4193| | fix7-regressions | 17 | 全绿 |
4194| | audit | 20 | 全绿 |
4195| 
4196| #### 17 项新增回归的证明力
4197| 
4198| | 覆盖内容 | 数量 | 判断 |
4199| |---|---:|---|
````

