## evidence/review/astra_output_round6.txt (part 3/5)
SHA-256: 92ee87b5161d39af104438f38af14aae89161abdfe1714b57ca60e26492fa719
Bytes: 413448
Lines: 6320
Part: 3/5, lines 2145-3885

````text
2145|       const anchor = anchors[position]!;
2146|       if (anchor.record !== undefined) {
2147|         flushCluster(anchor.index);
2148|         const hypothesis = buildRecordedHypothesis(
2149|           rows,
2150|           anchor,
2151|           position > 0 ? anchors[position - 1]!.index : undefined,
2152|           position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
2153|           splitExDates,
2154|           config,
2155|           droppedPrices,
2156|           droppedActions,
2157|         );
2158|         if (hypothesis !== undefined) hypotheses.push(hypothesis);
2159|         continue;
2160|       }
2161|       const lastInCluster = cluster[cluster.length - 1];
2162|       if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
2163|         flushCluster(anchor.index);
2164|       }
2165|       cluster.push(anchor);
2166|     }
2167|     flushCluster(undefined);
2168|   }
2169|   return hypotheses;
2170| }
2171| 
2172| exec
2173| /bin/bash -lc "sed -n '600,656p;731,765p' src/core/split-audit.ts; sed -n '156,195p;214,254p' src/core/evidence.ts; sed -n '163,211p' src/io/export.ts; cat /tmp/unit2|tail; rg -n 'maxSymbols|MAX_FILE' src/core/types.ts; rg -n 'early|quote|symbol|250' tests/unit/{fix4-regressions,validate}.test.ts|grep 'it('; rg -n '50[0_]|plant|split' scripts/*perf*; sed -n '612,634p' evidence/review/astra_final_round5.md; git status --short" in /home/hatch/workspace/p048-establishment-r6
2174|  succeeded in 301ms:
2175| ): VolumeSupport {
2176|   if (volumeRatio === undefined) return 'MISSING';
2177|   if (config.volumeBasis === 'UNKNOWN') return 'UNDECLARED_BASIS';
2178|   const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
2179|   return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
2180|     ? 'SUPPORTS'
2181|     : 'CONTRADICTS';
2182| }
2183| 
2184| interface JumpAnchor {
2185|   /** Index of the first post-jump row. */
2186|   index: number;
2187|   singleDayRatio: Decimal;
2188|   record?: ValidSplitAction;
2189| }
2190| 
2191| function findAnchors(
2192|   rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
2193| ): JumpAnchor[] {
2194|   const anchors: JumpAnchor[] = [];
2195|   for (let index = 1; index < rows.length; index += 1) {
2196|     const previous = rows[index - 1]!;
2197|     const current = rows[index]!;
2198|     if (previous.close.lte(0) || current.close.lte(0)) continue;
2199|     const singleDayRatio = previous.close.div(current.close);
2200|     // Anchor on an actual overnight jump; the window median below does the scoring.
2201|     if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
2202|     const record = actions
2203|       .filter(isValidSplitAction)
2204|       .filter((action) =>
2205|         action.symbol === current.symbol
2206|         && action.exDate > previous.date
2207|         && action.exDate <= current.date)
2208|       .sort((a, b) => a.sourceRow - b.sourceRow)[0];
2209|     anchors.push({ index, singleDayRatio, record });
2210|   }
2211|   return anchors;
2212| }
2213| 
2214| /**
2215|  * Window rows for an anchor span [firstIndex, lastIndex], isolated from
2216|  * neighboring anchors (R-01): the pre window starts no earlier than the
2217|  * previous anchor's first post-jump row, and the post window ends before
2218|  * the next anchor's first post-jump row.
2219|  */
2220| function anchorWindows(
2221|   rows: PriceRow[],
2222|   firstIndex: number,
2223|   lastIndex: number,
2224|   prevAnchorIndex: number | undefined,
2225|   nextAnchorIndex: number | undefined,
2226| ): { pre: PriceRow[]; post: PriceRow[] } {
2227|   const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
2228|   const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
2229|   return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
2230| }
2231| 
2232|   prevAnchorIndex: number | undefined,
2233|   nextAnchorIndex: number | undefined,
2234|   config: AuditConfig,
2235|   droppedPrices: readonly DroppedRow[] = [],
2236|   droppedActions: readonly DroppedRow[] = [],
2237|   actionsUnavailableCode?: string,
2238|   actionsNotProvided = false,
2239| ): SplitHypothesis | undefined {
2240|   const first = cluster[0]!;
2241|   const last = cluster[cluster.length - 1]!;
2242|   const previous = rows[first.index - 1]!;
2243|   const current = rows[first.index]!;
2244|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
2245| 
2246|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
2247|   const postMedianClose = medianDecimal(post.map((row) => row.close));
2248|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
2249|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
2250|   if (priceRatio === undefined) return undefined;
2251| 
2252|   const windowCandidate = selectSplitCandidate(priceRatio);
2253|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
2254|     return undefined;
2255|   }
2256|   // The anchoring jump itself must sit closer to the candidate than to no
2257|   // jump. For a merged cluster the relevant jump is the combined overnight
2258|   // move (product of the single-day ratios): one leg of a two-day move can
2259|   // sit marginally closer to no-jump while the combined move is split-like.
2260|   const combinedJump = cluster.reduce(
2261|     (product, anchor) => product.mul(anchor.singleDayRatio),
2262|     new Decimal(1),
2263|   );
2264|   if (
2265|     logResidual(combinedJump, windowCandidate.factor.ratio)
2266|       .gt(logResidual(combinedJump, new Decimal(1)))
2267| ): FindingDraft[] {
2268|   const drafts: FindingDraft[] = [];
2269|   const anchoredRefs = new Set<string>();
2270| 
2271|   for (const hypothesis of hypotheses) {
2272|     if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
2273|     const key = refKey(hypothesis.actionRef);
2274|     if (anchoredRefs.has(key)) continue;
2275|     anchoredRefs.add(key);
2276|     const fallbackRefs = [hypothesis.actionRef];
2277|     drafts.push({
2278|       category: 'SPLIT',
2279|       code: splitCode(hypothesis.conclusion),
2280|       status: hypothesis.conclusion,
2281|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
2282|       symbol: hypothesis.symbol,
2283|       eventDate: hypothesis.eventDate,
2284|       hypothesis: splitRecordHypothesisText(hypothesis),
2285|       supportingEvidence: ensureEvidence(
2286|         hypothesis.supportingEvidence, fallbackRefs,
2287|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
2288|       ),
2289|       counterEvidence: ensureEvidence(
2290|         hypothesis.counterEvidence, fallbackRefs,
2291|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
2292|       ),
2293|       alternatives: ensureStrings(
2294|         hypothesis.alternatives,
2295|         'Market price movement during the window can affect the median ratios.',
2296|       ),
2297|       missingEvidence: ensureStrings(
2298|         hypothesis.missingEvidence,
2299|         'The window and basis declarations are complete.',
2300|       ),
2301|     });
2302|   }
2303| 
2304|   for (const check of checks) {
2305|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
2306|     const fallbackRefs = [check.actionRef];
2307|         'Market price movement during the window can affect the median ratios.',
2308|       ),
2309|       missingEvidence: ensureStrings(
2310|         check.missingEvidence,
2311|         'The window and basis declarations are complete.',
2312|       ),
2313|     });
2314|   }
2315| 
2316|   for (const hypothesis of hypotheses) {
2317|     if (hypothesis.hasActionRecord) continue;
2318|     const fallbackRefs = [...hypothesis.preRowRefs, ...hypothesis.postRowRefs];
2319|     drafts.push({
2320|       category: 'SPLIT',
2321|       code: SPLIT_LIKE_JUMP_NO_RECORD,
2322|       status: hypothesis.conclusion,
2323|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
2324|       symbol: hypothesis.symbol,
2325|       eventDate: hypothesis.eventDate,
2326|       hypothesis: splitNoRecordHypothesisText(hypothesis),
2327|       supportingEvidence: ensureEvidence(
2328|         hypothesis.supportingEvidence, fallbackRefs,
2329|         'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
2330|       ),
2331|       counterEvidence: ensureEvidence(
2332|         hypothesis.counterEvidence, fallbackRefs,
2333|         'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
2334|       ),
2335|       alternatives: ensureStrings(
2336|         hypothesis.alternatives,
2337|         'A genuine market price shock can move the price by a split-like ratio.',
2338|       ),
2339|       missingEvidence: ensureStrings(
2340|         hypothesis.missingEvidence,
2341|         'A usable corporate action record for the suspected split is unavailable.',
2342|       ),
2343|     });
2344|   }
2345| 
2346|   return drafts;
2347| }
2348|     return `"${guarded.replaceAll('"', '""')}"`;
2349|   }
2350|   return guarded;
2351| }
2352| 
2353| function evidenceCsvText(items: EvidenceItem[]): string {
2354|   return items.map((item) => {
2355|     const rows = item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(';');
2356|     const expected = item.expected !== undefined
2357|       ? ` expected=${guardFormulaLead(item.expected)}`
2358|       : '';
2359|     return `${item.formulaId} observed=${guardFormulaLead(item.observed)}${expected} rows=${rows} :: ${item.explanation}`;
2360|   }).join(' | ');
2361| }
2362| 
2363| export const FINDINGS_CSV_HEADER = [
2364|   'id', 'category', 'code', 'status', 'severity', 'symbol', 'event_date',
2365|   'hypothesis', 'supporting_evidence', 'counter_evidence', 'alternatives',
2366|   'missing_evidence',
2367| ] as const;
2368| 
2369| /**
2370|  * Renders findings as RFC 4180 CSV (CRLF line endings). Evidence columns
2371|  * use `formulaId observed=… expected=… rows=file:row;file:row ::
2372|  * explanation`, items joined by ` | `; alternatives and missing evidence
2373|  * are joined by ` | `. Every text field passes the formula-injection
2374|  * guard via csvField.
2375|  */
2376| export function renderFindingsCsv(report: AuditReport): string {
2377|   const lines = [FINDINGS_CSV_HEADER.join(',')];
2378|   for (const finding of report.findings) {
2379|     const fields = [
2380|       finding.id,
2381|       finding.category,
2382|       finding.code ?? '',
2383|       finding.status,
2384|       finding.severity,
2385|       finding.symbol ?? '',
2386|       finding.eventDate ?? '',
2387|       finding.hypothesis,
2388|       evidenceCsvText(finding.supportingEvidence),
2389|       evidenceCsvText(finding.counterEvidence),
2390|       finding.alternatives.join(' | '),
2391|       finding.missingEvidence.join(' | '),
2392|     ];
2393|     lines.push(fields.map(csvField).join(','));
2394|   }
2395|   return `${lines.join('\r\n')}\r\n`;
2396| }
2397| 
2398| > actionaudit@0.1.0 test
2399| > vitest run --no-cache --maxWorkers=2
2400| 
2401| 
2402|  RUN  v5.1.2 /tmp/r6
2403| 
2404| 111:  maxSymbols: 20,
2405| tests/unit/fix4-regressions.test.ts:57:  it('an unterminated quote in the last column keeps prefix reliability', () => {
2406| tests/unit/fix4-regressions.test.ts:72:  it('an extra cell before a last-column quote still defeats alignment', () => {
2407| tests/unit/fix4-regressions.test.ts:86:  it('last-column quote attribution stays scoped to its own symbol', async () => {
2408| tests/unit/fix4-regressions.test.ts:295:  it('a validation symbol-limit rejection names its file in limitations', async () => {
2409| tests/unit/validate.test.ts:64:  it('rejects duplicate symbol+date, keeping the first occurrence', () => {
2410| tests/unit/validate.test.ts:94:  it('rejects currency conflicts within a symbol', () => {
2411| tests/unit/validate.test.ts:103:  it('rejects more than 20 symbols', () => {
2412| tests/unit/validate.test.ts:189:  it('rejects more than 250,000 intraday rows', () => {
2413| 6://   perf-prices-50000.csv   50,000 daily rows, one symbol, flat prices
2414| 7://   perf-prices-2500.csv    2,500 daily rows matching the intraday file
2415| 8://   perf-intraday-250000.csv 250,000 regular-session bars (100 per day)
2416| 11:// (parse -> validate -> split/distribution/session scans -> report)
2417| 30:  for (let i = 0; i < 50_000; i += 1) {
2418| 33:  writeFileSync(join(OUT_DIR, 'perf-prices-50000.csv'), `${lines.join('\n')}\n`);
2419| 34:  console.log('wrote perf-prices-50000.csv (50000 rows)');
2420| 37:// 2,500 daily rows + 250,000 intraday bars aggregating exactly to them.
2421| 38:// R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
2422| 40:// bars switch to post-split values the same day, keeping every session
2423| 45:  for (let day = 0; day < 2_500; day += 1) {
2424| 65:  writeFileSync(join(OUT_DIR, 'perf-prices-2500.csv'), `${priceLines.join('\n')}\n`);
2425| 66:  writeFileSync(join(OUT_DIR, 'perf-intraday-250000.csv'), `${intradayLines.join('\n')}\n`);
2426| 67:  console.log('wrote perf-prices-2500.csv (2500 rows) and perf-intraday-250000.csv (250000 rows)');
2427| ### 5.7 性能门禁
2428| 
2429| 此次核查性能门禁源码与已提交测量记录，**未重新执行浏览器性能测试**。
2430| 
2431| `tests/privacy/perf.spec.ts:57–75,84–96,99–125` 保留：
2432| 
2433| - 每次测量前确认映射及运行准备状态。
2434| - 每次运行检查错误框为空。
2435| - 精确检查目标角色的 manifest 行数。
2436| - 250k 场景检查存在 SPLIT finding。
2437| - 三次运行取最小值，逐次记录耗时与系统负载。
2438| - 50k 限额 5,000 ms，250k 限额 8,000 ms。
2439| 
2440| `evidence/test_logs/T012-perf.txt` 中的已提交数据为：
2441| 
2442| | 场景 | 三次 attempts，ms | min，ms | 限额，ms | 结果 |
2443| |---|---|---:|---:|---|
2444| | 50k daily | 864、837、864 | 837 | 5000 | PASS |
2445| | 250k intraday | 2938、4075、3901 | 2938 | 8000 | PASS |
2446| 
2447| **R-25 证明力判断**：加强面仍保留。`scripts/gen-perf-data.mjs:38–40` 将植入拆股设置在 250k 对应的日线输入中；50k 场景仅要求精确行数。250k 门禁检查 SPLIT 类别存在，没有进一步锁定植入日期、symbol 和状态，因此能证明业务检查确实产生拆股发现，对植入事件身份的证明仍有限。未发现本轮放宽限额或移除已有断言。
2448| 
2449| ---
2450| ?? evidence/review/astra_output_round6.txt
2451| ?? evidence/review/astra_prompt_round6.md
2452| ?? evidence/review/repro-r6-coordinator.test.ts
2453| ?? evidence/review/vitest.repro-r6.config.ts
2454| 
2455|  succeeded in 19749ms:
2456| exec
2457| /bin/bash -lc "rg -n 'it\\(|describe\\(' evidence/review/repro-r6-coordinator.test.ts; tail /tmp/unit2; sed -n '203,216p' src/worker/audit.worker.ts; sed -n '380,396p' src/core/distribution-audit.ts; sed -n '286,350p' src/core/types.ts; sed -n '400,452p' src/core/evidence.ts; rg -n 'test|it\\(' tests/unit/audit.test.ts|tail -16; rg -n \"early|unterminated\" tests/unit/repro-r4*.ts|head" in /home/hatch/workspace/p048-establishment-r6
2458|  succeeded in 0ms:
2459| 73:describe('R6-Q1 merged two-day jump with dropped split record at the second leg', () => {
2460| 74:  it('a split record dated at leg 2 must not be dismissed as unrelated to the combined jump', async () => {
2461| 122:describe('R6-Q2 joint interval: other-date certain cash row wording', () => {
2462| 123:  it('a reliably other-dated cash row must not be described as unprovable attribution', async () => {
2463| 152:describe('R6-Q3 off-date split row with unreliable symbol', () => {
2464| 153:  it('symbol-unreliable off-date split row forces unknown, never absent or off-date certainty', async () => {
2465| 173:describe('R6-Q4 off-date split row for another symbol', () => {
2466| 174:  it('a reliably other-symbol split row does not touch the absent tier', async () => {
2467| 190:describe('R6-Q5 ragged split row at the event date', () => {
2468| 191:  it('a ragged split-typed row at the event date proves neither existence nor absence', async () => {
2469| 209:describe('R6-Q6 off-date split record at window boundaries', () => {
2470| 210:  it('records dated at the first pre-window date and last post-window date are off-date evidence', async () => {
2471| 231:  it('a record dated one day before the full pre-window is outside and silent', async () => {
2472| 246:describe('R6-Q7 session wording with cross-file row-number collision', () => {
2473| 247:  it('prices row 6 and intraday row 6 stay distinguishable in session evidence', async () => {
2474| 275:describe('R6-Q8 usable cash record plus attribution-unreliable dropped cash row', () => {
2475| 276:  it('amounts are labelled usable-only and the dropped row is not asserted as a record for the date', async () => {
2476| 301:describe('R6-Q9 usable split record plus same-date dropped split record', () => {
2477| 302:  it('the recorded check is downgraded and cites the dropped row with its identity', async () => {
2478| 320:describe('R6-Q10 header structure rejection past the row limit', () => {
2479| 321:  it('a missing required column past the limit reports the full count with no cap claim', async () => {
2480| 342:describe('R6-Q11 normal-file rowCount reconciliation', () => {
2481| 343:  it('parsed + dropped equals the manifest rowCount, blank lines excluded', () => {
2482| 357:describe('R6-Q12 determinism with fix-5 evidence text', () => {
2483| 358:  it('two runs over the same rich input serialize byte-identically', async () => {
2484| 380:  it('core runAudit with an injected clock is byte-identical across runs', () => {
2485| 399:    const first = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
2486| 400:    const second = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
2487| 
2488| 
2489|  Test Files  39 passed (39)
2490|       Tests  394 passed (394)
2491|    Start at  06:17:23
2492|    Duration  18.82s (tests 83%, import 12%, worker 2%, transform 2%)
2493| 
2494|     Isolate  39 workers spawned · ~363ms startup each (spawn + environment, per file)
2495|              at least ~6.72s faster with isolate: false — reuses workers across files instead of one per file
2496| 
2497|   // non-empty parse) is unavailable input, not evidence that records
2498|   // do not exist; the checks state this instead of asserting absence.
2499|   const unavailableCodeOf = <T,>(
2500|     parsed: FileParseResult<T>,
2501|     validated: { rows: T[]; issues: ValidationIssue[] },
2502|   ): string | undefined => {
2503|     if (parsed.unavailableCode !== undefined) return parsed.unavailableCode;
2504|     if (validated.rows.length === 0 && parsed.rows.length > 0) {
2505|       return validated.issues.find(
2506|         (issue) => issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS',
2507|       )?.code;
2508|     }
2509|     return undefined;
2510|   };
2511|   const dropped = droppedAffecting.map(({ entry }) => entry);
2512|   const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
2513|   const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
2514|   const { symbol, exDate, actions } = group;
2515|   // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
2516|   // no surviving action rows; its evidence cites the dropped rows
2517|   // instead of an empty reference list.
2518|   const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
2519|   const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
2520|   const { prevRow, exRow } = cluster;
2521|   const intervalExDates = cluster.groups.map((entry) => entry.exDate);
2522|   const joint = cluster.groups.length > 1;
2523| 
2524|   const cashDividendAmount = amountOf(actions, 'cash_dividend');
2525|   const capitalGainAmount = amountOf(actions, 'capital_gain_distribution');
2526|   const returnOfCapitalAmount = amountOf(actions, 'return_of_capital');
2527|   const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
2528| export function droppedSymbolExcluded(entry: DroppedRow, symbol: string): boolean {
2529|   return entry.reliableSymbol && entry.symbol !== symbol;
2530| }
2531| 
2532| /**
2533|  * A dropped row bearing on one check, with whether its attribution to
2534|  * that check is certain (reliable symbol matching the check and a
2535|  * reliable date inside the judged scope) or merely possible
2536|  * (attribution unknown). Evidence wording must keep the two apart
2537|  * (fix-3 ruling 5): certain coverage "falls in" the scope, possible
2538|  * coverage "may fall in" it.
2539|  */
2540| export interface AffectingDroppedRow {
2541|   entry: DroppedRow;
2542|   certain: boolean;
2543| }
2544| 
2545| export function affectingCertainty(
2546|   entry: DroppedRow, symbol: string, dateInScope: boolean,
2547| ): boolean {
2548|   return entry.reliableSymbol && entry.symbol === symbol
2549|     && entry.reliableDate && dateInScope;
2550| }
2551| 
2552| /**
2553|  * Per-row identity for evidence wording (fix-5 L-03): the RowRef
2554|  * file identity (`role:fileName`) plus the physical row, so rows
2555|  * from different files that share a physical row number stay
2556|  * distinguishable in prose and map one-to-one onto the structured
2557|  * RowRefs.
2558|  */
2559| export function droppedRowIdentity(entry: DroppedRow): string {
2560|   return `${entry.file}:${entry.row}`;
2561| }
2562| 
2563| /**
2564|  * Fix-4 K-05 per-row coverage wording: certain coverage and possible
2565|  * coverage are stated separately, each tied to its own dropped rows,
2566|  * never collapsed into one may-fall claim that hides the certain
2567|  * rows. A single-certainty set keeps the plain phrase. Row lists
2568|  * carry the per-row file identity (fix-5 L-03).
2569|  */
2570| export function droppedCoverageText(
2571|   dropped: readonly AffectingDroppedRow[],
2572|   certainPhrase: string,
2573|   possiblePhrase: string,
2574| ): string {
2575|   const certain = dropped.filter(({ certain: isCertain }) => isCertain);
2576|   const possible = dropped.filter(({ certain: isCertain }) => !isCertain);
2577|   const rowList = (rows: readonly AffectingDroppedRow[]): string =>
2578|     rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
2579|   if (possible.length === 0) return certainPhrase;
2580|   if (certain.length === 0) return possiblePhrase;
2581|   return `${certainPhrase} (${rowList(certain)}) and ${possiblePhrase} (${rowList(possible)})`;
2582| }
2583| 
2584| export interface ValidationIssue {
2585|   code: string;
2586|   severity: 'ERROR' | 'WARNING';
2587|   message: string;
2588|   file?: string;
2589|   row?: number;
2590|   field?: string;
2591| }
2592| 
2593| function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
2594|   if (issue.file !== undefined && issue.row !== undefined) {
2595|     const located = lookupIssueRow(input, issue.file, issue.row);
2596|     return {
2597|       ref: { file: issue.file, row: issue.row },
2598|       note: 'The issue was reported against this source row.',
2599|       symbol: located?.symbol,
2600|       eventDate: located?.eventDate,
2601|     };
2602|   }
2603|   if (issue.file !== undefined) {
2604|     return {
2605|       ref: { file: issue.file, row: 1 },
2606|       note: 'This is a file-level issue, so the reference points at the header row (row 1) of the file.',
2607|     };
2608|   }
2609|   const manifestEntry = input.manifest.find((entry) => entry.role === 'prices') ?? input.manifest[0];
2610|   // Fix-2 N-05: RowRef.file is the file identity `${role}:${fileName}`;
2611|   // the manifest stores the original name, so rebuild the identity.
2612|   const file = manifestEntry !== undefined
2613|     ? `${manifestEntry.role}:${manifestEntry.fileName}`
2614|     : input.prices[0]?.sourceFile ?? 'prices:prices.csv';
2615|   return {
2616|     ref: { file, row: 1 },
2617|     note:
2618|       'The issue named no source file or row, so the reference points at the header row (row 1) '
2619|       + `of ${file}; no data row is asserted.`,
2620|   };
2621| }
2622| 
2623| /**
2624|  * R-14 validation grading (Book §6.5), completed by fix-2 N-06: only
2625|  * deterministic data contradictions — parsed values that violate a
2626|  * formula or domain rule on their face (negative volume, non-positive
2627|  * price, OHLC relations, duplicate keys, cash amount <= 0, split
2628|  * direction/ratio contradictions, currency conflicts) — confirm an
2629|  * inconsistency. Parse failures (INVALID_NUMBER and every other
2630|  * unparseable value: bad dates, bad timestamps, ragged rows) and input
2631|  * insufficiency (missing, oversized, or structurally ambiguous input)
2632|  * cannot confirm anything about the audited values and stay
2633|  * INDETERMINATE. Every code emitted by src/io/csv.ts and
2634|  * src/core/validate.ts is classified in exactly one set below (a unit
2635|  * test enumerates the emitted codes and fails on any unclassified
2636|  * code); an unlisted code defaults to INDETERMINATE (fail-safe).
2637|  * WARNINGs remain SUSPECTED_ANOMALY/LOW.
2638|  */
2639| export const CONFIRMED_VALIDATION_CODES: ReadonlySet<string> = new Set([
2640|   'INVALID_OHLC',
2641|   'DUPLICATE_SYMBOL_DATE',
2642|   'NON_POSITIVE_PRICE',
2643|   'INVALID_VOLUME',
2644|   'INVALID_CASH_AMOUNT',
2645|   'INVALID_SPLIT_RATIO',
2646| 144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
2647| 151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
2648| 160:  it('a recorded split with no price jump yields exactly one CONFIRMED split finding', async () => {
2649| 188:    const report = runAudit(input, config, [], { createdAt: CREATED_AT });
2650| 198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
2651| 204:  it('changing createdAt changes only the created_at line', async () => {
2652| 206:    const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
2653| 208:      runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
2654| 209:    ).split('\n');
2655| 216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
2656| 224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
2657| 233:  it('maps ERROR and WARNING issues to findings anchored on real rows', async () => {
2658| 251:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
2659| 273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
2660| 278:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
2661| 286:  it('severity mapping follows the four-state rule with the validation WARNING exception', () => {
2662| tests/unit/repro-r4-astra.test.ts:82:describe('K-01 ragged + unterminated quote defeats per-field reliability', () => {
2663| tests/unit/repro-r4-astra.test.ts:83:  it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
2664| tests/unit/repro-r4-astra.test.ts:95:    // the last field is unterminated; the row may be X's.
2665| tests/unit/repro-r4-astra.test.ts:111:  it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
2666| tests/unit/repro-r4-astra.test.ts:144:    // 7 cells vs 6-column header with unterminated tail: the
2667| tests/unit/repro-r4-astra.test.ts:150:  it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
2668| tests/unit/repro-r4-astra.test.ts:163:  it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
2669| tests/unit/repro-r4-coordinator.test.ts:253:  it('Q10 unterminated first data record swallows the tail; rowCount reconciles', async () => {
2670| tests/unit/repro-r4-coordinator.test.ts:273:    // Exactly one unterminated-quote issue, anchored at the first line.
2671| tests/unit/repro-r4-coordinator.test.ts:279:  it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every symbol downgrades', async () => {
2672| 
2673| exec
2674| /bin/bash -lc "sed -n '74,151p;320,341p' evidence/review/repro-r6-coordinator.test.ts; sed -n '234,265p' src/worker/audit.worker.ts; rg -n 'maxSymbols|limit|function validate' src/core/validate.ts; sed -n '902,929p' src/core/split-audit.ts; head -18 evidence/review/repro-r6-coordinator.test.ts; rg -n '250|394|18 passed' evidence/test_logs/FIX5-2-gates.txt|tail -8; ls -ld /mnt/data; git diff 25aedb0"'^ edbb020 -- tests/unit/fix4* tests/unit/repro-r4-co*|grep '"'"'^[+-] '"'" in /home/hatch/workspace/p048-establishment-r6
2675|  succeeded in 0ms:
2676|   it('a split record dated at leg 2 must not be dismissed as unrelated to the combined jump', async () => {
2677|     // Combined 4:1 move over two legs (100 -> 50 -> 25). The only
2678|     // split record is dropped and dated at the second leg date.
2679|     const rows = [PRICE_HEADER];
2680|     for (const s of ['X']) {
2681|       rows.push(
2682|         `${s},2026-03-03,100,100,100,100,100,1`,
2683|         `${s},2026-03-04,100,100,100,100,100,1`,
2684|         `${s},2026-03-05,100,100,100,100,100,1`,
2685|         `${s},2026-03-06,100,100,100,100,100,1`,
2686|         `${s},2026-03-09,100,100,100,100,100,1`,
2687|         `${s},2026-03-10,50,50,50,50,50,2`,
2688|         `${s},2026-03-11,25,25,25,25,25,4`,
2689|         `${s},2026-03-12,25,25,25,25,25,4`,
2690|         `${s},2026-03-13,25,25,25,25,25,4`,
2691|         `${s},2026-03-16,25,25,25,25,25,4`,
2692|         `${s},2026-03-17,25,25,25,25,25,4`,
2693|       );
2694|     }
2695|     const report = await runWorker('r6-q1', [
2696|       { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
2697|       {
2698|         role: 'actions', fileName: 'actions.csv',
2699|         text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,-2,1'].join('\n'),
2700|       },
2701|     ]);
2702|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
2703|     expect(finding.status).toBe('SUSPECTED_ANOMALY');
2704|     expect(finding.eventDate).toBe('2026-03-10');
2705|     // The dropped split record is dated at the second leg of this
2706|     // merged hypothesis. The absent-tier claim is scoped to the
2707|     // event date (2026-03-10) and stays provable, but the leg-2
2708|     // record must be disclosed as window evidence with its date,
2709|     // and the missing-evidence list must carry the off-date
2710|     // qualification next to any "record is missing" statement.
2711|     const offDate = finding.counterEvidence
2712|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
2713|     expect(offDate.explanation).toContain('dated 2026-03-11');
2714|     expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
2715|     const missing = finding.missingEvidence.join('\n');
2716|     expect(missing).toContain('A usable split record dated 2026-03-10 would be needed');
2717|     // No statement may claim the leg-2 record proves a split
2718|     // record at the event date.
2719|     expect(JSON.stringify(finding))
2720|       .not.toContain('declares a split at this date, but it was dropped');
2721|   });
2722| });
2723| 
2724| describe('R6-Q2 joint interval: other-date certain cash row wording', () => {
2725|   it('a reliably other-dated cash row must not be described as unprovable attribution', async () => {
2726|     const prices = [PRICE_HEADER,
2727|       'X,2026-03-09,100,100,100,100,100,1',
2728|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
2729|     const report = await runWorker('r6-q2', [
2730|       { role: 'prices', fileName: 'prices.csv', text: prices },
2731|       {
2732|         role: 'actions', fileName: 'actions.csv',
2733|         text: [ACTION_HEADER,
2734|           'X,2026-03-10,mistyped,2,,',
2735|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
2736|       },
2737|     ]);
2738|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
2739|       .find((f) => f.eventDate === '2026-03-10')!;
2740|     const record = march10.supportingEvidence
2741|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
2742|     expect(record.explanation).not.toContain('Every cash distribution record for 2026-03-10 was dropped');
2743|     expect(record.explanation).toContain('cannot be determined');
2744|     // The 2026-03-11 cash row is reliably attributed (symbol X,
2745|     // date 2026-03-11): its attribution CAN be proven, and it is
2746|     // proven not to be a 2026-03-10 record. The 2026-03-10
2747|     // explanation must not claim its symbol or date cannot be
2748|     // proven, nor that it may involve 2026-03-10.
2749|     expect(record.explanation).not.toContain('their symbol or date cannot be proven');
2750|     expect(record.explanation).not.toContain('may also involve 2026-03-10');
2751|   });
2752| });
2753| 
2754| describe('R6-Q10 header structure rejection past the row limit', () => {
2755|   it('a missing required column past the limit reports the full count with no cap claim', async () => {
2756|     const rows = ['symbol,ex_date,action_type,cash_amount,split_num'];
2757|     for (let i = 0; i < 10005; i += 1) rows.push('X,2026-03-10,cash_dividend,2,');
2758|     const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
2759|     expect(parsed.unavailableCode).toBeDefined();
2760|     expect(parsed.unavailableCode).not.toBe('TOO_MANY_ROWS');
2761|     expect(parsed.dataRowCount).toBe(10005);
2762|     const report = await runWorker('r6-q10', [
2763|       {
2764|         role: 'prices', fileName: 'prices.csv',
2765|         text: [PRICE_HEADER,
2766|           'X,2026-03-09,100,100,100,100,100,1',
2767|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
2768|       },
2769|       { role: 'actions', fileName: 'a', text: rows.join('\n') },
2770|     ]);
2771|     const line = report.limitations.find((candidate) => candidate.includes('actions:a'))!;
2772|     expect(line).not.toContain('capped');
2773|   });
2774| });
2775| 
2776|   const input: AuditInput = {
2777|     prices: pricesValidated.rows,
2778|     actions: actionsValidated.rows,
2779|     intraday: intradayValidated.rows,
2780|     manifest,
2781|     droppedIntraday: [
2782|       ...intradayParsed.droppedRows,
2783|       ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
2784|         sessionDate: row.sessionDate,
2785|       })),
2786|     ],
2787|     droppedActions: [
2788|       ...actionsParsed.droppedRows,
2789|       ...validationDropped('actions', actionsParsed.rows, actionsValidated, (row) => ({
2790|         exDate: row.exDate,
2791|         actionType: row.actionType,
2792|       })),
2793|     ],
2794|     // Fix-2 N-15: dropped price rows reach the split/distribution checks
2795|     // whose windows or intervals cover their dates.
2796|     droppedPrices: [
2797|       ...pricesParsed.droppedRows,
2798|       ...validationDropped('prices', pricesParsed.rows, pricesValidated, (row) => ({
2799|         date: row.date,
2800|       })),
2801|     ],
2802|     unavailableFiles,
2803|     notProvidedFiles,
2804|   };
2805|   // The worker owns the wall clock; the core stays clock-free (RunAuditOptions).
2806|   const report = runAudit(input, config, issues, { createdAt: new Date().toISOString() });
2807|   if (isCancelled()) return postCancelled(requestId, post);
2808| 21:function limitExceeded<T>(code: string, message: string): ValidationResult<T> {
2809| 25:function validateOhlc(row: OhlcRow, issues: ValidationIssue[]): void {
2810| 41:export function validatePriceRows(rows: PriceRow[]): ValidationResult<PriceRow> {
2811| 43:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
2812| 47:  if (symbolCount > LIMITS.maxSymbols) {
2813| 48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
2814| 103:export function validateActions(rows: CorporateAction[]): ValidationResult<CorporateAction> {
2815| 105:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
2816| 159:export function validateIntradayRows(rows: IntradayBar[]): ValidationResult<IntradayBar> {
2817| 161:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
2818|   // never as a record for the event date.
2819|   if (offDateSplitDropped.length > 0) {
2820|     counterEvidence.push({
2821|       formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT',
2822|       observed: `dropped split record(s) dated inside the window but not at this date (${offDateSplitText})`,
2823|       rowRefs: offDateSplitRefs,
2824|       explanation:
2825|         `${offDateSplitSentences} The record(s) are not dated ${current.date}, so they do `
2826|         + 'not prove a split record for this jump.',
2827|     });
2828|   }
2829|   const missingEvidence: string[] = [
2830|     recordExistence === 'dropped'
2831|       ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
2832|         + 'the record was provided but dropped before the audit, so its ratio is unknown.'
2833|       : recordExistence === 'unknown'
2834|         ? 'Whether a usable corporate action record exists for the suspected split '
2835|           + `cannot be determined (dropped action rows with unknown attribution: ${unknownActionText}).`
2836|         : recordExistence === 'not-provided'
2837|           ? 'Whether a corporate action record exists for the suspected split cannot be '
2838|             + 'determined because no actions file was provided.'
2839|           : actionsUnavailableCode !== undefined
2840|             ? 'No usable corporate action record is available for the suspected split '
2841|               + `(the actions file is unavailable: ${actionsUnavailableCode}); `
2842|               + 'whether a split record exists cannot be determined.'
2843|             : 'A corporate action record for the suspected split is missing.',
2844|   ];
2845|   if (offDateSplitDropped.length > 0) {
2846| // T013 round 6: coordinator probes on fix-5 evidence proof
2847| // precision, constructed independently of the round-6 Astra
2848| // output. Assertions state spec-correct behaviour; a failing
2849| // assertion reproduces a defect through the real Worker pipeline
2850| // (or the parse / core API).
2851| import { describe, expect, it } from 'vitest';
2852| import {
2853|   DEFAULT_AUDIT_CONFIG,
2854|   type AuditConfig, type AuditInput, type AuditReport,
2855| } from '../../src/core/types';
2856| import { runAudit } from '../../src/core/audit';
2857| import { serializeReport } from '../../src/io/export';
2858| import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
2859| import { handleAuditRequest } from '../../src/worker/audit.worker';
2860| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
2861| 
2862| const DECLARED: AuditConfig = {
2863|   ...DEFAULT_AUDIT_CONFIG,
2864| 10:      Tests  394 passed (394)
2865| 30:PASS types.ts LIMITS maxIntradayRows 250000
2866| 56:  ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (26.0s)
2867| 60:  18 passed (1.2m)
2868| ls: cannot access '/mnt/data': No such file or directory
2869| -    expect(text).toContain('INVALID_SPLIT_RATIO at row 2');
2870| +    // Fix-5 L-03: per-row wording carries the file identity.
2871| +    expect(text).toContain('INVALID_SPLIT_RATIO at actions:actions.csv:2');
2872| -    expect(text).toContain('fall in the judged window (row 22)');
2873| -    expect(text).toContain('may fall in the judged window (attribution unknown) (row 23)');
2874| +    // Fix-5 L-03: row lists carry the per-row file identity.
2875| +    expect(text).toContain('fall in the judged window (prices:prices.csv:22)');
2876| +    expect(text).toContain('may fall in the judged window (attribution unknown) (prices:prices.csv:23)');
2877| -      + 'counts encountered data records only up to the row limit plus one (limit rejection).',
2878| +      // Fix-5 L-04: cap disclosure states the true count may be higher.
2879| +      + 'is capped at the row limit plus one (limit rejection); the true encountered '
2880| +      + 'record count may be higher.',
2881| -      expect(text).toContain('DUPLICATE_SYMBOL_DATE at row 3');
2882| +      // Fix-5 L-03: per-row wording carries the file identity.
2883| +      expect(text).toContain('DUPLICATE_SYMBOL_DATE at prices:prices.csv:3');
2884| 
2885| exec
2886| /bin/bash -lc "head -75 src/io/csv.ts; sed -n '40,75p' src/worker/audit.worker.ts; sed -n '158,185p' tests/unit/repro-r4-astra.test.ts; rg -n 'sort|id:|assign' src/core/audit.ts; rg -n 'status|conclusion|downgrade' src/core/{split,session,distribution}-audit.ts|grep -E 'downgrade|conclusion ='; git show 25aedb0"'^:evidence/review/repro-r5-astra.test.ts|diff - tests/unit/repro-r5-astra.test.ts|head -26; git show 25aedb0''^:evidence/review/repro-r5-coordinator.test.ts|diff - tests/unit/repro-r5-coordinator.test.ts|head' in /home/hatch/workspace/p048-establishment-r6
2887|  succeeded in 0ms:
2888| import Decimal from 'decimal.js';
2889| // No third-party CSV parser: papaparse's bundle carries an XHR-based
2890| // NetworkStreamer, which would put network literals into the shipped
2891| // code (R-26). tokenizeCsv below implements the exact record/quote
2892| // semantics this module relies on.
2893| import {
2894|   ACTION_FIELDS,
2895|   ACTION_TYPES,
2896|   INTRADAY_FIELDS,
2897|   LIMITS,
2898|   PRICE_FIELDS,
2899|   REQUIRED_PRICE_FIELDS,
2900|   SESSION_LABELS,
2901|   type ActionField,
2902|   type ColumnMapping,
2903|   type CorporateAction,
2904|   type FileParseResult,
2905|   type FileRole,
2906|   type IntradayBar,
2907|   type IntradayField,
2908|   type PriceField,
2909|   type PriceRow,
2910|   type ValidationIssue,
2911| } from '../core/types';
2912| 
2913| export const HEADER_ALIASES = {
2914|   adjusted_close: 'adj_close',
2915|   exdate: 'ex_date',
2916|   ticker: 'symbol',
2917| } as const;
2918| 
2919| const STANDARD_FIELDS = new Set<string>([...PRICE_FIELDS, ...ACTION_FIELDS, ...INTRADAY_FIELDS]);
2920| // symbol is not a required column: like prices/intraday, a defaultSymbol fills it
2921| // when the column is absent, and its absence without one reports MISSING_SYMBOL.
2922| const REQUIRED_ACTION_FIELDS = ['ex_date', 'action_type'] as const;
2923| const REQUIRED_INTRADAY_FIELDS = [
2924|   'session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume',
2925| ] as const;
2926| const DECIMAL_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;
2927| // Fix-3 M-10: a signed integer is a parsed value, not a parse
2928| // failure. The optional sign parses to bigint and domain violations
2929| // (negative volume, non-positive split parts) are reported by
2930| // validation as deterministic contradictions.
2931| const INTEGER_PATTERN = /^[+-]?\d+$/;
2932| const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
2933| const TIMESTAMP_PATTERN = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?$/;
2934| 
2935| function normalizeHeader(value: string): string {
2936|   const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
2937|   return Object.hasOwn(HEADER_ALIASES, normalized)
2938|     ? HEADER_ALIASES[normalized as keyof typeof HEADER_ALIASES]
2939|     : normalized;
2940| }
2941| 
2942| function describeValue(value: string): string {
2943|   return JSON.stringify(value.length > 100 ? value.slice(0, 100) + '…' : value);
2944| }
2945| 
2946| /**
2947|  * Calendar validity for a YYYY-MM-DD string (shape plus real month/day,
2948|  * leap years included). Shared by the formal date parser and dropped-row
2949|  * attribution (fix-2 N-02): a shape-valid but calendar-invalid date such
2950|  * as 2026-02-30 must not attribute a dropped row to a nonexistent day.
2951|  */
2952| export function isCalendarDate(value: string): boolean {
2953|   if (!DATE_PATTERN.test(value)) return false;
2954|   const year = Number(value.slice(0, 4));
2955|   const month = Number(value.slice(5, 7));
2956|   const day = Number(value.slice(8));
2957|   const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
2958|   const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
2959|   return day >= 1 && day <= (daysInMonth[month - 1] ?? 0);
2960| }
2961| 
2962| interface TokenizerError {
2963|   return files.find((file) => file.role === role);
2964| }
2965| 
2966| /**
2967|  * Rows that validation removed from the parsed set, as DroppedRow entries
2968|  * (R-04/R-05): the audit checks must see that these rows existed, with the
2969|  * validation code that removed them.
2970|  */
2971| function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
2972|   role: DroppedRow['role'],
2973|   parsed: readonly T[],
2974|   validated: { rows: T[]; issues: ValidationIssue[] },
2975|   identity: (row: T) => Partial<DroppedRow>,
2976| ): DroppedRow[] {
2977|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
2978|   const dropped: DroppedRow[] = [];
2979|   for (const row of parsed) {
2980|     if (kept.has(row.sourceRow)) continue;
2981|     const issue = validated.issues.find(
2982|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
2983|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
2984|     dropped.push({
2985|       role,
2986|       file: row.sourceFile,
2987|       row: row.sourceRow,
2988|       code: issue?.code ?? 'VALIDATION_DROPPED',
2989|       symbol: row.symbol,
2990|       // A validation-dropped row parsed cleanly, so its attribution
2991|       // fields are reliable by construction (fix-3 contract).
2992|       reliableSymbol: true,
2993|       reliableDate: true,
2994|       reliableActionType: role === 'actions',
2995|       ...identity(row),
2996|     });
2997|   }
2998|   return dropped;
2999|       },
3000|     ]);
3001|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
3002|   });
3003| 
3004|   it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
3005|     // 4 cells vs 8-column header; the extra leading cell shifts
3006|     // symbol/date to plausible-but-wrong values (Y / 2026-03-11)
3007|     // while the true symbol X sits in the open column. The prefix
3008|     // alignment cannot be proven from the cell count.
3009|     const report = await runWorker('k01f', [
3010|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['Y,2026-03-11,X,"bad']) },
3011|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
3012|     ]);
3013|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
3014|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
3015|   });
3016| });
3017| 
3018| describe('K-02 dropped split record still described as nonexistent', () => {
3019|   it('validation-dropped split record: hypothesis must not assert no record declares a split', async () => {
3020|     const report = await runWorker('k02a', [
3021|       {
3022|         role: 'prices', fileName: 'prices.csv',
3023|         text: [PRICE_HEADER,
3024|           'X,2026-03-09,100,100,100,100,100,1',
3025|           'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
3026|       },
3027| 122:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
3028| 132:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
3029| 156:  limitations.push(...[...files].sort(compareText).map((file) =>
3030| 167:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
3031| 170:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
3032| 215:    .sort(compareDrafts)
3033| 216:    .map((draft, index) => ({ id: findingId(index), ...draft }));
3034| 222:    inputManifest: sortedManifest(input.manifest),
3035| src/core/split-audit.ts:185: * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
3036| src/core/split-audit.ts:190:export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
3037| src/core/split-audit.ts:444:    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
3038| src/core/split-audit.ts:802:  // Fix-2: dropped rows inside the hypothesis window downgrade like
3039| src/core/split-audit.ts:804:  // SUSPECTED or below, so the downgrade is recorded as evidence and
3040| src/core/split-audit.ts:1008:    conclusion: downgradeForDroppedRows(
3041| src/core/distribution-audit.ts:5:import { downgradeForDroppedRows } from './split-audit';
3042| src/core/distribution-audit.ts:327:  // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
3043| src/core/distribution-audit.ts:496:  // Fix-2 N-15: dropped price rows inside the interval downgrade the
3044| src/core/distribution-audit.ts:498:  const conclusion = droppedPrices.length > 0
3045| src/core/distribution-audit.ts:499:    ? downgradeForDroppedRows(outcome.conclusion)
3046| src/core/distribution-audit.ts:1044:    // dropped-row downgrade), but no cumulative value may silently
3047| src/core/session-audit.ts:111: * timestamp cannot be parsed, so callers downgrade instead of guessing.
3048| src/core/session-audit.ts:126: * timestamp cannot be parsed, so callers downgrade instead of guessing.
3049| src/core/session-audit.ts:260:    conclusion = 'INDETERMINATE';
3050| src/core/session-audit.ts:262:    conclusion = 'CONSISTENT';
3051| src/core/session-audit.ts:264:    conclusion = 'SUSPECTED_ANOMALY';
3052| src/core/session-audit.ts:267:    conclusion = 'SUSPECTED_ANOMALY';
3053| src/core/session-audit.ts:270:    conclusion = 'CONFIRMED_INCONSISTENCY';
3054| src/core/session-audit.ts:278:  if (basisUnknown && conclusion === 'CONSISTENT') {
3055| src/core/session-audit.ts:279:    conclusion = 'INDETERMINATE';
3056| src/core/session-audit.ts:280:  } else if (basisUnknown && conclusion === 'CONFIRMED_INCONSISTENCY') {
3057| src/core/session-audit.ts:281:    conclusion = 'SUSPECTED_ANOMALY';
3058| 180,182c180,188
3059| <     // 10005 data records encountered (limit 10000). Only a
3060| <     // row-limit rejection may cap at limit+1, with disclosure.
3061| <     expect(parsed.dataRowCount).toBe(10005);
3062| ---
3063| >     // 10004 data records encountered (the duplicate header line
3064| >     // plus 10003 cash records; the header itself is excluded by
3065| >     // the rowCount contract, matching coordinator Q9's count).
3066| >     // Only a row-limit rejection may cap at limit+1, with
3067| >     // disclosure; the pre-fix capped value was 10001.
3068| >     // (Fix-5 migration note: the round-5 original asserted 10005,
3069| >     // counting the header line as a data record; corrected to the
3070| >     // contract count without weakening the defect assertion.)
3071| >     expect(parsed.dataRowCount).toBe(10004);
3072| 
3073| exec
3074| /bin/bash -lc "cp evidence/review/repro-r6-coordinator.test.ts /tmp/r6/tests/unit/
3075| cd /tmp/r6
3076| sed '/"'^describe/,$d'"' tests/unit/fix5-regressions.test.ts > tests/unit/round6.test.ts
3077| cat >> tests/unit/round6.test.ts <<'EOF'
3078| import {writeFileSync} from 'node:fs'
3079| import {serializeReport,renderReportHtml,renderFindingsCsv} from '../../src/io/export'
3080| import {parseActionsCsv} from '../../src/io/csv'
3081| it('R6 observations',async()=>{
3082| const p=splitPrices().split('\\n').slice(0,11).join('\\n'), q=p.split('\\n'), a=ACTION_HEADER
3083| const s='X,2026-03-10,stock_split,,2,1', b=s.replace(',,2',',,-2'), o=b.replace('-10','-09'), u=s.slice(1), c='X,2026-03-10,cash_dividend,bad,,', m='X,2026-03-10,mistyped,2,,', t=c.replace('-10','-11'), v=c.replace('bad','2'), w=v.replace('2026-03-10','wrong')
3084| const joint=[PRICE_HEADER,q[5],q[8]].join('\\n'), r:any={}
3085| async function go(id:string,rows?:string[],prices=p,intra?:string){
3086| const files=[{role:'prices',fileName:'p',text:prices}]
3087| if(rows) files.push({role:'actions',fileName:'a',text:[a,...rows].join('\\n')})
3088| if(intra) files.push({role:'intraday',fileName:'i',text:intra})
3089| const run=()=>runWorker(id,files as any)
3090| const x=await run(),y=await run()
3091| x.createdAt=y.createdAt='2026-12-13T00:00:00.000Z'
3092| expect(serializeReport(x)===serializeReport(y)).toBe(true)
3093| r[id]=x
3094| if(id==='three')for(const fmt of [serializeReport,renderReportHtml,renderFindingsCsv])for(const ref of ['prices:p:6','actions:a:6','intraday:i:6'])expect(fmt(x)).toContain(ref)
3095| }
3096| for(const [id,rows] of Object.entries({usable:[s],dropped:[b],absent:[],unknown:[u],rejected:[a],mix:[b,u],off:[o],offU:[o,u],offB:[o,b],outside:[o.replace('03-09','01-05')],offSym:[o.slice(1)],offType:[m.replace('-10','-09')],bounds:[b.replace('-10','-03'),b.replace('-10','-16')],recordOff:[s,o],central:[m],rich:[o,c,w,m]})) await go(id,rows)
3097| await go('none')
3098| for(const [id,rows] of Object.entries({cash:[c],A:[m,w],B:[c,w],sym:[m,v.slice(1)],other:[m,t],both:[c,t],triple:[c,w,m],live:[v,w],sameCode:[c,c.replace('2026-03-10','wrong')],knownOnly:[v,t]})) await go(id,rows,joint)
3099| await go('edge',[s.replace('-10','-12'),b.replace('-10','-11'),b.replace('-10','-12')],q.map((l,i)=>i>=8?l.replaceAll('50','25'):l).join('\\n'))
3100| await go('three',['','','',u,v],q.map((l,i)=>i===5?l.slice(0,-1)+'bad':l).join('\\n'),[INTRA_HEADER,'X,2026-03-09,2026-03-09T10:00:00Z,regular,100,100,100,100,1','','','','X,2026-03-09,2026-03-09T11:00:00Z,regular,100,100,100,100,bad'].join('\\n'))
3101| await go('cross',['','','',v.slice(1),v],q.map((l,i)=>i===5?l.slice(0,-1)+'bad':l).join('\\n'))
3102| await go('symbols',[],[PRICE_HEADER,...Array.from({length:21},(_,i)=>q[5].replace('X','Z'+i))].join('\\n'))
3103| const many=Array(10005).fill(v)
3104| await go('cap',many);await go('multi',[a,...many.slice(1)])
3105| for (const h of ['symbol,action_type','symbol,ex_date,action_type,cash_amount,split_num','\"symbol\"x,ex_date,action_type','\"symbol'])for(const n of [1,10005]){
3106| const z=parseActionsCsv([h,...many.slice(0,n)].join('\\n'),'actions:a')
3107| r[h+n]=[z.unavailableCode,z.dataRowCount,z.rows.length,z.droppedRows.length]}
3108| writeFileSync('/tmp/r6.json',JSON.stringify(r))
3109| })
3110| EOF
3111| npm test -- --no-cache repro-r5 fix5-regressions round6 repro-r6 --reporter=verbose >/tmp/suite 2>&1" in /home/hatch/workspace/p048-establishment-r6
3112|  exited 1 in 3134ms:
3113| exec
3114| /bin/bash -lc "tail -28 /tmp/suite; ls -l /tmp/r6.json; rg -n 'FILE_TOO_LARGE|INVALID_UTF8|EMPTY_FILE|TOO_MANY_ROWS|counting stopped' tests/unit/{fix4*,csv*,repro-r4*,worker*}.ts|head -30; rg -n 'SPLIT|indeterminate|ROW|price' src/core/session-audit.ts|tail -22; rg -n 'maxFile|FILE_TOO|INVALID_UTF|EMPTY_FILE' src/io/csv.ts; sed -n '306,353p' src/core/distribution-audit.ts; rg -n 'manifest|key order|sort|ID' tests/unit/{export*,repro-r11*}.ts|head -20" in /home/hatch/workspace/p048-establishment-r6
3115|  succeeded in 0ms:
3116| +     "Session labels are taken as given in the input and are never inferred.",
3117| +     "Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.",
3118| +     "Distribution multiplier matching uses a fixed 0.1% relative tolerance.",
3119| +     "Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.",
3120| +     "No external data is fetched; the audit uses only the supplied files.",
3121| +     "Raw input data is not modified; the report only describes the supplied rows.",
3122| +     "File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.",
3123| +     "File intraday:i had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.",
3124| +     "File prices:p had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully."
3125| +   ],
3126| +   "raw_data_modified": false
3127| + }
3128| 
3129|  ❯ go tests/unit/round6.test.ts:88:163
3130| 
3131|  ❯ tests/unit/round6.test.ts:94:1
3132| 
3133| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯
3134| 
3135| 
3136|  Test Files  2 failed | 3 passed (5)
3137|       Tests  3 failed | 51 passed (54)
3138|    Start at  06:18:22
3139|    Duration  2.54s (tests 74%, transform 17%, import 8%, worker 1%)
3140| 
3141|     Isolate  5 workers spawned · ~501ms startup each (spawn + environment, per file)
3142|              at least ~334ms faster with isolate: false — reuses workers across files instead of one per file
3143| 
3144| ls: cannot access '/tmp/r6.json': No such file or directory
3145| tests/unit/repro-r4-astra.test.ts:236:    expect(report.limitations.some((l) => l.includes('TOO_MANY_ROWS'))).toBe(true);
3146| tests/unit/repro-r4-coordinator.test.ts:429:    expect(text).toContain('TOO_MANY_ROWS');
3147| tests/unit/repro-r4-coordinator.test.ts:454:    expect(JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0])).toContain('INVALID_UTF8');
3148| tests/unit/repro-r4-coordinator.test.ts:456:    expect(JSON.stringify(byCategory(report, 'SESSION', 'X')[0])).toContain('INVALID_UTF8');
3149| tests/unit/repro-r4-coordinator.test.ts:542:    expect(JSON.stringify(byCategory(result.report, 'SPLIT', 'X')[0])).toContain('INVALID_UTF8');
3150| tests/unit/repro-r4-coordinator.test.ts:554:    // Whole-file limit rejection (TOO_MANY_ROWS), fix-4 K-07
3151| tests/unit/repro-r4-coordinator.test.ts:563:    expect(rejected.unavailableCode).toBe('TOO_MANY_ROWS');
3152| tests/unit/repro-r4-coordinator.test.ts:570:    expect(rejected.issues[0]?.message).toContain('counting stopped');
3153| tests/unit/fix4-regressions.test.ts:281:      'File actions:actions.csv was unavailable (TOO_MANY_ROWS); no usable rows could be '
3154| tests/unit/csv-parse.test.ts:128:    expect(codes(parsePricesCsv('', 'p.csv'))).toContain('EMPTY_FILE');
3155| tests/unit/csv-parse.test.ts:134:    expect(codes(bad)).toContain('INVALID_UTF8');
3156| tests/unit/csv-parse.test.ts:139:    expect(codes(tooBig)).toContain('FILE_TOO_LARGE');
3157| tests/unit/csv-parse.test.ts:149:    expect(codes(result)).toContain('TOO_MANY_ROWS');
3158| tests/unit/worker.test.ts:103:    expect(result.report.findings.some((f) => f.category === 'VALIDATION' && f.code === 'INVALID_UTF8')).toBe(true);
3159| 47:  /** Daily price rows dropped for this session date (fix-3 M-03). */
3160| 166:  const priceFields: [Decimal, Decimal][] = [
3161| 172:  const pricesMatch = priceFields.every(([value, dailyValue]) =>
3162| 179:  return pricesMatch && volumeMatches;
3163| 225:  pricesUnavailableCode?: string,
3164| 274:  // share declared price/volume bases. With either basis UNKNOWN a numeric
3165| 277:  const basisUnknown = config.priceBasis === 'UNKNOWN' || config.volumeBasis === 'UNKNOWN';
3166| 352:      formulaId: 'SESSION.DROPPED_ROWS',
3167| 374:          (rows) => `${rows.length} daily price row(s) for this session date were dropped during `
3168| 376:          (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
3169| 426:  if (pricesUnavailableCode !== undefined) {
3170| 428:      `The prices file is unavailable (${pricesUnavailableCode}); `
3171| 429:      + 'no daily price rows could be read for comparison.',
3172| 436:        (rows) => `${rows.length} daily price row(s) for this session date were dropped before `
3173| 438:        (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
3174| 467:  if (config.priceBasis === 'UNKNOWN') {
3175| 469:      'The price basis is undeclared, so whether the daily and intraday prices share a basis '
3176| 513:  prices: readonly PriceRow[],
3177| 518:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
3178| 521:  for (const row of prices) {
3179| 570:  // rules as dropped intraday rows. Dropped price rows never create
3180| 596:      unavailableFiles.prices,
3181| 337:  result.unavailableCode = 'FILE_TOO_LARGE';
3182| 339:    code: 'FILE_TOO_LARGE',
3183| 342:    message: `The file has ${byteSize} bytes. The limit is ${LIMITS.maxFileBytes} bytes.`,
3184| 426:  if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);
3185| 433:    report('EMPTY_FILE', 'The CSV file is empty.');
3186| 434:    result.unavailableCode = 'EMPTY_FILE';
3187| 441:    report('EMPTY_FILE', 'The CSV file is empty.');
3188| 442:    result.unavailableCode = 'EMPTY_FILE';
3189| 841:  if (bytes.length > LIMITS.maxFileBytes) return fileTooLarge(result, bytes.length);
3190| 848:      code: 'INVALID_UTF8', severity: 'ERROR', file: fileName,
3191| 851:    result.unavailableCode = 'INVALID_UTF8';
3192|   // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
3193|   // expected multiplier always counts the total distribution once, whichever
3194|   // way the Dividends field is declared. Field semantics only choose the
3195|   // mechanism explanation attached to a failure code.
3196|   if (byKind('TOTAL').matches) {
3197|     // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
3198|     // undeclared price basis keeps the match conditional.
3199|     if (config.priceBasis === 'UNKNOWN') {
3200|       return {
3201|         conclusion: 'INDETERMINATE',
3202|         conditionalNote:
3203|           'The observed multiplier matches the total-distribution expectation, but the price '
3204|           + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
3205|           + 'cannot be verified.',
3206|       };
3207|     }
3208|     return { conclusion: 'CONSISTENT' };
3209|   }
3210|   // Fix-2 N-04: confirming an inconsistency requires a declared price
3211|   // basis (Book §6.5) — D/P_prev is meaningless if amounts and P_prev
3212|   // may sit on different bases. Under an UNKNOWN basis every would-be
3213|   // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
3214|   // R-08 rule; the mechanism code and conditional evidence are kept.
3215|   const confirm = (code?: string): ConclusionOutcome =>
3216|     config.priceBasis === 'UNKNOWN'
3217|       ? {
3218|         conclusion: 'SUSPECTED_ANOMALY',
3219|         code,
3220|         conditionalNote:
3221|           'The observed multiplier deviates from the total-distribution expectation, but the '
3222|           + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
3223|           + 'basis cannot be verified and the deviation cannot be confirmed.',
3224|       }
3225|       : { conclusion: 'CONFIRMED_INCONSISTENCY', code };
3226|   if (byKind('DOUBLE_COUNT').matches) {
3227|     return confirm('CAPITAL_GAIN_DOUBLE_COUNT');
3228|   }
3229|   if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
3230|     return confirm('CAPITAL_GAIN_NOT_ADJUSTED');
3231|   }
3232|   return confirm();
3233| }
3234| 
3235| interface IntervalCluster {
3236|   groups: DistributionGroup[];
3237|   prevRow?: PriceRow;
3238|   exRow?: PriceRow;
3239| }
3240| tests/unit/export.test.ts:29:    manifest: [
3241| tests/unit/export.test.ts:55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
3242| tests/unit/export.test.ts:86:      'input_manifest',
3243| tests/unit/export.test.ts:102:    const manifest = parsed.input_manifest as Record<string, unknown>[];
3244| tests/unit/export.test.ts:103:    expect(manifest[0]).toEqual({
3245| tests/unit/export-render.test.ts:47:    manifest: [
3246| tests/unit/repro-r11-r12-r14-traceability.test.ts:45:  it('every row ref resolves to exactly one manifest hash', async () => {
3247| tests/unit/repro-r11-r12-r14-traceability.test.ts:62:    // Fix-2 N-05 supersedes the R-11 collision-only scheme: the manifest
3248| tests/unit/repro-r11-r12-r14-traceability.test.ts:112:    const validation = report.findings.filter((f) => f.category === 'VALIDATION');
3249| tests/unit/repro-r11-r12-r14-traceability.test.ts:119:      { prices: [], actions: [], intraday: [], manifest: [] },
3250| 
3251| exec
3252| /bin/bash -lc "grep -E 'Expected:|AssertionError|FAIL ' /tmp/suite|cut -c1-150; sed -n '126,141p' tests/unit/csv-parse.test.ts; grep -n '2026-03-09' /tmp/r6/tests/unit/round6.test.ts; grep -n 'row_refs\\|intraday:i:\\|actions:a:\\|prices:p:' /tmp/suite|tail -20" in /home/hatch/workspace/p048-establishment-r6
3253|  succeeded in 0ms:
3254|  FAIL  tests/unit/repro-r6-coordinator.test.ts > R6-Q2 joint interval: other-date certain cash row wording > a reliably other-dated cash row must not 
3255| AssertionError: expected 'No usable cash distribution record is…' not to contain 'their symbol or date cannot be proven'
3256| Expected: "their symbol or date cannot be proven"
3257|  FAIL  tests/unit/repro-r6-coordinator.test.ts > R6-Q2 joint interval: other-date certain cash row wording > certain branch: an other-date certain cas
3258| AssertionError: expected 'Every cash distribution record for 20…' not to contain 'may also involve 2026-03-10'
3259| Expected: "may also involve 2026-03-10"
3260|  FAIL  tests/unit/round6.test.ts > R6 observations
3261| AssertionError: expected '{\n  "schema_version": "actionaudit.r…' to contain 'actions:a:6'
3262|     expect(ragged.rows).toEqual([]);
3263|     expect(codes(ragged)).toContain('RAGGED_ROW');
3264|     expect(codes(parsePricesCsv('', 'p.csv'))).toContain('EMPTY_FILE');
3265|   });
3266| 
3267|   it('rejects non-UTF-8 bytes and oversized files', () => {
3268|     const bad = parsePricesBytes(new Uint8Array([0xff, 0xfe, 0x41, 0x42]), 'p.csv');
3269|     expect(bad.rows).toEqual([]);
3270|     expect(codes(bad)).toContain('INVALID_UTF8');
3271| 
3272|     const big = new Uint8Array(25 * 1024 * 1024 + 1).fill(0x61);
3273|     const tooBig = parsePricesBytes(big, 'p.csv');
3274|     expect(tooBig.rows).toEqual([]);
3275|     expect(codes(tooBig)).toContain('FILE_TOO_LARGE');
3276|   });
3277| 
3278| 61:      `${s},2026-03-09,100,100,100,100,100,1`,
3279| 94:await go('three',['','','',u,v],q.map((l,i)=>i===5?l.slice(0,-1)+'bad':l).join('\n'),[INTRA_HEADER,'X,2026-03-09,2026-03-09T10:00:00Z,regular,100,100,100,100,1','','','','X,2026-03-09,2026-03-09T11:00:00Z,regular,100,100,100,100,bad'].join('\n'))
3280| 338:+           "observed": "INVALID_NUMBER at prices:p:6",
3281| 339:+           "row_refs": [
3282| 371:+           "row_refs": [
3283| 383:+           "observed": "INVALID_NUMBER at intraday:i:6",
3284| 384:+           "row_refs": [
3285| 390:+           "explanation": "1 intraday row(s) for this session date were dropped during parsing or validation (for example a missing session label) (intraday:i:6), so the surviving bars cannot verify the regular-session reconstruction."
3286| 394:+           "observed": "INVALID_NUMBER at prices:p:6",
3287| 395:+           "row_refs": [
3288| 401:+           "explanation": "1 daily price row(s) for this session date were dropped during parsing or validation (prices:p:6), so the daily bar identity is ambiguous or missing and the session comparison benchmark cannot be trusted."
3289| 411:+         "1 daily price row(s) for this session date were dropped before the audit (INVALID_NUMBER) (prices:p:6); the daily bar identity is ambiguous or missing.",
3290| 412:+         "1 intraday row(s) for this session date were dropped before the audit (INVALID_NUMBER) (intraday:i:6); their session labels and values are unavailable."
3291| 421:+       "hypothesis": "Validation issue MISSING_SYMBOL (ERROR) at actions:a:5: The symbol is missing.",
3292| 426:+           "row_refs": [
3293| 439:+           "row_refs": [
3294| 462:+       "hypothesis": "Validation issue INVALID_NUMBER (ERROR) at intraday:i:6: volume must be an integer (optional sign followed by digits). Received \"bad\".",
3295| 467:+           "row_refs": [
3296| 480:+           "row_refs": [
3297| 503:+       "hypothesis": "Validation issue INVALID_NUMBER (ERROR) at prices:p:6: volume must be an integer (optional sign followed by digits). Received \"bad\".",
3298| 508:+           "row_refs": [
3299| 521:+           "row_refs": [
3300| 
3301| exec
3302| /bin/bash -lc "cd /tmp/r6; sed -i \"s/\\['','','',/['','','','',/g;s/import {parseActionsCsv}/import {parseActionsCsv,parsePricesBytes}/; /writeFileSync('\\/tmp/i for(const bytes of [new Uint8Array(),new Uint8Array([255]),new Uint8Array(25*1024*1024+1)]){const z=parsePricesBytes(bytes,'prices:p');r[z.unavailableCode"'!]=z.dataRowCount}" tests/unit/round6.test.ts
3303| npm test -- --no-cache repro-r5 fix5-regressions round6 >/tmp/good; tail -12 /tmp/good; python3 - <<'"'PY'
3304| import json
3305| for k,x in json.load(open('/tmp/r6.json')).items():
3306|  if type(x)"'!=dict: print(k,x);continue
3307|  print(k,[(f['"'category'][0],f.get('eventDate','')[-2:],f['status'][:3]) for f in x['findings'] if f['category']"'!='"'VALIDATION'])
3308| PY" in /home/hatch/workspace/p048-establishment-r6
3309|  succeeded in 2865ms:
3310| > actionaudit@0.1.0 test
3311| > vitest run --no-cache repro-r5 fix5-regressions round6
3312| 
3313| 
3314|  RUN  v5.1.2 /tmp/r6
3315| 
3316| 
3317|  Test Files  4 passed (4)
3318|       Tests  38 passed (38)
3319|    Start at  06:18:40
3320|    Duration  2.20s (tests 77%, import 13%, transform 8%, worker 1%)
3321| 
3322| usable [('S', '10', 'CON')]
3323| dropped [('S', '10', 'SUS')]
3324| absent [('S', '10', 'SUS')]
3325| unknown [('S', '10', 'SUS')]
3326| rejected [('S', '10', 'SUS')]
3327| mix [('S', '10', 'SUS')]
3328| off [('S', '10', 'SUS')]
3329| offU [('S', '10', 'SUS')]
3330| offB [('S', '10', 'SUS')]
3331| outside [('S', '10', 'SUS')]
3332| offSym [('S', '10', 'SUS')]
3333| offType [('S', '10', 'SUS'), ('D', '09', 'IND')]
3334| bounds [('S', '10', 'SUS')]
3335| recordOff [('S', '10', 'IND')]
3336| central [('S', '10', 'SUS'), ('D', '10', 'IND')]
3337| rich [('S', '10', 'SUS'), ('D', '10', 'IND')]
3338| none [('S', '10', 'SUS')]
3339| cash [('S', '12', 'SUS'), ('D', '10', 'IND')]
3340| A [('S', '12', 'SUS'), ('D', '10', 'IND')]
3341| B [('S', '12', 'SUS'), ('D', '10', 'IND')]
3342| sym [('S', '12', 'SUS'), ('D', '10', 'IND')]
3343| other [('S', '12', 'SUS'), ('D', '10', 'IND'), ('D', '11', 'IND')]
3344| both [('S', '12', 'SUS'), ('D', '10', 'IND'), ('D', '11', 'IND')]
3345| triple [('S', '12', 'SUS'), ('D', '10', 'IND')]
3346| live [('S', '12', 'SUS'), ('D', '10', 'IND')]
3347| sameCode [('S', '12', 'SUS'), ('D', '10', 'IND')]
3348| knownOnly [('S', '12', 'SUS'), ('D', '10', 'IND'), ('D', '11', 'IND')]
3349| edge [('S', '10', 'SUS'), ('S', '12', 'SUS')]
3350| three [('S', '10', 'SUS'), ('D', '10', 'IND'), ('S', '09', 'IND')]
3351| cross [('S', '10', 'SUS'), ('D', '10', 'IND')]
3352| symbols []
3353| cap [('S', '10', 'SUS')]
3354| multi [('S', '10', 'SUS')]
3355| symbol,action_type1 ['MISSING_REQUIRED_COLUMN', 1, 0, 0]
3356| symbol,action_type10005 ['TOO_MANY_ROWS', 10001, 0, 0]
3357| symbol,ex_date,action_type,cash_amount,split_num1 [None, 1, 0, 1]
3358| symbol,ex_date,action_type,cash_amount,split_num10005 ['TOO_MANY_ROWS', 10001, 0, 0]
3359| "symbol"x,ex_date,action_type1 ['INVALID_CSV', 1, 0, 0]
3360| "symbol"x,ex_date,action_type10005 ['INVALID_CSV', 10005, 0, 0]
3361| "symbol1 ['PARSE_UNTERMINATED_QUOTE', 1, 0, 0]
3362| "symbol10005 ['PARSE_UNTERMINATED_QUOTE', 10005, 0, 0]
3363| EMPTY_FILE 0
3364| INVALID_UTF8 0
3365| FILE_TOO_LARGE 0
3366| 
3367| exec
3368| /bin/bash -lc "python3 - <<'PY'
3369| import json
3370| d=json.load(open('/tmp/r6.json'))
3371| for k in 'usable unknown offSym central offType rejected recordOff edge A both triple live cross'.split():
3372|  f=next(f for f in d[k]['findings'] if f['category']==('DISTRIBUTION' if k in 'A both triple live cross'.split() else 'SPLIT'))
3373|  print(k,f['hypothesis'],f['missingEvidence'])
3374|  for e in f['supportingEvidence']+f['counterEvidence']:
3375|   if 'RECORD' in e['formulaId'] or 'DROPPED' in e['formulaId']:print(e['observed'],e['explanation'],[r['row'] for r in e['rowRefs']])
3376| PY
3377| rg -n 'action|symbol' src/core/validate.ts|tail -19; sed -n '163,180p' src/worker/audit.worker.ts; rg -n 'it\\(' tests/unit/fix5*; rg -n 'indeterminate|suspected|unknown' docs/DATA_DICTIONARY.md|grep -E '262|unavailable|dropped'|cut -c1-230|tail -8" in /home/hatch/workspace/p048-establishment-r6
3378|  succeeded in 0ms:
3379| usable X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). ['The window and basis declarations are complete.']
3380| 2:1 The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10. [2]
3381| unknown X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). ['Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:2).', '1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete.']
3382| split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2) Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split. [2]
3383| MISSING_SYMBOL at actions:a:2 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input. [2]
3384| offSym X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). ['Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:2).', '1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete.']
3385| split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2) Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split. [2]
3386| MISSING_SYMBOL at actions:a:2 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input. [2]
3387| central X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). ['Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).', '1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.']
3388| split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split. [2]
3389| UNKNOWN_ACTION_TYPE at actions:a:2 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input. [2]
3390| offType X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). ['Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).', '1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.']
3391| split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2) Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split. [2]
3392| UNKNOWN_ACTION_TYPE at actions:a:2 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input. [2]
3393| rejected X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: MULTI_LAYER_HEADER). ['No usable corporate action record is available for the suspected split (the actions file is unavailable: MULTI_LAYER_HEADER); whether a split record exists cannot be determined.']
3394| no usable split action record (actions file unavailable: MULTI_LAYER_HEADER) The actions file is unavailable, so no usable corporate action record can be consulted for this date and the jump cannot be confirmed as a split. [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
3395| recordOff X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). ['1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.']
3396| 2:1 The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10. [2]
3397| INVALID_SPLIT_RATIO at actions:a:3 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input. [3]
3398| edge X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. ['A corporate action record for the suspected split is missing.', 'A dropped split record dated 2026-03-11 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.', '1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.']
3399| no split action record No corporate action record declares a split at this date, so the jump cannot be confirmed as a split. [2, 3, 4, 5, 6, 7, 8]
3400| dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:3) A dropped split record dated 2026-03-11 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump. [3]
3401| INVALID_SPLIT_RATIO at actions:a:3 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input. [3]
3402| A X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). ['2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_DATE); whether they involve a cash distribution for this date, and any amount, is unknown.']
3403| amounts unknown (no usable cash distribution record) No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown. [2, 3]
3404| UNKNOWN_ACTION_TYPE at actions:a:2; INVALID_DATE at actions:a:3 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged. [2, 3]
3405| both X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. ['2 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER, INVALID_NUMBER); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown.']
3406| amounts unknown (no usable cash distribution record) Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown. [2, 3]
3407| INVALID_NUMBER at actions:a:2; INVALID_NUMBER at actions:a:3 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged. [2, 3]
3408| triple X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). ['3 dropped action row(s) falls in the interval (actions:a:2, actions:a:4) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (INVALID_NUMBER, UNKNOWN_ACTION_TYPE, INVALID_DATE); the dropped cash amounts are unknown, whether the cash-type rows with attribution unknown belong to this symbol and date is unknown, and whether the unknown-type rows involve a cash distribution is unknown.']
3409| amounts unknown (no usable cash distribution record) Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown. [2, 4, 3]
3410| INVALID_NUMBER at actions:a:2; UNKNOWN_ACTION_TYPE at actions:a:4; INVALID_DATE at actions:a:3 3 dropped action row(s) falls in the interval (actions:a:2, actions:a:4) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged. [2, 4, 3]
3411| live X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). ['1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (INVALID_DATE); whether they involve a cash distribution for this date, and any amount, is unknown.']
3412| cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts. [2]
3413| INVALID_DATE at actions:a:3 1 dropped action row(s) may fall in the interval (attribution unknown) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged. [3]
3414| cross X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). ['1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); whether they involve a cash distribution for this date, and any amount, is unknown.', '1 dropped price row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the interval input is incomplete.']
3415| cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts. [7]
3416| MISSING_SYMBOL at actions:a:6 1 dropped action row(s) may fall in the interval (attribution unknown) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged. [6]
3417| INVALID_NUMBER at prices:p:6 1 dropped price row(s) falls in the interval and were dropped during parsing or validation, so the interval endpoints and factors rest on incomplete input. [6]
3418| 70:    // R-24: an invalid row must not occupy the (symbol, date) dedupe key
3419| 71:    // or the symbol's currency slot — the first *valid* row wins, and a
3420| 75:      const dates = datesBySymbol.get(symbol);
3421| 77:        issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
3422| 80:          const expected = currencies.get(symbol);
3423| 84:              `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
3424| 91:          else datesBySymbol.set(symbol, new Set([date]));
3425| 92:          if (currency !== undefined && !currencies.has(symbol)) currencies.set(symbol, currency);
3426| 105:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
3427| 111:    const { actionType, splitNum, splitDen, cashAmount } = row;
3428| 113:    if (actionType === 'stock_split' || actionType === 'reverse_split') {
3429| 115:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
3430| 118:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
3431| 121:        const validDirection = actionType === 'stock_split' ? splitNum > splitDen : splitNum < splitDen;
3432| 123:          issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
3433| 128:          row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
3434| 134:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
3435| 141:          row, 'UNEXPECTED_FIELD', `Unexpected split_num ${splitNum} on a ${actionType} row.`,
3436| 147:          row, 'UNEXPECTED_FIELD', `Unexpected split_den ${splitDen} on a ${actionType} row.`,
3437|   // rejected so limitations and finding anchors name the right file
3438|   // instead of degrading to an unnamed input.
3439|   const stampLimitFile = (
3440|     validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
3441|   ): void => {
3442|     if (file === undefined) return;
3443|     for (const issue of validated.issues) {
3444|       if (issue.file === undefined
3445|         && (issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS')) {
3446|         issue.file = identityOf(file);
3447|       }
3448|     }
3449|   };
3450|   stampLimitFile(pricesValidated, pricesFile);
3451|   stampLimitFile(actionsValidated, actionsFile);
3452|   stampLimitFile(intradayValidated, intradayFile);
3453|   const issues: ValidationIssue[] = [
3454|     ...pricesParsed.issues, ...pricesValidated.issues,
3455| 73:  it('an off-date dropped split record is stated as window evidence, not as an event-date record', async () => {
3456| 96:  it('an off-date record outside the window leaves the absent tier untouched', async () => {
3457| 110:  it('same-date and off-date dropped split records are stated apart', async () => {
3458| 130:  it('an off-date record plus an unattributable row leaves existence undetermined', async () => {
3459| 154:  it('symbol-unreliable cash row cannot prove cash identity for the date', async () => {
3460| 173:  it('a cash row certain only for another ex-date of the joint interval does not prove this date', async () => {
3461| 198:  it('distribution interval wording carries file identities per row', async () => {
3462| 220:  it('session dropped-row wording carries file identities per row', async () => {
3463| 244:  it('a header tokenizer error combined with overflow reports the full encountered count', () => {
3464| 254:  it('a row-limit rejection caps at limit+1 and limitations disclose the cap', async () => {
3465| 273:  it('a multi-layer rejection past the limit reports the full count and claims no cap', async () => {
3466| 293:  it('no actions file: not-provided wording in hypothesis, evidence, and limitations', async () => {
3467| 304:  it('a provided usable empty actions file keeps the absent tier and no not-provided limitation', async () => {
3468| 315:  it('a provided but rejected actions file keeps the unavailable tier, not not-provided', async () => {
3469| 262:Rows dropped by parsing or validation are carried into the audit checks as structured `DroppedRow` entries (`role`, `file`, `row`, `code`, symbol/date/action-type identity, and per-field reliability flags `reliableSymbol`/`rel
3470| 
3471| exec
3472| /bin/bash -lc "sed -n '262p' docs/DATA_DICTIONARY.md; sed -n '648,685p' src/core/distribution-audit.ts; sed -n '256,276p;346,384p' src/core/session-audit.ts; sed -n '570,627p' src/io/csv.ts; sed -n '181,201p' src/worker/audit.worker.ts; sed -n '160,196p' evidence/review/astra_final_round5.md; grep -E '"'^ ✓|''^ ×|''^ [✓×]'"' /tmp/suite|cut -c1-70|tail -17; rg -n 'SPLIT|DISTRIBUTION|CONFIRMED' src/core/types.ts|head -15" in /home/hatch/workspace/p048-establishment-r6
3473|  succeeded in 0ms:
3474| Rows dropped by parsing or validation are carried into the audit checks as structured `DroppedRow` entries (`role`, `file`, `row`, `code`, symbol/date/action-type identity, and per-field reliability flags `reliableSymbol`/`reliableDate`/`reliableActionType`; `FileParseResult.droppedRows` plus validation drops assembled by the Worker). Per-field reliability (fix-3, alignment provability tightened by fix-4 K-01): each attribution field is reliable only when its own cell parsed cleanly — present, calendar-valid for dates, a member of `ACTION_TYPES` for `action_type` (fix-4 K-06), unpolluted by any malformed quote in the record (every malformed field counts), not swallowed by an unterminated quote — and its column alignment is provable: the record's field count equals the header field count and the field sits before any unterminated quote's opening position (the quote then occupies the last column, so the fields before it are provably aligned). A ragged record (field count differing from the header), an extra cell written before an unterminated quote, and an early unterminated quote (field count below the header) all leave alignment unprovable — an extra leading cell can shift every field into plausible-but-wrong columns — so that field and every field after it are unreliable. Value fields carry a value only when reliable; an unreliable field is treated as unknown. An unterminated quote keeps CSV semantics (content runs to EOF) but every swallowed physical line becomes its own dropped record with fully unreliable attribution. Propagation is unified (fix-2) and scoped by reliable fields only (fix-3): a reliable symbol excludes other symbols, a reliable date bounds propagation to windows/intervals/session dates covering it, and an unreliable field widens conservatively. A dropped intraday row makes its `(symbol, sessionDate)` session check `INDETERMINATE`; a dropped daily price row (including a duplicate removed by validation) likewise makes its session check `INDETERMINATE` because the comparison benchmark is ambiguous or missing; a dropped price row downgrades the split checks whose windows cover its date and the distribution checks whose intervals cover it (`CONSISTENT` → `INDETERMINATE`, `CONFIRMED` → `SUSPECTED`) and breaks the distribution cumulative chains; a dropped cash or unrecognized-type action row makes every member of its observation interval `INDETERMINATE`; a dropped split record makes interval distribution checks `INDETERMINATE` (factor unknown) and downgrades split checks whose windows cover its ex-date. Evidence wording separates certain coverage ("falls in the interval") from possible coverage ("may fall in the interval (attribution unknown)"), and per-row wording carries the row's file identity (`role:fileName:row`, fix-5 L-03) so rows from different files sharing a physical row number stay distinguishable and map one-to-one onto the structured `RowRef`s. Record-existence evidence keeps the existence set apart from the window set (fix-5 L-01): a dropped split record proves a record at the event date only when its attribution is certain, its type reliably split, and its ex-date equals the event date; a dropped split record reliably dated inside the window but on another date is stated as window evidence ("whether it relates to this jump is unknown"), never as an event-date record. Cash identity for a distribution ex-date likewise requires a reliably cash-typed dropped row with certain attribution to that symbol and exact ex-date (fix-5 L-02); cash-typed rows with unreliable symbol or date attribution are stated as attribution unknown and the amounts stay unknown. Downgrades only ever weaken a conclusion, and the affected findings cite the dropped rows. A provided file rejected as a whole (oversized, invalid UTF-8, header structure errors, row limits) is recorded as unavailable input (`AuditInput.unavailableFiles`): dependent checks state that the file is unavailable instead of asserting that records do not exist. An optional file that was not provided at all is recorded separately (`AuditInput.notProvidedFiles`, fix-5 L-05): dependent checks and the report limitations state that no file was provided ("no actions file was provided"), distinct both from unavailability and from a usable file containing no applicable record.
3475|         + 'is smaller than the capital-gain total: subtracting would make the ordinary amount '
3476|         + 'negative, so the records contradict the declared semantics.',
3477|     });
3478|   }
3479|   if (dropped.length > 0) {
3480|     counterEvidence.push({
3481|       formulaId: 'DIST.DROPPED_ACTION',
3482|       observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
3483|       rowRefs: droppedCashRefs,
3484|       explanation:
3485|         `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
3486|         + 'and bear on this distribution; they were dropped during parsing or validation, '
3487|         + 'so the total distribution amount is unknown and the check cannot be judged.',
3488|     });
3489|   }
3490|   if (droppedSplits.length > 0) {
3491|     counterEvidence.push({
3492|       formulaId: 'DIST.DROPPED_SPLIT_ACTION',
3493|       observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
3494|       rowRefs: droppedSplitRefs,
3495|       explanation:
3496|         `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
3497|         + 'and were dropped during parsing or validation, so the split factor in the observed '
3498|         + 'multiplier is unknown and cannot be stripped.',
3499|     });
3500|   }
3501|   if (droppedPrices.length > 0) {
3502|     counterEvidence.push({
3503|       formulaId: 'DIST.DROPPED_PRICE_ROW',
3504|       observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
3505|       rowRefs: droppedPriceRefs,
3506|       explanation:
3507|         `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
3508|         + 'and were dropped during parsing or validation, so the interval endpoints and '
3509|         + 'factors rest on incomplete input.',
3510|     });
3511|   }
3512|   for (const interpretation of interpretations) {
3513|     || droppedPrices.length > 0
3514|   ) {
3515|     // Missing daily bar, missing regular bars, unparseable timestamps, or an
3516|     // unknown label: no verified regular-session conclusion is possible.
3517|     conclusion = 'INDETERMINATE';
3518|   } else if (regularMatchesDaily === true && allMatchesDaily === true) {
3519|     conclusion = 'CONSISTENT';
3520|   } else if (regularMatchesDaily === true && allMatchesDaily === false) {
3521|     conclusion = 'SUSPECTED_ANOMALY';
3522|     code = 'SESSION_CONTAMINATION_SUSPECTED';
3523|   } else if (regularMatchesDaily === false && allMatchesDaily === true) {
3524|     conclusion = 'SUSPECTED_ANOMALY';
3525|     code = 'SESSION_CONTAMINATION_SUSPECTED';
3526|   } else {
3527|     conclusion = 'CONFIRMED_INCONSISTENCY';
3528|   }
3529| 
3530|   // R-08 (Plan §0.5): the comparison presumes the daily and intraday series
3531|   // share declared price/volume bases. With either basis UNKNOWN a numeric
3532|   // match stays conditional (INDETERMINATE) and a numeric mismatch cannot
3533|   // be confirmed (SUSPECTED_ANOMALY); SUSPECTED outcomes are unchanged.
3534|         'Bars with the unknown session label are excluded from both aggregations; because their '
3535|         + 'true session is undeclared, the regular-session reconstruction cannot be verified.',
3536|     });
3537|   }
3538|   if (dropped.length > 0) {
3539|     counterEvidence.push({
3540|       formulaId: 'SESSION.DROPPED_ROWS',
3541|       observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
3542|       rowRefs: droppedRowRefs,
3543|       explanation:
3544|         sessionCoverageClauses(
3545|           droppedAffecting,
3546|           (rows) => `${rows.length} intraday row(s) for this session date were dropped during parsing or `
3547|             + `validation (for example a missing session label) (${rowList(rows)})`,
3548|           (rows) => `${rows.length} dropped intraday row(s) may belong to this session date `
3549|             + `(attribution unknown) and were dropped during parsing or validation (${rowList(rows)})`,
3550|         )
3551|         + ', so the surviving bars cannot verify the regular-session reconstruction.',
3552|     });
3553|   }
3554|   if (droppedPrices.length > 0) {
3555|     counterEvidence.push({
3556|       formulaId: 'SESSION.DROPPED_DAILY_BAR',
3557|       observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
3558|       rowRefs: droppedPriceRefs,
3559|       explanation:
3560|         sessionCoverageClauses(
3561|           droppedPricesAffecting,
3562|           (rows) => `${rows.length} daily price row(s) for this session date were dropped during `
3563|             + `parsing or validation (${rowList(rows)})`,
3564|           (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
3565|             + `(attribution unknown) and were dropped during parsing or validation (${rowList(rows)})`,
3566|         )
3567|         + ', so the daily bar identity is ambiguous or missing and the session comparison '
3568|         + 'benchmark cannot be trusted.',
3569|     });
3570|   }
3571|   if (regularMatchesDaily === false && allMatchesDaily === false && daily !== undefined) {
3572|     const differing = fieldComparisons
3573|     // unprovable, that field and every field after it are unreliable
3574|     // attribution; since the count condition is record-wide, an
3575|     // unprovable count makes every attribution field unreliable.
3576|     const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
3577|     const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
3578|     const fieldClean = (field: string): boolean => {
3579|       if (!alignmentProvable) return false;
3580|       const tokenized = detail?.tokenized;
3581|       if (tokenized === undefined) return true;
3582|       const columnIndex = columns.get(field);
3583|       if (columnIndex === undefined) return true;
3584|       if (tokenized.unterminatedFieldIndex !== undefined
3585|         && columnIndex >= tokenized.unterminatedFieldIndex) return false;
3586|       return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
3587|     };
3588|     // Fix-2 N-02: the default symbol fills attribution only when no
3589|     // symbol column is mapped (the same condition under which the formal
3590|     // parser would use it). A mapped-but-empty symbol cell is
3591|     // unattributable, never silently the default symbol's row.
3592|     let symbol: string | undefined;
3593|     let reliableSymbol = false;
3594|     if (columns.has('symbol')) {
3595|       const value = rawValue(cells, 'symbol');
3596|       reliableSymbol = fieldClean('symbol') && value !== undefined;
3597|       symbol = reliableSymbol ? value : undefined;
3598|     } else if (alignmentProvable && options.defaultSymbol?.trim()) {
3599|       symbol = options.defaultSymbol;
3600|       reliableSymbol = true;
3601|     }
3602|     const dateField = schema.role === 'prices' ? 'date'
3603|       : schema.role === 'intraday' ? 'session_date' : 'ex_date';
3604|     const dateValue = rawDate(cells, dateField);
3605|     const reliableDate = fieldClean(dateField) && dateValue !== undefined;
3606|     const actionTypeValue = schema.role === 'actions'
3607|       ? rawValue(cells, 'action_type')?.toLowerCase()
3608|       : undefined;
3609|     // Fix-4 K-06: action_type reliability uses the field's formal
3610|     // validation (membership in ACTION_TYPES), the same standard as
3611|     // calendar validity for dates. An enum-invalid value such as
3612|     // "mistyped" is unreliable attribution, never a known type.
3613|     const reliableActionType = schema.role === 'actions'
3614|       && fieldClean('action_type') && actionTypeValue !== undefined
3615|       && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
3616|     result.droppedRows.push({
3617|       role: schema.role,
3618|       file: fileName,
3619|       row: sourceRow,
3620|       code,
3621|       symbol,
3622|       date: schema.role === 'prices' && reliableDate ? dateValue : undefined,
3623|       sessionDate: schema.role === 'intraday' && reliableDate ? dateValue : undefined,
3624|       exDate: schema.role === 'actions' && reliableDate ? dateValue : undefined,
3625|       ...(reliableActionType ? { actionType: actionTypeValue } : {}),
3626|       reliableSymbol,
3627|       reliableDate,
3628|       reliableActionType,
3629|     });
3630|   };
3631|     ...actionsParsed.issues, ...actionsValidated.issues,
3632|     ...intradayParsed.issues, ...intradayValidated.issues,
3633|   ];
3634|   if (isCancelled()) return postCancelled(requestId, post);
3635| 
3636|   progress(70, 'Building input manifest');
3637|   // Manifest entries keep the original file name; (role, fileName) is
3638|   // the mapping key that recovers the RowRef identity (fix-2 N-05).
3639|   const manifest = [
3640|     await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
3641|   ];
3642|   if (actionsFile) {
3643|     manifest.push(await buildManifestEntry('actions', actionsFile.fileName, new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
3644|   }
3645|   if (intradayFile) {
3646|     manifest.push(await buildManifestEntry('intraday', intradayFile.fileName, new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
3647|   }
3648|   if (isCancelled()) return postCancelled(requestId, post);
3649| 
3650|   progress(85, 'Running audit');
3651|   // Fix-3 M-04: a provided file rejected as a whole (parse-level
3652| ---
3653| 
3654| ## 3. 五档证据抽查
3655| 
3656| ### 3.1 拆股假设
3657| 
3658| 使用上述 100→50、成交量 1→2 的跳变价格，分别改变 actions 输入。
3659| 
3660| | 档位 | 输入 | 实际观察 | 判定 |
3661| |---|---|---|---|
3662| | usable | `X,d,stock_split,,2,1` | 有记录路径，X 为 C；`SPLIT.ACTION_RECORD` 引用 a2，比例 2:1 | 正确 |
3663| | dropped | `X,d,stock_split,,-2,1` | X 为 S；`DROPPED_ACTION_RECORD` 包含 `INVALID_SPLIT_RATIO at row 2`；缺失证据为可用比例 | 正确 |
3664| | unavailable | actions 表头仅 `bad` | X 为 S；注明 `MISSING_SYMBOL`，无确定记录缺失陈述 | 正确 |
3665| | absent | 只有合法 actions 表头 | X 为 S；出现 `No corporate action record declares a split at this date` 和 `is missing` | 正确 |
3666| | unknown | `X,d,mistyped,2,,` | X 为 S；`RECORD_EXISTENCE_UNKNOWN` 明确存在性不可判断，引用 a2 | 正确 |
3667| 
3668| 代码依据为 `src/core/split-audit.ts:711,803–879,946–953` 及 `src/core/evidence.ts:114–134`。
3669| 
3670| 五个典型样本都通过。扩展检查发现两项边界问题。
3671| 
3672| 1. **窗口内其他日期的记录被当作当日记录**，见 L-01。
3673| 2. **未提供可选 actions 文件被等同于合法空文件**，见 L-05。
3674| 
3675| ### 3.2 合成分配组
3676| 
3677| 直接调用 `checkDistributionEvents` 检查内部 `amountsUnknown`、`interpretations`，同时核对 Worker 最终 finding。
3678| 
3679| | 场景 | 实际 amountsUnknown | 理论乘数 | 结论及证据 | 判定 |
3680| |---|---|---|---|---|
3681| | `mistyped,2,,` | true | 全 undefined | I；金额未知，无确定现金身份 | 正确 |
3682| | 畸形类型 `"mistyped"z,2,,` | true | 全 undefined | I；金额未知 | 正确 |
3683| | `cash_dividend,bad,,` | true | 全 undefined | I；保留现金身份，金额未知 | 正确 |
3684| | 同日可靠现金被删＋mistyped | true | 全 undefined | I；分别说明现金记录与未知类型 | 正确 |
3685| | 可用现金 2＋mistyped | false | 全 undefined | I；observed 仅列可用金额，注明 `usable records only` | 正确 |
3686| | 当日 mistyped＋日期不可靠的现金行 | true | 全 undefined | I；特定日期现金身份被过度断言 | **L-02** |
3687| | 当日现金被删＋日期不可靠现金行 | true | 全 undefined | I；后者被共同引用作确定日期记录 | **L-02** |
3688| 
3689|  ✓ tests/unit/repro-r6-coordinator.test.ts > R6-Q11 normal-file rowC
3690|  ✓ tests/unit/repro-r6-coordinator.test.ts > R6-Q12 determinism with
3691|  ✓ tests/unit/repro-r6-coordinator.test.ts > R6-Q12 determinism with
3692|  ✓ tests/unit/repro-r5-coordinator.test.ts > R5 coordinator: five-ti
3693|  ✓ tests/unit/repro-r5-coordinator.test.ts > R5 coordinator: five-ti
3694|  ✓ tests/unit/repro-r5-coordinator.test.ts > R5 coordinator: five-ti
3695|  ✓ tests/unit/repro-r5-coordinator.test.ts > R5 coordinator: evidenc
3696|  ✓ tests/unit/repro-r5-coordinator.test.ts > R5 coordinator: evidenc
3697|  ✓ tests/unit/repro-r5-coordinator.test.ts > R5 coordinator: rowCoun
3698|  ✓ tests/unit/repro-r5-coordinator.test.ts > R5 coordinator: rowCoun
3699|  ✓ tests/unit/repro-r5-astra.test.ts > L-01 window-scoped dropped sp
3700|  ✓ tests/unit/repro-r5-astra.test.ts > L-02 type-reliable but attrib
3701|  ✓ tests/unit/repro-r5-astra.test.ts > L-02 type-reliable but attrib
3702|  ✓ tests/unit/repro-r5-astra.test.ts > L-03 cross-file same row numb
3703|  ✓ tests/unit/repro-r5-astra.test.ts > L-04 header rejection combine
3704|  ✓ tests/unit/repro-r5-astra.test.ts > L-05 actions file not provide
3705|  × tests/unit/round6.test.ts > R6 observations 444ms
3706| 4:  'CONFIRMED_INCONSISTENCY', 'SUSPECTED_ANOMALY', 'CONSISTENT', 'INDETERMINATE',
3707| 11:export const PRICE_BASES = ['UNADJUSTED', 'SPLIT_ADJUSTED', 'UNKNOWN'] as const;
3708| 35:export const FINDING_CATEGORIES = ['SPLIT', 'DISTRIBUTION', 'SESSION', 'VALIDATION'] as const;
3709| 119:export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
3710| 
3711| exec
3712| /bin/bash -lc "rg -n 'defaultSymbol' src/io/csv.ts; sed -n '395,499p;626,652p' src/core/distribution-audit.ts; sed -n '100,116p' src/core/types.ts; grep -A17 'R6-Q10' /tmp/r6/tests/unit/repro-r6-coordinator.test.ts; sed -n '40,70p' src/core/audit.ts; sed -n '92,115p' src/core/evidence.ts; sed -n '315,336p' tests/unit/repro-r5-coordinator.test.ts; sed -n '73,92p' tests/unit/repro-r5-coordinator.test.ts" in /home/hatch/workspace/p048-establishment-r6
3713|  succeeded in 0ms:
3714| 33:// symbol is not a required column: like prices/intraday, a defaultSymbol fills it
3715| 313:type SymbolOptions<F extends string> = MappingOptions<F> & { defaultSymbol?: string };
3716| 380:      } else if (field === 'symbol' && options.defaultSymbol === undefined) {
3717| 391:      } else if (field === 'symbol' && options.defaultSymbol === undefined) {
3718| 595:    } else if (alignmentProvable && options.defaultSymbol?.trim()) {
3719| 596:      symbol = options.defaultSymbol;
3720| 634:    const record = new CsvRecord(cells, columns, result.issues, fileName, sourceRow, options.defaultSymbol);
3721| 676:    private defaultSymbol?: string,
3722| 698:    const symbol = this.columns.has('symbol') ? this.optional('symbol') : this.defaultSymbol;
3723|   const returnOfCapitalAmount = amountOf(actions, 'return_of_capital');
3724|   const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
3725|   const hasUnknownDistribution = actions.some(
3726|     (action) => action.actionType === 'unknown_cash_distribution',
3727|   );
3728| 
3729|   // R-06 semantic merge: cash_dividend records transcribe the source
3730|   // Dividends field. Under INCLUDES_CAPITAL_GAINS that field already
3731|   // contains the capital gains, so the ordinary amount is derived by
3732|   // subtracting them (a negative result means the records contradict the
3733|   // declaration). Under ORDINARY_ONLY (and UNKNOWN, where interpretations
3734|   // are presented without a verdict) the field total is the ordinary amount.
3735|   const deriveOrdinary = (cashTotal: Decimal, capitalGainTotal: Decimal): Decimal =>
3736|     config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
3737|       ? cashTotal.minus(capitalGainTotal)
3738|       : cashTotal;
3739|   const ordinaryAmount = deriveOrdinary(cashDividendAmount, capitalGainAmount);
3740| 
3741|   // Interval-level aggregates: ex-dates sharing one (prevRow, exRow)
3742|   // observation interval are judged jointly (R-03), so the conclusion
3743|   // inputs come from the whole cluster, not this ex-date alone.
3744|   const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
3745|   const clusterEvents: EventAmounts[] = cluster.groups.map((entry) => {
3746|     const cash = amountOf(entry.actions, 'cash_dividend');
3747|     const capitalGain = amountOf(entry.actions, 'capital_gain_distribution');
3748|     return {
3749|       ordinary: deriveOrdinary(cash, capitalGain),
3750|       capitalGain,
3751|       unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
3752|     };
3753|   });
3754|   const ordinaryNegative = clusterEvents.some((event) => event.ordinary.lt(0));
3755|   const clusterHasUnknown = clusterActions.some(
3756|     (action) => action.actionType === 'unknown_cash_distribution',
3757|   );
3758|   const clusterReturnOfCapital = amountOf(clusterActions, 'return_of_capital');
3759|   const clusterCapitalGain = amountOf(clusterActions, 'capital_gain_distribution');
3760|   const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
3761|     || dropped.length > 0;
3762| 
3763|   const currencies = new Set<string>();
3764|   for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
3765|   if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
3766|   if (exRow?.currency !== undefined) currencies.add(exRow.currency);
3767|   const currencyConflict = currencies.size > 1;
3768| 
3769|   const prevClose = prevRow?.close;
3770|   let fPrev: Decimal | undefined;
3771|   let fEx: Decimal | undefined;
3772|   let mObserved: Decimal | undefined;
3773|   if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
3774|     fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
3775|   }
3776|   if (exRow?.adjClose !== undefined) {
3777|     fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
3778|   }
3779|   if (fPrev !== undefined && fEx !== undefined) {
3780|     mObserved = ratioOrUndefined(fPrev, fEx);
3781|   }
3782| 
3783|   // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
3784|   // their factor 1/r to m_observed; strip it back out (m_dist = m_obs × Πr)
3785|   // so the distribution comparison sees only the distribution factor. D is
3786|   // per share on the P_prev basis (Book §6.3), matching the stripped value.
3787|   const intervalSplits = prevRow !== undefined && exRow !== undefined
3788|     ? splitActions.filter((action) =>
3789|       action.symbol === symbol
3790|       && isValidSplit(action)
3791|       && action.exDate > prevRow.date
3792|       && action.exDate <= exRow.date)
3793|     : [];
3794|   let splitFactorProduct: Decimal | undefined;
3795|   let mDistribution = mObserved;
3796|   if (intervalSplits.length > 0 && mObserved !== undefined) {
3797|     splitFactorProduct = intervalSplits.reduce(
3798|       (product, action) => product.mul(
3799|         new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
3800|       ),
3801|       new Decimal(1),
3802|     );
3803|     mDistribution = mObserved.mul(splitFactorProduct);
3804|   }
3805|   const splitActionRefs = intervalSplits.map(rowRef);
3806|   const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
3807|   const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
3808|   const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
3809| 
3810|   // Fix-2 N-13: a split record dropped inside the interval leaves the
3811|   // split factor unknown, so the observed multiplier cannot be stripped
3812|   // and the distribution cannot be judged.
3813|   const splitFactorUnknown = droppedSplits.length > 0;
3814|   if (splitFactorUnknown) mDistribution = undefined;
3815| 
3816|   const theoryBroken = missingAmount || currencyConflict || ordinaryNegative;
3817|   const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
3818|   const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
3819|   const outcome = distributionConclusion(
3820|     computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
3821|     interpretations, config, ordinaryNegative,
3822|   );
3823|   const { code, conditionalNote } = outcome;
3824|   // Fix-2 N-15: dropped price rows inside the interval downgrade the
3825|   // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
3826|   const conclusion = droppedPrices.length > 0
3827|     ? downgradeForDroppedRows(outcome.conclusion)
3828|   if (returnOfCapitalAmount.gt(0)) {
3829|     supportingEvidence.push({
3830|       formulaId: 'DIST.RETURN_OF_CAPITAL',
3831|       observed: decimalToString(returnOfCapitalAmount),
3832|       rowRefs: actionRefs,
3833|       explanation:
3834|         'The return of capital is reported separately and is not counted as an '
3835|         + 'ordinary dividend in any multiplier interpretation.',
3836|     });
3837|   }
3838| 
3839|   const counterEvidence: EvidenceItem[] = [];
3840|   if (ordinaryNegative) {
3841|     counterEvidence.push({
3842|       formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
3843|       observed:
3844|         `cashDividend=${decimalToString(cashDividendAmount)}, `
3845|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
3846|         + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
3847|       rowRefs: actionRefs,
3848|       explanation:
3849|         'The Dividends field is declared to include capital gains, yet the cash_dividend total '
3850|         + 'is smaller than the capital-gain total: subtracting would make the ordinary amount '
3851|         + 'negative, so the records contradict the declared semantics.',
3852|     });
3853|   }
3854|   if (dropped.length > 0) {
3855|   priceBasis: 'UNKNOWN',
3856|   volumeBasis: 'UNKNOWN',
3857|   adjCloseSemantics: 'UNKNOWN',
3858|   dividendsFieldSemantics: 'UNKNOWN',
3859|   priceTolerancePct: 8,
3860|   volumeSupportTolerancePct: 45,
3861|   sessionPriceTolerancePct: 0.1,
3862|   sessionVolumeTolerancePct: 0.5,
3863| };
3864| 
3865| export const LIMITS = {
3866|   maxSymbols: 20,
3867|   maxPriceRows: 100_000,
3868|   maxActionRows: 10_000,
3869|   maxIntradayRows: 250_000,
3870|   maxFileBytes: 25 * 1024 * 1024,
3871| } as const;
3872| describe('R6-Q10 header structure rejection and the row limit', () => {
3873|   it('under the limit: a missing required column reports the structure code and the full count', () => {
3874|     const rows = ['symbol,ex_date,cash_amount,split_num,split_den'];
3875|     for (let i = 0; i < 5; i += 1) rows.push('X,2026-03-10,2,,');
3876|     const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
3877|     expect(parsed.unavailableCode).toBeDefined();
3878|     expect(parsed.unavailableCode).not.toBe('TOO_MANY_ROWS');
3879|     expect(parsed.dataRowCount).toBe(5);
3880|   });
3881| 
3882|   it('past the limit: the limit rejection fires first; its cap must be disclosed', async () => {
3883|     // Observed precedence (csv.ts): tokenizer header errors and
3884|     // MULTI_LAYER_HEADER are judged before the row limit, header
3885|     // structure after it. A structure-invalid file past the limit
````

