## evidence/review/astra_output_round7.txt (part 3/5)
SHA-256: 853b56a447c07a154ee6fa1233a3e8326be477f5ee438b7b164e0625ebf66d53
Bytes: 422927
Lines: 5953
Part: 3/5, lines 2197-3690

````text
2197| 571:    // unprovable, that field and every field after it are unreliable
2198| 573:    // unprovable count makes every attribution field unreliable.
2199| 591:    let reliableSymbol = false;
2200| 594:      reliableSymbol = fieldClean('symbol') && value !== undefined;
2201| 595:      symbol = reliableSymbol ? value : undefined;
2202| 598:      reliableSymbol = true;
2203| 603:    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
2204| 610:    // "mistyped" is unreliable attribution, never a known type.
2205| 611:    const reliableActionType = schema.role === 'actions'
2206| 620:      date: schema.role === 'prices' && reliableDate ? dateValue : undefined,
2207| 621:      sessionDate: schema.role === 'intraday' && reliableDate ? dateValue : undefined,
2208| 622:      exDate: schema.role === 'actions' && reliableDate ? dateValue : undefined,
2209| 623:      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
2210| 624:      reliableSymbol,
2211| 625:      reliableDate,
2212| 18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
2213| 43:  const manifest = [
2214| 54:    manifest.push(
2215| 60:    input: { prices: validPrices.rows, actions: validActions.rows, intraday, manifest },
2216| 87:  it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
2217| 114:      .sort();
2218| 115:    expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
2219| 182:      manifest: [
2220| 252:    const validations = report.findings.filter((finding) => finding.category === 'VALIDATION');
2221| 258:    expect(error?.supportingEvidence[0]?.formulaId).toBe('VALIDATION.DUPLICATE_SYMBOL_DATE');
2222| 273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
2223| 279:    const validations = report.findings.filter((finding) => finding.category === 'VALIDATION');
2224| 291:    expect(severityForStatus('SUSPECTED_ANOMALY', 'VALIDATION')).toBe('LOW');
2225| verify:fixtures OK (all checks passed)
2226| 
2227| == npm run test:e2e ==
2228| exit=0
2229|   18 passed (43.1s)
2230| 
2231| == node scripts/verify-privacy.mjs ==
2232| exit=0
2233| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
2234| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
2235| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
2236| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
2237| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
2238| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
2239| 
2240| exec
2241| /bin/bash -lc "grep -nE 'windowCoverageText|certain =|reliableActionType|reliableSymbol' src/core/split-audit.ts;grep -nE 'intervalCoverageText|actionRefs =' src/core/distribution-audit.ts;git grep -nE 'implant|planted|50000|50_000' -- scripts tests/privacy |head -20;git grep -nE 'manifest order|key order|stable IDs|sorts|deterministic' tests/unit |head -25; grep -nE '§3.7|50k|250k|原文' 05_code_review/astra_final_round6.md|head; sed -n '250,262p;399,416p;728,741p' src/core/distribution-audit.ts; grep -n 'checks depending' src/core/*;git status --short; ls evidence/test_logs|grep -i perf;grep -n 'it(' tests/unit/fix6*|tail -5" in /home/hatch/workspace/p048-establishment-r7
2242|  succeeded in 78ms:
2243| 251:    if (entry.reliableActionType && entry.actionType !== undefined
2244| 273:function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
2245| 401:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
2246| 415:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
2247| 828:    certain && entry.reliableActionType && entry.actionType !== undefined
2248| 839:  const offDateSymbolUnknown = offDateUnknownRows.some(({ entry }) => !entry.reliableSymbol);
2249| 859:  const offDateUnknownSentences = offDateUnknownRows.map(({ entry }) => entry.reliableSymbol
2250| 949:            + `(symbol attribution unknown: ${droppedEvidenceText(offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol))}). ${splitRecordNeeded}`
2251| 1015:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
2252| 1019:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
2253| 364:function intervalCoverageText(dropped: readonly AffectingDroppedRow[]): string {
2254| 405:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
2255| 763:        `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
2256| 774:        `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
2257| 785:        `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
2258| 874:      `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
2259| 881:      `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
2260| 888:      `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
2261| scripts/gen-perf-data.mjs:6://   perf-prices-50000.csv   50,000 daily rows, one symbol, flat prices
2262| scripts/gen-perf-data.mjs:8://   perf-intraday-250000.csv 250,000 regular-session bars (100 per day)
2263| scripts/gen-perf-data.mjs:30:  for (let i = 0; i < 50_000; i += 1) {
2264| scripts/gen-perf-data.mjs:33:  writeFileSync(join(OUT_DIR, 'perf-prices-50000.csv'), `${lines.join('\n')}\n`);
2265| scripts/gen-perf-data.mjs:34:  console.log('wrote perf-prices-50000.csv (50000 rows)');
2266| scripts/gen-perf-data.mjs:38:// R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
2267| scripts/gen-perf-data.mjs:66:  writeFileSync(join(OUT_DIR, 'perf-intraday-250000.csv'), `${intradayLines.join('\n')}\n`);
2268| scripts/gen-perf-data.mjs:67:  console.log('wrote perf-prices-2500.csv (2500 rows) and perf-intraday-250000.csv (250000 rows)');
2269| scripts/t010-screenshots.mjs:21:}, 150000);
2270| scripts/t011-screenshots.mjs:24:}, 150000);
2271| scripts/verify-fixtures.mjs:13://      250000 / 25 MiB), default tolerances (8 / 45 / 0.1 / 0.5).
2272| scripts/verify-fixtures.mjs:135:  ['maxIntradayRows 250000', /maxIntradayRows:\s*250_?000\b/],
2273| tests/privacy/perf.spec.ts:44:  /** The 2:1 split planted in the 2,500-day data must surface. */
2274| tests/privacy/perf.spec.ts:104:    { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
2275| tests/privacy/perf.spec.ts:106:    '50000 daily rows',
2276| tests/privacy/perf.spec.ts:107:    { rowCounts: { prices: '50000' } },
2277| tests/privacy/perf.spec.ts:109:  await screenshot(page, 'T012-perf-50000-daily.png');
2278| tests/privacy/perf.spec.ts:120:      intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
2279| tests/privacy/perf.spec.ts:123:    '250000 intraday rows',
2280| tests/privacy/perf.spec.ts:124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
2281| tests/unit/csv-parse.test.ts:107:    // (INVALID_NUMBER), not deterministic domain violations.
2282| tests/unit/distribution-audit.test.ts:440:  it('is deterministic across repeated runs', () => {
2283| tests/unit/export-render.test.ts:225:  it('is deterministic: the same report renders byte-identically twice', async () => {
2284| tests/unit/oracle-parity.test.ts:49:  it('is deterministic: repeated oracle runs are byte-identical', () => {
2285| tests/unit/repro-r2-status.test.ts:186:  it('a parsed but misdirected split ratio still confirms (deterministic contradiction)', async () => {
2286| tests/unit/repro-r2-status.test.ts:217:    // deterministically distinguish the candidate from the record.
2287| tests/unit/repro-r4-coordinator.test.ts:491:  it('Q21 split_num=-2 is a deterministic domain violation (CONFIRMED)', async () => {
2288| tests/unit/session-audit.test.ts:96:    // even though its string form sorts later.
2289| tests/unit/split-audit.test.ts:165:    // the data deterministically follow a different concrete factor.
2290| tests/unit/split-audit.test.ts:354:  it('is deterministic across repeated runs', () => {
2291| tests/unit/split-hypothesis.test.ts:61:  it('is deterministic across repeated selections', () => {
2292| 26:- [逐场景证据原文](sandbox:/tmp/R6-evidence.md) — 包含 hypothesis、supportingEvidence、counterEvidence、missingEvidence、RowRef 及 limitations。
2293| 94:以下表格摘录决定裁定的证据原文。完整证据可在[逐场景附件](sandbox:/tmp/R6-evidence.md)中逐项核对。
2294| 261:首次普通沙箱运行有 23 项失败，均涉及 `spawnSync python3 EPERM`。获准在临时副本重跑后，上述 394 项全部通过，包含 Python oracle 对照和 250k validation 用例。
2295| 367:| 50k daily | prices=50000 | 864、837、864 | 837 | 5000 |
2296| 368:| 250k intraday | prices=2500、intraday=250000、存在 SPLIT finding | 2938、4075、3901 | 2938 | 8000 |
2297| 374:- `scripts/gen-perf-data.mjs:30–40` 的 50k 是平价数据，没有植入拆股。
2298| 375:- 第 1250 日的植入异常位于 250k 配套日线。当前测试检查 SPLIT 类别存在，未进一步锁定 symbol、日期、状态。
2299| 376:- CSV:466–475 的完整计数遍历是线性扫描。普通合法 250k 文件此前也必须扫描完，因此该路径没有新增提前退出损失。
2300| 378:- T:110–116 的 100k prices、10k actions、250k intraday、25 MiB 文件上限未放宽。
2301| 391:| ⑥ validate 250k 超时后重跑 | 接受 | `evidence/test_logs/FIX5-2-gates.txt:10、56、60` 保存干净结果，本轮完整 394 项亦重新通过。历史首次负载数值未独立复测 |
2302|     interpretations.find((item) => item.kind === kind)!;
2303| 
2304|   if (!computable) return { conclusion: 'INDETERMINATE' };
2305| 
2306|   if (provenNegativeDates.length > 0) {
2307|     const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
2308|     return {
2309|       conclusion: 'INDETERMINATE',
2310|       conditionalNote:
2311|         'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
2312|         + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
2313|         + 'a negative derived ordinary amount. The records contradict the declared field '
2314|         + 'semantics and the distribution cannot be judged.',
2315|   const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
2316|   const { symbol, exDate, actions } = group;
2317|   // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
2318|   // no surviving action rows; its evidence cites the dropped rows
2319|   // instead of an empty reference list.
2320|   const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
2321|   const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
2322|   const { prevRow, exRow } = cluster;
2323|   const intervalExDates = cluster.groups.map((entry) => entry.exDate);
2324|   const joint = cluster.groups.length > 1;
2325| 
2326|   const cashDividendAmount = amountOf(actions, 'cash_dividend');
2327|   const capitalGainAmount = amountOf(actions, 'capital_gain_distribution');
2328|   const returnOfCapitalAmount = amountOf(actions, 'return_of_capital');
2329|   const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
2330|   const hasUnknownDistribution = actions.some(
2331|     (action) => action.actionType === 'unknown_cash_distribution',
2332|   );
2333|   if (returnOfCapitalAmount.gt(0)) {
2334|     supportingEvidence.push({
2335|       formulaId: 'DIST.RETURN_OF_CAPITAL',
2336|       observed: decimalToString(returnOfCapitalAmount),
2337|       rowRefs: actionRefs,
2338|       explanation:
2339|         'The return of capital is reported separately and is not counted as an '
2340|         + 'ordinary dividend in any multiplier interpretation.'
2341|         + (dropped.length > 0
2342|           ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
2343|           : ''),
2344|     });
2345|   }
2346| 
2347| src/core/audit.ts:129:        : `No ${role} file was provided; checks depending on it could not be performed.`);
2348| src/core/audit.ts:139:      + 'so checks depending on it are indeterminate.'
2349| src/core/types.ts:211:   * no applicable records: checks depending on a not-provided file
2350| ?? evidence/review/astra_output_round7.txt
2351| ?? evidence/review/astra_prompt_round7.md
2352| ?? evidence/review/gates_round7.txt
2353| T012-perf.txt
2354| 139:  it('symbol-unreliable cash row reliably dated the other date is disclosed by date, never as possibly involving this date', async () => {
2355| 159:  it('certain branch scopes the unknown-type clause to its row identity', async () => {
2356| 180:  it('symbol-reliable type-unreliable off-date row yields absent with off-date disclosure', async () => {
2357| 199:  it('event-date unattributable plus off-date unknown row: standard unknown with off-date disclosure', async () => {
2358| 223:  it('certain off-date split plus symbol-unreliable off-date row keeps unknown tier and both disclosures', async () => {
2359| 
2360| exec
2361| /bin/bash -lc "sed -n '240,288p;825,844p;858,866p' src/core/split-audit.ts;sed -n '352,383p;154,170p' src/core/distribution-audit.ts;cat evidence/test_logs/T012-perf.txt;grep -nE 'sort|manifest|id:|key' src/core/audit.ts src/io/export.ts|head -36;grep -nE 'quote|unreliable' tests/unit/fix5*|head; sed -n '47,51p' 05_code_review/FIX6_REPORT.md;git diff f3c272f"'^ HEAD -- src/core/evidence.ts' in /home/hatch/workspace/p048-establishment-r7
2362|  succeeded in 0ms:
2363|     if (droppedSymbolExcluded(entry, symbol)) continue;
2364|     const inScope = entry.reliableDate && entry.date !== undefined
2365|       ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
2366|       : undefined;
2367|     if (inScope === false) continue;
2368|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
2369|   }
2370|   for (const entry of droppedActions) {
2371|     // Reliably-known cash rows cannot affect a split factor; split
2372|     // records and rows whose type is unrecognized or unreliable
2373|     // (possibly splits) can.
2374|     if (entry.reliableActionType && entry.actionType !== undefined
2375|       && CASH_ACTION_TYPES.has(entry.actionType)) continue;
2376|     if (droppedSymbolExcluded(entry, symbol)) continue;
2377|     const inScope = entry.reliableDate && entry.exDate !== undefined
2378|       ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
2379|       : undefined;
2380|     if (inScope === false) continue;
2381|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
2382|   }
2383|   return affecting;
2384| }
2385| 
2386| function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
2387|   return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
2388| }
2389| 
2390| /**
2391|  * Fix-3 ruling 5 wording, per-row by fix-4 K-05: certain coverage is
2392|  * stated as falling in the scope; coverage that rests on an
2393|  * unreliable attribution field is stated as possibly falling in it,
2394|  * never as certain; a mixed set states both, each tied to its rows.
2395|  */
2396| function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
2397|   return droppedCoverageText(
2398|     dropped,
2399|     'fall in the judged window',
2400|     'may fall in the judged window (attribution unknown)',
2401|   );
2402| }
2403| 
2404| function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
2405|   // An empty window or an undeclared price basis leaves price support undefined.
2406|   if (price.supported === undefined) return 'INDETERMINATE';
2407|   if (!price.supported) {
2408|     const { observedRatio, expectedRatio } = price;
2409|     if (observedRatio !== undefined && expectedRatio !== undefined
2410|       && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
2411|       return 'CONFIRMED_INCONSISTENCY';
2412|   const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
2413|   const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
2414|   const isCertainSplit = ({ entry, certain }: AffectingDroppedRow): boolean =>
2415|     certain && entry.reliableActionType && entry.actionType !== undefined
2416|     && SPLIT_TYPES.has(entry.actionType);
2417|   const certainSplitDropped = droppedActionRows.filter((row) =>
2418|     isCertainSplit(row) && row.entry.exDate === current.date);
2419|   const offDateSplitDropped = droppedActionRows.filter((row) =>
2420|     isCertainSplit(row) && row.entry.exDate !== current.date);
2421|   const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
2422|   const isOffDate = ({ entry }: AffectingDroppedRow): boolean =>
2423|     entry.reliableDate && entry.exDate !== current.date;
2424|   const offDateUnknownRows = unknownActionRows.filter(isOffDate);
2425|   const eventDateUnknownRows = unknownActionRows.filter((row) => !isOffDate(row));
2426|   const offDateSymbolUnknown = offDateUnknownRows.some(({ entry }) => !entry.reliableSymbol);
2427|   const recordExistence: SplitHypothesis['recordExistence'] =
2428|     actionsNotProvided ? 'not-provided'
2429|       : actionsUnavailableCode !== undefined ? 'unavailable'
2430|         : certainSplitDropped.length > 0 ? 'dropped'
2431|           : eventDateUnknownRows.length > 0 || offDateSymbolUnknown ? 'unknown'
2432|   const offDateUnknownText = droppedEvidenceText(offDateUnknownRows);
2433|   const offDateUnknownSentences = offDateUnknownRows.map(({ entry }) => entry.reliableSymbol
2434|     ? `A dropped record for this symbol dated ${entry.exDate} (${droppedRowIdentity(entry)}) has unknown type `
2435|       + `and falls in the judged window; its reliable date excludes it as a record for the event date ${current.date}.`
2436|     : `A dropped record reliably dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the judged window; `
2437|       + `its reliable date excludes it as a record for the event date ${current.date}, `
2438|       + 'although whether it belongs to this symbol cannot be proven.').join(' ');
2439|   const offDateSplitRefs = offDateSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
2440|   const offDateSplitText = droppedEvidenceText(offDateSplitDropped);
2441| function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
2442|   switch (kind) {
2443|     case 'ORDINARY_ONLY':
2444|       return amounts.ordinary;
2445|     case 'TOTAL':
2446|       return amounts.ordinary.plus(amounts.capitalGain);
2447|     case 'DOUBLE_COUNT':
2448|       return amounts.ordinary.plus(amounts.capitalGain.mul(2));
2449|     case 'UNKNOWN_COUNTED':
2450|       return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
2451|   }
2452| }
2453| 
2454| const INTERPRETATION_KINDS: DistributionInterpretationKind[] = [
2455|   'ORDINARY_ONLY', 'TOTAL', 'DOUBLE_COUNT', 'UNKNOWN_COUNTED',
2456| ];
2457| 
2458|   groups: DistributionGroup[];
2459|   prevRow?: PriceRow;
2460|   exRow?: PriceRow;
2461| }
2462| 
2463| /**
2464|  * Fix-3 ruling 5 wording for interval coverage, per-row by fix-4
2465|  * K-05: certain attribution "falls in the interval"; coverage
2466|  * resting on an unreliable field "may fall in the interval
2467|  * (attribution unknown)"; a mixed set states both, each tied to
2468|  * its rows.
2469|  */
2470| function intervalCoverageText(dropped: readonly AffectingDroppedRow[]): string {
2471|   return droppedCoverageText(
2472|     dropped,
2473|     'falls in the interval',
2474|     'may fall in the interval (attribution unknown)',
2475|   );
2476| }
2477| 
2478| function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
2479|   const byDate = new Map<string, AffectingDroppedRow[]>();
2480|   for (const row of rows) {
2481|     const date = row.entry.exDate!; // The caller supplies reliably dated action rows.
2482|     const datedRows = byDate.get(date) ?? [];
2483|     datedRows.push(row);
2484|     byDate.set(date, datedRows);
2485|   }
2486|   return [...byDate.entries()].sort(([a], [b]) => compareText(a, b));
2487| }
2488| 
2489| function droppedIdentities(rows: readonly AffectingDroppedRow[]): string {
2490| T012 performance measurements (click Run -> results rendered, min of 3 attempts)
2491| 50000 daily rows attempt 1: 864 ms (loadavg 2.99 3.70 4.01)
2492| 50000 daily rows attempt 2: 837 ms (loadavg 2.91 3.67 4.00)
2493| 50000 daily rows attempt 3: 864 ms (loadavg 2.91 3.67 4.00)
2494| 50000 daily rows: min 837 ms of [864, 837, 864] (limit 5000 ms) -> PASS
2495| 250000 intraday rows attempt 1: 2938 ms (loadavg 3.24 3.73 4.02)
2496| 250000 intraday rows attempt 2: 4075 ms (loadavg 3.14 3.70 4.00)
2497| 250000 intraday rows attempt 3: 3901 ms (loadavg 3.14 3.70 4.00)
2498| 250000 intraday rows: min 2938 ms of [2938, 4075, 3901] (limit 8000 ms) -> PASS
2499| src/core/audit.ts:108:  manifest: readonly InputManifestEntry[],
2500| src/core/audit.ts:112:    const entry = manifest.find((candidate) => candidate.role === role);
2501| src/core/audit.ts:121:  for (const role of (Object.keys(notProvidedFiles) as InputManifestEntry['role'][])
2502| src/core/audit.ts:122:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
2503| src/core/audit.ts:131:  for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
2504| src/core/audit.ts:132:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
2505| src/core/audit.ts:141:        ? ' The manifest rowCount is capped at the row limit plus one (limit '
2506| src/core/audit.ts:156:  limitations.push(...[...files].sort(compareText).map((file) =>
2507| src/core/audit.ts:167:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
2508| src/core/audit.ts:168:  return [...manifest]
2509| src/core/audit.ts:170:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
2510| src/core/audit.ts:215:    .sort(compareDrafts)
2511| src/core/audit.ts:216:    .map((draft, index) => ({ id: findingId(index), ...draft }));
2512| src/core/audit.ts:222:    inputManifest: sortedManifest(input.manifest),
2513| src/core/audit.ts:226:    limitations: [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest, notProvidedFiles)],
2514| src/io/export.ts:11:// manifest) and the Book §7.4 JSON serialization. T011 adds the HTML and
2515| src/io/export.ts:30: * Builds one input-manifest entry. `rowCount` is the number of data
2516| src/io/export.ts:52:    formula_id: item.formulaId,
2517| src/io/export.ts:63:    id: finding.id,
2518| src/io/export.ts:81: * snake_case keys in a fixed order, optional keys omitted (never null) when
2519| src/io/export.ts:90:    input_manifest: report.inputManifest.map((entry) => ({
2520| src/io/export.ts:278:  const manifestRows = report.inputManifest.map((entry) => (
2521| src/io/export.ts:292:  ].map(([key, value]) => `<tr><th>${escapeHtml(key!)}</th><td>${escapeHtml(value!)}</td></tr>`).join('');
2522| src/io/export.ts:307:    + '<h2>Input manifest</h2>\n'
2523| src/io/export.ts:309:    + `<tbody>${manifestRows}</tbody></table>\n`
2524| src/io/export.ts:320:    + 'and each source file is identified by the SHA-256 in the input manifest.</p></footer>\n'
2525| 3:// and its interplay with the unknown tier, L-02 symbol-unreliable
2526| 154:  it('symbol-unreliable cash row cannot prove cash identity for the date', async () => {
2527| 169:    expect(record.explanation).toContain('unreliable attribution');
2528| 249:    // The header quote swallows every data line; all 100002 are
2529| 
2530| 1. **J-04 档位二分（Q3 约束）**：R6 期望允许「全部候选可靠异日时入 absent 或保留 unknown 明示日期」两路；协调员探针 Q3（symbol 不可靠异日行）钉死 unknown 档（禁 absent 句、禁 OFF_DATE_DROPPED_SPLIT、须含 cannot be determined）。实现按 symbol 可靠性二分：异日行全部 symbol 可靠 → absent（当日存在性已证伪，A2 型）；含 symbol 不可靠行 → unknown 异日变体（不确定性仅限 symbol 归属，当日候选资格已被可靠日期排除）。与裁定「可靠日期且异日的行不进当日候选」一致。
2531| 2. **协调员三处措辞小修（fix6-2 内）**：Codex 初稿在异日变体的主解释/missingEvidence/hypothesis 中以整体句式描述 symbol 归属未知，混合情形（可靠+不可靠 symbol 并存）下过宽；改为逐行限定（「for the row(s) whose symbol attribution is unknown」、missingEvidence 名单仅列 symbol 不可靠行、hypothesis「whether they all belong」）。同族原则的当场应用。
2532| 3. **J-03 结论等价性**：theoryBroken 由 interval 级 ordinaryNegative 改为 provenNegativeDates；不完整组的可用集负值恒伴随 missingAmount（被删行或缺金额），故结论状态逐输入不变（Codex 状态对拍 + 全量回归证实）。
2533| 4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志（同 fix-4/5 口径）。
2534| diff --git a/src/core/evidence.ts b/src/core/evidence.ts
2535| index 4bcd91b..652accd 100644
2536| --- a/src/core/evidence.ts
2537| +++ b/src/core/evidence.ts
2538| @@ -124,8 +124,12 @@ function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
2539|    const recordNote = hypothesis.recordExistence === 'dropped'
2540|      ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
2541|      : hypothesis.recordExistence === 'unknown'
2542| -      ? 'with no usable split action record; whether one exists cannot be determined '
2543| -        + '(dropped rows with unknown attribution may include one).'
2544| +      ? hypothesis.unknownOffDateOnly
2545| +        ? 'with no usable split action record; the only dropped candidate rows are reliably dated '
2546| +          + `${hypothesis.offDateUnknownDates?.join(', ')} (not the event date), so they cannot be split records `
2547| +          + 'for this date, but whether they all belong to this symbol cannot be determined.'
2548| +        : 'with no usable split action record; whether one exists cannot be determined '
2549| +          + '(dropped rows with unknown attribution may include one).'
2550|        : hypothesis.recordExistence === 'not-provided'
2551|          ? 'with no usable split action record; no actions file was provided, so whether '
2552|            + 'one exists cannot be determined.'
2553| @@ -270,10 +274,13 @@ function distributionHypothesisText(check: DistributionCheck): string {
2554|    const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
2555|    // Fix-4 K-03: a synthetic group has no usable cash record, so its
2556|    // zero amount placeholders must never read as observed amounts.
2557| +  // Fix-6: with dropped action rows, qualify sums of usable records.
2558|    const amounts = check.amountsUnknown
2559|      ? '(distribution amounts unknown: no usable cash distribution record)'
2560|      : `(ordinary ${decimalToString(check.ordinaryAmount)}, `
2561| -      + `capital gain ${decimalToString(check.capitalGainAmount)})`;
2562| +      + `capital gain ${decimalToString(check.capitalGainAmount)}`
2563| +      + (check.droppedActionRefs.length > 0 ? ', usable records only (dropped rows may add unknown amounts)' : '')
2564| +      + ')';
2565|    return (
2566|      `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
2567|      + `${amounts}.${joint}${note}`
2568| 
2569| exec
2570| /bin/bash -lc "cat evidence/test_logs/T012-perf.txt;grep -nE 'sort|manifest|id:|key' src/core/audit.ts src/io/export.ts |head -27;grep -nE 'sort|manifest|key order|stable ID' tests/unit/{export,repro-r11*,repro-r5*}*ts |grep -E 'it\\(|test\\(' |head; sed -n '154,169p;363,375p' src/core/distribution-audit.ts;grep -nE 'ordinaryNegative|theoryBroken' <(git show f3c272f"'^:src/core/distribution-audit.ts); grep -nE '"'unterminated|early|prefix' tests/unit/{fix5*,repro-r5*} |head -12;sed -n '232,253p' tests/unit/repro-r6-astra*;grep -nE 'certain|reliable' src/core/dropped*; sed -n '1,34p' 05_code_review/astra_final_round6.md|tail -16" in /home/hatch/workspace/p048-establishment-r7
2571|  succeeded in 0ms:
2572| T012 performance measurements (click Run -> results rendered, min of 3 attempts)
2573| 50000 daily rows attempt 1: 864 ms (loadavg 2.99 3.70 4.01)
2574| 50000 daily rows attempt 2: 837 ms (loadavg 2.91 3.67 4.00)
2575| 50000 daily rows attempt 3: 864 ms (loadavg 2.91 3.67 4.00)
2576| 50000 daily rows: min 837 ms of [864, 837, 864] (limit 5000 ms) -> PASS
2577| 250000 intraday rows attempt 1: 2938 ms (loadavg 3.24 3.73 4.02)
2578| 250000 intraday rows attempt 2: 4075 ms (loadavg 3.14 3.70 4.00)
2579| 250000 intraday rows attempt 3: 3901 ms (loadavg 3.14 3.70 4.00)
2580| 250000 intraday rows: min 2938 ms of [2938, 4075, 3901] (limit 8000 ms) -> PASS
2581| src/core/audit.ts:108:  manifest: readonly InputManifestEntry[],
2582| src/core/audit.ts:112:    const entry = manifest.find((candidate) => candidate.role === role);
2583| src/core/audit.ts:121:  for (const role of (Object.keys(notProvidedFiles) as InputManifestEntry['role'][])
2584| src/core/audit.ts:122:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
2585| src/core/audit.ts:131:  for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
2586| src/core/audit.ts:132:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
2587| src/core/audit.ts:141:        ? ' The manifest rowCount is capped at the row limit plus one (limit '
2588| src/core/audit.ts:156:  limitations.push(...[...files].sort(compareText).map((file) =>
2589| src/core/audit.ts:167:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
2590| src/core/audit.ts:168:  return [...manifest]
2591| src/core/audit.ts:170:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
2592| src/core/audit.ts:215:    .sort(compareDrafts)
2593| src/core/audit.ts:216:    .map((draft, index) => ({ id: findingId(index), ...draft }));
2594| src/core/audit.ts:222:    inputManifest: sortedManifest(input.manifest),
2595| src/core/audit.ts:226:    limitations: [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest, notProvidedFiles)],
2596| src/io/export.ts:11:// manifest) and the Book §7.4 JSON serialization. T011 adds the HTML and
2597| src/io/export.ts:30: * Builds one input-manifest entry. `rowCount` is the number of data
2598| src/io/export.ts:52:    formula_id: item.formulaId,
2599| src/io/export.ts:63:    id: finding.id,
2600| src/io/export.ts:81: * snake_case keys in a fixed order, optional keys omitted (never null) when
2601| src/io/export.ts:90:    input_manifest: report.inputManifest.map((entry) => ({
2602| src/io/export.ts:278:  const manifestRows = report.inputManifest.map((entry) => (
2603| src/io/export.ts:292:  ].map(([key, value]) => `<tr><th>${escapeHtml(key!)}</th><td>${escapeHtml(value!)}</td></tr>`).join('');
2604| src/io/export.ts:307:    + '<h2>Input manifest</h2>\n'
2605| src/io/export.ts:309:    + `<tbody>${manifestRows}</tbody></table>\n`
2606| src/io/export.ts:320:    + 'and each source file is identified by the SHA-256 in the input manifest.</p></footer>\n'
2607| tests/unit/export.test.ts:55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
2608| tests/unit/repro-r11-r12-r14-traceability.test.ts:45:  it('every row ref resolves to exactly one manifest hash', async () => {
2609| function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
2610|   switch (kind) {
2611|     case 'ORDINARY_ONLY':
2612|       return amounts.ordinary;
2613|     case 'TOTAL':
2614|       return amounts.ordinary.plus(amounts.capitalGain);
2615|     case 'DOUBLE_COUNT':
2616|       return amounts.ordinary.plus(amounts.capitalGain.mul(2));
2617|     case 'UNKNOWN_COUNTED':
2618|       return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
2619|   }
2620| }
2621| 
2622| const INTERPRETATION_KINDS: DistributionInterpretationKind[] = [
2623|   'ORDINARY_ONLY', 'TOTAL', 'DOUBLE_COUNT', 'UNKNOWN_COUNTED',
2624| ];
2625|  */
2626| function intervalCoverageText(dropped: readonly AffectingDroppedRow[]): string {
2627|   return droppedCoverageText(
2628|     dropped,
2629|     'falls in the interval',
2630|     'may fall in the interval (attribution unknown)',
2631|   );
2632| }
2633| 
2634| function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
2635|   const byDate = new Map<string, AffectingDroppedRow[]>();
2636|   for (const row of rows) {
2637|     const date = row.entry.exDate!; // The caller supplies reliably dated action rows.
2638| 247:  ordinaryNegative = false,
2639| 254:  if (ordinaryNegative) {
2640| 426:  const ordinaryNegative = clusterEvents.some((event) => event.ordinary.lt(0));
2641| 488:  const theoryBroken = missingAmount || currencyConflict || ordinaryNegative;
2642| 490:  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
2643| 493:    interpretations, config, ordinaryNegative,
2644| 638:  if (ordinaryNegative) {
2645| 816:  if (ordinaryNegative) {
2646| tests/unit/repro-r5-coordinator.test.ts:79:  it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
2647| 
2648| describe('J-04 split unknown tier treats reliably off-date rows as event-date candidates', () => {
2649|   it('A1: symbol-unreliable split row reliably dated 03-09 must not be implied to be a 03-10 candidate', async () => {
2650|     const report = await runWorker('j04a1', [
2651|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
2652|       {
2653|         role: 'actions', fileName: 'actions.csv',
2654|         text: [ACTION_HEADER, ',2026-03-09,stock_split,,-2,1'].join('\n'),
2655|       },
2656|     ]);
2657|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
2658|     expect(finding.status).toBe('SUSPECTED_ANOMALY');
2659|     // The row's date is reliable and is not the event date: the
2660|     // finding must disclose the known date and must not claim
2661|     // event-date existence is undeterminable because of this row.
2662|     const text = JSON.stringify(finding);
2663|     expect(text).toContain('2026-03-09');
2664|     expect(text).not.toContain('may include a split record for this symbol');
2665|     expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
2666|   });
2667| 
2668|   it('A2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability', async () => {
2669| grep: src/core/dropped*: No such file or directory
2670| | 本轮自构造反例断言 | 8 项失败，归并为 5 个发现 |
2671| 
2672| **最重要的发现是 J-02。** 同一个分配 finding 一方面明确声明金额未知，另一方面在 `DIST.INTERVAL_JOINT` 中输出 `D=0, multiplier=1`。这直接违反了 K-03 的金额证明精度契约。
2673| 
2674| ### 复审附件
2675| 
2676| - [下载 R6 本地复现包](sandbox:/tmp/R6-0e2e141.zip) — 包含补充测试源码、43 组 Worker 样本输出、反例运行日志及原始回归日志。
2677| - [逐场景证据原文](sandbox:/tmp/R6-evidence.md) — 包含 hypothesis、supportingEvidence、counterEvidence、missingEvidence、RowRef 及 limitations。
2678| - [原始 Worker 报告数据](sandbox:/tmp/r6.json)
2679| 
2680| 本轮在临时副本中运行测试，没有修改被审仓库源码或既有测试。
2681| 
2682| **规格依据限制**：已查阅 R5 报告、FIX5_REPORT、BUILD_LOG 末两节、实际存在于 `evidence/review/astra_final_round5.md` 的历史审查材料以及历轮规格引用。工作树没有独立冻结规格文件，未独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。下文章节号按历史报告及本轮给定契约引用。
2683| 
2684| 另须说明，当前代码 `src/core/types.ts:4` 的实际四态枚举使用 `SUSPECTED_ANOMALY`。以下将其简称为 S，与任务中的 SUSPECTED 对应。
2685| 
2686| 
2687| codex
2688| 全量单测复跑通过，42 个文件共 429 项。自构造样本里有两处值得追踪。同一 finding 把 03-10 写成 `D=2`，又称异日删行可能追加金额。另一个样本中，代码直接用 2 美元减 3 欧元断言字段语义矛盾。我会把这些输出和对应的 RowRef 一起保留。
2689| exec
2690| /bin/bash -lc "sed -n '270,307p;883,902p' src/core/distribution-audit.ts;grep -n 'function affectingCertainty' -A10 src/core/*.ts; grep -nE 'it\\(' tests/unit/{fix5*,repro-r5-astra*,repro-csv*}|head -25; grep -nE 'createdAt|sort|manifest|Object.keys' tests/unit/repro-r6-coordinator*; sed -n '76,119p' tests/unit/repro-r6-astra*;grep -n 'it(' tests/unit/{fix4*,repro-r4*} |grep -Ei 'absent|provided|unknown|unavailable|split'|head -12" in /home/hatch/workspace/p048-establishment-r7
2691|  succeeded in 0ms:
2692|         `Matching interpretations: ${matchingKinds(interpretations)}. `
2693|         + 'The Adj Close semantics are undeclared, so no interpretation can be '
2694|         + 'judged consistent or inconsistent.',
2695|     };
2696|   }
2697|   if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
2698|     return {
2699|       conclusion: 'INDETERMINATE',
2700|       conditionalNote:
2701|         `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
2702|         + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
2703|     };
2704|   }
2705|   if (hasUnknownDistribution) {
2706|     return {
2707|       conclusion: 'INDETERMINATE',
2708|       conditionalNote:
2709|         'An unknown cash distribution is present; it is never relabelled as an '
2710|         + 'ordinary dividend, so the adjustment cannot be judged.',
2711|     };
2712|   }
2713|   if (returnOfCapitalAmount.gt(0)) {
2714|     return {
2715|       conclusion: 'INDETERMINATE',
2716|       conditionalNote:
2717|         'A return of capital is present; its adjustment treatment is '
2718|         + 'provider-dependent and it is not equated with an ordinary dividend.',
2719|     };
2720|   }
2721|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
2722|     return {
2723|       conclusion: 'INDETERMINATE',
2724|       conditionalNote:
2725|         `Matching interpretations: ${matchingKinds(interpretations)}. `
2726|         + 'The Dividends field semantics are undeclared, so the matching '
2727|         + 'interpretation cannot be selected as the verdict.',
2728|     };
2729|   }
2730|       + 'the split factor is unknown.',
2731|     );
2732|   }
2733|   if (droppedPrices.length > 0) {
2734|     missingEvidence.push(
2735|       `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
2736|       + `and were dropped before the audit (${droppedPrices.map((entry) => entry.code).join(', ')}); `
2737|       + 'the interval input is incomplete.',
2738|     );
2739|   }
2740|   if (currencyConflict) {
2741|     missingEvidence.push(
2742|       `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
2743|     );
2744|   }
2745|   if (config.adjCloseSemantics === 'UNKNOWN') {
2746|     missingEvidence.push('The Adj Close semantics are undeclared.');
2747|   }
2748|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
2749|     missingEvidence.push('The Dividends field semantics are undeclared.');
2750| src/core/types.ts:303:export function affectingCertainty(
2751| src/core/types.ts-304-  entry: DroppedRow, symbol: string, dateInScope: boolean,
2752| src/core/types.ts-305-): boolean {
2753| src/core/types.ts-306-  return entry.reliableSymbol && entry.symbol === symbol
2754| src/core/types.ts-307-    && entry.reliableDate && dateInScope;
2755| src/core/types.ts-308-}
2756| src/core/types.ts-309-
2757| src/core/types.ts-310-/**
2758| src/core/types.ts-311- * Per-row identity for evidence wording (fix-5 L-03): the RowRef
2759| src/core/types.ts-312- * file identity (`role:fileName`) plus the physical row, so rows
2760| src/core/types.ts-313- * from different files that share a physical row number stay
2761| tests/unit/fix5-regressions.test.ts:73:  it('an off-date dropped split record is stated as window evidence, not as an event-date record', async () => {
2762| tests/unit/fix5-regressions.test.ts:96:  it('an off-date record outside the window leaves the absent tier untouched', async () => {
2763| tests/unit/fix5-regressions.test.ts:110:  it('same-date and off-date dropped split records are stated apart', async () => {
2764| tests/unit/fix5-regressions.test.ts:130:  it('an off-date record plus an unattributable row leaves existence undetermined', async () => {
2765| tests/unit/fix5-regressions.test.ts:154:  it('symbol-unreliable cash row cannot prove cash identity for the date', async () => {
2766| tests/unit/fix5-regressions.test.ts:173:  it('a cash row certain only for another ex-date of the joint interval does not prove this date', async () => {
2767| tests/unit/fix5-regressions.test.ts:198:  it('distribution interval wording carries file identities per row', async () => {
2768| tests/unit/fix5-regressions.test.ts:220:  it('session dropped-row wording carries file identities per row', async () => {
2769| tests/unit/fix5-regressions.test.ts:244:  it('a header tokenizer error combined with overflow reports the full encountered count', () => {
2770| tests/unit/fix5-regressions.test.ts:254:  it('a row-limit rejection caps at limit+1 and limitations disclose the cap', async () => {
2771| tests/unit/fix5-regressions.test.ts:273:  it('a multi-layer rejection past the limit reports the full count and claims no cap', async () => {
2772| tests/unit/fix5-regressions.test.ts:293:  it('no actions file: not-provided wording in hypothesis, evidence, and limitations', async () => {
2773| tests/unit/fix5-regressions.test.ts:304:  it('a provided usable empty actions file keeps the absent tier and no not-provided limitation', async () => {
2774| tests/unit/fix5-regressions.test.ts:315:  it('a provided but rejected actions file keeps the unavailable tier, not not-provided', async () => {
2775| tests/unit/repro-r5-astra.test.ts:70:  it('a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10', async () => {
2776| tests/unit/repro-r5-astra.test.ts:93:  it('A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date', async () => {
2777| tests/unit/repro-r5-astra.test.ts:111:  it('B: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date', async () => {
2778| tests/unit/repro-r5-astra.test.ts:131:  it('row lists must distinguish files when physical row numbers collide', async () => {
2779| tests/unit/repro-r5-astra.test.ts:175:  it('multi-layer actions beyond the limit must report all encountered records or disclose the cap', () => {
2780| tests/unit/repro-r5-astra.test.ts:193:  it('no actions file must not produce the absent-tier definite wording', async () => {
2781| tests/unit/repro-csv-quote-scan.test.ts:16:  it('parses rows whose unquoted symbol contains a quote character', () => {
2782| 386:  it('parsed + dropped equals the manifest rowCount, blank lines excluded', () => {
2783| 428:      manifest: [],
2784| 442:    const first = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
2785| 443:    const second = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
2786|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
2787|       {
2788|         role: 'actions', fileName: 'actions.csv',
2789|         text: [ACTION_HEADER,
2790|           'X,2026-03-10,mistyped,2,,',
2791|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
2792|       },
2793|     ]);
2794|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
2795|       .find((f) => f.eventDate === '2026-03-10')!;
2796|     expect(march10.status).toBe('INDETERMINATE');
2797|     const record = march10.supportingEvidence
2798|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
2799|     expect(record.explanation).not.toContain('their symbol or date cannot be proven');
2800|     expect(record.explanation).not.toContain('unreliable attribution');
2801|   });
2802| 
2803|   it('B: certain cash both days — neither finding may say the other-date row may involve its date', async () => {
2804|     const report = await runWorker('j01b', [
2805|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
2806|       {
2807|         role: 'actions', fileName: 'actions.csv',
2808|         text: [ACTION_HEADER,
2809|           'X,2026-03-10,cash_dividend,bad,,',
2810|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
2811|       },
2812|     ]);
2813|     for (const [date, other] of [['2026-03-10', '2026-03-11'], ['2026-03-11', '2026-03-10']] as const) {
2814|       const finding = byCategory(report, 'DISTRIBUTION', 'X')
2815|         .find((f) => f.eventDate === date)!;
2816|       const record = finding.supportingEvidence
2817|         .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
2818|       expect(record.explanation).toContain(`Every cash distribution record for ${date} was dropped`);
2819|       expect(record.explanation).not.toContain(`may also involve ${date}`);
2820|       expect(record.explanation).not.toContain('attribution unknown');
2821|       void other;
2822|     }
2823|   });
2824| });
2825| 
2826| describe('J-02 joint-interval evidence renders unknown amounts as D=0', () => {
2827|   it('both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed', async () => {
2828|     const report = await runWorker('j02a', [
2829|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
2830| tests/unit/fix4-regressions.test.ts:116:  it('a dropped split record is stated as provided-but-dropped with its row', async () => {
2831| tests/unit/fix4-regressions.test.ts:130:  it('an unattributable split row leaves existence undetermined', async () => {
2832| tests/unit/fix4-regressions.test.ts:150:  it('a type-unreliable sole action row presents amounts as unknown, never zero aggregates', async () => {
2833| tests/unit/fix4-regressions.test.ts:165:  it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
2834| tests/unit/fix4-regressions.test.ts:185:  it('split window evidence states certain and possible rows separately', async () => {
2835| tests/unit/fix4-regressions.test.ts:248:  it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
2836| tests/unit/fix4-regressions.test.ts:272:  it('a limit-rejected actions file is stated as unavailable, apart from parse errors', async () => {
2837| tests/unit/repro-r4-astra.test.ts:83:  it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
2838| tests/unit/repro-r4-astra.test.ts:178:  it('validation-dropped split record: hypothesis must not assert no record declares a split', async () => {
2839| tests/unit/repro-r4-astra.test.ts:194:  it('unattributable split row: hypothesis must not assert record absence either', async () => {
2840| tests/unit/repro-r4-astra.test.ts:229:  it('limitations name the unavailable file and its rejection code', async () => {
2841| tests/unit/repro-r4-coordinator.test.ts:102:  it('Q0 control: clean fixture splits are CONSISTENT', async () => {
2842| 
2843| exec
2844| /bin/bash -lc "mkdir -p /tmp/R7; (sed -n '6,72p' tests/unit/repro-r6-astra*|sed \"s@'../../src@'./src@g\";cat /tmp/r7tail) | sed -e \"s/multi:'10c2\\/10s-'/multi:'10c2\\/10s-',onlysplit:'10c2\\/10s-',realzero:'10r2\\/11r3',ok:'10c3\\/10g3\\/11c1',un:'10t\\/xxc"'!'"',same:'10c"'!'"\\/10c"'!'"\\/11c"'!'"',mixdate:'_09s-\\/xxs-',cur2:'10c2\\/11c3',roc2:'10r2\\/11c"'!'"',dup:'10c"'!'"\\/11c"'!'"\\/11c"'!'"',typ:'10t\\/11t\\/xxt',rocd:'10c2\\/10g3\\/10r"'!'"',good:'10c2\\/11c3'/\" -e \"s/>=14/>=14\\&\\&Object.keys(cases).indexOf(id)<26||id==='mixdate'/\" -e \"s/id=='cur'/id.startsWith('cur')/g\" -e \"s/console.log(JSON.stringify(\\[id,rows/console.log(JSON.stringify([id,rows/\" -e \"s/r.limitations\\]/r.limitations,r,files]/\" > /tmp/R7/probe.ts
2845| node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r7.mjs </tmp/R7/probe.ts && node /tmp/r7.mjs >/tmp/R7/worker.jsonl
2846| cut -d, -f1 /tmp/R7/worker.jsonl|nl|tail -16;grep -n -Ei 'unterminated|early|prefix' tests/unit/repro-r4*|head -15;grep -nE 'Object.keys|inputManifest|F-000|F000' tests/unit/*.ts|grep -E 'expect\\(' |head -15;grep -n 'it(' tests/unit/repro-r5-astra*|head; sed -n '568,590p' src/io/csv.ts" in /home/hatch/workspace/p048-establishment-r7
2847|  succeeded in 614ms:
2848| 
2849|   ../../../../tmp/r7.mjs  223.5kb
2850| 
2851| ⚡ Done in 23ms
2852|     24	["cd"
2853|     25	["mix"
2854|     26	["cash"
2855|     27	["multi"
2856|     28	["onlysplit"
2857|     29	["realzero"
2858|     30	["ok"
2859|     31	["un"
2860|     32	["same"
2861|     33	["mixdate"
2862|     34	["cur2"
2863|     35	["roc2"
2864|     36	["dup"
2865|     37	["typ"
2866|     38	["rocd"
2867|     39	["good"
2868| tests/unit/repro-r4-astra.test.ts:82:describe('K-01 ragged + unterminated quote defeats per-field reliability', () => {
2869| tests/unit/repro-r4-astra.test.ts:83:  it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
2870| tests/unit/repro-r4-astra.test.ts:95:    // the last field is unterminated; the row may be X's.
2871| tests/unit/repro-r4-astra.test.ts:111:  it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
2872| tests/unit/repro-r4-astra.test.ts:144:    // 7 cells vs 6-column header with unterminated tail: the
2873| tests/unit/repro-r4-astra.test.ts:150:  it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
2874| tests/unit/repro-r4-astra.test.ts:163:  it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
2875| tests/unit/repro-r4-astra.test.ts:166:    // while the true symbol X sits in the open column. The prefix
2876| tests/unit/repro-r4-coordinator.test.ts:9:// the fix-3 deviation-1 first-record prefix reliability that K-01
2877| tests/unit/repro-r4-coordinator.test.ts:253:  it('Q10 unterminated first data record swallows the tail; rowCount reconciles', async () => {
2878| tests/unit/repro-r4-coordinator.test.ts:269:    // header) keeps prefix reliability.
2879| tests/unit/repro-r4-coordinator.test.ts:273:    // Exactly one unterminated-quote issue, anchored at the first line.
2880| tests/unit/repro-r4-coordinator.test.ts:274:    const issues = parsed.issues.filter((i) => i.code === 'PARSE_UNTERMINATED_QUOTE');
2881| tests/unit/repro-r4-coordinator.test.ts:279:  it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every symbol downgrades', async () => {
2882| tests/unit/repro-r4-coordinator.test.ts:315:  it('Q13 deviation-1 narrowed: early quote makes first record and swallowed tail fully unreliable', async () => {
2883| tests/unit/export.test.ts:82:    expect(Object.keys(parsed)).toEqual([
2884| tests/unit/export.test.ts:94:    expect(Object.keys(summary)).toEqual([
2885| tests/unit/export.test.ts:112:    expect(Object.keys(config)).toEqual([
2886| tests/unit/export.test.ts:140:    expect(Object.keys(finding)).toEqual([
2887| tests/unit/export.test.ts:160:    expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
2888| tests/unit/worker.test.ts:47:    expect(result.report.inputManifest.map((entry) => entry.role)).toEqual(['prices', 'actions']);
2889| tests/unit/worker.test.ts:48:    expect(result.report.inputManifest[0]?.rowCount).toBe(4);
2890| 70:  it('a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10', async () => {
2891| 93:  it('A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date', async () => {
2892| 111:  it('B: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date', async () => {
2893| 131:  it('row lists must distinguish files when physical row numbers collide', async () => {
2894| 175:  it('multi-layer actions beyond the limit must report all encountered records or disclose the cap', () => {
2895| 193:  it('no actions file must not produce the absent-tier definite wording', async () => {
2896|     // later field while the count stays unprovable — including the
2897|     // early-quote case (fieldCount < header, R4 variant F), where
2898|     // shifted values can still look plausible. When alignment is
2899|     // unprovable, that field and every field after it are unreliable
2900|     // attribution; since the count condition is record-wide, an
2901|     // unprovable count makes every attribution field unreliable.
2902|     const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
2903|     const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
2904|     const fieldClean = (field: string): boolean => {
2905|       if (!alignmentProvable) return false;
2906|       const tokenized = detail?.tokenized;
2907|       if (tokenized === undefined) return true;
2908|       const columnIndex = columns.get(field);
2909|       if (columnIndex === undefined) return true;
2910|       if (tokenized.unterminatedFieldIndex !== undefined
2911|         && columnIndex >= tokenized.unterminatedFieldIndex) return false;
2912|       return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
2913|     };
2914|     // Fix-2 N-02: the default symbol fills attribution only when no
2915|     // symbol column is mapped (the same condition under which the formal
2916|     // parser would use it). A mapped-but-empty symbol cell is
2917|     // unattributable, never silently the default symbol's row.
2918|     let symbol: string | undefined;
2919| 
2920| exec
2921| /bin/bash -lc "python3 - <<'PY'
2922| import json
2923| for k,r,F,l,report,files in map(json.loads,open('/tmp/R7/worker.jsonl')):
2924|  if k in ['realzero','ok','onlysplit','cur2','roc2','typ','mixdate','rocd','dup','un','good','multi','cd']:
2925|   f=F[0];print(k,f['status'],f['hypothesis'],[(i['observed'],i['explanation'] if k in ['un','typ','dup','realzero'] else '') for i in f['supportingEvidence'] if i['formulaId'] in ['DIST.ACTION_RECORD','DIST.INTERVAL_JOINT']],f['missingEvidence'][:1] if k in ['mixdate','rocd','typ','cd'] else '')
2926| PY
2927| sed -n '108,118p' src/core/types.ts;sed -n '149,171p' tests/unit/export.test.ts;sed -n '305,330p' src/core/distribution-audit.ts; git show --stat f3c272f|tail -10;git show --stat 31d86e2 |tail -14" in /home/hatch/workspace/p048-establishment-r7
2928|  succeeded in 127ms:
2929| cd SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; the only dropped candidate rows are reliably dated 2026-03-09 (not the event date), so they cannot be split records for this date, but whether they all belong to this symbol cannot be determined. [] ['No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated 2026-03-09 and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: MISSING_SYMBOL at actions:a:3). A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.']
2930| multi INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1, total-distribution expectation 0.98 (ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)). [('cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', '')] 
2931| onlysplit INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1, total-distribution expectation 0.98 (ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)). [('cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', '')] 
2932| realzero INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1, total-distribution expectation 1 (ordinary 0, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. A return of capital is present; its adjustment treatment is provider-dependent and it is not equated with an ordinary dividend. [('cashDividend=0, ordinary=0, capitalGain=0, returnOfCapital=2, unknown=0', 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total.'), ('2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1', 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.')] 
2933| ok CONFIRMED_INCONSISTENCY X distribution ex-date 2026-03-10: observed Adj Close multiplier 1, total-distribution expectation 0.9603 (ordinary 0, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('cashDividend=3, ordinary=0, capitalGain=3, returnOfCapital=0, unknown=0', ''), ('2026-03-10: D=3, multiplier=0.97; 2026-03-11: D=1, multiplier=0.99', '')] 
2934| un INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). [('amounts unknown (no usable cash distribution record)', 'No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist (actions:a:3), but whether they belong to this symbol and date cannot be proven; the dropped row(s) with unknown type (actions:a:2) may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.')] 
2935| mixdate SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). [] ['No usable corporate action record is available for the suspected split; whether an original record declaring a split at this date exists cannot be determined (dropped action rows with unknown attribution: INVALID_DATE at actions:a:3).']
2936| cur2 INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', ''), ('2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=3, multiplier=0.97', '')] 
2937| roc2 INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 0, capital gain 0, usable records only (dropped rows may add unknown amounts)). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('cashDividend=0, ordinary=0, capitalGain=0, returnOfCapital=2, unknown=0 (usable records only; dropped rows may add unknown amounts)', ''), ('2026-03-10: D=0, multiplier=1; 2026-03-11: D=unknown, multiplier=unknown', '')] 
2938| dup INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('amounts unknown (no usable cash distribution record)', 'Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. All amounts are unknown.'), ('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown', 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice. The joint comparison cannot be completed because the marked ex-date amounts are unknown. The references include dropped records that may add amounts.')] 
2939| typ INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('amounts unknown (no usable cash distribution record)', 'No usable cash distribution record is available for 2026-03-10; the dropped row(s) with unknown type (actions:a:2, actions:a:4) may involve a cash distribution; a dropped row reliably dated 2026-03-11 (actions:a:3) has unknown type and is not a record for 2026-03-10, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.'), ('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown', 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice. The joint comparison cannot be completed because the marked ex-date amounts are unknown. The references include dropped records that may add amounts.')] ['3 dropped action row(s) falls in the interval (actions:a:2, actions:a:3) and may fall in the interval (attribution unknown) (actions:a:4) and were dropped before the audit (UNKNOWN_ACTION_TYPE, UNKNOWN_ACTION_TYPE, INVALID_DATE); whether the unknown-type rows (actions:a:2, actions:a:4) involve a cash distribution for 2026-03-10 is unknown; the dropped row(s) reliably dated 2026-03-11 have unknown type and are not records for 2026-03-10.']
2940| rocd INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary -1, capital gain 3, usable records only (dropped rows may add unknown amounts)). [('cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', '')] ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash amounts for 2026-03-10 are unknown.']
2941| good CONFIRMED_INCONSISTENCY X distribution ex-date 2026-03-10: observed Adj Close multiplier 1, total-distribution expectation 0.9506 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', ''), ('2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=3, multiplier=0.97', '')] 
2942| };
2943| 
2944| export const LIMITS = {
2945|   maxSymbols: 20,
2946|   maxPriceRows: 100_000,
2947|   maxActionRows: 10_000,
2948|   maxIntradayRows: 250_000,
2949|   maxFileBytes: 25 * 1024 * 1024,
2950| } as const;
2951| 
2952| // Book §6.2 lists these ratios for hypothesis generation only. Confirmation requires an action record.
2953|       'alternatives',
2954|       'missing_evidence',
2955|     ]);
2956|   });
2957| 
2958|   it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
2959|     const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
2960|       { code: 'B_CODE', severity: 'WARNING', message: 'Second by code.', file: 'prices.csv', row: 9 },
2961|       { code: 'A_CODE', severity: 'WARNING', message: 'First by row.', file: 'prices.csv', row: 3 },
2962|     ], { createdAt: CREATED_AT });
2963|     expect(report.findings.map((finding) => finding.code)).toEqual(['A_CODE', 'B_CODE']);
2964|     expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
2965|   });
2966| });
2967|         + 'interpretation cannot be selected as the verdict.',
2968|     };
2969|   }
2970|   // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
2971|   // expected multiplier always counts the total distribution once, whichever
2972|   // way the Dividends field is declared. Field semantics only choose the
2973|   // mechanism explanation attached to a failure code.
2974|   if (byKind('TOTAL').matches) {
2975|     // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
2976|     // undeclared price basis keeps the match conditional.
2977|     if (config.priceBasis === 'UNKNOWN') {
2978|       return {
2979|         conclusion: 'INDETERMINATE',
2980|         conditionalNote:
2981|           'The observed multiplier matches the total-distribution expectation, but the price '
2982|           + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
2983|           + 'cannot be verified.',
2984|       };
2985|     }
2986|     return { conclusion: 'CONSISTENT' };
2987|   }
2988|   // Fix-2 N-04: confirming an inconsistency requires a declared price
2989|   // basis (Book §6.5) — D/P_prev is meaningless if amounts and P_prev
2990|   // may sit on different bases. Under an UNKNOWN basis every would-be
2991|   // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
2992|   // R-08 rule; the mechanism code and conditional evidence are kept.
2993| 
2994|     P048-T013 fix6-1: J-02/J-03 joint-interval evidence constrained per ex-date (amount completeness, proven-negative semantics) + csv count-comment precedence
2995| 
2996|  05_code_review/FIX6_PROGRESS.md        |  11 ++++
2997|  evidence/review/fix6_1_codex_prompt.md |  65 +++++++++++++++++++
2998|  evidence/test_logs/FIX6-1-gates.txt    |  23 +++++++
2999|  src/core/distribution-audit.ts         | 115 +++++++++++++++++++++++++--------
3000|  src/core/evidence.ts                   |   5 +-
3001|  src/io/csv.ts                          |  17 ++---
3002|  6 files changed, 200 insertions(+), 36 deletions(-)
3003|     P048-T013 fix6-2: J-01/J-05 per-subset cash wording, J-04 reliable-date split tier routing, repro-r6 migration + FIX6_REPORT
3004| 
3005|  05_code_review/FIX6_PROGRESS.md                    |   4 +-
3006|  05_code_review/FIX6_REPORT.md                      |  64 ++++++
3007|  evidence/review/fix6_2_codex_prompt.md             |  92 ++++++++
3008|  evidence/review/vitest.repro-r6.config.ts          |   8 -
3009|  evidence/test_logs/FIX6-2-gates.txt                |  36 +++
3010|  src/core/distribution-audit.ts                     | 137 ++++++++----
3011|  src/core/evidence.ts                               |   8 +-
3012|  src/core/split-audit.ts                            | 106 ++++++---
3013|  tests/unit/fix6-regressions.test.ts                | 244 +++++++++++++++++++++
3014|  .../review => tests/unit}/repro-r6-astra.test.ts   |   0
3015|  .../unit}/repro-r6-coordinator.test.ts             |   0
3016|  11 files changed, 606 insertions(+), 93 deletions(-)
3017| 
3018| exec
3019| /bin/bash -lc "python3 - <<'PY'
3020| import json
3021| for k,r,F,l,report,files in map(json.loads,open('/tmp/R7/worker.jsonl')):
3022|  if k in ['rocd','typ','dup','cur2','onlysplit','mix','a2','cd','b','usable','half']:
3023|   f=F[0]; print(k,[(i['formulaId'],i['observed'],[j['row'] for j in i['rowRefs']],i['explanation'] if k in ['typ','dup'] else '') for i in f['supportingEvidence']+f['counterEvidence'] if i['formulaId'] not in ['DIST.ADJ_FACTOR']],f['missingEvidence'] if k in ['rocd','mix','onlysplit'] else '')
3024| PY
3025| sed -n '202,226p' src/core/evidence.ts;grep -nE 'theory|currency|conflict' src/core/distribution-audit.ts;grep -nE 'csv|quote' tests/unit/repro-r4-coordinator*|tail -8" in /home/hatch/workspace/p048-establishment-r7
3026|  succeeded in 0ms:
3027| half [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', [2], ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown', [2, 2, 3, 3], ''), ('DIST.DROPPED_ACTION', 'INVALID_CASH_AMOUNT at actions:a:3', [3], '')] 
3028| usable [('SPLIT.ACTION_RECORD', '2:1', [2], ''), ('SPLIT.PRICE_FACTOR', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.VOLUME_FACTOR', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.COUNTER_EVIDENCE_SCAN', 'none', [2], '')] 
3029| a2 [('SPLIT.HYPOTHESIS.PRICE_RATIO', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.VOLUME_RATIO', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'no split action record', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (UNKNOWN_ACTION_TYPE at actions:a:2)', [2], ''), ('SPLIT.DROPPED_ROWS', 'UNKNOWN_ACTION_TYPE at actions:a:2', [2], '')] 
3030| b [('SPLIT.HYPOTHESIS.PRICE_RATIO', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.VOLUME_RATIO', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN', 'split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)', [2], ''), ('SPLIT.DROPPED_ROWS', 'MISSING_SYMBOL at actions:a:2', [2], '')] 
3031| cd [('SPLIT.HYPOTHESIS.PRICE_RATIO', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.VOLUME_RATIO', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN', 'split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:3)', [3], ''), ('SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT', 'dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2)', [2], ''), ('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (MISSING_SYMBOL at actions:a:3)', [3], ''), ('SPLIT.DROPPED_ROWS', 'MISSING_SYMBOL at actions:a:3; INVALID_SPLIT_RATIO at actions:a:2', [3, 2], '')] 
3032| mix [('SPLIT.HYPOTHESIS.PRICE_RATIO', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.VOLUME_RATIO', '2', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ''), ('SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN', 'split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:a:2; MISSING_SYMBOL at actions:a:3)', [2, 3], ''), ('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (UNKNOWN_ACTION_TYPE at actions:a:2; MISSING_SYMBOL at actions:a:3)', [2, 3], ''), ('SPLIT.DROPPED_ROWS', 'UNKNOWN_ACTION_TYPE at actions:a:2; MISSING_SYMBOL at actions:a:3', [2, 3], '')] ['No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated 2026-03-06, 2026-03-09 and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: MISSING_SYMBOL at actions:a:3). A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.', '2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, MISSING_SYMBOL); the window input is incomplete.']
3033| onlysplit [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', [2], ''), ('DIST.DROPPED_SPLIT_ACTION', 'INVALID_SPLIT_RATIO at actions:a:3', [3], '')] ['1 dropped split record(s) falls in the interval and were dropped before the audit (INVALID_SPLIT_RATIO); the split factor is unknown.']
3034| cur2 [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', [2], ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=3, multiplier=0.97', [2, 3, 2, 3], ''), ('DIST.COUNTER_EVIDENCE_SCAN', 'none', [2], '')] 
3035| dup [('DIST.ACTION_RECORD', 'amounts unknown (no usable cash distribution record)', [2, 3, 4], 'Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. All amounts are unknown.'), ('DIST.INTERVAL_JOINT', '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown', [2, 3, 2, 3, 4], 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice. The joint comparison cannot be completed because the marked ex-date amounts are unknown. The references include dropped records that may add amounts.'), ('DIST.DROPPED_ACTION', 'INVALID_CASH_AMOUNT at actions:a:2; INVALID_CASH_AMOUNT at actions:a:3; INVALID_CASH_AMOUNT at actions:a:4', [2, 3, 4], '3 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.')] 
3036| typ [('DIST.ACTION_RECORD', 'amounts unknown (no usable cash distribution record)', [2, 3, 4], 'No usable cash distribution record is available for 2026-03-10; the dropped row(s) with unknown type (actions:a:2, actions:a:4) may involve a cash distribution; a dropped row reliably dated 2026-03-11 (actions:a:3) has unknown type and is not a record for 2026-03-10, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.'), ('DIST.INTERVAL_JOINT', '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown', [2, 3, 2, 3, 4], 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice. The joint comparison cannot be completed because the marked ex-date amounts are unknown. The references include dropped records that may add amounts.'), ('DIST.DROPPED_ACTION', 'UNKNOWN_ACTION_TYPE at actions:a:2; UNKNOWN_ACTION_TYPE at actions:a:3; INVALID_DATE at actions:a:4', [2, 3, 4], '3 dropped action row(s) falls in the interval (actions:a:2, actions:a:3) and may fall in the interval (attribution unknown) (actions:a:4) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.')] 
3037| rocd [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', [2, 3], ''), ('DIST.DROPPED_ACTION', 'INVALID_CASH_AMOUNT at actions:a:4', [4], '')] ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash amounts for 2026-03-10 are unknown.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.']
3038|       code: splitCode(check.conclusion),
3039|       status: check.conclusion,
3040|       severity: severityForStatus(check.conclusion, 'SPLIT'),
3041|       symbol: check.symbol,
3042|       eventDate: check.exDate,
3043|       hypothesis: splitCheckHypothesisText(check),
3044|       supportingEvidence: ensureEvidence(
3045|         check.supportingEvidence, fallbackRefs,
3046|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
3047|       ),
3048|       counterEvidence: ensureEvidence(
3049|         check.counterEvidence, fallbackRefs,
3050|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
3051|       ),
3052|       alternatives: ensureStrings(
3053|         check.alternatives,
3054|         'Market price movement during the window can affect the median ratios.',
3055|       ),
3056|       missingEvidence: ensureStrings(
3057|         check.missingEvidence,
3058|         'The window and basis declarations are complete.',
3059|       ),
3060|     });
3061|   }
3062| 
3063| 182:  theoryComputable = true,
3064| 190:    // Fix-2 N-07: a missing amount (or another theory-breaking input)
3065| 194:    if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
3066| 495:  for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
3067| 496:  if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
3068| 497:  if (exRow?.currency !== undefined) currencies.add(exRow.currency);
3069| 498:  const currencyConflict = currencies.size > 1;
3070| 549:  const theoryBroken = missingAmount || currencyConflict || provenNegativeDates.length > 0;
3071| 550:  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
3072| 551:  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
3073| 893:  if (currencyConflict) {
3074| 575:      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
3075| 577:        role: 'actions', fileName: 'actions.csv',
3076| 596:        role: 'prices', fileName: 'prices.csv',
3077| 603:        role: 'intraday', fileName: 'intraday.csv',
3078| 629:      { role: 'prices', fileName: 'prices.csv', text: base },
3079| 630:      { role: 'actions', fileName: 'actions.csv', text: actions },
3080| 636:        role: 'prices', fileName: 'prices.csv',
3081| 642:      { role: 'actions', fileName: 'actions.csv', text: actions },
3082| 
3083| exec
3084| /bin/bash -lc "sed -n '403,423p;285,303p' tests/unit/repro-r6-coordinator*; sed -n '283,310p' tests/unit/repro-r6-astra*; sed -n '108,143p;265,278p' src/core/evidence.ts; sed -n '1095,1145p' src/core/distribution-audit.ts;sed -n '161,178p' tests/unit/repro-r4-astra*; git grep -n -iE 'currency|币种' 05_code_review/REVIEW_REPORT_R6.md |head;grep -nE 'reject|TOO_MANY_ROWS|MULTI_LAYER_HEADER|validateHeader' src/io/csv.ts |tail -12; grep -nE 'ordinary|unknown' tests/unit/repro-r6-astra*|tail -10" in /home/hatch/workspace/p048-establishment-r7
3085|  succeeded in 0ms:
3086|       'Z3,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
3087|       'Z4,2026-03-10,2026-03-10T10:30:00Z,regular,50,50,50,50,2',
3088|       ',2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,2',
3089|       'X,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2'];
3090|     const report = await runWorker('r6-q7', [
3091|       { role: 'prices', fileName: 'p', text: priceRows.join('\n') },
3092|       { role: 'intraday', fileName: 'i', text: intraRows.join('\n') },
3093|     ]);
3094|     const session = byCategory(report, 'SESSION', 'X')
3095|       .find((f) => f.eventDate === '2026-03-10')!;
3096|     const text = JSON.stringify(session);
3097|     expect(text).toContain('prices:p:6');
3098|     expect(text).toContain('intraday:i:6');
3099|     expect(text).not.toContain('(row 6)');
3100|   });
3101| });
3102| 
3103| describe('R6-Q8 usable cash record plus attribution-unreliable dropped cash row', () => {
3104|   it('amounts are labelled usable-only and the dropped row is not asserted as a record for the date', async () => {
3105|       { role: 'prices' as const, fileName: 'prices.csv', text: splitPrices() },
3106|       {
3107|         role: 'actions' as const, fileName: 'actions.csv',
3108|         text: [ACTION_HEADER,
3109|           'X,2026-03-09,stock_split,,-2,1',
3110|           'X,2026-03-10,mistyped,2,,',
3111|           'X,wrong,cash_dividend,5,,',
3112|           ',2026-03-10,stock_split,,2,1'].join('\n'),
3113|       },
3114|     ];
3115|     const normalize = (report: AuditReport): string =>
3116|       serializeReport(report).replace(/"created_at": "[^"]*"/, '"created_at": "FIXED"');
3117|     const first = normalize(await runWorker('r6-q12a', files));
3118|     const second = normalize(await runWorker('r6-q12b', files));
3119|     expect(second).toBe(first);
3120|     // The rich input really exercises fix-5 text.
3121|     expect(first).toContain('OFF_DATE_DROPPED_SPLIT');
3122|     expect(first).toContain('actions:actions.csv:2');
3123|   });
3124| 
3125|   it('core runAudit with an injected clock is byte-identical across runs', () => {
3126| });
3127| 
3128| describe('J-05 mixed-type citation wording labels the whole cited set unknown-type', () => {
3129|   it('the unknown-type clause must be scoped to the type-unknown row only', async () => {
3130|     const prices = [PRICE_HEADER,
3131|       'X,2026-03-09,100,100,100,100,100,1',
3132|       'X,2026-03-10,100,100,100,100,102,1'].join('\n');
3133|     const report = await runWorker('j05', [
3134|       { role: 'prices', fileName: 'prices.csv', text: prices },
3135|       {
3136|         role: 'actions', fileName: 'actions.csv',
3137|         text: [ACTION_HEADER,
3138|           'X,2026-03-10,mistyped,2,,',
3139|           'X,wrong,cash_dividend,2,,'].join('\n'),
3140|       },
3141|     ]);
3142|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
3143|     expect(finding.status).toBe('INDETERMINATE');
3144|     const record = finding.supportingEvidence
3145|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
3146|     expect(record.explanation).toContain('cannot be determined');
3147|     // Row 3 is reliably cash-typed; the explanation must not
3148|     // describe the cited rows collectively as unknown-type
3149|     // without scoping to row 2.
3150|     expect(record.explanation).not.toContain('the dropped action row(s) cited have unknown type');
3151|   });
3152| });
3153|   return (
3154|     `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `
3155|     + `the window-median close ratio is ${observed}${expected}.`
3156|   );
3157| }
3158| 
3159| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
3160|   const { candidate } = hypothesis;
3161|   const volume = hypothesis.volumeRatio !== undefined
3162|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
3163|     : '';
3164|   // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
3165|   // 'not-provided'): only the 'absent' tier (usable actions file,
3166|   // no split record for the date) supports a definite no-record
3167|   // claim; dropped, unavailable, not-provided, and unknown tiers
3168|   // state exactly what the input proves.
3169|   const recordNote = hypothesis.recordExistence === 'dropped'
3170|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
3171|     : hypothesis.recordExistence === 'unknown'
3172|       ? hypothesis.unknownOffDateOnly
3173|         ? 'with no usable split action record; the only dropped candidate rows are reliably dated '
3174|           + `${hypothesis.offDateUnknownDates?.join(', ')} (not the event date), so they cannot be split records `
3175|           + 'for this date, but whether they all belong to this symbol cannot be determined.'
3176|         : 'with no usable split action record; whether one exists cannot be determined '
3177|           + '(dropped rows with unknown attribution may include one).'
3178|       : hypothesis.recordExistence === 'not-provided'
3179|         ? 'with no usable split action record; no actions file was provided, so whether '
3180|           + 'one exists cannot be determined.'
3181|         : hypothesis.actionsUnavailableCode !== undefined
3182|           ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
3183|           : 'with no split action record.';
3184|   return (
3185|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
3186|     + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
3187|     + recordNote
3188|   );
3189|   const stripped = check.splitFactorProduct !== undefined && check.mDistribution !== undefined
3190|     ? `, distribution multiplier after stripping the in-interval split factor ${decimalToString(check.mDistribution)}`
3191|     : '';
3192|   const expected = total?.theoreticalMultiplier !== undefined
3193|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
3194|     : '';
3195|   const joint = check.intervalExDates.length > 1
3196|     ? ` Ex-dates ${check.intervalExDates.join(', ')} share one observation interval and are judged jointly.`
3197|     : '';
3198|   const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
3199|   // Fix-4 K-03: a synthetic group has no usable cash record, so its
3200|   // zero amount placeholders must never read as observed amounts.
3201|   // Fix-6: with dropped action rows, qualify sums of usable records.
3202|   const amounts = check.amountsUnknown
3203|   // interval identity is the pair of price rows the ex-date maps to.
3204|   const clusters = new Map<string, IntervalCluster>();
3205|   const clusterOf = new Map<DistributionGroup, IntervalCluster>();
3206|   for (const group of groups) {
3207|     const rows = pricesBySymbol.get(group.symbol) ?? [];
3208|     const prevRow = [...rows].reverse().find((row) => row.date < group.exDate);
3209|     const exRow = rows.find((row) => row.date >= group.exDate);
3210|     const rowKey = (row: PriceRow | undefined) =>
3211|       row === undefined ? 'none' : `${row.sourceFile}\u0000${row.sourceRow}`;
3212|     const key = `${group.symbol}\u0000${rowKey(prevRow)}\u0000${rowKey(exRow)}`;
3213|     const cluster = clusters.get(key) ?? { groups: [], prevRow, exRow };
3214|     cluster.groups.push(group);
3215|     clusters.set(key, cluster);
3216|     clusterOf.set(group, cluster);
3217|   }
3218| 
3219|   const checks = groups.map((group) => {
3220|     const cluster = clusterOf.get(group)!;
3221|     return buildCheck(
3222|       group, cluster, actions,
3223|       clusterCashDropped(cluster), clusterSplitDropped(cluster), clusterPriceDropped(cluster),
3224|       config, unavailableFiles.prices,
3225|     );
3226|   });
3227| 
3228|   // Multi-interval accumulation per symbol, in ex-date order. Each
3229|   // observation interval multiplies the chain exactly once (R-03), and a
3230|   // broken chain stays broken: once a link is uncomputable the cumulative
3231|   // value remains undefined instead of restarting from 1 (R-16).
3232|   const checksByGroup = new Map<DistributionGroup, DistributionCheck>();
3233|   groups.forEach((group, index) => checksByGroup.set(group, checks[index]!));
3234|   const orderedClusters = [...clusters.values()].sort((a, b) =>
3235|     compareText(a.groups[0]!.symbol, b.groups[0]!.symbol)
3236|     || compareText(a.groups[0]!.exDate, b.groups[0]!.exDate));
3237|   const cumulativeBySymbol = new Map<string, {
3238|     started: boolean;
3239|     observed?: Decimal;
3240|     theoretical: Map<DistributionInterpretationKind, Decimal | undefined>;
3241|   }>();
3242|   for (const cluster of orderedClusters) {
3243|     const symbol = cluster.groups[0]!.symbol;
3244|     const state = cumulativeBySymbol.get(symbol) ?? {
3245|       started: false,
3246|       observed: undefined,
3247|       theoretical: new Map(),
3248|     };
3249|     const representative = checksByGroup.get(cluster.groups[0]!)!;
3250|     // Fix-3 M-09: an interval whose endpoints may have been displaced
3251|     // by dropped price rows breaks the cumulative chains (theoretical
3252|     // and observed), exactly like an uncomputable link (R-16): the
3253|     // interval's own multipliers still judge its conclusion (with the
3254|   });
3255| 
3256|   it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
3257|     // 4 cells vs 8-column header; the extra leading cell shifts
3258|     // symbol/date to plausible-but-wrong values (Y / 2026-03-11)
3259|     // while the true symbol X sits in the open column. The prefix
3260|     // alignment cannot be proven from the cell count.
3261|     const report = await runWorker('k01f', [
3262|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['Y,2026-03-11,X,"bad']) },
3263|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
3264|     ]);
3265|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
3266|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
3267|   });
3268| });
3269| 
3270| describe('K-02 dropped split record still described as nonexistent', () => {
3271|   it('validation-dropped split record: hypothesis must not assert no record declares a split', async () => {
3272| 456:  // unprocessed. Header tokenizer errors and MULTI_LAYER_HEADER
3273| 459:  // checked after the row limit. Past the limit, TOO_MANY_ROWS
3274| 462:  // the limit, a structure rejection reports the full encountered
3275| 463:  // count. Files rejected before tokenization (oversized,
3276| 486:    // (fix-5 L-04: a header tokenizer rejection never caps the count).
3277| 498:    report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
3278| 499:    result.unavailableCode = 'MULTI_LAYER_HEADER';
3279| 503:    // Fix-5 L-04: the row-limit rejection is the only path that
3280| 508:      'TOO_MANY_ROWS',
3281| 513:    result.unavailableCode = 'TOO_MANY_ROWS';
3282| 519:    // Header structure rejection: the file as a whole is unavailable
3283| 709:    // evidence strings; reject |exponent| > 30 and fields over 64 chars.
3284| 116:describe('J-02 joint-interval evidence renders unknown amounts as D=0', () => {
3285| 117:  it('both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed', async () => {
3286| 135:      // The dropped rows that make the amounts unknown must be cited.
3287| 140:  it('one group usable, one unknown: only the usable group may show a numeric D', async () => {
3288| 209:    // The cash total is unknown (its only record was dropped);
3289| 233:describe('J-04 split unknown tier treats reliably off-date rows as event-date candidates', () => {
3290| 285:describe('J-05 mixed-type citation wording labels the whole cited set unknown-type', () => {
3291| 286:  it('the unknown-type clause must be scoped to the type-unknown row only', async () => {
3292| 305:    // describe the cited rows collectively as unknown-type
3293| 307:    expect(record.explanation).not.toContain('the dropped action row(s) cited have unknown type');
3294| 
3295| exec
3296| /bin/bash -lc "sed -n '138,163p;170,192p;253,283p' tests/unit/repro-r6-astra*; sed -n '855,866p;1008,1027p' src/core/split-audit.ts; grep -n 'SUSPECTED_ANOMALY' src/core/split-audit.ts|tail;sed -n '1095,1119p' src/core/distribution-audit.ts;grep -n '§6.1\\|§11\\|§12\\|§6.4' 05_code_review/REVIEW_REPORT_R*.md |cut -c1-150 |tail -9; sed -n '55,65p' 05_code_review/REVIEW_REPORT_R6.md" in /home/hatch/workspace/p048-establishment-r7
3297|  succeeded in 52ms:
3298|   });
3299| 
3300|   it('one group usable, one unknown: only the usable group may show a numeric D', async () => {
3301|     const report = await runWorker('j02b', [
3302|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
3303|       {
3304|         role: 'actions', fileName: 'actions.csv',
3305|         text: [ACTION_HEADER,
3306|           'X,2026-03-10,cash_dividend,2,,',
3307|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
3308|       },
3309|     ]);
3310|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
3311|       .find((f) => f.eventDate === '2026-03-11')!;
3312|     const joint = finding.supportingEvidence
3313|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT');
3314|     if (joint !== undefined) {
3315|       expect(joint.observed).toContain('2026-03-10: D=2');
3316|       expect(joint.observed).not.toContain('2026-03-11: D=0');
3317|     }
3318|   });
3319| });
3320| 
3321| describe('J-03 field-semantics contradiction evidence misattributed / from missing amounts', () => {
3322|   const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };
3323| 
3324|           'X,2026-03-10,cash_dividend,2,,',
3325|           'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
3326|       },
3327|     ], INCLUDES);
3328|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
3329|       .find((f) => f.eventDate === '2026-03-10')!;
3330|     const contradiction = march10.counterEvidence
3331|       .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION');
3332|     if (contradiction !== undefined) {
3333|       // If stated at all on this finding, it must cite the
3334|       // 2026-03-11 group that actually derives negative, with
3335|       // that group's numbers.
3336|       expect(contradiction.observed).not.toContain('derivedOrdinary=2');
3337|       expect(contradiction.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3)).toBe(true);
3338|     }
3339|     const march11 = byCategory(report, 'DISTRIBUTION', 'X')
3340|       .find((f) => f.eventDate === '2026-03-11')!;
3341|     const own = march11.counterEvidence
3342|       .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')!;
3343|     expect(own.observed).toContain('derivedOrdinary=-3');
3344|   });
3345| 
3346|   it('B: a dropped cash amount must not prove a semantics contradiction', async () => {
3347|   it('A2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability', async () => {
3348|     const report = await runWorker('j04a2', [
3349|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
3350|       {
3351|         role: 'actions', fileName: 'actions.csv',
3352|         text: [ACTION_HEADER, 'X,2026-03-09,mistyped,2,,'].join('\n'),
3353|       },
3354|     ]);
3355|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
3356|     const text = JSON.stringify(finding);
3357|     expect(text).toContain('2026-03-09');
3358|     expect(text).not.toContain('may include a split record for this symbol');
3359|     expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
3360|   });
3361| 
3362|   it('B: event-date unattributable row — missing evidence must distinguish usable from existing', async () => {
3363|     const report = await runWorker('j04b', [
3364|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
3365|       {
3366|         role: 'actions', fileName: 'actions.csv',
3367|         text: [ACTION_HEADER, ',2026-03-10,stock_split,,2,1'].join('\n'),
3368|       },
3369|     ]);
3370|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
3371|     const missing = finding.missingEvidence.join('\n');
3372|     // No usable record is a known fact; only the dropped row's
3373|     // original existence is undeterminable.
3374|     expect(missing).not.toContain('Whether a usable corporate action record exists');
3375|     expect(missing).toContain('cannot be determined');
3376|   });
3377| });
3378|   const unknownActionText = droppedEvidenceText(unknownEvidenceRows);
3379|   const eventDateUnknownIdentities = eventDateUnknownRows
3380|     .map(({ entry }) => droppedRowIdentity(entry)).join(', ');
3381|   const offDateUnknownText = droppedEvidenceText(offDateUnknownRows);
3382|   const offDateUnknownSentences = offDateUnknownRows.map(({ entry }) => entry.reliableSymbol
3383|     ? `A dropped record for this symbol dated ${entry.exDate} (${droppedRowIdentity(entry)}) has unknown type `
3384|       + `and falls in the judged window; its reliable date excludes it as a record for the event date ${current.date}.`
3385|     : `A dropped record reliably dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the judged window; `
3386|       + `its reliable date excludes it as a record for the event date ${current.date}, `
3387|       + 'although whether it belongs to this symbol cannot be proven.').join(' ');
3388|   const offDateSplitRefs = offDateSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
3389|   const offDateSplitText = droppedEvidenceText(offDateSplitDropped);
3390| 
3391|   if (dropped.length > 0) {
3392|     counterEvidence.push({
3393|       formulaId: 'SPLIT.DROPPED_ROWS',
3394|       observed: droppedEvidenceText(dropped),
3395|       rowRefs: droppedRowRefs,
3396|       explanation:
3397|         `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
3398|         + 'so the window medians were computed from incomplete input.',
3399|     });
3400|     missingEvidence.push(
3401|       `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
3402|       + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
3403|       + 'the window input is incomplete.',
3404|     );
3405|   }
3406| 
3407|   return {
3408|     symbol: current.symbol,
3409|     eventDate: current.date,
3410| 164: * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
3411| 166: * SUSPECTED_ANOMALY.
3412| 192:  if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
3413| 290:    return 'SUSPECTED_ANOMALY';
3414| 295:  if (volume.supported === false) return 'SUSPECTED_ANOMALY';
3415| 506:// can never exceed SUSPECTED_ANOMALY.
3416| 1045:    // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
3417| 1047:      volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
3418|   // interval identity is the pair of price rows the ex-date maps to.
3419|   const clusters = new Map<string, IntervalCluster>();
3420|   const clusterOf = new Map<DistributionGroup, IntervalCluster>();
3421|   for (const group of groups) {
3422|     const rows = pricesBySymbol.get(group.symbol) ?? [];
3423|     const prevRow = [...rows].reverse().find((row) => row.date < group.exDate);
3424|     const exRow = rows.find((row) => row.date >= group.exDate);
3425|     const rowKey = (row: PriceRow | undefined) =>
3426|       row === undefined ? 'none' : `${row.sourceFile}\u0000${row.sourceRow}`;
3427|     const key = `${group.symbol}\u0000${rowKey(prevRow)}\u0000${rowKey(exRow)}`;
3428|     const cluster = clusters.get(key) ?? { groups: [], prevRow, exRow };
3429|     cluster.groups.push(group);
3430|     clusters.set(key, cluster);
3431|     clusterOf.set(group, cluster);
3432|   }
3433| 
3434|   const checks = groups.map((group) => {
3435|     const cluster = clusterOf.get(group)!;
3436|     return buildCheck(
3437|       group, cluster, actions,
3438|       clusterCashDropped(cluster), clusterSplitDropped(cluster), clusterPriceDropped(cluster),
3439|       config, unavailableFiles.prices,
3440|     );
3441|   });
3442| 
3443| 05_code_review/REVIEW_REPORT_R2.md:178:- **期望**（§6.1–§6.4、§11）：oracle 按相同数学定义独立重算可对照字段；至少补齐
3444| 05_code_review/REVIEW_REPORT_R2.md:186:- **期望**（§7.4、§11）：所有改变同一角色文件的入口共享代次管理，最后一次选择
3445| 05_code_review/REVIEW_REPORT_R3.md:11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 2 
3446| 05_code_review/REVIEW_REPORT_R3.md:89:- **期望**（§6.2、§6.4、§6.5、§7.4、计划 §0）：全部畸形字段均不可靠；归属按完整�
3447| 05_code_review/REVIEW_REPORT_R3.md:99:- **期望**（§6.4、§6.5、§7.4、N-11 裁定）：无法无歧义恢复记录边界时，未解析尾部�
3448| 05_code_review/REVIEW_REPORT_R3.md:109:- **期望**（§6.4、§6.5、计划 §0）：同日竞争日线使对照基准不可靠，session 降 `INDETE
3449| 05_code_review/REVIEW_REPORT_R4.md:11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 3 
3450| 05_code_review/REVIEW_REPORT_R5.md:11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 4 
3451| 05_code_review/REVIEW_REPORT_R6.md:11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 5 
3452| 
3453| FIX5_REPORT §4 五处断言改写复核（协调员 git diff 抽查 + Astra 全量比对，一致）：L-04 期望 10005→10004 为表头计数算术纠正（缺陷强度不变，封顶值 10001 仍被拒）；K-05 两处行列表、K-02 dropped 行引用、Q14 锚点改强（新增文件身份断言）；K-04 封顶句改强（新增真实计数可能更高）。无断言弱化。§5 六项偏离：① 非限额拒绝全量计数——接受（无静默封顶，对账成立）；② 异日行不强制 unknown——原场景接受、扩展场景残余（J-04）；③ 他日 certain 现金按 possible——共享区间影响成立、措辞不接受（J-01）；④ 可选文件 limitations 分散承载——接受；⑤ e2e 噪声未入提交——接受；⑥ 负载超时干净重跑——接受（本轮 394 项复跑全过）。
3454| 
3455| ## 4. 证据证明精度抽查汇总
3456| 
3457| Astra 六组抽查（43 个 Worker 场景）+ 协调员 16 项探针，覆盖：存在性六档、窗口内异日被删拆股（六子情形）、现金身份三分类（含联合区间交叉）、跨文件同行号（八场景含导出）、rowCount 对账（十五情形）、结论方向保守性。
3458| 
3459| **正确（抽查通过）**：六档典型措辞与引用（仅 absent 出现确定无记录陈述，dropped 引用被删行身份、unknown 明示不可判定、unavailable 注明拒绝码、not-provided 明示未提供）；窗口内异日 certain 行不冒充当日记录、窗外异日不影响、异日+当日并存分开引用、窗口首末日包含、截断窗口边界正确、合并双腿第二腿记录单列不冒充首腿（探针 Q1）；certain 现金身份保留、归属不可靠现金行不证明身份、可用+可能混合金额标注 usable-only（探针 Q8）；跨文件同行号三文件可辨、JSON/HTML/CSV 导出保留身份、CSV 公式防护不退化（探针 Q7）；rowCount 正常/封顶披露/表头拒绝全量/预 tokenize/TOO_MANY_SYMBOLS 对账式全成立（探针 Q10/Q11）；全部降级只降不升（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED 精确作用域），无输入不完整导致误 CONSISTENT/CONFIRMED 的实例；确定性序列化（43 场景双跑字节一致，探针 Q12 同根通过）；K-01 对齐可证性不退化（末列引号正向、早引号、计数超限各一例）。
3460| 
3461| **错误**：J-01（联合区间他日现金归属误述）、J-02（联合区间未知金额呈现为零）、J-03（语义矛盾证据错归/缺失金额证明负值）、J-04（unknown 档异日候选暗示与存在性/可用性混淆）、J-05（混合类型引用限定）。错误全部落在辅助证据通道与档位扩展面，主计算路径（理论乘数可计算性、结论降级方向）无错误。
3462| 
3463| 
3464| exec
3465| /bin/bash -lc "sed -i -e \"s/multi:'10c2\\/10s-'/multi:'10c2\\/10s-'/\" -e \"s/<26/<27/\" -e \"s/b:'_10s-'/b:'_10s2'/\" -e \"s/09t'/09t2'/g\" -e \"s/t:'typo'/t:'mistyped'/\" -e \"s/other:'10t\\/11c"'!'"'/other:'10t2\\/11cbad'/\" -e \"s/both:'10c"'!'"\\/11c"'!'"'/both:'10cbad\\/11cbad'/\" -e \"s/half:'10c2\\/11c"'!'"'/half:'10c2\\/11cbad'/\" -e \"s/id==='ord'||split/['ord','other','both','half'].includes(id)||split/\" -e \"s/const r=await run(),r2=await run();r2.createdAt=r.createdAt/const r=await run(),r2=await run();r.createdAt=r2.createdAt='2026-12-13T00:00:00.000Z'/\" /tmp/R7/probe.ts
3466| node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r7.mjs </tmp/R7/probe.ts && node /tmp/r7.mjs >/tmp/R7/worker.jsonl
3467| grep -nE 'SUSPECTED_ANOMALY|recordExistence: .usable' src/core/split-audit.ts |tail;sed -n '1097,1119p' src/core/distribution-audit.ts;sed -n '858,866p' src/core/split-audit.ts;sed -n '465,477p' src/core/distribution-audit.ts; grep -nE 'it\\(' tests/unit/repro-r6-astra*|wc -l; git status --short" in /home/hatch/workspace/p048-establishment-r7
3468|  succeeded in 488ms:
3469| 
3470|   ../../../../tmp/r7.mjs  223.6kb
3471| 
3472| ⚡ Done in 29ms
3473| 164: * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
3474| 166: * SUSPECTED_ANOMALY.
3475| 192:  if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
3476| 290:    return 'SUSPECTED_ANOMALY';
3477| 295:  if (volume.supported === false) return 'SUSPECTED_ANOMALY';
3478| 506:// can never exceed SUSPECTED_ANOMALY.
3479| 574:  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'not-provided' | 'absent' | 'unknown';
3480| 718:    recordExistence: 'usable',
3481| 1045:    // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
3482| 1047:      volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
3483|   const clusterOf = new Map<DistributionGroup, IntervalCluster>();
3484|   for (const group of groups) {
3485|     const rows = pricesBySymbol.get(group.symbol) ?? [];
3486|     const prevRow = [...rows].reverse().find((row) => row.date < group.exDate);
3487|     const exRow = rows.find((row) => row.date >= group.exDate);
3488|     const rowKey = (row: PriceRow | undefined) =>
3489|       row === undefined ? 'none' : `${row.sourceFile}\u0000${row.sourceRow}`;
3490|     const key = `${group.symbol}\u0000${rowKey(prevRow)}\u0000${rowKey(exRow)}`;
3491|     const cluster = clusters.get(key) ?? { groups: [], prevRow, exRow };
3492|     cluster.groups.push(group);
3493|     clusters.set(key, cluster);
3494|     clusterOf.set(group, cluster);
3495|   }
3496| 
3497|   const checks = groups.map((group) => {
3498|     const cluster = clusterOf.get(group)!;
3499|     return buildCheck(
3500|       group, cluster, actions,
3501|       clusterCashDropped(cluster), clusterSplitDropped(cluster), clusterPriceDropped(cluster),
3502|       config, unavailableFiles.prices,
3503|     );
3504|   });
3505| 
3506|   const offDateUnknownText = droppedEvidenceText(offDateUnknownRows);
3507|   const offDateUnknownSentences = offDateUnknownRows.map(({ entry }) => entry.reliableSymbol
3508|     ? `A dropped record for this symbol dated ${entry.exDate} (${droppedRowIdentity(entry)}) has unknown type `
3509|       + `and falls in the judged window; its reliable date excludes it as a record for the event date ${current.date}.`
3510|     : `A dropped record reliably dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the judged window; `
3511|       + `its reliable date excludes it as a record for the event date ${current.date}, `
3512|       + 'although whether it belongs to this symbol cannot be proven.').join(' ');
3513|   const offDateSplitRefs = offDateSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
3514|   const offDateSplitText = droppedEvidenceText(offDateSplitDropped);
3515|     const droppedAmountsUnknown = groupDroppedCash.certainCashDropped.length > 0
3516|       || groupDroppedCash.attributionUnknownCash.length > 0
3517|       || groupDroppedCash.unknownTypeThisDate.length > 0
3518|       || groupDroppedCash.unknownTypeUnattributed.length > 0;
3519|     return {
3520|       exDate: entry.exDate,
3521|       droppedAmountsUnknown,
3522|       amountsComplete: !droppedAmountsUnknown
3523|         && entry.actions.every((action) => action.cashAmount !== undefined),
3524|       ordinary: deriveOrdinary(cash, capitalGain),
3525|       capitalGain,
3526|       unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
3527|     };
3528| 11
3529| ?? evidence/review/astra_output_round7.txt
3530| ?? evidence/review/astra_prompt_round7.md
3531| ?? evidence/review/gates_round7.txt
3532| ?? evidence/review/repro-r7-coordinator.test.ts
3533| ?? evidence/review/repro_r7_coordinator_run.txt
3534| ?? evidence/review/vitest.repro-r7.config.ts
3535| 
3536| exec
3537| /bin/bash -lc "python3 - <<'PY'
3538| import json
3539| for k,r,F,l,report,files in map(json.loads,open('/tmp/R7/worker.jsonl')):
3540|  print(k,','.join(x['status'][:3] for x in F),[i['observed'] for x in F for i in x['counterEvidence'] if 'CONTRADICTION' in i['formulaId']], [i['explanation'] for i in F[0]['supportingEvidence'] if k in ['dup','other','both','half'] and i['formulaId']=='DIST.ACTION_RECORD'])
3541| PY
3542| sed -n '186,213p;250,271p' src/core/evidence.ts; grep -n 'it(' tests/unit/repro-r6-coordinator*|grep -v 'Audit'|wc -l; grep -n -iE 'currency|币种' 05_code_review/REVIEW_REPORT*.md |cut -c1-180 |head -6" in /home/hatch/workspace/p048-establishment-r7
3543|  succeeded in 0ms:
3544| both IND,IND [] ['Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. A dropped cash record dated 2026-03-11 (actions:a:3) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. All amounts are unknown.']
3545| half IND,IND [] ['Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.']
3546| neg IND,IND ['cashDividend=0, capitalGain=3, derivedOrdinary=-3'] []
3547| bad IND [] []
3548| gain IND [] []
3549| two IND,IND ['cashDividend=0, capitalGain=3, derivedOrdinary=-3', 'cashDividend=0, capitalGain=4, derivedOrdinary=-4'] []
3550| zero IND,IND ['cashDividend=0, capitalGain=4, derivedOrdinary=-4'] []
3551| ord CON,CON [] []
3552| roc IND,IND [] []
3553| mixed IND,IND [] []
3554| other IND,IND [] ['No usable cash distribution record is available for 2026-03-10; a dropped cash record dated 2026-03-11 (actions:a:3) is proven to belong to another ex-date of the joint interval; the dropped row(s) with unknown type (actions:a:2) may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.']
3555| unc IND,IND [] []
3556| cur IND,IND ['cashDividend=2, capitalGain=3, derivedOrdinary=-1'] []
3557| single IND [] []
3558| usable CON [] []
3559| drop SUS [] []
3560| abs SUS [] []
3561| none SUS [] []
3562| reject SUS [] []
3563| a1 SUS [] []
3564| a2 SUS [] []
3565| b SUS [] []
3566| ab SUS [] []
3567| cd SUS [] []
3568| mix SUS [] []
3569| cash SUS [] []
3570| multi SUS [] []
3571| onlysplit IND [] []
3572| realzero IND,IND [] []
3573| ok CON,CON [] []
3574| un IND [] []
3575| same IND,IND [] []
3576| mixdate SUS [] []
3577| cur2 IND,IND [] []
3578| roc2 IND,IND [] []
3579| dup IND,IND [] ['Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. All amounts are unknown.']
3580| typ IND,IND [] []
3581| rocd IND [] []
3582| good CON,CON [] []
3583|       alternatives: ensureStrings(
3584|         hypothesis.alternatives,
3585|         'Market price movement during the window can affect the median ratios.',
3586|       ),
3587|       missingEvidence: ensureStrings(
3588|         hypothesis.missingEvidence,
3589|         'The window and basis declarations are complete.',
3590|       ),
3591|     });
3592|   }
3593| 
3594|   for (const check of checks) {
3595|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
3596|     const fallbackRefs = [check.actionRef];
3597|     drafts.push({
3598|       category: 'SPLIT',
3599|       code: splitCode(check.conclusion),
3600|       status: check.conclusion,
3601|       severity: severityForStatus(check.conclusion, 'SPLIT'),
3602|       symbol: check.symbol,
3603|       eventDate: check.exDate,
3604|       hypothesis: splitCheckHypothesisText(check),
3605|       supportingEvidence: ensureEvidence(
3606|         check.supportingEvidence, fallbackRefs,
3607|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
3608|       ),
3609|       counterEvidence: ensureEvidence(
3610|         check.counterEvidence, fallbackRefs,
3611|       missingEvidence: ensureStrings(
3612|         hypothesis.missingEvidence,
3613|         'A usable corporate action record for the suspected split is unavailable.',
3614|       ),
3615|     });
3616|   }
3617| 
3618|   return drafts;
3619| }
3620| 
3621| function distributionHypothesisText(check: DistributionCheck): string {
3622|   const total = check.interpretations.find((item) => item.kind === 'TOTAL');
3623|   const observed = check.mObserved !== undefined
3624|     ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
3625|     : 'no computable Adj Close multiplier';
3626|   const stripped = check.splitFactorProduct !== undefined && check.mDistribution !== undefined
3627|     ? `, distribution multiplier after stripping the in-interval split factor ${decimalToString(check.mDistribution)}`
3628|     : '';
3629|   const expected = total?.theoreticalMultiplier !== undefined
3630|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
3631|     : '';
3632|   const joint = check.intervalExDates.length > 1
3633| 15
3634| 
3635| exec
3636| /bin/bash -lc "sed -n '80,100p' /tmp/R7/probe.ts;grep -n 'it(' tests/unit/repro-r6-coordinator*|tail -5; sed -n '114,128p' tests/unit/repro-r6-astra*;grep -nE 'it\\(' tests/unit/repro-r6-coordinator*|grep '"'^ *[0-9]*:  it'"' |wc -l; ls -lh /tmp/R7; git rev-parse --short f3c272f"'^' in /home/hatch/workspace/p048-establishment-r7
3637|  succeeded in 0ms:
3638| const r=await run(),r2=await run();r.createdAt=r2.createdAt='2026-12-13T00:00:00.000Z'
3639| if(serializeReport(r)!==serializeReport(r2))throw Error(id)
3640| console.log(JSON.stringify([id,rows,r.findings.filter(f=>f.symbol==='X'&&f.category===(split?'SPLIT':'DISTRIBUTION')),r.limitations,r,files]))
3641| }
3642| 386:  it('parsed + dropped equals the manifest rowCount, blank lines excluded', () => {
3643| 401:  it('two runs over the same rich input serialize byte-identically', async () => {
3644| 423:  it('core runAudit with an injected clock is byte-identical across runs', () => {
3645| 442:    const first = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
3646| 443:    const second = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
3647| });
3648| 
3649| describe('J-02 joint-interval evidence renders unknown amounts as D=0', () => {
3650|   it('both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed', async () => {
3651|     const report = await runWorker('j02a', [
3652|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
3653|       {
3654|         role: 'actions', fileName: 'actions.csv',
3655|         text: [ACTION_HEADER,
3656|           'X,2026-03-10,cash_dividend,bad,,',
3657|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
3658|       },
3659|     ]);
3660|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
3661|       .find((f) => f.eventDate === '2026-03-10')!;
3662| 16
3663| total 584K
3664| -rw-rw---- 1 root root 4.3K Dec 13 06:50 probe.ts
3665| -rw-rw---- 1 root root 575K Dec 13 06:50 worker.jsonl
3666| 0f0ef64
3667| 
3668| exec
3669| /bin/bash -lc "sed -i \"s/good:'10c2\\/11c3'/good:'10c2\\/11c3',blank:'10c\\/10g3',uonly:'10c"'!'"\\/xxc"'!'"',evtype:'10t2',leg:'09s-\\/_06s-',all:'10c"'!'"\\/10t2\\/xxc"'!'"\\/11c"'!'"\\/_11c"'!'"\\/11t2\\/xxt2',usym:'10t2\\/_11c"'!'"',um:'10c2\\/10g"'!'"\\/11c3',roc3:'10r2\\/10r"'!'"',ct:'10c2\\/10g3\\/11c"'!'"',singlecur:'10c2\\/10g3'/;s/id==='mixdate'/['mixdate','evtype','leg'].includes(id)/;s/id.startsWith('cur')/id.includes('cur')/g\" /tmp/R7/probe.ts
3670| mkdir -p /tmp/r7old;git archive f3c272f"'^ src|tar -x -C /tmp/r7old
3671| node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r7.mjs </tmp/R7/probe.ts && node /tmp/r7.mjs >/tmp/R7/worker.jsonl
3672| sed '"'s@\\./src/@/tmp/r7old/src/@g' /tmp/R7/probe.ts|NODE_PATH="'$PWD/node_modules node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r7old.mjs && node /tmp/r7old.mjs >/tmp/r7old.jsonl
3673| python3 - <<'"'PY'
3674| import json
3675| for x,y in zip(*[map(json.loads,open(f)) for f in ['/tmp/R7/worker.jsonl','/tmp/r7old.jsonl']],strict=True):
3676|  def states(z):return [(i['category'],i.get('symbol'),i.get('eventDate'),i['status']) for i in z[4]['findings']]
3677|  if states(x)"'!=states(y):print(x[0],'"'DIFF')
3678|  if x[0] in ('leg','evtype','ct','uonly','blank','all'):print(x[0],x[2][0]['hypothesis'],x[2][0]['supportingEvidence'][0]['explanation'])
3679| PY" in /home/hatch/workspace/p048-establishment-r7
3680|  succeeded in 1438ms:
3681| 
3682|   ../../../../tmp/r7.mjs  223.8kb
3683| 
3684| ⚡ Done in 29ms
3685| 
3686|   ../../../../tmp/r7old.mjs  215.3kb
3687| 
3688| ⚡ Done in 26ms
3689| blank X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary -3, capital gain 3, usable records only (dropped rows may add unknown amounts)). Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.
3690| uonly X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown.
````

