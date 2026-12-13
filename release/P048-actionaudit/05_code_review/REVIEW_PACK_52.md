## evidence/review/astra_output_round9.txt (part 3/3)
SHA-256: aa1c594a19f13bd140c553d3141d67fced0596c2f9a54fe5bda9103619c1df00
Bytes: 305498
Lines: 4611
Part: 3/3, lines 2858-4611

````text
2858|     missingEvidence.push(
2859|       `Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date ${exDate} `
2860|       + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
2861|     );
2862|   }
2863|   if (hasUnknownDistribution) {
2864|     missingEvidence.push('The type of the unknown cash distribution is undeclared.');
2865|   }
2866|   if (missingEvidence.length === 0) {
2867|     missingEvidence.push('The distribution inputs and semantics declarations are complete.');
2868|   }
2869| 
2870|   return {
2871|   const { candidate } = hypothesis;
2872|   const observed = hypothesis.firstObservedDate !== hypothesis.eventDate
2873|     ? `, first observed on trading day ${hypothesis.firstObservedDate}`
2874|     : '';
2875|   return (
2876|     `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
2877|     + `${hypothesis.eventDate}${observed}; `
2878|     + (hypothesis.priceCurrencyBasisProven
2879|       ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
2880|         + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
2881|       : UNPROVEN_SPLIT_CURRENCY_TEXT)
2882|   );
2883| }
2884| 
2885| function splitCheckHypothesisText(check: SplitEventCheck): string {
2886|   const { factor } = check;
2887|   const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
2888|   if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
2889| 
2890|   const observed = check.price.observedRatio !== undefined
2891|     ? decimalToString(check.price.observedRatio)
2892|     : 'unavailable';
2893|   const expected = check.expectedPostClose !== undefined
2894|     ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
2895|     : '';
2896|   return declaration + `the window-median close ratio is ${observed}${expected}.`;
2897| }
2898| 
2899| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
2900|   const { candidate } = hypothesis;
2901|   const volume = hypothesis.volumeRatio !== undefined
2902|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
2903|     : '';
2904|   // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
2905|   // 'not-provided'): the absent tier and the off-date-only
2906| ./tests/privacy/perf.spec.ts
2907| ./scripts/gen-perf-data.mjs
2908| ./evidence/test_logs/T012-perf.txt
2909| ./evidence/screenshots/T012-perf-50000-daily.png
2910| ./evidence/screenshots/T012-perf-250000-intraday.png
2911| ./evidence/review/perf_round7_rerun.txt
2912| ./evidence/review/perf_round3_rerun.txt
2913| ## 3. 回归测试位置与迁移映射
2914| 
2915| R8 复现 18 项（astra 10 + coordinator 8）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
2916| 
2917| | 来源 | 迁入 | 内容 |
2918| | --- | --- | --- |
2919| | `evidence/review/repro-r8-astra.test.ts` | `tests/unit/repro-r8-astra.test.ts` | G-01 三变体、G-02 双变体、G-03、G-04、G-05、G-06 对照、G-07（10 项） |
2920| | `evidence/review/repro-r8-coordinator.test.ts` | `tests/unit/repro-r8-coordinator.test.ts` | C2 同根缺陷 + C1/C3–C8 对照（8 项） |
2921| | 新增 | `tests/unit/fix8-regressions.test.ts` | 33 项：fix8-1 十六项（部分未声明三方向+行点名、全未声明对照、四类别混币明细、价格未声明、EUR 组 vs USD 价格、拆股窗口币种）+ fix8-2 十七项（G-03 四变体、G-04 四场景+ROC 依赖对照、G-05 三情形、G-07 单复数、G-06 对照） |
2922| 
2923| 迁移逐字核实：两迁移文件与原证据文件逐字节一致（`cmp` 核对，相对 import 深度相同）；`vitest.repro-r8.config.ts` 已删除（运行日志保留，同 fix-5/6/7 口径）。
2924| 
2925| ## 4. 断言改写与理由
2926| 
2927| **一处改写**：`tests/unit/repro-r4-coordinator.test.ts:177`，单条确定删行场景的覆盖断言由 `toContain('fall in the judged window')` 改为 `toContain('falls in the judged window')`。理由：G-07 同族修复使单数集合的覆盖动词为 falls；断言意图（certain 覆盖措辞、非 may-fall）不变，强度不变（仍同时断言不含 may-fall 句）。其余既有断言零改写：fix8-1 后 462 既有原样通过（478 = 462 + 16 新回归），fix8-2 后 513 = 478 + 18 迁移 + 17 新回归。
2928| 
2929| ## 5. 与裁定的偏离与实现细化
2930| 
2931| 1. **全部未声明的共同基础假设**：裁定「未声明币种 = 计价基础未证实」按 R8 §5.1 期望的四情形建模落实——全部未声明时共同基础假设在数据字典明示后确定性公式成立；任一币种被声明后，未声明参与者即基础未证实。依据：冻结规格无继承条款（部分未声明无依据继承），而协调员探针 C1/C4/C8 与 AA fixture 的对照口径即全部未声明可算；若按字面把全部未声明也判未证实，将推翻全部 fixture 期望（任务纪律禁止擅动）。
2932| 2. **拆股窗口币种基础（同族扩展）**：G 条未点名拆股侧，但裁定通则要求同族审查；窗口中位数比值与分配乘数同属计价基础算术，部分未声明价格行经 Worker 可达，故一并门禁。结论方向只收紧（INDETERMINATE），无既有测试受影响。
2933| 3. **G-03 删行与缺金额分工**：删行不完整保留「usable records only」可用小计呈现（既有契约，C1 对照锁定），缺金额（可用行无金额）改 unknown 呈现——两者都是「分量未知」，但删行小计已有显式限定标注、缺金额此前被零代入无标注，修复按证据自洽标准分开处理。
2934| 4. **session 模板单复数未改**：`session-audit.ts` / `evidence.ts` 的 `N row(s) ... were dropped` 模板在 N=1 时同有单复数混用（P3 类）。G-07 点名位置仅分配侧模板，且 fix4 回归断言锁定 session 子串；本轮只修分配侧 + 拆股侧（拆股侧改写一处断言，§4），session 侧记此供 R9 裁量，未擅自扩大改写面。
2935| 5. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4/5/6/7 口径。
2936| 6. **Codex 沙箱 oracle EPERM**：Codex 两组均报告其沙箱内 Python oracle 拉起 EPERM、沙箱外复跑通过；施工员本机亲自复跑全部命令（见 §6），结果一致。
2937| 
2938| codex
2939| 迁移集和 fix8 回归已通过，合计 51 项。我发现两个需要补测的边界，一是合并跳变中间价格行的币种，二是日期可靠、symbol 不可靠的删行能否影响整个区间的解释金额。全量测试出现失败，我会单独核查原因。
2940| exec
2941| /bin/bash -lc 'D=$(cat /tmp/r9dir); tail -12 $D/unit.log; grep -m3 -A4 '"'Error:' "'$D/unit.log; git grep -l '"'attempts' |grep -E '\\.(ts|mjs)"'$'"'; for f in tests/unit/repro-r8*;do git show 27794e4"'^:evidence/review/${f##*/}|cmp - "$f" && echo identical;done; sed -n '"'92,122p' src/core/evidence.ts; sed -n '84,101p;1239,1266p' src/core/distribution-audit.ts; sed -n '286,335p' tests/unit/fix8*; grep -n 'it(' tests/unit/repro-r5*|head -15" in /home/hatch/workspace/p048-establishment-r9
2942|  succeeded in 2507ms:
2943|      × never confirms a split without an action record (AA-03 guard) 319ms
2944|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 6222ms
2945|    ❯ validateIntradayRows (3)
2946|      × rejects more than 250,000 intraday rows 5993ms
2947|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 24517ms
2948|    ❯ split-like hypotheses (T006) (10)
2949|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 426ms
2950|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 1901ms
2951|    ❯ split event checks against fixtures and oracle (T005) (13)
2952|      × matches oracle cumulative factors across multiple events 609ms
2953|      × accumulates split factors per symbol in line with the oracle (R-18) 601ms
2954|      × matches the oracle on a reverse split 391ms
2955| tests/privacy/perf.spec.ts
2956| identical
2957| identical
2958|   const { candidate } = hypothesis;
2959|   const observed = hypothesis.firstObservedDate !== hypothesis.eventDate
2960|     ? `, first observed on trading day ${hypothesis.firstObservedDate}`
2961|     : '';
2962|   return (
2963|     `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
2964|     + `${hypothesis.eventDate}${observed}; `
2965|     + (hypothesis.priceCurrencyBasisProven
2966|       ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
2967|         + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
2968|       : UNPROVEN_SPLIT_CURRENCY_TEXT)
2969|   );
2970| }
2971| 
2972| function splitCheckHypothesisText(check: SplitEventCheck): string {
2973|   const { factor } = check;
2974|   const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
2975|   if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
2976| 
2977|   const observed = check.price.observedRatio !== undefined
2978|     ? decimalToString(check.price.observedRatio)
2979|     : 'unavailable';
2980|   const expected = check.expectedPostClose !== undefined
2981|     ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
2982|     : '';
2983|   return declaration + `the window-median close ratio is ${observed}${expected}.`;
2984| }
2985| 
2986| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
2987|   const { candidate } = hypothesis;
2988|   const volume = hypothesis.volumeRatio !== undefined
2989|   currencyBasisProven: boolean;
2990|   categoryPresentations: {
2991|     cashDividend: string;
2992|     capitalGain: string;
2993|     returnOfCapital: string;
2994|     unknown: string;
2995|   };
2996|   /** Usable-record sum for the source Dividends field. Present via categoryPresentations. */
2997|   cashDividendAmount: Decimal;
2998|   /** Ordinary amount derived under the declared field semantics (R-06). Zero when ordinaryComputable is false. */
2999|   ordinaryAmount: Decimal;
3000|   /** Usable-record sums. Present via categoryPresentations. */
3001|   capitalGainAmount: Decimal;
3002|   returnOfCapitalAmount: Decimal;
3003|   unknownAmount: Decimal;
3004|   hasUnknownDistribution: boolean;
3005|   interpretations: DistributionInterpretation[];
3006|   cumulativeObservedMultiplier?: Decimal;
3007|   // neither reliable reaches every check.
3008|   const isReliableSplit = (entry: DroppedRow): boolean =>
3009|     entry.reliableActionType && entry.actionType !== undefined
3010|     && SPLIT_ACTION_TYPES.has(entry.actionType);
3011|   const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
3012|   const splitDropped = droppedActions.filter(isReliableSplit);
3013|   const possibleSplitsDropped = droppedActions.filter((entry) => entry.role === 'actions' && !entry.reliableActionType);
3014|   const droppedByKey = new Map<string, DroppedRow[]>();
3015|   const unattributable: DroppedRow[] = [];
3016|   for (const entry of cashDropped) {
3017|     if (entry.reliableSymbol && entry.symbol !== undefined
3018|       && entry.reliableDate && entry.exDate !== undefined) {
3019|       const key = `${entry.symbol}\u0000${entry.exDate}`;
3020|       const list = droppedByKey.get(key) ?? [];
3021|       list.push(entry);
3022|       droppedByKey.set(key, list);
3023|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
3024|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
3025|       }
3026|     } else {
3027|       unattributable.push(entry);
3028|     }
3029|   }
3030|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
3031| 
3032|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
3033|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
3034|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
3035|     expect(check.interpretations.map(({ distributionAmount }) => distributionAmount))
3036|       .toEqual([undefined, undefined, undefined, undefined]);
3037|   });
3038| 
3039|   it.each([
3040|     { extraCash: [], subtotal: '2' },
3041|     { extraCash: [action('cash_dividend', 3, 4, 'USD')], subtotal: 'EUR 2 + USD 3' },
3042|   ])('G-03 qualifies the usable cash subtotal $subtotal when a row has no amount', ({ extraCash, subtotal }) => {
3043|     const check = checkFor([
3044|       action('cash_dividend', 2, 2), action('cash_dividend', undefined, 3, 'GBP'), ...extraCash,
3045|     ]);
3046|     expect(check.categoryPresentations.cashDividend).toBe(`unknown (usable subtotal ${subtotal})`);
3047|     expect(check.ordinaryUncomputableReason).toBe('not computable (missing amount for actions:actions.csv:3)');
3048|   });
3049| 
3050|   it.each([
3051|     { scenario: 'a dropped cash row', cash: 4, dropped: [droppedAction('cash_dividend')] },
3052|     { scenario: 'a negated INCLUDES theory', cash: 2, dropped: [] },
3053|     { scenario: 'a dropped unknown-type row', cash: 4, dropped: [droppedAction()] },
3054|   ])('G-04 withholds all interpretation amounts with $scenario', ({ cash, dropped }) => {
3055|     const check = checkFor([action('cash_dividend', cash, 2), action('capital_gain_distribution', 3, 3)], dropped);
3056|     expect(check.interpretations.map(({ distributionAmount }) => distributionAmount))
3057|       .toEqual([undefined, undefined, undefined, undefined]);
3058|     if (cash === 2) {
3059|       expect(check.counterEvidence.map(({ formulaId }) => formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
3060|     }
3061|   });
3062| 
3063|   it('G-04 retains TOTAL D with only a dropped ROC row', () => {
3064|     const check = checkFor([
3065|       action('cash_dividend', 4, 2), action('capital_gain_distribution', 3, 3),
3066|     ], [droppedAction('return_of_capital')]);
3067|     const total = check.interpretations.find(({ kind }) => kind === 'TOTAL');
3068|     expect(total?.distributionAmount?.toString()).toBe('4');
3069|     expect(total?.theoreticalMultiplier).toBeUndefined();
3070|     expect(check.conclusion).toBe('INDETERMINATE');
3071|   });
3072| 
3073|   it('G-04 withholds only the dependent amounts when one event lacks a capital-gain amount under ORDINARY_ONLY', () => {
3074|     const check = checkFor([
3075|       action('cash_dividend', 4, 2),
3076|       { ...action('capital_gain_distribution', undefined, 3), exDate: '2026-03-11' },
3077|     ], [], 'ORDINARY_ONLY');
3078|     expect(check.intervalExDates).toEqual([EVENT_DATE, '2026-03-11']);
3079|     expect(check.interpretations.map(({ kind, distributionAmount }) => [kind, distributionAmount?.toString()])).toEqual([
3080|       ['ORDINARY_ONLY', '4'], ['TOTAL', undefined], ['DOUBLE_COUNT', undefined], ['UNKNOWN_COUNTED', undefined],
3081|     ]);
3082|   });
3083| 
3084|   it('G-05 reports an unknown stripped multiplier when a mistyped row could be another split', async () => {
3085| tests/unit/repro-r5-astra.test.ts:70:  it('a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10', async () => {
3086| tests/unit/repro-r5-astra.test.ts:93:  it('A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date', async () => {
3087| tests/unit/repro-r5-astra.test.ts:111:  it('B: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date', async () => {
3088| tests/unit/repro-r5-astra.test.ts:131:  it('row lists must distinguish files when physical row numbers collide', async () => {
3089| tests/unit/repro-r5-astra.test.ts:175:  it('multi-layer actions beyond the limit must report all encountered records or disclose the cap', () => {
3090| tests/unit/repro-r5-astra.test.ts:193:  it('no actions file must not produce the absent-tier definite wording', async () => {
3091| tests/unit/repro-r5-coordinator.test.ts:79:  it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
3092| tests/unit/repro-r5-coordinator.test.ts:88:  it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
3093| tests/unit/repro-r5-coordinator.test.ts:97:  it('Q3 malformed trailing quote in volume only, cells==header: precise X downgrade', async () => {
3094| tests/unit/repro-r5-coordinator.test.ts:106:  it('Q4 malformed symbol quote, reliable date outside windows: no downgrade', async () => {
3095| tests/unit/repro-r5-coordinator.test.ts:115:  it('Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade', async () => {
3096| tests/unit/repro-r5-coordinator.test.ts:124:  it('Q11 permuted header, quote in symbol column (last): symbol unreliable, date scopes cross-symbol', async () => {
3097| tests/unit/repro-r5-coordinator.test.ts:150:  it('Q12 properly quoted symbol + last-column quote: symbol reliable, X only', async () => {
3098| tests/unit/repro-r5-coordinator.test.ts:159:  it('Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only', async () => {
3099| tests/unit/repro-r5-coordinator.test.ts:168:  it('Q18 session: last-column quote intraday row scoped to its session date and symbol', async () => {
3100| 
3101| exec
3102| /bin/bash -lc "nl -ba tests/unit/fix8*|sed -n '220,257p'; cat tests/privacy/perf.spec.ts|grep -nE 'attempt|expect|000|limit|min'; grep -nE 'function |currency' src/core/split-audit.ts|head -30; tail -14 "'$(cat /tmp/r9dir)/unit.log; grep -n '"'function\\|createdAt' src/core/audit.ts; grep -n 'currency' src/*/validate.ts" in /home/hatch/workspace/p048-establishment-r9
3103|  succeeded in 752ms:
3104|    220	  });
3105|    221	});
3106|    222	
3107|    223	describe('fix8-2 distribution amount and split-factor completeness', () => {
3108|    224	  const corePrices: PriceRow[] = ['2026-03-09', '2026-03-13'].map((date, index) => ({
3109|    225	    symbol: 'X', date, currency: 'EUR',
3110|    226	    open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
3111|    227	    adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
3112|    228	    sourceFile: 'prices:prices.csv', sourceRow: index + 2,
3113|    229	  }));
3114|    230	
3115|    231	  function action(
3116|    232	    actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, currency = 'EUR',
3117|    233	  ): CorporateAction {
3118|    234	    return {
3119|    235	      symbol: 'X', exDate: EVENT_DATE, actionType, currency,
3120|    236	      cashAmount: amount === undefined ? undefined : new Decimal(amount),
3121|    237	      sourceFile: 'actions:actions.csv', sourceRow,
3122|    238	    };
3123|    239	  }
3124|    240	
3125|    241	  function droppedAction(actionType?: DroppedRow['actionType']): DroppedRow {
3126|    242	    return {
3127|    243	      role: 'actions', file: 'actions:actions.csv', row: 8,
3128|    244	      code: actionType === undefined ? 'UNKNOWN_ACTION_TYPE' : 'INVALID_NUMBER',
3129|    245	      symbol: 'X', exDate: EVENT_DATE, actionType,
3130|    246	      reliableSymbol: true, reliableDate: true, reliableActionType: actionType !== undefined,
3131|    247	    };
3132|    248	  }
3133|    249	
3134|    250	  function checkFor(
3135|    251	    actions: CorporateAction[], dropped: DroppedRow[] = [],
3136|    252	    dividendsFieldSemantics = CONFIG.dividendsFieldSemantics,
3137|    253	  ) {
3138|    254	    return checkDistributionEvents(corePrices, actions, { ...CONFIG, dividendsFieldSemantics }, dropped)[0]!;
3139|    255	  }
3140|    256	
3141|    257	  it.each([
3142| 5:import { expect, test, type Page } from '@playwright/test';
3143| 10://   50,000 daily rows   <= 5s
3144| 11://   250,000 intraday    <= 8s
3145| 20:// Each case therefore runs three timed attempts and asserts the minimum
3146| 22:// Book's limit unchanged. Every attempt's milliseconds and the load
3147| 30:  writeFileSync(PERF_LOG, 'T012 performance measurements (click Run -> results rendered, min of 3 attempts)\n');
3148| 45:  expectSplitFinding?: boolean;
3149| 48:async function timedAttempt(page: Page, files: Record<string, string>, expectation: PerfExpectation): Promise<number> {
3150| 55:    // prices-only audit (observed: a bogus 320 ms "250k" attempt).
3151| 56:    await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
3152| 57:    await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
3153| 59:  await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
3154| 63:  await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
3155| 65:  await expect(page.getByTestId('error-box')).toHaveCount(0);
3156| 68:  for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
3157| 69:    await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
3158| 71:  if (expectation.expectSplitFinding) {
3159| 72:    await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
3160| 80:  limitMs: number,
3161| 82:  expectation: PerfExpectation,
3162| 84:  const attempts: number[] = [];
3163| 86:    const elapsed = await timedAttempt(page, files, expectation);
3164| 87:    attempts.push(elapsed);
3165| 88:    appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
3166| 90:  const best = Math.min(...attempts);
3167| 93:    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
3168| 95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
3169| 96:    .toBeLessThanOrEqual(limitMs);
3170| 99:test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
3171| 100:  test.setTimeout(300_000);
3172| 104:    { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
3173| 105:    5_000,
3174| 106:    '50000 daily rows',
3175| 107:    { rowCounts: { prices: '50000' } },
3176| 109:  await screenshot(page, 'T012-perf-50000-daily.png');
3177| 110:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
3178| 113:test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
3179| 114:  test.setTimeout(300_000);
3180| 120:      intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
3181| 122:    8_000,
3182| 123:    '250000 intraday rows',
3183| 124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
3184| 126:  await screenshot(page, 'T012-perf-250000-intraday.png');
3185| 127:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
3186| 24:export function splitFactor(num: bigint, den: bigint): SplitFactor {
3187| 29:export function cumulativeSplitFactors(
3188| 41:function compareText(a: string, b: string): number {
3189| 46:function comparePriceRows(a: PriceRow, b: PriceRow): number {
3190| 57:function firstIndexOnOrAfter(rows: readonly PriceRow[], date: string): number {
3191| 69:function sortedPriceWindows(
3192| 85:export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
3193| 123:function isValidSplitAction(action: CorporateAction): action is ValidSplitAction {
3194| 130:function rowRef(row: PriceRow | CorporateAction): RowRef {
3195| 134:function unprovenWindowCurrencyEvidence(
3196| 137:  const currencies = new Set(rows.flatMap((row) => row.currency === undefined ? [] : [row.currency]));
3197| 139:  const undeclared = rows.filter((row) => row.currency === undefined);
3198| 142:  const conflicts = currencies.size > 1 ? rows.filter((row) => row.currency !== undefined) : [];
3199| 144:    `${row.sourceFile}:${row.sourceRow} (${row.currency ?? 'undeclared'})`).join(', ');
3200| 149:    explanation: `The window price currency basis is unproven for ${observed}, `
3201| 154:function checkSide(
3202| 189:function matchedAlternativeCandidate(
3203| 211:export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
3204| 223:function windowCoversDate(
3205| 251:function affectingDroppedRows(
3206| 284:function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
3207| 294:function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
3208| 304:function droppedWindowEvidence(
3209| 343:function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
3210| 344:  // Price support requires usable windows and proven price and currency bases.
3211| 361:function addSideEvidence(
3212| 393:function checkSplitWindow(
3213| 403:  const currencyEvidence = unprovenWindowCurrencyEvidence([...pre, ...post], 'SPLIT.CURRENCY_BASIS_UNPROVEN');
3214| 404:  const priceCurrencyBasisProven = currencyEvidence === undefined;
3215| 462:  if (currencyEvidence !== undefined) {
3216|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 6222ms
3217|    ❯ validateIntradayRows (3)
3218|      × rejects more than 250,000 intraday rows 5993ms
3219|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 24517ms
3220|    ❯ split-like hypotheses (T006) (10)
3221|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 426ms
3222|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 1901ms
3223|    ❯ split event checks against fixtures and oracle (T005) (13)
3224|      × matches oracle cumulative factors across multiple events 609ms
3225|      × accumulates split factors per symbol in line with the oracle (R-18) 601ms
3226|      × matches the oracle on a reverse split 391ms
3227|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 1397ms
3228|    ❯ distribution downgrades and grouping (T007) (7)
3229|      × accumulates multipliers across ex-dates in line with the oracle 798ms
3230| 28:  createdAt: string;
3231| 45:function compareText(a: string, b: string): number {
3232| 50:function firstRowRef(draft: FindingDraft): { file: string; row: number } {
3233| 60:function compareDrafts(a: FindingDraft, b: FindingDraft): number {
3234| 72:function findingId(index: number): string {
3235| 76:function summarize(findings: readonly AuditFinding[]): AuditSummary {
3236| 87:function staticLimitations(): string[] {
3237| 105:function errorFileLimitations(
3238| 167:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
3239| 180:export function runAudit(
3240| 221:    createdAt: options.createdAt,
3241| 58:    const { symbol, date, currency, adjClose } = row;
3242| 71:    // or the symbol's currency slot — the first *valid* row wins, and a
3243| 79:        if (currency !== undefined) {
3244| 81:          if (expected !== undefined && currency !== expected) {
3245| 84:              `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
3246| 85:              'currency',
3247| 92:          if (currency !== undefined && !currencies.has(symbol)) currencies.set(symbol, currency);
3248| 
3249| exec
3250| /bin/bash -lc 'cd $(cat /tmp/r9dir); tail -15 unit.log; cat tests/privacy/perf.spec.ts|tail -23; grep -nE '"'jump|split|anomal|50000' scripts/gen-perf-data.mjs; sed -n '87,103p' src/core/audit.ts; grep -n 'function checkSplit' src/core/split-audit.ts; grep -nE 'CURRENCY|currency' src/io/csv.ts|head; ls -l node_modules/.bin/vitest; which python3; node -e \"require('child_process').execFileSync('python3',['oracle/reference_math.py','tests/fixtures/AA-01'])\"" in /home/hatch/workspace/p048-establishment-r9
3251|  exited 1 in 1822ms:
3252|      × never confirms a split without an action record (AA-03 guard) 319ms
3253|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 6222ms
3254|    ❯ validateIntradayRows (3)
3255|      × rejects more than 250,000 intraday rows 5993ms
3256|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 24517ms
3257|    ❯ split-like hypotheses (T006) (10)
3258|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 426ms
3259|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 1901ms
3260|    ❯ split event checks against fixtures and oracle (T005) (13)
3261|      × matches oracle cumulative factors across multiple events 609ms
3262|      × accumulates split factors per symbol in line with the oracle (R-18) 601ms
3263|      × matches the oracle on a reverse split 391ms
3264|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 1397ms
3265|    ❯ distribution downgrades and grouping (T007) (7)
3266|      × accumulates multipliers across ex-dates in line with the oracle 798ms
3267|     '50000 daily rows',
3268|     { rowCounts: { prices: '50000' } },
3269|   );
3270|   await screenshot(page, 'T012-perf-50000-daily.png');
3271|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
3272| });
3273| 
3274| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
3275|   test.setTimeout(300_000);
3276|   const consoleErrors = watchConsoleErrors(page);
3277|   await perfGate(
3278|     page,
3279|     {
3280|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
3281|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
3282|     },
3283|     8_000,
3284|     '250000 intraday rows',
3285|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
3286|   );
3287|   await screenshot(page, 'T012-perf-250000-intraday.png');
3288|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
3289| });
3290| 6://   perf-prices-50000.csv   50,000 daily rows, one symbol, flat prices
3291| 8://   perf-intraday-250000.csv 250,000 regular-session bars (100 per day)
3292| 11:// (parse -> validate -> split/distribution/session scans -> report)
3293| 33:  writeFileSync(join(OUT_DIR, 'perf-prices-50000.csv'), `${lines.join('\n')}\n`);
3294| 34:  console.log('wrote perf-prices-50000.csv (50000 rows)');
3295| 38:// R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
3296| 40:// bars switch to post-split values the same day, keeping every session
3297| 66:  writeFileSync(join(OUT_DIR, 'perf-intraday-250000.csv'), `${intradayLines.join('\n')}\n`);
3298| 67:  console.log('wrote perf-prices-2500.csv (2500 rows) and perf-intraday-250000.csv (250000 rows)');
3299| function staticLimitations(): string[] {
3300|   return [
3301|     'Session labels are taken as given in the input and are never inferred.',
3302|     `Split windows use a ${SPLIT_WINDOW_SIZE}-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.`,
3303|     `Distribution multiplier matching uses a fixed ${DISTRIBUTION_MATCH_TOLERANCE_PCT}% relative tolerance.`,
3304|     'Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.',
3305|     'No external data is fetched; the audit uses only the supplied files.',
3306|     'Raw input data is not modified; the report only describes the supplied rows.',
3307|   ];
3308| }
3309| 
3310| /**
3311|  * Fix-4 K-04: whole-file unavailability is stated as its own fact —
3312|  * the file identity, its rejection code, and that no usable rows
3313|  * could be read — separately from ordinary per-row parse or
3314|  * validation errors in usable files. A row-limit rejection also
3315|  * states the K-07 counting cap.
3316| 393:function checkSplitWindow(
3317| 509:export function checkSplitEvent(
3318| 522:export function checkSplitEvents(
3319| 797:      ...ohlcv, symbol, date, adjClose, currency: record.optional('currency'),
3320| 814:      currency: record.optional('currency'), sourceRef: record.optional('source_ref'),
3321| lrwxrwxrwx 18 root root 20 Dec 13 02:42 node_modules/.bin/vitest -> ../vitest/vitest.mjs
3322| /usr/bin/python3
3323| <ref *1> node:child_process:982
3324|     throw err;
3325|     ^
3326| 
3327| Error: spawnSync python3 EPERM
3328|     at Object.spawnSync (node:internal/child_process:1191:20)
3329|     at spawnSync (node:child_process:929:24)
3330|     at Object.execFileSync (node:child_process:972:15)
3331|     at [eval]:1:26
3332|     at runScriptInThisContext (node:internal/vm:219:10)
3333|     at node:internal/process/execution:451:12
3334|     at [eval]-wrapper:6:24
3335|     at runScriptInContext (node:internal/process/execution:449:60)
3336|     at evalFunction (node:internal/process/execution:283:30)
3337|     at evalTypeScript (node:internal/process/execution:295:3) {
3338|   errno: -1,
3339|   code: 'EPERM',
3340|   syscall: 'spawnSync python3',
3341|   path: 'python3',
3342|   spawnargs: [ 'oracle/reference_math.py', 'tests/fixtures/AA-01' ],
3343|   error: [Circular *1],
3344|   status: 0,
3345|   signal: null,
3346|   output: [
3347|     null,
3348|     Buffer(1065) [Uint8Array] [
3349|       123, 10, 32,  32,  34, 102, 105, 120, 116, 117, 114, 101,
3350|        34, 58, 32,  34,  65,  65,  45,  48,  49,  34,  44,  10,
3351|        32, 32, 34, 115, 112, 108, 105, 116, 115,  34,  58,  32,
3352|        91, 10, 32,  32,  32,  32, 123,  10,  32,  32,  32,  32,
3353|        32, 32, 34, 101, 120,  68,  97, 116, 101,  34,  58,  32,
3354|        34, 50, 48,  50,  54,  45,  48,  51,  45,  48,  57,  34,
3355|        44, 10, 32,  32,  32,  32,  32,  32,  34, 110, 117, 109,
3356|        34, 58, 32,  34,  50,  34,  44,  10,  32,  32,  32,  32,
3357|        32, 32, 34, 100,
3358|       ... 965 more items
3359|     ],
3360|     Buffer(0) [Uint8Array] []
3361|   ],
3362|   pid: 21,
3363|   stdout: Buffer(1065) [Uint8Array] [
3364|     123, 10, 32,  32,  34, 102, 105, 120, 116, 117, 114, 101,
3365|      34, 58, 32,  34,  65,  65,  45,  48,  49,  34,  44,  10,
3366|      32, 32, 34, 115, 112, 108, 105, 116, 115,  34,  58,  32,
3367|      91, 10, 32,  32,  32,  32, 123,  10,  32,  32,  32,  32,
3368|      32, 32, 34, 101, 120,  68,  97, 116, 101,  34,  58,  32,
3369|      34, 50, 48,  50,  54,  45,  48,  51,  45,  48,  57,  34,
3370|      44, 10, 32,  32,  32,  32,  32,  32,  34, 110, 117, 109,
3371|      34, 58, 32,  34,  50,  34,  44,  10,  32,  32,  32,  32,
3372|      32, 32, 34, 100,
3373|     ... 965 more items
3374|   ],
3375|   stderr: Buffer(0) [Uint8Array] []
3376| }
3377| 
3378| Node.js v24.22.1
3379| 
3380| exec
3381| /bin/bash -lc 'cd /tmp/r9.oxJF && node_modules/.bin/vitest run --maxWorkers=2 > rerun.log 2>&1; tail -12 rerun.log' in /home/hatch/workspace/p048-establishment-r9
3382|  succeeded in 94615ms:
3383| 
3384|  RUN  v5.1.2 /tmp/r9.oxJF
3385| 
3386| 
3387|  Test Files  3 passed (3)
3388|       Tests  51 passed (51)
3389|    Start at  07:59:52
3390|    Duration  6.31s (transform 65%, tests 22%, import 13%)
3391| 
3392| 
3393| 
3394|  Test Files  5 failed | 43 passed (48)
3395|       Tests  24 failed | 489 passed (513)
3396|    Start at  08:00:03
3397|    Duration  77.53s (tests 74%, import 14%, transform 9%, worker 3%)
3398| 
3399|     Isolate  48 workers spawned · ~1.87s startup each (spawn + environment, per file)
3400|              at least ~28.09s faster with isolate: false — reuses workers across files instead of one per file
3401| 
3402| 
3403| exec
3404| /bin/bash -lc "sed -n '509,529p;699,722p' src/core/split-audit.ts; sed -n '278,316p' src/core/distribution-audit.ts; grep -n 'createdAt' src/worker/audit.worker.ts; tail -9 /tmp/r9.oxJF/unit.log; grep -nE 'equal|ordinary=0' 05_code_review/FIX7_REPORT.md |cut -c1-150; grep -n 'alignment\\|quoteStart\\|unclosed\\|aligned' src/io/csv.ts|head -15" in /home/hatch/workspace/p048-establishment-r9
3405|  succeeded in 601ms:
3406| export function checkSplitEvent(
3407|   prices: readonly PriceRow[], action: CorporateAction, config: AuditConfig,
3408|   droppedPrices: readonly DroppedRow[] = [],
3409|   droppedActions: readonly DroppedRow[] = [],
3410| ): SplitEventCheck {
3411|   if (!isValidSplitAction(action)) throw new RangeError('The action must declare a valid stock or reverse split ratio.');
3412|   const window = priceWindows(prices.filter((row) => row.symbol === action.symbol), action.exDate);
3413|   return checkSplitWindow(
3414|     window, action, config,
3415|     affectingDroppedRows(action.symbol, window.pre, window.post, {}, droppedPrices, droppedActions),
3416|   );
3417| }
3418| 
3419| export function checkSplitEvents(
3420|   prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
3421|   droppedPrices: readonly DroppedRow[] = [],
3422|   droppedActions: readonly DroppedRow[] = [],
3423|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
3424| ): SplitEventCheck[] {
3425|   const splitActions = actions.filter(isValidSplitAction).sort((a, b) =>
3426|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate) || a.sourceRow - b.sourceRow,
3427|   return anchors;
3428| }
3429| 
3430| /**
3431|  * Window rows for an anchor span [firstIndex, lastIndex], isolated from
3432|  * neighboring anchors (R-01): the pre window starts no earlier than the
3433|  * previous anchor's first post-jump row, and the post window ends before
3434|  * the next anchor's first post-jump row.
3435|  */
3436| function anchorWindows(
3437|   rows: PriceRow[],
3438|   firstIndex: number,
3439|   lastIndex: number,
3440|   prevAnchorIndex: number | undefined,
3441|   nextAnchorIndex: number | undefined,
3442| ): { pre: PriceRow[]; post: PriceRow[] } {
3443|   const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
3444|   const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
3445|   return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
3446| }
3447| 
3448| function buildRecordedHypothesis(
3449|   rows: PriceRow[],
3450|   anchor: JumpAnchor,
3451|   provenNegativeDates: readonly string[],
3452| ): ConclusionOutcome {
3453|   const byKind = (kind: DistributionInterpretationKind) =>
3454|     interpretations.find((item) => item.kind === kind)!;
3455| 
3456|   if (!computable) return { conclusion: 'INDETERMINATE' };
3457| 
3458|   if (provenNegativeDates.length > 0) {
3459|     const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
3460|     return {
3461|       conclusion: 'INDETERMINATE',
3462|       conditionalNote:
3463|         'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
3464|         + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
3465|         + 'a negative derived ordinary amount. The records contradict the declared field '
3466|         + 'semantics and the distribution cannot be judged.',
3467|     };
3468|   }
3469| 
3470|   if (config.adjCloseSemantics === 'UNKNOWN') {
3471|     return {
3472|       conclusion: 'INDETERMINATE',
3473|       conditionalNote:
3474|         `Matching interpretations: ${matchingKinds(interpretations)}. `
3475|         + 'The Adj Close semantics are undeclared, so no interpretation can be '
3476|         + 'judged consistent or inconsistent.',
3477|     };
3478|   }
3479|   if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
3480|     return {
3481|       conclusion: 'INDETERMINATE',
3482|       conditionalNote:
3483|         `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
3484|         + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
3485|     };
3486|   }
3487|   if (hasUnknownDistribution) {
3488|     return {
3489|       conclusion: 'INDETERMINATE',
3490| 264:  const report = runAudit(input, config, issues, { createdAt: new Date().toISOString() });
3491| 
3492|  Test Files  5 failed | 43 passed (48)
3493|       Tests  24 failed | 489 passed (513)
3494|    Start at  08:00:03
3495|    Duration  77.53s (tests 74%, import 14%, transform 9%, worker 3%)
3496| 
3497|     Isolate  48 workers spawned · ~1.87s startup each (spawn + environment, per file)
3498|              at least ~28.09s faster with isolate: false — reuses workers across files instead of one per file
3499| 
3500| 20:- **H-02 被否定理论**：INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整组、不可相减组均呈现
3501| 44:更正（见 [R8 复审报告](REVIEW_REPORT_R8.md) §5.6 G-06）：原报告混淆了普通股息为零和 TOTAL D 为零。现金等于资本利�
3502| 87:   * the alignment-provability judgment — a field's column alignment
3503| 557:    // K-01 (alignment provability): a field's recovered value is a
3504| 561:    // when the field's column alignment cannot be proven. Alignment
3505| 570:    // shifted values can still look plausible. When alignment is
3506| 575:    const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
3507| 577:      if (!alignmentProvable) return false;
3508| 596:    } else if (alignmentProvable && options.defaultSymbol?.trim()) {
3509| 
3510| exec
3511| /bin/bash -lc "cd /tmp/r9.oxJF; tail rerun.log; grep -n 'splitNum' tests/unit/fix8*; sed -n '120,164p' src/core/evidence.ts; sed -n '153,165p;1250,1269p' src/core/distribution-audit.ts; grep -nE 'determin|byte|manifest|key order|sorted' tests/unit/{audit,export}.test.ts|head -20; ls evidence/test_logs|grep -i perf" in /home/hatch/workspace/p048-establishment-r9
3512|  succeeded in 304ms:
3513| 
3514|  RUN  v5.1.2 /tmp/r9.oxJF
3515| 
3516| 366:      { ...action('stock_split', undefined, 3), splitNum: 2n, splitDen: 1n },
3517| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
3518|   const { candidate } = hypothesis;
3519|   const volume = hypothesis.volumeRatio !== undefined
3520|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
3521|     : '';
3522|   // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
3523|   // 'not-provided'): the absent tier and the off-date-only
3524|   // unknown variant both rule out an event-date split record.
3525|   const recordNote = hypothesis.recordExistence === 'dropped'
3526|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
3527|     : hypothesis.recordExistence === 'unknown'
3528|       ? hypothesis.unknownOffDateOnly
3529|         ? 'with no split action record for the event date. The dropped rows with unresolved symbol attribution '
3530|           + `are reliably dated ${hypothesis.offDateUnknownDates?.join(', ')}. `
3531|           + 'Whether they belong to this symbol cannot be determined.'
3532|         : 'with no usable split action record; whether one exists cannot be determined '
3533|           + '(dropped rows with unknown attribution may include one).'
3534|       : hypothesis.recordExistence === 'not-provided'
3535|         ? 'with no usable split action record; no actions file was provided, so whether '
3536|           + 'one exists cannot be determined.'
3537|         : hypothesis.actionsUnavailableCode !== undefined
3538|           ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
3539|           : 'with no split action record.';
3540|   if (!hypothesis.priceCurrencyBasisProven) {
3541|     return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
3542|       + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}`;
3543|   }
3544|   return (
3545|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
3546|     + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
3547|     + recordNote
3548|   );
3549| }
3550| 
3551| function splitCode(status: AuditStatus): string | undefined {
3552|   return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
3553| }
3554| 
3555| /**
3556|  * Assembles SPLIT findings with the coordinator's deduplication rule:
3557|  * a hypothesis anchored on an action record carries that record's T005
3558|  * conclusion (the matching event check is not repeated), event checks with
3559|  * no anchoring hypothesis stand alone, and record-less hypotheses are
3560|  * capped by their T006 conclusion.
3561|  */
3562| function currencyBasis<T extends CorporateAction | PriceRow>(rows: readonly T[], universeUndeclared: boolean) {
3563|   const declared = new Set<string>();
3564|   const undeclared: T[] = [];
3565|   for (const row of rows) {
3566|     if (row.currency === undefined) undeclared.push(row);
3567|     else declared.add(row.currency);
3568|   }
3569|   return { declared, undeclared, comparable: declared.size <= 1 && (universeUndeclared || undeclared.length === 0) };
3570| }
3571| 
3572| function rowIdentities(rows: readonly (CorporateAction | PriceRow)[]): string {
3573|   return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
3574| }
3575|       && entry.reliableDate && entry.exDate !== undefined) {
3576|       const key = `${entry.symbol}\u0000${entry.exDate}`;
3577|       const list = droppedByKey.get(key) ?? [];
3578|       list.push(entry);
3579|       droppedByKey.set(key, list);
3580|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
3581|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
3582|       }
3583|     } else {
3584|       unattributable.push(entry);
3585|     }
3586|   }
3587|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
3588| 
3589|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
3590|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
3591|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
3592|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
3593| 
3594|   // Fix-2 N-01: members of one observation interval share one observed
3595| tests/unit/audit.test.ts:43:  const manifest = [
3596| tests/unit/audit.test.ts:54:    manifest.push(
3597| tests/unit/audit.test.ts:60:    input: { prices: validPrices.rows, actions: validActions.rows, intraday, manifest },
3598| tests/unit/audit.test.ts:182:      manifest: [
3599| tests/unit/audit.test.ts:197:describe('runAudit determinism and unknown handling', () => {
3600| tests/unit/audit.test.ts:198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
3601| tests/unit/audit.test.ts:273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
3602| tests/unit/export.test.ts:29:    manifest: [
3603| tests/unit/export.test.ts:48:  it('throws instead of fabricating a hash when bytes are missing', async () => {
3604| tests/unit/export.test.ts:55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
3605| tests/unit/export.test.ts:60:      byteSize: 3,
3606| tests/unit/export.test.ts:86:      'input_manifest',
3607| tests/unit/export.test.ts:98:      'indeterminate',
3608| tests/unit/export.test.ts:102:    const manifest = parsed.input_manifest as Record<string, unknown>[];
3609| tests/unit/export.test.ts:103:    expect(manifest[0]).toEqual({
3610| tests/unit/export.test.ts:107:      bytes: 10,
3611| T012-perf.txt
3612| 
3613| exec
3614| /bin/bash -lc "cd /tmp/r9.oxJF; f=tests/unit/r9.test.ts; sed -n '1,75p;224,249p' tests/unit/fix8* >"'$f; tail -35 $f; cat evidence/test_logs/T012-perf.txt|tail -10; tail rerun.log' in /home/hatch/workspace/p048-establishment-r9
3615|  succeeded in 404ms:
3616|   const findings = result.report.findings.filter((finding) =>
3617|     finding.category === category && finding.symbol === 'X' && finding.eventDate === EVENT_DATE);
3618|   expect(findings).toHaveLength(1);
3619|   return findings[0]!;
3620| }
3621| 
3622| function evidence(finding: AuditFinding, formulaId: string) {
3623|   return [...finding.supportingEvidence, ...finding.counterEvidence].find((item) => item.formulaId === formulaId);
3624| }
3625|   const corePrices: PriceRow[] = ['2026-03-09', '2026-03-13'].map((date, index) => ({
3626|     symbol: 'X', date, currency: 'EUR',
3627|     open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
3628|     adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
3629|     sourceFile: 'prices:prices.csv', sourceRow: index + 2,
3630|   }));
3631| 
3632|   function action(
3633|     actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, currency = 'EUR',
3634|   ): CorporateAction {
3635|     return {
3636|       symbol: 'X', exDate: EVENT_DATE, actionType, currency,
3637|       cashAmount: amount === undefined ? undefined : new Decimal(amount),
3638|       sourceFile: 'actions:actions.csv', sourceRow,
3639|     };
3640|   }
3641| 
3642|   function droppedAction(actionType?: DroppedRow['actionType']): DroppedRow {
3643|     return {
3644|       role: 'actions', file: 'actions:actions.csv', row: 8,
3645|       code: actionType === undefined ? 'UNKNOWN_ACTION_TYPE' : 'INVALID_NUMBER',
3646|       symbol: 'X', exDate: EVENT_DATE, actionType,
3647|       reliableSymbol: true, reliableDate: true, reliableActionType: actionType !== undefined,
3648|     };
3649|   }
3650| 
3651| T012 performance measurements (click Run -> results rendered, min of 3 attempts)
3652| 50000 daily rows attempt 1: 864 ms (loadavg 2.99 3.70 4.01)
3653| 50000 daily rows attempt 2: 837 ms (loadavg 2.91 3.67 4.00)
3654| 50000 daily rows attempt 3: 864 ms (loadavg 2.91 3.67 4.00)
3655| 50000 daily rows: min 837 ms of [864, 837, 864] (limit 5000 ms) -> PASS
3656| 250000 intraday rows attempt 1: 2938 ms (loadavg 3.24 3.73 4.02)
3657| 250000 intraday rows attempt 2: 4075 ms (loadavg 3.14 3.70 4.00)
3658| 250000 intraday rows attempt 3: 3901 ms (loadavg 3.14 3.70 4.00)
3659| 250000 intraday rows: min 2938 ms of [2938, 4075, 3901] (limit 8000 ms) -> PASS
3660| 
3661|  RUN  v5.1.2 /tmp/r9.oxJF
3662| 
3663| 
3664| exec
3665| /bin/bash -lc "cd /tmp/r9.oxJF; cat >>tests/unit/r9.test.ts <<'EOF'
3666| import {writeFileSync} from 'node:fs'
3667| import {checkSplitEvent,detectSplitHypotheses} from '../../src/core/split-audit'
3668| import {runAudit} from '../../src/core/audit'
3669| it('R9 observations',async()=>{
3670| const out:any={},C='cash_dividend',G='capital_gain_distribution',U='unknown_cash_distribution',R='return_of_capital'
3671| const S={...action('stock_split',undefined,7),splitNum:2n,splitDen:1n}
3672| const cases=['c2 g1','c4 g1','c2 g3','c2 c3','c2','c2 g1u','c2u g3','c2s c3 g1','r2s r3','g2s g3','u2s u3','c2s c3 c1u','c2 g3 c4u+','c4 g1 c3s+','c4 g1 c3u+','c? g3','c4 c?','c4 c2s c?','c2 r?','c2 r3 r?','c2 c?+','c2 u?','c2 g?','c2 g0u','c2 r0u','c2 u0u','c2 c?','c2 g1 c?+ g1+']
3673| function run(name, spec,price='EUR',drops=[],splits=[],ord=false){
3674| const a=spec.split(' ').map((x,i)=>({...action(({c:C,g:G,r:R,u:U})[x[0]],x[1]=='?'?undefined:+x[1],i+2),currency:x.includes('u')?undefined:x.includes('s')?'USD':'EUR',exDate:x.includes('+')?'2026-03-11':EVENT_DATE}))
3675| const p=corePrices.map(x=>({...x,currency:price||undefined}))
3676| const cfg=ord?{...CONFIG,dividendsFieldSemantics:'ORDINARY_ONLY'}:CONFIG
3677| const rows=[...a,...splits]
3678| const checks=checkDistributionEvents(p,rows,cfg,drops)
3679| const report=()=>JSON.stringify(runAudit({prices:p,actions:rows,intraday:[],manifest:[]},cfg,[],{createdAt:'2026-01-01T00:00:00Z'}))
3680| expect(report()).toBe(report())
3681| out[name]={spec,price,drops,ord,checks,findings:distributionFindingDrafts(checks)}
3682| }
3683| for(const x of cases)run(x,x)
3684| for(const x of ['c2u g1u','c4u g1u','c2u g3u','c2u c?u','c2 g1'])run('blank '+x,x,'')
3685| for(const x of ['c4 g1','c2 g3','c4 g1 c3s+'])run('USD '+x,x,'USD')
3686| for(const x of ['c?','c2 g?','c2s c3','c2 g2s'])run('ord '+x,x,'EUR',[],[],true)
3687| const d=droppedAction(), off={...d,exDate:'2026-03-09'},other={...d,reliableSymbol:false,symbol:undefined,exDate:'2026-03-11'}
3688| for(const [key,v] of Object.entries({type:d,cash:droppedAction(C),roc:droppedAction(R),unknown:droppedAction(U),off,date:{...off,reliableDate:false},symbol:{...other,exDate:EVENT_DATE},other,otherCash:{...other,reliableActionType:true,actionType:C}}))run(key,'c2','EUR',[v],[S])
3689| run('none','c2','EUR',[d]);run('multi','c2','EUR',[d],[S,{...S,sourceRow:9,splitNum:3n}]);run('both','c2 c?','EUR',[droppedAction(C)])
3690| run('blankdrop','c2u','',[droppedAction(C)])
3691| for(const [k,b] of Object.entries({equal:'EUR',partial:'',conflict:'USD',blank:''})){
3692| const pp=splitPrices(Array(6).fill(k==='blank'?'':'EUR').map((v,i)=>i===1?b:v))
3693| const p=pp.map((l,i)=>{const t=l.split(',');return {...corePrices[0],sourceRow:i+2,date:t[1],currency:t[8]||undefined,close:new Decimal(t[2]),volume:BigInt(t[7])}})
3694| out[k]={rec:checkSplitEvent(p,S,CONFIG),hyp:detectSplitHypotheses(p,[],CONFIG),worker:await findingFor([SPLIT_ACTION],pp,'SPLIT'),free:await findingFor([],pp,'SPLIT')}
3695| }
3696| const merged=[100,100,100,50,25,25,25].map((v,i)=>'X,2026-03-'+String(i+7).padStart(2,'0')+','+[v,v,v,v,v,100/v,i===3?'':'EUR'].join(','))
3697| out.merged=await findingFor([],merged,'SPLIT')
3698| writeFileSync('r9.json',JSON.stringify(out,(_,v)=>typeof v==='bigint'?String(v):v,2))
3699| })
3700| EOF
3701| tail rerun.log; node_modules/.bin/vitest run tests/unit/r9.test.ts > probe.log 2>&1; tail -20 probe.log" in /home/hatch/workspace/p048-establishment-r9
3702|  succeeded in 14022ms:
3703| 
3704|  RUN  v5.1.2 /tmp/r9.oxJF
3705| 
3706|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 5378ms
3707|    ❯ validateIntradayRows (3)
3708|      × rejects more than 250,000 intraday rows 5183ms
3709| 
3710|  RUN  v5.1.2 /tmp/r9.oxJF
3711| 
3712| 
3713|  Test Files  1 passed (1)
3714|       Tests  1 passed (1)
3715|    Start at  08:02:22
3716|    Duration  7.89s (tests 46%, transform 40%, import 9%, worker 5%)
3717| 
3718| 
3719| exec
3720| /bin/bash -lc "cd /tmp/r9.oxJF; tail -24 probe.log; tail rerun.log; ls -l r9.json; sed -n '333,394p' src/core/distribution-audit.ts; grep -nE 'it\\(|test\\(' tests/unit/fix5*|grep -Ei 'quote|align|field'|head; sed -n '138,161p' 05_code_review/REVIEW_REPORT_R8.md |cut -c1-145" in /home/hatch/workspace/p048-establishment-r9
3721|  succeeded in 522ms:
3722| 
3723|  RUN  v5.1.2 /tmp/r9.oxJF
3724| 
3725| 
3726|  Test Files  1 passed (1)
3727|       Tests  1 passed (1)
3728|    Start at  08:02:22
3729|    Duration  7.89s (tests 46%, transform 40%, import 9%, worker 5%)
3730| 
3731| 
3732|  RUN  v5.1.2 /tmp/r9.oxJF
3733| 
3734|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 5378ms
3735|    ❯ validateIntradayRows (3)
3736|      × rejects more than 250,000 intraday rows 5183ms
3737| -rw-rw---- 1 root root 564367 Dec 13 08:02 r9.json
3738|       conditionalNote:
3739|         `Matching interpretations: ${matchingKinds(interpretations)}. `
3740|         + 'The Dividends field semantics are undeclared, so the matching '
3741|         + 'interpretation cannot be selected as the verdict.',
3742|     };
3743|   }
3744|   // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
3745|   // expected multiplier always counts the total distribution once, whichever
3746|   // way the Dividends field is declared. Field semantics only choose the
3747|   // mechanism explanation attached to a failure code.
3748|   if (byKind('TOTAL').matches) {
3749|     // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
3750|     // undeclared price basis keeps the match conditional.
3751|     if (config.priceBasis === 'UNKNOWN') {
3752|       return {
3753|         conclusion: 'INDETERMINATE',
3754|         conditionalNote:
3755|           'The observed multiplier matches the total-distribution expectation, but the price '
3756|           + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
3757|           + 'cannot be verified.',
3758|       };
3759|     }
3760|     return { conclusion: 'CONSISTENT' };
3761|   }
3762|   // Fix-2 N-04: confirming an inconsistency requires a declared price
3763|   // basis (Book §6.5) — D/P_prev is meaningless if amounts and P_prev
3764|   // may sit on different bases. Under an UNKNOWN basis every would-be
3765|   // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
3766|   // R-08 rule; the mechanism code and conditional evidence are kept.
3767|   const confirm = (code?: string): ConclusionOutcome =>
3768|     config.priceBasis === 'UNKNOWN'
3769|       ? {
3770|         conclusion: 'SUSPECTED_ANOMALY',
3771|         code,
3772|         conditionalNote:
3773|           'The observed multiplier deviates from the total-distribution expectation, but the '
3774|           + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
3775|           + 'basis cannot be verified and the deviation cannot be confirmed.',
3776|       }
3777|       : { conclusion: 'CONFIRMED_INCONSISTENCY', code };
3778|   if (byKind('DOUBLE_COUNT').matches) {
3779|     return confirm('CAPITAL_GAIN_DOUBLE_COUNT');
3780|   }
3781|   if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
3782|     return confirm('CAPITAL_GAIN_NOT_ADJUSTED');
3783|   }
3784|   return confirm();
3785| }
3786| 
3787| interface IntervalCluster {
3788|   groups: DistributionGroup[];
3789|   prevRow?: PriceRow;
3790|   exRow?: PriceRow;
3791| }
3792| 
3793| /**
3794|  * Fix-3 ruling 5 wording for interval coverage, per-row by fix-4
3795|  * K-05: certain attribution "falls in the interval"; coverage
3796|  * resting on an unreliable field "may fall in the interval
3797|  * (attribution unknown)"; a mixed set states both, each tied to
3798|  * its rows.
3799|  */
3800| - **复现**：`repro-r8-astra.test.ts` G-07。
3801| - **修复方向**：intervalCoverageText 与两处模板按 dropped.length 选择单复数动词。
3802| 
3803| ## 6. 已查无发现项（避免误报）
3804| 
3805| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round8.md` §2、§5 与协调员探针对照组）：
3806| 
3807| - **fix-7 原始触发面**：H-01 明确异币种相减与联合乘数、H-02 被否定理论有效事件呈现、H-03 完整组误限定、H-04
3808| - **公式可证性已补齐面**：币种冲突时 interpretations 的 undefined 消费（MATCH/MISMATCH/资本利得 verdict/累计链无零回
3809| - **影响范围面**：中位数四情形（行动删行/certain 价格删行/may-fall 价格行/窗口外删行）与两处调用点一致；�
3810| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r7 迁移 16 项全绿且逐字迁移、断言零改�
3811| - **非缺陷观察（不计 G 项）**：Astra 建议补充大量行动组/删行的独立性能样本并保存原始 attempts——属证明力
3812| 
3813| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
3814| 
3815| 1. **统一金额计价基础（G-01、G-02，P0/P1）**：先定币种继承契约（全部未声明/部分未声明/明确一致/明确冲突�
3816| 2. **统一公式分量完整性（G-03、G-04，P1）**：覆盖 Worker 与核心 API——每个派生金额区分完整值、可用行小计�
3817| 3. **类型不可靠行拆股因子传播（G-05，P1）**：统一拆股审计与分配审计对未知行动类型的可能性判断；覆盖已
3818| 4. **公式说明与外围模板（G-06、G-07，P2/P3）**：更正 FIX7_REPORT 零组口径（ordinary=0 与 TOTAL D=0 分列）；删行模板
3819| 
3820| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r8-astra.test.t
3821| 
3822| ## 8. 证据索引
3823| 
3824| 
3825| exec
3826| /bin/bash -lc "cd /tmp/r9.oxJF; python3 - <<'PY'
3827| import json
3828| o=json.load(open('r9.json'))
3829| for k,v in o.items():
3830|  if 'checks' in v:
3831|   c=v['checks'][0];print(k,c['conclusion'][:4],*[i.get('distributionAmount','-') for i in c['interpretations']],c.get('mDistribution','-'))
3832|  elif k=='merged':print(v)
3833|  else:print(k,v['worker']['status'],v['free']['status'],v['free']['hypothesis'])
3834| print(o['otherCash']['findings'][0]);print(o['c2 c?+']['findings'][0]['missingEvidence'])
3835| PY" in /home/hatch/workspace/p048-establishment-r9
3836|  succeeded in 625ms:
3837| c2 g1 CONS 1 2 3 2 0.98
3838| c4 g1 CONF 3 4 5 4 0.98
3839| c2 g3 INDE - - - - 0.98
3840| c2 c3 CONF 5 5 5 5 0.98
3841| c2 CONS 2 2 2 2 0.98
3842| c2 g1u INDE - - - - 0.98
3843| c2u g3 INDE - - - - 0.98
3844| c2s c3 g1 INDE - - - - 0.98
3845| r2s r3 INDE - - - - 0.98
3846| g2s g3 INDE - - - - 0.98
3847| u2s u3 INDE - - - - 0.98
3848| c2s c3 c1u INDE - - - - 0.98
3849| c2 g3 c4u+ INDE - - - - 0.98
3850| c4 g1 c3s+ INDE - - - - 0.98
3851| c4 g1 c3u+ INDE - - - - 0.98
3852| c? g3 INDE - - - - 0.98
3853| c4 c? INDE - - - - 0.98
3854| c4 c2s c? INDE - - - - 0.98
3855| c2 r? INDE 2 2 2 2 0.98
3856| c2 r3 r? INDE 2 2 2 2 0.98
3857| c2 c?+ INDE - - - - 0.98
3858| c2 u? INDE 2 2 2 - 0.98
3859| c2 g? INDE - - - - 0.98
3860| c2 g0u INDE - - - - 0.98
3861| c2 r0u INDE - - - - 0.98
3862| c2 u0u INDE - - - - 0.98
3863| c2 c? INDE - - - - 0.98
3864| c2 g1 c?+ g1+ INDE - - - - 0.98
3865| blank c2u g1u CONS 1 2 3 2 0.98
3866| blank c4u g1u CONF 3 4 5 4 0.98
3867| blank c2u g3u INDE - - - - 0.98
3868| blank c2u c?u INDE - - - - 0.98
3869| blank c2 g1 INDE - - - - 0.98
3870| USD c4 g1 INDE - - - - 0.98
3871| USD c2 g3 INDE - - - - 0.98
3872| USD c4 g1 c3s+ INDE - - - - 0.98
3873| ord c? INDE - - - - 0.98
3874| ord c2 g? INDE 2 - - - 0.98
3875| ord c2s c3 INDE - - - - 0.98
3876| ord c2 g2s INDE - - - - 0.98
3877| type INDE - - - - -
3878| cash INDE - - - - 1.96
3879| roc INDE 2 2 2 2 1.96
3880| unknown INDE 2 2 2 - 1.96
3881| off INDE - - - - -
3882| date INDE - - - - -
3883| symbol INDE - - - - -
3884| other INDE 2 2 2 2 -
3885| otherCash INDE 2 2 2 2 1.96
3886| none INDE - - - - -
3887| multi INDE - - - - -
3888| both INDE - - - - 0.98
3889| blankdrop INDE - - - - 0.98
3890| equal CONSISTENT SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record.
3891| partial INDETERMINATE INDETERMINATE For X on 2026-03-10, the close ratio across the window cannot be judged as split-like because the price currency basis is unproven. The event is reported with no split action record.
3892| conflict INDETERMINATE SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record.
3893| blank CONSISTENT SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record.
3894| {'id': 'F-0001', 'category': 'SPLIT', 'code': 'SPLIT_LIKE_JUMP_NO_RECORD', 'status': 'SUSPECTED_ANOMALY', 'severity': 'MEDIUM', 'symbol': 'X', 'eventDate': '2026-03-10', 'hypothesis': 'X close moved by a split-like ratio of 4 on 2026-03-10 (candidate 4:1, window-median volume ratio 4) with no split action record.', 'supportingEvidence': [{'formulaId': 'SPLIT.HYPOTHESIS.PRICE_RATIO', 'observed': '4', 'expected': '4', 'rowRefs': [{'file': 'prices:prices.csv', 'row': 2}, {'file': 'prices:prices.csv', 'row': 3}, {'file': 'prices:prices.csv', 'row': 4}, {'file': 'prices:prices.csv', 'row': 6}, {'file': 'prices:prices.csv', 'row': 7}, {'file': 'prices:prices.csv', 'row': 8}], 'explanation': 'The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.'}, {'formulaId': 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO', 'observed': '2', 'rowRefs': [{'file': 'prices:prices.csv', 'row': 4}, {'file': 'prices:prices.csv', 'row': 5}], 'explanation': 'Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).'}, {'formulaId': 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO', 'observed': '2', 'rowRefs': [{'file': 'prices:prices.csv', 'row': 5}, {'file': 'prices:prices.csv', 'row': 6}], 'explanation': 'Single-day close ratio into 2026-03-11; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).'}, {'formulaId': 'SPLIT.HYPOTHESIS.VOLUME_RATIO', 'observed': '4', 'expected': '4', 'rowRefs': [{'file': 'prices:prices.csv', 'row': 2}, {'file': 'prices:prices.csv', 'row': 3}, {'file': 'prices:prices.csv', 'row': 4}, {'file': 'prices:prices.csv', 'row': 6}, {'file': 'prices:prices.csv', 'row': 7}, {'file': 'prices:prices.csv', 'row': 8}], 'explanation': 'The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.'}], 'counterEvidence': [{'formulaId': 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'observed': 'no split action record', 'rowRefs': [{'file': 'prices:prices.csv', 'row': 2}, {'file': 'prices:prices.csv', 'row': 3}, {'file': 'prices:prices.csv', 'row': 4}, {'file': 'prices:prices.csv', 'row': 6}, {'file': 'prices:prices.csv', 'row': 7}, {'file': 'prices:prices.csv', 'row': 8}], 'explanation': 'No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.'}], 'alternatives': ['A genuine market price shock can move the price by a split-like ratio.', 'A currency or unit change in the source data can mimic a split ratio.', 'A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.'], 'missingEvidence': ['A corporate action record for the suspected split is missing.']}
3895| {'category': 'DISTRIBUTION', 'status': 'INDETERMINATE', 'severity': 'LOW', 'symbol': 'X', 'eventDate': '2026-03-10', 'hypothesis': 'X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98, distribution multiplier after stripping the in-interval split factor 1.96 (ordinary 2, capital gain 0).', 'supportingEvidence': [{'formulaId': 'DIST.ACTION_RECORD', 'observed': 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', 'rowRefs': [{'file': 'actions:actions.csv', 'row': 2}], 'explanation': 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains. The ordinary amount is derived by subtracting the capital-gain total.'}, {'formulaId': 'DIST.ADJ_FACTOR', 'observed': '0.98', 'rowRefs': [{'file': 'prices:prices.csv', 'row': 2}, {'file': 'prices:prices.csv', 'row': 3}], 'explanation': 'F_prev = AdjClose/Close = 0.98 and F_ex = 1, so m_observed = F_prev/F_ex.'}, {'formulaId': 'DIST.SPLIT_FACTOR_STRIPPED', 'observed': '1.96', 'expected': '0.98', 'rowRefs': [{'file': 'actions:actions.csv', 'row': 7}, {'file': 'prices:prices.csv', 'row': 2}, {'file': 'prices:prices.csv', 'row': 3}], 'explanation': 'Split(s) in the observation interval contribute a factor of 1/2 to m_observed; stripping it gives m_dist = m_observed × 2 = 1.96.'}], 'counterEvidence': [{'formulaId': 'DIST.DROPPED_ACTION', 'observed': 'UNKNOWN_ACTION_TYPE at actions:actions.csv:8', 'rowRefs': [{'file': 'actions:actions.csv', 'row': 8}], 'explanation': '1 dropped action row may fall in the interval (attribution unknown) and was dropped during parsing or validation, so the total distribution amount across the observation interval is unknown and the interval comparison cannot be completed.'}], 'alternatives': ['The provider Adj Close semantics may differ from the declared semantics.', 'A distribution may be misclassified in the source records.', 'Close and Adj Close may come from different data vintages.', 'The ex-date may be misaligned with the price rows.'], 'missingEvidence': ['1 dropped action row may fall in the interval (attribution unknown) and was dropped before the audit (UNKNOWN_ACTION_TYPE); whether the dropped cash-type record reliably dated 2026-03-11 belongs to this symbol is unknown, and records reliably dated 2026-03-11 are not records for 2026-03-10.']}
3896| ['A cash distribution record is missing its cash amount.']
3897| 
3898| exec
3899| /bin/bash -lc "cd /tmp/r9.oxJF; python3 - <<'PY'
3900| import json
3901| o=json.load(open('r9.json'))
3902| for k in ['off','date','other','none','multi','blank c2u g1u','c2 g3 c4u+','c2 c?+','roc']:
3903|  for c in o[k]['checks']:
3904|   print(k,c['exDate'],c.get('mDistribution'),c.get('cumulativeObservedMultiplier'),c['missingEvidence'],[(x['formulaId'],x['observed']) for x in c['supportingEvidence'] if 'JOINT' in x['formulaId']])
3905| for k in ['conflict','partial']:
3906|  print(o[k]['rec']['conclusion'],o[k]['hyp'][0].get('conclusion'),o[k]['worker']['missingEvidence'],o[k]['free']['missingEvidence'])
3907| PY" in /home/hatch/workspace/p048-establishment-r9
3908|  succeeded in 1114ms:
3909| off 2026-03-09 None None ['No price row before the ex-date provides the previous close P_prev.', '1 dropped action row falls in the interval and was dropped before the audit (UNKNOWN_ACTION_TYPE); whether the unknown-type rows (actions:actions.csv:8) involve a cash distribution for 2026-03-09 is unknown.', 'The split factor is unknown: dropped row with unknown type (actions:actions.csv:8) may be split records in the interval.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-09 since the cash and capital-gain totals are unknown because dropped rows may add to the cash and capital-gain totals.'] []
3910| off 2026-03-10 1.96 None ['The distribution inputs and semantics declarations are complete.'] []
3911| date 2026-03-10 None None ['1 dropped action row may fall in the interval (attribution unknown) and was dropped before the audit (UNKNOWN_ACTION_TYPE); whether the unknown-type rows (actions:actions.csv:8) involve a cash distribution for 2026-03-10 is unknown.', 'The split factor is unknown: dropped row with unknown type (actions:actions.csv:8) may be split records in the interval.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash and capital-gain totals are unknown because dropped rows may add to the cash and capital-gain totals.'] []
3912| other 2026-03-10 None None ['1 dropped action row may fall in the interval (attribution unknown) and was dropped before the audit (UNKNOWN_ACTION_TYPE); the dropped row reliably dated 2026-03-11 has unknown type and is not a record for 2026-03-10.', 'The split factor is unknown: dropped row with unknown type (actions:actions.csv:8) may be split records in the interval.'] []
3913| none 2026-03-10 None None ['1 dropped action row falls in the interval and was dropped before the audit (UNKNOWN_ACTION_TYPE); whether the unknown-type rows (actions:actions.csv:8) involve a cash distribution for 2026-03-10 is unknown.', 'The split factor is unknown: dropped row with unknown type (actions:actions.csv:8) may be split records in the interval.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash and capital-gain totals are unknown because dropped rows may add to the cash and capital-gain totals.'] []
3914| multi 2026-03-10 None None ['1 dropped action row falls in the interval and was dropped before the audit (UNKNOWN_ACTION_TYPE); whether the unknown-type rows (actions:actions.csv:8) involve a cash distribution for 2026-03-10 is unknown.', 'The split factor is unknown: dropped row with unknown type (actions:actions.csv:8) may be split records in the interval.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash and capital-gain totals are unknown because dropped rows may add to the cash and capital-gain totals.'] []
3915| blank c2u g1u 2026-03-10 0.98 0.98 ['The distribution inputs and semantics declarations are complete.'] []
3916| c2 g3 c4u+ 2026-03-10 0.98 0.98 ['Currency is not declared for amount row(s) actions:actions.csv:4, so a common pricing basis for the amounts and prices cannot be proven.', 'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.'] [('DIST.INTERVAL_JOINT', '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown')]
3917| c2 g3 c4u+ 2026-03-11 0.98 0.98 ['Currency is not declared for amount row(s) actions:actions.csv:4, so a common pricing basis for the amounts and prices cannot be proven.'] [('DIST.INTERVAL_JOINT', '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown')]
3918| c2 c?+ 2026-03-10 0.98 0.98 ['A cash distribution record is missing its cash amount.'] [('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown')]
3919| c2 c?+ 2026-03-11 0.98 0.98 ['A cash distribution record is missing its cash amount.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-11 since the cash total is unknown because a usable record is missing its cash amount.'] [('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown')]
3920| roc 2026-03-10 1.96 1.96 ['1 dropped action row falls in the interval and was dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-10 are unknown.'] []
3921| INDETERMINATE INDETERMINATE ['1 dropped row falls in the judged window and was dropped before the audit (CURRENCY_CONFLICT). The window price input is incomplete.'] ['A corporate action record for the suspected split is missing.', '1 dropped row falls in the judged window and was dropped before the audit (CURRENCY_CONFLICT). The window price input is incomplete.']
3922| INDETERMINATE INDETERMINATE ['The window price currency basis is unproven for prices:prices.csv:3 (undeclared), so the median close ratio cannot be judged.'] ['A corporate action record for the suspected split is missing.', 'The window price currency basis is unproven for prices:prices.csv:3 (undeclared), so the median close ratio cannot be judged.']
3923| 
3924| exec
3925| /bin/bash -lc "tail -18 /tmp/r9.oxJF/rerun.log; sed -n '267,315p;342,362p' tests/unit/fix8*; grep -n 'row(s)\\|bar(s)' tests/unit/* |grep -Ei 'session|intraday|daily price' |head -12; sed -n '1124,1159p' src/core/distribution-audit.ts; grep -nE 'test\\(|it\\(' tests/unit/repro-r4*|grep -i quote |head; grep -nE '"'^[''^ ]*#|''^-'"' 05_code_review/FIX8_REPORT.md|cut -c1-105|head -22; git status --short" in /home/hatch/workspace/p048-establishment-r9
3926|  succeeded in 1625ms:
3927| 
3928|  RUN  v5.1.2 /tmp/r9.oxJF
3929| 
3930|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 5378ms
3931|    ❯ validateIntradayRows (3)
3932|      × rejects more than 250,000 intraday rows 5183ms
3933|       cash: undefined, gain: 3, semantics: 'ORDINARY_ONLY', missingRow: 2,
3934|       missingType: 'cash_dividend', total: 'cash total', cashText: 'unknown', gainText: '3',
3935|     },
3936|   ] as const)('G-03 reports missing $missingType under $semantics', ({
3937|     cash, gain, semantics, missingRow, missingType, total, cashText, gainText,
3938|   }) => {
3939|     const check = checkFor([action('cash_dividend', cash, 2), action('capital_gain_distribution', gain, 3)], [], semantics);
3940|     const reason = `not computable (missing amount for actions:actions.csv:${missingRow})`;
3941|     expect(check.categoryPresentations).toMatchObject({ cashDividend: cashText, capitalGain: gainText });
3942|     expect(check.ordinaryComputable).toBe(false);
3943|     expect(check.ordinaryAmount.toString()).toBe('0');
3944|     expect(check.ordinaryUncomputableReason).toBe(reason);
3945|     const record = check.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.ACTION_RECORD');
3946|     expect(record?.observed).toContain(`cashDividend=${cashText}, ordinary=${reason}, capitalGain=${gainText},`);
3947|     expect(record?.explanation).toContain(
3948|       `A usable ${missingType} record (actions:actions.csv:${missingRow}) is missing its cash amount, so the ${total} is unknown.`,
3949|     );
3950|     const [finding] = distributionFindingDrafts([check]);
3951|     expect(finding?.hypothesis).toContain(`(ordinary ${reason}, capital gain ${gainText})`);
3952|     expect(check.interpretations.map(({ distributionAmount }) => distributionAmount))
3953|       .toEqual([undefined, undefined, undefined, undefined]);
3954|   });
3955| 
3956|   it.each([
3957|     { extraCash: [], subtotal: '2' },
3958|     { extraCash: [action('cash_dividend', 3, 4, 'USD')], subtotal: 'EUR 2 + USD 3' },
3959|   ])('G-03 qualifies the usable cash subtotal $subtotal when a row has no amount', ({ extraCash, subtotal }) => {
3960|     const check = checkFor([
3961|       action('cash_dividend', 2, 2), action('cash_dividend', undefined, 3, 'GBP'), ...extraCash,
3962|     ]);
3963|     expect(check.categoryPresentations.cashDividend).toBe(`unknown (usable subtotal ${subtotal})`);
3964|     expect(check.ordinaryUncomputableReason).toBe('not computable (missing amount for actions:actions.csv:3)');
3965|   });
3966| 
3967|   it.each([
3968|     { scenario: 'a dropped cash row', cash: 4, dropped: [droppedAction('cash_dividend')] },
3969|     { scenario: 'a negated INCLUDES theory', cash: 2, dropped: [] },
3970|     { scenario: 'a dropped unknown-type row', cash: 4, dropped: [droppedAction()] },
3971|   ])('G-04 withholds all interpretation amounts with $scenario', ({ cash, dropped }) => {
3972|     const check = checkFor([action('cash_dividend', cash, 2), action('capital_gain_distribution', 3, 3)], dropped);
3973|     expect(check.interpretations.map(({ distributionAmount }) => distributionAmount))
3974|       .toEqual([undefined, undefined, undefined, undefined]);
3975|     if (cash === 2) {
3976|       expect(check.counterEvidence.map(({ formulaId }) => formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
3977|     }
3978|   });
3979| 
3980|   it('G-04 retains TOTAL D with only a dropped ROC row', () => {
3981|     const check = checkFor([
3982|       observed: 'unknown',
3983|       explanation: expect.stringContaining('actions:actions.csv:3'),
3984|       rowRefs: expect.arrayContaining([{ file: 'actions:actions.csv', row: 3 }]),
3985|     });
3986|     expect(finding.missingEvidence).toContain(
3987|       'The split factor is unknown: dropped row with unknown type (actions:actions.csv:3) may be split records in the interval.',
3988|     );
3989|   });
3990| 
3991|   it.each([
3992|     { scenario: 'mistyped row outside the interval', dropped: 'X,2026-03-08,mistyped,1,,,EUR', status: 'CONFIRMED_INCONSISTENCY' },
3993|     { scenario: 'reliably cash-typed dropped row', dropped: 'X,2026-03-10,cash_dividend,bad,,,EUR', status: 'INDETERMINATE' },
3994|   ])('G-05 retains a numeric stripped multiplier with a $scenario', async ({ dropped, status }) => {
3995|     const finding = await findingFor(['X,2026-03-10,cash_dividend,2,,,EUR', dropped, SPLIT_ACTION]);
3996|     expect(finding.status).toBe(status);
3997|     expect(evidence(finding, 'DIST.SPLIT_FACTOR_STRIPPED')?.observed).toBe('1.96');
3998|     expect(finding.hypothesis).toContain('after stripping the in-interval split factor 1.96');
3999|     expect(finding.missingEvidence.join(' ')).not.toContain('The split factor is unknown');
4000|   });
4001| 
4002|   it('G-05 breaks the cumulative observed chain across a possible dropped split', () => {
4003| tests/unit/fix4-regressions.test.ts:242:    expect(text).toContain('intraday row(s) for this session date were dropped');
4004|       + 'basis cannot be verified.',
4005|     );
4006|   }
4007|   if (currentGroupProvenNegative) {
4008|     missingEvidence.push(
4009|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
4010|       + 'at least the capital-gain total), or a corrected field-semantics declaration.',
4011|     );
4012|   }
4013|   if (includesCapitalGains && !currentEvent.cashCapGainComplete) {
4014|     const { cashComplete, capGainComplete, cashDroppedUnknown, capGainDroppedUnknown } = currentEvent;
4015|     const bothUnknown = !cashComplete && !capGainComplete;
4016|     const unknownTotals = bothUnknown ? 'the cash and capital-gain totals'
4017|       : !cashComplete ? 'the cash total' : 'the capital-gain total';
4018|     const droppedTotals = cashDroppedUnknown && capGainDroppedUnknown ? 'the cash and capital-gain totals'
4019|       : cashDroppedUnknown ? 'the cash total' : 'the capital-gain total';
4020|     const mixedCauses = bothUnknown && cashDroppedUnknown !== capGainDroppedUnknown;
4021|     const cause = mixedCauses
4022|       ? `. Dropped rows may add to ${droppedTotals}. The ${cashDroppedUnknown ? 'capital-gain' : 'cash'} total `
4023|         + 'is unknown because a usable record is missing its cash amount.'
4024|       : currentEvent.cashCapGainDroppedUnknown
4025|         ? ` because dropped rows may add to ${droppedTotals}.`
4026|         : ' because a usable record is missing its cash amount.';
4027|     missingEvidence.push(
4028|       `Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date ${exDate} `
4029|       + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
4030|     );
4031|   }
4032|   if (hasUnknownDistribution) {
4033|     missingEvidence.push('The type of the unknown cash distribution is undeclared.');
4034|   }
4035|   if (missingEvidence.length === 0) {
4036|     missingEvidence.push('The distribution inputs and semantics declarations are complete.');
4037|   }
4038| 
4039|   return {
4040| tests/unit/repro-r4-astra.test.ts:163:  it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
4041| tests/unit/repro-r4-coordinator.test.ts:304:  it('Q12 swallowed lines with CRLF inside the quote keep physical line numbers', async () => {
4042| tests/unit/repro-r4-coordinator.test.ts:316:  it('Q13 deviation-1 narrowed: early quote makes first record and swallowed tail fully unreliable', async () => {
4043| 1:# P048 ActionAudit T013 fix-8 修复报告
4044| 5:## 1. 分组提交
4045| 14:## 2. 逐条修复说明
4046| 16:### fix8-1（`27794e4`）
4047| 20:- **G-01（P0）**：`subtractionComparable` 改按参与者全集判定——已声明币种 ≤1 且
4048| 21:- **G-02**：类别呈现改按类别自身币种可比性——可比才呈现单一总额；不可�
4049| 22:- **同族（拆股窗口币种基础）**：拆股中位数比值同属跨字段确定性算术。窗
4050| 24:### fix8-2（本 commit）
4051| 26:- **G-03**：类别呈现对缺金额行改 `unknown` / `unknown (usable subtotal X)`（X 为可比时
4052| 27:- **G-04**：`computableKinds` 按解释的真实分量依赖门禁 `distributionAmount`——每种�
4053| 28:- **G-05**：类型不可靠删行（`!reliableActionType`）按拆股侧同一作用域（symbol 未�
4054| 29:- **G-06**：更正 `05_code_review/FIX7_REPORT.md` 两处口径——现金=资本利得时 ordinary=
4055| 30:- **G-07**：分配侧六处删行模板（DROPPED_ACTION / DROPPED_SPLIT_ACTION / DROPPED_PRICE_ROW �
4056| 32:## 3. 回归测试位置与迁移映射
4057| 44:## 4. 断言改写与理由
4058| 48:## 5. 与裁定的偏离与实现细化
4059| 57:## 6. 最终门禁
4060| ?? evidence/review/astra_output_round9.txt
4061| ?? evidence/review/astra_prompt_round9.md
4062| 
4063| exec
4064| /bin/bash -lc "sed -n '725,790p;294,343p' src/core/split-audit.ts; sed -n '168,253p' src/core/evidence.ts; tail -20 /tmp/r9.oxJF/rerun.log; grep -n 'it(' tests/unit/fix4*|grep -Ei 'session|intraday'; grep -n 'currency\\|currencyBasis' docs/DATA_DICTIONARY.md|head; grep -n 'gains\\|TOTAL D' 05_code_review/FIX7_REPORT.md|cut -c1-100" in /home/hatch/workspace/p048-establishment-r9
4065|  succeeded in 916ms:
4066| function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
4067|   // Fix-8 G-07 same-family: the certain-coverage verb agrees with
4068|   // the dropped set's actual count, as in the distribution templates.
4069|   return droppedCoverageText(
4070|     dropped,
4071|     dropped.length === 1 ? 'falls in the judged window' : 'fall in the judged window',
4072|     'may fall in the judged window (attribution unknown)',
4073|   );
4074| }
4075| 
4076| function droppedWindowEvidence(
4077|   dropped: readonly AffectingDroppedRow[], rowRefs: RowRef[], hasMedians: boolean,
4078| ): { evidence: EvidenceItem; missing: string } {
4079|   const prices = dropped.filter(({ entry }) => entry.role === 'prices');
4080|   const actions = dropped.filter(({ entry }) => entry.role === 'actions');
4081|   const single = dropped.length === 1;
4082|   const coverage = `${dropped.length} dropped ${single ? 'row' : 'rows'} ${windowCoverageText(dropped)}`;
4083|   const explanation: string[] = [`${coverage}.`];
4084|   const missing: string[] = [
4085|     `${coverage} and ${single ? 'was' : 'were'} dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}).`,
4086|   ];
4087|   if (prices.length > 0) {
4088|     const certain = prices.some((row) => row.certain);
4089|     const priceInput = certain ? 'The window price input is incomplete.' : 'The window price input may be incomplete.';
4090|     explanation.push(hasMedians
4091|       ? certain
4092|         ? 'The dropped price input means the window medians were computed from incomplete input.'
4093|         : 'The dropped price input means the window medians may rest on incomplete input.'
4094|       : priceInput);
4095|     missing.push(priceInput);
4096|   }
4097|   if (actions.length > 0) {
4098|     const actionInput = actions.some((row) => row.certain)
4099|       ? 'The corporate-action input for the window is incomplete.'
4100|       : 'The corporate-action input for the window may be incomplete.';
4101|     explanation.push(actionInput);
4102|     missing.push(actionInput);
4103|   }
4104|   return {
4105|     evidence: {
4106|       formulaId: 'SPLIT.DROPPED_ROWS',
4107|       observed: droppedEvidenceText(dropped),
4108|       rowRefs,
4109|       explanation: explanation.join(' '),
4110|     },
4111|     missing: missing.join(' '),
4112|   };
4113| }
4114| 
4115| function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
4116|   splitExDates: readonly string[],
4117|   config: AuditConfig,
4118|   droppedPrices: readonly DroppedRow[] = [],
4119|   droppedActions: readonly DroppedRow[] = [],
4120| ): SplitHypothesis | undefined {
4121|   const previous = rows[anchor.index - 1]!;
4122|   const current = rows[anchor.index]!;
4123|   const record = anchor.record!;
4124|   let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
4125|   // Neighboring recorded splits bound the window as well (R-01).
4126|   const position = splitExDates.indexOf(record.exDate);
4127|   const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
4128|   const nextExDate = position >= 0 && position < splitExDates.length - 1
4129|     ? splitExDates[position + 1]
4130|     : undefined;
4131|   if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
4132|   if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
4133| 
4134|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
4135|   const postMedianClose = medianDecimal(post.map((row) => row.close));
4136|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
4137|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
4138|   if (priceRatio === undefined) return undefined;
4139| 
4140|   const windowCandidate = selectSplitCandidate(priceRatio);
4141|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
4142|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
4143|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
4144|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
4145|     : undefined;
4146|   const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
4147|   const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
4148| 
4149|   const check = checkSplitWindow(
4150|     { pre, post }, record, config,
4151|     affectingDroppedRows(
4152|       current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
4153|     ),
4154|   );
4155|   return {
4156|     symbol: current.symbol,
4157|     eventDate: record.exDate,
4158|     declaredExDate: record.exDate,
4159|     firstObservedDate: current.date,
4160|     fromDate: previous.date,
4161|     candidate: check.factor,
4162|     windowCandidate,
4163|     singleDayRatio: anchor.singleDayRatio,
4164|     singleDayRatios: [anchor.singleDayRatio],
4165|     priceRatio,
4166|     priceCurrencyBasisProven: check.priceCurrencyBasisProven,
4167|     volumeRatio,
4168|     volumeSupport,
4169|     hasActionRecord: true,
4170|     recordExistence: 'usable',
4171|     actionRef: check.actionRef,
4172|     preRowRefs: pre.map(rowRef),
4173|     postRowRefs: post.map(rowRef),
4174|     droppedRowRefs: check.droppedRowRefs,
4175|     conclusion: check.conclusion,
4176|     supportingEvidence: check.supportingEvidence,
4177|     counterEvidence: check.counterEvidence,
4178|     alternatives: [...new Set([...check.alternatives, ...HYPOTHESIS_ALTERNATIVES])],
4179|     missingEvidence: check.missingEvidence,
4180|   };
4181| }
4182| ): FindingDraft[] {
4183|   const drafts: FindingDraft[] = [];
4184|   const anchoredRefs = new Set<string>();
4185| 
4186|   for (const hypothesis of hypotheses) {
4187|     if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
4188|     const key = refKey(hypothesis.actionRef);
4189|     if (anchoredRefs.has(key)) continue;
4190|     anchoredRefs.add(key);
4191|     const fallbackRefs = [hypothesis.actionRef];
4192|     drafts.push({
4193|       category: 'SPLIT',
4194|       code: splitCode(hypothesis.conclusion),
4195|       status: hypothesis.conclusion,
4196|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
4197|       symbol: hypothesis.symbol,
4198|       eventDate: hypothesis.eventDate,
4199|       hypothesis: splitRecordHypothesisText(hypothesis),
4200|       supportingEvidence: ensureEvidence(
4201|         hypothesis.supportingEvidence, fallbackRefs,
4202|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
4203|       ),
4204|       counterEvidence: ensureEvidence(
4205|         hypothesis.counterEvidence, fallbackRefs,
4206|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
4207|       ),
4208|       alternatives: ensureStrings(
4209|         hypothesis.alternatives,
4210|         'Market price movement during the window can affect the median ratios.',
4211|       ),
4212|       missingEvidence: ensureStrings(
4213|         hypothesis.missingEvidence,
4214|         'The window and basis declarations are complete.',
4215|       ),
4216|     });
4217|   }
4218| 
4219|   for (const check of checks) {
4220|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
4221|     const fallbackRefs = [check.actionRef];
4222|     drafts.push({
4223|       category: 'SPLIT',
4224|       code: splitCode(check.conclusion),
4225|       status: check.conclusion,
4226|       severity: severityForStatus(check.conclusion, 'SPLIT'),
4227|       symbol: check.symbol,
4228|       eventDate: check.exDate,
4229|       hypothesis: splitCheckHypothesisText(check),
4230|       supportingEvidence: ensureEvidence(
4231|         check.supportingEvidence, fallbackRefs,
4232|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
4233|       ),
4234|       counterEvidence: ensureEvidence(
4235|         check.counterEvidence, fallbackRefs,
4236|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
4237|       ),
4238|       alternatives: ensureStrings(
4239|         check.alternatives,
4240|         'Market price movement during the window can affect the median ratios.',
4241|       ),
4242|       missingEvidence: ensureStrings(
4243|         check.missingEvidence,
4244|         'The window and basis declarations are complete.',
4245|       ),
4246|     });
4247|   }
4248| 
4249|   for (const hypothesis of hypotheses) {
4250|     if (hypothesis.hasActionRecord) continue;
4251|     const fallbackRefs = [...hypothesis.preRowRefs, ...hypothesis.postRowRefs];
4252|     drafts.push({
4253|       category: 'SPLIT',
4254|       code: hypothesis.priceCurrencyBasisProven ? SPLIT_LIKE_JUMP_NO_RECORD : undefined,
4255|       status: hypothesis.conclusion,
4256|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
4257|       symbol: hypothesis.symbol,
4258|       eventDate: hypothesis.eventDate,
4259|       hypothesis: splitNoRecordHypothesisText(hypothesis),
4260|       supportingEvidence: ensureEvidence(
4261|         hypothesis.supportingEvidence, fallbackRefs,
4262|         'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
4263|       ),
4264|       counterEvidence: ensureEvidence(
4265|         hypothesis.counterEvidence, fallbackRefs,
4266|         'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
4267|       ),
4268| 
4269|  RUN  v5.1.2 /tmp/r9.oxJF
4270| 
4271|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 5378ms
4272|    ❯ validateIntradayRows (3)
4273|      × rejects more than 250,000 intraday rows 5183ms
4274| 222:  it('session evidence states certain and possible rows separately', async () => {
4275| 125:| `currency` | `string` | No | `currency` | Source currency for the price values. |
4276| 139:| `currency` | `string` | No | `currency` | Source currency of the cash amount. |
4277| 148:Currency is optional on each price and action row. A blank currency never inherits a declaration from another row. For a distribution interval, the comparison universe consists of every usable distribution row with a cash amount and the available previous and ex-date price rows. An absent distribution category contributes zero and adds no participant.
4278| 152:| All undeclared throughout the comparison universe | The audit assumes a common undeclared currency basis and allows deterministic calculations. |
4279| 154:| One consistent currency declared on every participant | The formula has a proven currency basis. |
4280| 155:| More than one declared currency | The basis is unproven because the currencies conflict. Affected comparisons are `INDETERMINATE`. |
4281| 157:Subtraction and definite category totals require a proven basis for their own amount rows. The audit reports per-currency subtotals, including an undeclared group when applicable, when a category's amounts cannot be combined. A within-amount comparison can use a proven basis even if the prices use a different currency.
4282| 159:Once any row in the distribution universe declares a currency, amount-to-price comparisons require every amount and every available endpoint price to declare the same currency. Theoretical distribution multipliers and conclusions that depend on those comparisons require this proven basis. Split window price ratios require a proven basis across all price rows used before and after the event.
4283| 269:**Validation status grading (T013 R-14, completed by fix-2 N-06).** A validation `WARNING` becomes `SUSPECTED_ANOMALY` (severity `LOW`). A validation `ERROR` becomes `CONFIRMED_INCONSISTENCY` only for deterministic data contradictions — parsed values that violate a formula or domain rule on their face (negative volume, non-positive price, OHLC relations, duplicate keys, cash amount ≤ 0, split direction/ratio contradictions, currency conflicts). Parse failures — `INVALID_NUMBER` and every other unparseable value (bad date or timestamp formats, ragged rows, malformed CSV) — and input insufficiency (missing, oversized, or structurally ambiguous input) become `INDETERMINATE`, because they confirm nothing about the audited values. Every code emitted by `src/io/csv.ts` and `src/core/validate.ts` is classified in exactly one set in `src/core/evidence.ts` (`CONFIRMED_VALIDATION_CODES` / `INDETERMINATE_VALIDATION_CODES` / `WARNING_VALIDATION_CODES`); a unit test enumerates the emitted codes and fails on any unclassified code, and an unlisted code defaults to `INDETERMINATE` at runtime.
4284| 20:- **H-02 被否定理论**：INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+�
4285| 40:| 新增 | `tests/unit/fix7-regressions.test.ts` | 17 项：fix7-1 九项（单组跨币种无矛
4286| 44:更正（见 [R8 复审报告](REVIEW_REPORT_R8.md) §5.6 G-06）：原报告混淆了普通股�
4287| 
4288| exec
4289| /bin/bash -lc "grep -A27 'function droppedCoverageText' src/core/*.ts; sed -n '221,247p' tests/unit/fix4*; sed -n '390,409p' src/core/distribution-audit.ts; tail -16 /tmp/r9.oxJF/rerun.log; git diff 27794e4"'^ c71886c -- 05_code_review/FIX7_REPORT.md|grep '"'"'^+'"'|cut -c1-120; grep -nEi 'roc.only|pure ROC|zero' tests/unit/fix7*; grep -n 'counts\\|row(s)\\|bar(s)' src/core/session-audit.ts" in /home/hatch/workspace/p048-establishment-r9
4290|  succeeded in 1988ms:
4291| src/core/types.ts:export function droppedCoverageText(
4292| src/core/types.ts-  dropped: readonly AffectingDroppedRow[],
4293| src/core/types.ts-  certainPhrase: string,
4294| src/core/types.ts-  possiblePhrase: string,
4295| src/core/types.ts-): string {
4296| src/core/types.ts-  const certain = dropped.filter(({ certain: isCertain }) => isCertain);
4297| src/core/types.ts-  const possible = dropped.filter(({ certain: isCertain }) => !isCertain);
4298| src/core/types.ts-  const rowList = (rows: readonly AffectingDroppedRow[]): string =>
4299| src/core/types.ts-    rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
4300| src/core/types.ts-  if (possible.length === 0) return certainPhrase;
4301| src/core/types.ts-  if (certain.length === 0) return possiblePhrase;
4302| src/core/types.ts-  return `${certainPhrase} (${rowList(certain)}) and ${possiblePhrase} (${rowList(possible)})`;
4303| src/core/types.ts-}
4304| src/core/types.ts-
4305| src/core/types.ts-export interface ValidationIssue {
4306| src/core/types.ts-  code: string;
4307| src/core/types.ts-  severity: 'ERROR' | 'WARNING';
4308| src/core/types.ts-  message: string;
4309| src/core/types.ts-  file?: string;
4310| src/core/types.ts-  row?: number;
4311| src/core/types.ts-  field?: string;
4312| src/core/types.ts-}
4313| src/core/types.ts-
4314| src/core/types.ts-export interface FileParseResult<T> {
4315| src/core/types.ts-  role: FileRole;
4316| src/core/types.ts-  fileName: string;
4317| src/core/types.ts-  rows: T[];
4318| src/core/types.ts-  issues: ValidationIssue[];
4319| 
4320|   it('session evidence states certain and possible rows separately', async () => {
4321|     const report = await runWorker('fix4-k05-session', [
4322|       {
4323|         role: 'prices', fileName: 'prices.csv',
4324|         text: [PRICE_HEADER,
4325|           'X,2026-03-10,50,50,50,50,50,2',
4326|           'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
4327|       },
4328|       {
4329|         role: 'intraday', fileName: 'intraday.csv',
4330|         text: [INTRA_HEADER,
4331|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
4332|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,abc', // certain X drop
4333|           '"W"z,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2', // possible drop
4334|         ].join('\n'),
4335|       },
4336|     ]);
4337|     const session = byCategory(report, 'SESSION', 'X')[0]!;
4338|     expect(session.status).toBe('INDETERMINATE');
4339|     const text = JSON.stringify(session);
4340|     expect(text).toContain('intraday row(s) for this session date were dropped');
4341|     expect(text).toContain('may belong to this session date');
4342|   });
4343| });
4344| 
4345| describe('fix4-2 K-06 enum-invalid action_type', () => {
4346|  * K-05: certain attribution "falls in the interval"; coverage
4347|  * resting on an unreliable field "may fall in the interval
4348|  * (attribution unknown)"; a mixed set states both, each tied to
4349|  * its rows.
4350|  */
4351| function intervalCoverageText(dropped: readonly AffectingDroppedRow[], noun: string): string {
4352|   const count = dropped.length;
4353|   const certain = dropped.filter((row) => row.certain).length;
4354|   const mixed = certain > 0 && certain < count;
4355|   const certainCount = mixed ? certain : count;
4356|   const coverage = droppedCoverageText(
4357|     dropped,
4358|     `${mixed ? `${certainCount} ` : ''}${certainCount === 1 ? 'falls' : 'fall'} in the interval`,
4359|     `${mixed ? `${count - certain} ` : ''}may fall in the interval (attribution unknown)`,
4360|   );
4361|   const subject = `${count} dropped ${noun}${count === 1 ? '' : 's'}`;
4362|   return `${subject}${mixed ? ` (${coverage})` : ` ${coverage} and`} ${count === 1 ? 'was' : 'were'} dropped`;
4363| }
4364| 
4365| function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
4366| 
4367|  RUN  v5.1.2 /tmp/r9.oxJF
4368| 
4369|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 5378ms
4370|    ❯ validateIntradayRows (3)
4371|      × rejects more than 250,000 intraday rows 5183ms
4372| +++ b/05_code_review/FIX7_REPORT.md
4373| +- **H-02 被否定理论**：INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整�
4374| +| 新增 | `tests/unit/fix7-regressions.test.ts` | 17 项：fix7-1 九项（单组跨币种无矛盾/无数值普通金
4375| +更正（见 [R8 复审报告](REVIEW_REPORT_R8.md) §5.6 G-06）：原报告混淆了普通股息为零和 TOTAL D 为
4376| +
4377| 92:  it('retains a genuine zero and compares the single product for a complete joint interval', async () => {
4378| 93:    const [finding] = await runWorker('fix7-joint-zero', [
4379| 343:      observed: `${unknownBars.length} bar(s) labelled unknown`,
4380| 358:          (rows) => `${rows.length} intraday row(s) for this session date were dropped during parsing or `
4381| 360:          (rows) => `${rows.length} dropped intraday row(s) may belong to this session date `
4382| 374:          (rows) => `${rows.length} daily price row(s) for this session date were dropped during `
4383| 376:          (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
4384| 436:        (rows) => `${rows.length} daily price row(s) for this session date were dropped before `
4385| 438:        (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
4386| 450:      `${unknownBars.length} bar(s) carry the unknown session label; `
4387| 458:        (rows) => `${rows.length} intraday row(s) for this session date were dropped before the audit `
4388| 460:        (rows) => `${rows.length} dropped intraday row(s) may belong to this session date `
4389| 
4390| exec
4391| /bin/bash -lc 'cd /tmp/r9.oxJF; tail -18 rerun.log; node_modules/.bin/vitest run tests/unit/validate.test.ts > valid.log 2>&1; tail valid.log' in /home/hatch/workspace/p048-establishment-r9
4392| exec
4393| /bin/bash -lc "sed -n '209,250p;906,925p;989,1037p' src/core/distribution-audit.ts; sed -n '166,221p' src/core/evidence.ts; tail -15 /tmp/r9.oxJF/rerun.log; tail -10 /tmp/r9.oxJF/valid.log; sed -n '114,140p' tests/unit/repro-r8-astra*; grep -nE 'it\\(|test\\(' tests/unit/audit.test.ts|tail -12" in /home/hatch/workspace/p048-establishment-r9
4394|  succeeded in 664ms:
4395|   prevClose: Decimal | undefined,
4396|   mObserved: Decimal | undefined,
4397|   computableKinds: ReadonlySet<DistributionInterpretationKind>,
4398|   theoryComputable: boolean,
4399| ): DistributionInterpretation[] {
4400|   const interpretations = INTERPRETATION_KINDS.map((kind) => {
4401|     const interpretation: DistributionInterpretation = {
4402|       kind,
4403|       matches: false,
4404|     };
4405|     if (!computableKinds.has(kind)) return interpretation;
4406|     interpretation.distributionAmount = sumDecimals(events.map((event) => kindAmount(kind, event)));
4407|     // Fix-2 N-07: a missing amount (or another theory-breaking input)
4408|     // leaves the theoretical multiplier undefined so the cumulative
4409|     // theoretical chain breaks instead of continuing as if the unknown
4410|     // amount were 0.
4411|     if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
4412|       let product = new Decimal(1);
4413|       for (const event of events) {
4414|         product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
4415|       }
4416|       interpretation.theoreticalMultiplier = product;
4417|     }
4418|     if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
4419|       interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
4420|     }
4421|     return interpretation;
4422|   });
4423| 
4424|   // Matching is pure tolerance: an interpretation whose relative residual is
4425|   // within the distribution tolerance is supported by the observation. Rival
4426|   // interpretations may match at once when a capital gain is tiny; the
4427|   // conclusion logic, not the match flag, decides which supported
4428|   // interpretation governs the verdict (TOTAL matching always wins).
4429|   for (const interpretation of interpretations) {
4430|     const { theoreticalMultiplier } = interpretation;
4431|     if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
4432|     interpretation.matches = withinRelativeTolerance(
4433|       mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
4434|     );
4435|   }
4436|   return interpretations;
4437|           : ''),
4438|     });
4439|   }
4440|   // Match and mismatch evidence require a theoretical multiplier, which
4441|   // already requires a proven amount-to-price basis.
4442|   for (const interpretation of interpretations) {
4443|     if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined
4444|       || interpretation.distributionAmount === undefined) continue;
4445|     supportingEvidence.push({
4446|       formulaId: 'DIST.MULTIPLIER_MATCH',
4447|       observed: decimalToString(mDistribution!),
4448|       expected: decimalToString(interpretation.theoreticalMultiplier),
4449|       rowRefs: evidenceRefs,
4450|       explanation:
4451|         `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
4452|         + (joint
4453|           ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
4454|           : `interpretation (1 - D/P_prev with D = ${decimalToString(interpretation.distributionAmount)}).`),
4455|     });
4456|   }
4457|   }
4458|   for (const interpretation of interpretations) {
4459|     if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
4460|     if (mDistribution === undefined) continue;
4461|     counterEvidence.push({
4462|       formulaId: 'DIST.MULTIPLIER_MISMATCH',
4463|       observed: decimalToString(mDistribution),
4464|       expected: decimalToString(interpretation.theoreticalMultiplier),
4465|       rowRefs: evidenceRefs,
4466|       explanation:
4467|         `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
4468|         + `interpretation (residual ${decimalToString(interpretation.residual ?? new Decimal(0))}).`,
4469|     });
4470|   }
4471|   if (code === 'CAPITAL_GAIN_DOUBLE_COUNT') {
4472|     counterEvidence.push({
4473|       formulaId: 'DIST.DOUBLE_COUNT',
4474|       observed: decimalToString(mDistribution!),
4475|       expected: decimalToString(
4476|         interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
4477|       ),
4478|       rowRefs: evidenceRefs,
4479|       explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
4480|         ? 'The observed multiplier matches the double-count interpretation: the '
4481|           + 'Dividends field already includes the capital-gain distribution, and '
4482|           + 'the separately listed capital gain appears to have been added again, '
4483|           + 'counting it twice.'
4484|         : 'The observed multiplier matches the double-count interpretation: the '
4485|           + 'capital-gain distribution appears to be counted twice in the '
4486|           + 'adjustment.',
4487|     });
4488|   }
4489|   if (code === 'CAPITAL_GAIN_NOT_ADJUSTED') {
4490|     counterEvidence.push({
4491|       formulaId: 'DIST.CAPITAL_GAIN_NOT_ADJUSTED',
4492|       observed: decimalToString(mDistribution!),
4493|       expected: decimalToString(
4494|         interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
4495|       ),
4496|       rowRefs: evidenceRefs,
4497|       explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
4498|         ? 'The observed multiplier matches the ordinary-only interpretation even '
4499|           + 'though the Dividends field includes capital gains: the capital-gain '
4500|           + 'distribution is not reflected in the adjustment factor.'
4501|         : 'The observed multiplier matches the ordinary-only interpretation: the '
4502|           + 'adjustment reflects the ordinary dividend only, so the capital-gain '
4503|           + 'distribution is not reflected in the adjustment factor.',
4504|     });
4505|   }
4506|   hypotheses: readonly SplitHypothesis[],
4507|   checks: readonly SplitEventCheck[],
4508| ): FindingDraft[] {
4509|   const drafts: FindingDraft[] = [];
4510|   const anchoredRefs = new Set<string>();
4511| 
4512|   for (const hypothesis of hypotheses) {
4513|     if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
4514|     const key = refKey(hypothesis.actionRef);
4515|     if (anchoredRefs.has(key)) continue;
4516|     anchoredRefs.add(key);
4517|     const fallbackRefs = [hypothesis.actionRef];
4518|     drafts.push({
4519|       category: 'SPLIT',
4520|       code: splitCode(hypothesis.conclusion),
4521|       status: hypothesis.conclusion,
4522|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
4523|       symbol: hypothesis.symbol,
4524|       eventDate: hypothesis.eventDate,
4525|       hypothesis: splitRecordHypothesisText(hypothesis),
4526|       supportingEvidence: ensureEvidence(
4527|         hypothesis.supportingEvidence, fallbackRefs,
4528|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
4529|       ),
4530|       counterEvidence: ensureEvidence(
4531|         hypothesis.counterEvidence, fallbackRefs,
4532|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
4533|       ),
4534|       alternatives: ensureStrings(
4535|         hypothesis.alternatives,
4536|         'Market price movement during the window can affect the median ratios.',
4537|       ),
4538|       missingEvidence: ensureStrings(
4539|         hypothesis.missingEvidence,
4540|         'The window and basis declarations are complete.',
4541|       ),
4542|     });
4543|   }
4544| 
4545|   for (const check of checks) {
4546|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
4547|     const fallbackRefs = [check.actionRef];
4548|     drafts.push({
4549|       category: 'SPLIT',
4550|       code: splitCode(check.conclusion),
4551|       status: check.conclusion,
4552|       severity: severityForStatus(check.conclusion, 'SPLIT'),
4553|       symbol: check.symbol,
4554|       eventDate: check.exDate,
4555|       hypothesis: splitCheckHypothesisText(check),
4556|       supportingEvidence: ensureEvidence(
4557|         check.supportingEvidence, fallbackRefs,
4558|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
4559|       ),
4560|       counterEvidence: ensureEvidence(
4561|         check.counterEvidence, fallbackRefs,
4562| 
4563|  RUN  v5.1.2 /tmp/r9.oxJF
4564| 
4565|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 5378ms
4566|    ❯ validateIntradayRows (3)
4567|      × rejects more than 250,000 intraday rows 5183ms
4568|   });
4569| });
4570| 
4571| describe('R8 Astra G-02 category totals summed across currencies', () => {
4572|   it('USD 2 + EUR 3 cash is not presented as a single definite total 5', async () => {
4573|     const report = await runWorker('r8-g02a', [
4574|       { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
4575|       {
4576|         role: 'actions', fileName: 'actions.csv',
4577|         text: [ACTION_HEADER,
4578|           'X,2026-03-10,cash_dividend,2,,,USD',
4579|           'X,2026-03-10,cash_dividend,3,,,EUR',
4580|           'X,2026-03-10,capital_gain_distribution,1,,,USD'].join('\n'),
4581|       },
4582|     ], INCLUDES);
4583|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
4584|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
4585|     expect(record.observed).not.toContain('cashDividend=5');
4586|   });
4587| 
4588|   it('USD 2 + EUR 3 ROC is not presented as a single definite total 5', async () => {
4589|     const report = await runWorker('r8-g02b', [
4590|       { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
4591|       {
4592|         role: 'actions', fileName: 'actions.csv',
4593|         text: [ACTION_HEADER,
4594|           'X,2026-03-10,cash_dividend,1,,,USD',
4595| 198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
4596| 204:  it('changing createdAt changes only the created_at line', async () => {
4597| 206:    const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
4598| 208:      runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
4599| 209:    ).split('\n');
4600| 216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
4601| 224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
4602| 233:  it('maps ERROR and WARNING issues to findings anchored on real rows', async () => {
4603| 251:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
4604| 273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
4605| 278:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
4606| 286:  it('severity mapping follows the four-state rule with the validation WARNING exception', () => {
4607| 
4608| ERROR: Your workspace is out of credits. Ask your workspace owner to refill in order to continue.
4609| ERROR: Your workspace is out of credits. Ask your workspace owner to refill in order to continue.
4610| tokens used
4611| 105,324
````

## evidence/review/astra_probe_round9.test.ts (part 1/2)
SHA-256: ceca6efb2118be598bb76baa7b48739ecc9741eed731a5c645286da26c120e7a
Bytes: 7109
Lines: 135
Part: 1/2, lines 1-72

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0004| import { distributionFindingDrafts } from '../../src/core/evidence';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditFinding, type CorporateAction,
0007|   type DroppedRow, type PriceRow,
0008| } from '../../src/core/types';
0009| import { handleAuditRequest } from '../../src/worker/audit.worker';
0010| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0011| 
0012| const CONFIG: AuditConfig = {
0013|   ...DEFAULT_AUDIT_CONFIG,
0014|   priceBasis: 'UNADJUSTED',
0015|   volumeBasis: 'UNADJUSTED',
0016|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0017|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0018| };
0019| 
0020| const EVENT_DATE = '2026-03-10';
0021| const SPLIT_ACTION = 'X,2026-03-10,stock_split,,2,1,';
0022| 
0023| function distributionPrices(previousCurrency = 'EUR', exCurrency = previousCurrency): string[] {
0024|   return [
0025|     `X,2026-03-09,100,100,100,100,98,1,${previousCurrency}`,
0026|     `X,2026-03-13,100,100,100,100,100,1,${exCurrency}`,
0027|   ];
0028| }
0029| 
0030| function splitPrices(currencies: string[]): string[] {
0031|   return ['2026-03-05', '2026-03-06', '2026-03-09', EVENT_DATE, '2026-03-11', '2026-03-12']
0032|     .map((date, index) => {
0033|       const close = index < 3 ? 100 : 50;
0034|       return `X,${date},${close},${close},${close},${close},${close},${index < 3 ? 1 : 2},${currencies[index] ?? ''}`;
0035|     });
0036| }
0037| 
0038| async function findingFor(
0039|   actions: string[], prices = distributionPrices(),
0040|   category: AuditFinding['category'] = 'DISTRIBUTION',
0041|   dividendsFieldSemantics = CONFIG.dividendsFieldSemantics,
0042| ): Promise<AuditFinding> {
0043|   const encoder = new TextEncoder();
0044|   const request: WorkerRequest = {
0045|     type: 'AUDIT',
0046|     requestId: 'fix8-currency',
0047|     config: { ...CONFIG, dividendsFieldSemantics },
0048|     files: [
0049|       {
0050|         role: 'prices', fileName: 'prices.csv',
0051|         bytes: encoder.encode([
0052|           'symbol,date,open,high,low,close,adj_close,volume,currency', ...prices,
0053|         ].join('\n')).buffer,
0054|       },
0055|       {
0056|         role: 'actions', fileName: 'actions.csv',
0057|         bytes: encoder.encode([
0058|           'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions,
0059|         ].join('\n')).buffer,
0060|       },
0061|     ],
0062|   };
0063|   const responses: WorkerResponse[] = [];
0064|   await handleAuditRequest(request, (response) => responses.push(response));
0065|   const result = responses.find((response) => response.type === 'RESULT');
0066|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0067|   const findings = result.report.findings.filter((finding) =>
0068|     finding.category === category && finding.symbol === 'X' && finding.eventDate === EVENT_DATE);
0069|   expect(findings).toHaveLength(1);
0070|   return findings[0]!;
0071| }
0072| 
````

