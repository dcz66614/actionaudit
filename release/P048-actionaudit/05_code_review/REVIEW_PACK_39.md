## evidence/review/astra_output_round5_attempt1_partial.txt (part 3/3)
SHA-256: e8dd3a602c8ba96bdf2db22bec3faea2a2651ca9136c5d2e651c6578713d2d62
Bytes: 227195
Lines: 3398
Part: 3/3, lines 2190-3398

````text
2190|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
2191|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
2192|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
2193|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
2194| 
2195|   // Fix-2 N-01: members of one observation interval share one observed
2196|   // multiplier, so they share the dropped-row facts of the whole
2197|   // interval: the cluster's cash-dropped set is the union over its
2198|   // ex-dates (certain attribution) plus unattributable rows scoped by
2199|   // encountered-but-unprocessed; a row-limit rejection caps the
2200|   // encountered count at the limit plus one (counting stops there,
2201|   // and the report limitations state the limit rejection). Files
2202|   // rejected before tokenization (oversized, invalid UTF-8, empty)
2203|   // encountered no data records and report 0.
2204|   const isIgnorable = (record: TokenizedRecord): boolean =>
2205|     record.errors.length === 0 && isBlank(record.cells);
2206|   const countEncountered = (): string[] | undefined => {
2207|     let first: string[] | undefined;
2208|     for (let index = 1; index < records.length; index += 1) {
2209|       const record = records[index]!;
2210|       if (isIgnorable(record)) continue;
2211|       first ??= record.cells;
2212|       result.dataRowCount = Math.min(
2213|         result.dataRowCount + 1 + record.swallowedLines.length,
2214|         schema.maxRows + 1,
2215|       );
2216|       if (result.dataRowCount > schema.maxRows) break;
2217|     }
2218|     return first;
2219|   };
2220|   if (headerRecord.errors.length > 0) {
2221|     const primary = primaryTokenizerError(headerRecord);
2222|     result.issues.push({
2223|       code: primary.code, severity: 'ERROR', file: fileName,
2224|       row: 1, message: primary.message,
2225|     });
2226|     result.unavailableCode = primary.code;
2227|     // Lines swallowed by an unterminated quote in the header itself
2228|     // are encountered data lines too (K-07).
2229|     result.dataRowCount = Math.min(
2230|       headerRecord.swallowedLines.length, schema.maxRows + 1,
2231|     );
2232|     countEncountered();
2233|     return result;
2234|   }
2235|   const header = headerRecord.cells;
2236| 
2237|   result.header = header.map((cell) => cell.trim());
2238|   const firstDataRecord = countEncountered();
2239| 
2240|   const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
2241|   if (headerCellCount >= 2) {
2242|     report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
2243|     result.unavailableCode = 'MULTI_LAYER_HEADER';
2244|     return result;
2245|   }
2246|   if (result.dataRowCount > schema.maxRows) {
2247|     report(
2248|       'TOO_MANY_ROWS',
2249|     actions: actionsValidated.rows,
2250|     intraday: intradayValidated.rows,
2251|     manifest,
2252|     droppedIntraday: [
2253|       ...intradayParsed.droppedRows,
2254|       ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
2255|         sessionDate: row.sessionDate,
2256|       })),
2257|     ],
2258|     droppedActions: [
2259|       ...actionsParsed.droppedRows,
2260|       ...validationDropped('actions', actionsParsed.rows, actionsValidated, (row) => ({
2261|         exDate: row.exDate,
2262|         actionType: row.actionType,
2263|       })),
2264|     ],
2265|     // Fix-2 N-15: dropped price rows reach the split/distribution checks
2266|     // whose windows or intervals cover their dates.
2267|     droppedPrices: [
2268|       ...pricesParsed.droppedRows,
2269|       ...validationDropped('prices', pricesParsed.rows, pricesValidated, (row) => ({
2270|         date: row.date,
2271|       })),
2272|     const identity = identityOf(role);
2273|     unavailableIdentities.add(identity);
2274|     unavailableCodes.add(code);
2275|     limitations.push(
2276|       `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
2277|       + 'so checks depending on it are indeterminate.'
2278|       + (code === 'TOO_MANY_ROWS'
2279|         ? ' The manifest rowCount counts encountered data records only up to the row '
2280|           + 'limit plus one (limit rejection).'
2281|         : ''),
2282|     );
2283|   }
2284|   const files = new Set<string>();
2285|   let unnamed = false;
2286|   for (const issue of issues) {
2287|     if (issue.severity !== 'ERROR') continue;
2288|     if (issue.file !== undefined) {
2289|       if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
2290|     } else if (!unavailableCodes.has(issue.code)) {
2291|       unnamed = true;
2292|     }
2293|   }
2294|   limitations.push(...[...files].sort(compareText).map((file) =>
2295|     `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
2296|   ));
2297|   if (unnamed) {
2298| 4:  affectingCertainty, droppedSymbolExcluded,
2299| 44:  /** Intraday rows dropped before this check ran (R-04). */
2300| 45:  droppedBarCount: number;
2301| 46:  droppedRowRefs: RowRef[];
2302| 47:  /** Daily price rows dropped for this session date (fix-3 M-03). */
2303| 48:  droppedDailyCount: number;
2304| 49:  droppedPriceRefs: RowRef[];
2305| 64: * certainly belonging to this session date and rows that may belong
2306| 223:  droppedAffecting: readonly AffectingDroppedRow[] = [],
2307| 224:  droppedPricesAffecting: readonly AffectingDroppedRow[] = [],
2308| 227:  const dropped = droppedAffecting.map(({ entry }) => entry);
2309| 228:  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
2310| 241:  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
2311| 242:  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
2312| 251:    || dropped.length > 0
2313| 252:    // Fix-3 M-03: a dropped daily bar for this session date (for
2314| 256:    || droppedPrices.length > 0
2315| 547:  const noteDropped = (
2316| 643:      noteDropped(cells, sourceRow, primary.code, { tokenized });
2317| 645:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
2318| 651:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
2319| 659:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
2320| 1:import { describe, expect, it } from 'vitest';
2321| 36:  it('matches the empty-input SHA-256 known vector', async () => {
2322| 42:  it('matches the "abc" SHA-256 known vector', async () => {
2323| 48:  it('throws instead of fabricating a hash when bytes are missing', async () => {
2324| 55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
2325| 66:  it('rejects a negative or fractional row count', async () => {
2326| 73:  it('emits the fail-closed schema literals and a complete four-state summary', async () => {
2327| 74:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [], { createdAt: CREATED_AT });
2328| 124:  it('omits undefined optional keys instead of writing null', async () => {
2329| 125:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
2330| 6://   perf-prices-50000.csv   50,000 daily rows, one symbol, flat prices
2331| 8://   perf-intraday-250000.csv 250,000 regular-session bars (100 per day)
2332| 33:  writeFileSync(join(OUT_DIR, 'perf-prices-50000.csv'), `${lines.join('\n')}\n`);
2333| 34:  console.log('wrote perf-prices-50000.csv (50000 rows)');
2334| 66:  writeFileSync(join(OUT_DIR, 'perf-intraday-250000.csv'), `${intradayLines.join('\n')}\n`);
2335| 67:  console.log('wrote perf-prices-2500.csv (2500 rows) and perf-intraday-250000.csv (250000 rows)');
2336| 0 [('SPLIT.DROPPED_ROWS', '1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.', [{'file': 'prices:f0', 'row': 6}])]
2337| 6 [('SPLIT.DROPPED_ROWS', '2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 7), so the window medians were computed from incomplete in', [{'file': 'prices:f0', 'row': 6}, {'file': 'prices:f0', 'row': 7}])]
2338| d0 [('DIST.DROPPED_ACTION', '2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown a', [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}]), ('DIST.ACTION_RECORD', 'Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distrib', [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}])]
2339| d1 [('DIST.DROPPED_ACTION', '1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown a', [{'file': 'actions:f1', 'row': 4}]), ('DIST.ACTION_RECORD', 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.', [{'file': 'actions:f1', 'row': 2}])]
2340| d4 [('DIST.DROPPED_ACTION', '2 dropped action row(s) falls in the interval (row 2) and may fall in the interval (attribution unknown) (row 3) and bear on this distribution; they were dropped during p', [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}]), ('DIST.ACTION_RECORD', 'Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distrib', [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}])]
2341| i [('SESSION.DROPPED_ROWS', '1 intraday row(s) for this session date were dropped during parsing or validation (for example a missing session label) (row 4), so the surviving bars cannot verify the r', [{'file': 'intraday:f2', 'row': 4}])]
2342| 
2343| exec
2344| /bin/bash -lc "sed -n '229,254p' src/worker/audit.worker.ts; sed -n '474,502p' src/io/csv.ts; grep -nE 'droppedCoverageText|session date|DROPPED|unknown attribution' src/core/session-audit.ts; grep -n 'noteDropped' src/io/csv.ts; grep -n 'it(' tests/unit/export.test.ts|tail -6; grep -nE 'maxFile|export function parse' src/io/csv.ts src/core/types.ts; ls scripts/*perf*; grep -n 'SUSPECTED\\|CONFIRMED' src/core/types.ts|head; grep 'repro-r4-' /tmp/r5full|cut -d' ' -f3|sort|uniq -c; grep -n 'row\\|anchor' src/core/evidence.ts|tail -12; sed -n '291,305p' tests/unit/fix4-regressions.test.ts" in /home/hatch/workspace/p048-establishment-r5
2345|  succeeded in 106ms:
2346|     prices: pricesValidated.rows,
2347|     actions: actionsValidated.rows,
2348|     intraday: intradayValidated.rows,
2349|     manifest,
2350|     droppedIntraday: [
2351|       ...intradayParsed.droppedRows,
2352|       ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
2353|         sessionDate: row.sessionDate,
2354|       })),
2355|     ],
2356|     droppedActions: [
2357|       ...actionsParsed.droppedRows,
2358|       ...validationDropped('actions', actionsParsed.rows, actionsValidated, (row) => ({
2359|         exDate: row.exDate,
2360|         actionType: row.actionType,
2361|       })),
2362|     ],
2363|     // Fix-2 N-15: dropped price rows reach the split/distribution checks
2364|     // whose windows or intervals cover their dates.
2365|     droppedPrices: [
2366|       ...pricesParsed.droppedRows,
2367|       ...validationDropped('prices', pricesParsed.rows, pricesValidated, (row) => ({
2368|         date: row.date,
2369|       })),
2370|     ],
2371|     unavailableFiles,
2372|     return first;
2373|   };
2374|   if (headerRecord.errors.length > 0) {
2375|     const primary = primaryTokenizerError(headerRecord);
2376|     result.issues.push({
2377|       code: primary.code, severity: 'ERROR', file: fileName,
2378|       row: 1, message: primary.message,
2379|     });
2380|     result.unavailableCode = primary.code;
2381|     // Lines swallowed by an unterminated quote in the header itself
2382|     // are encountered data lines too (K-07).
2383|     result.dataRowCount = Math.min(
2384|       headerRecord.swallowedLines.length, schema.maxRows + 1,
2385|     );
2386|     countEncountered();
2387|     return result;
2388|   }
2389|   const header = headerRecord.cells;
2390| 
2391|   result.header = header.map((cell) => cell.trim());
2392|   const firstDataRecord = countEncountered();
2393| 
2394|   const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
2395|   if (headerCellCount >= 2) {
2396|     report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
2397|     result.unavailableCode = 'MULTI_LAYER_HEADER';
2398|     return result;
2399|   }
2400|   if (result.dataRowCount > schema.maxRows) {
2401| 47:  /** Daily price rows dropped for this session date (fix-3 M-03). */
2402| 64: * certainly belonging to this session date and rows that may belong
2403| 252:    // Fix-3 M-03: a dropped daily bar for this session date (for
2404| 352:      formulaId: 'SESSION.DROPPED_ROWS',
2405| 358:          (rows) => `${rows.length} intraday row(s) for this session date were dropped during parsing or `
2406| 360:          (rows) => `${rows.length} dropped intraday row(s) may belong to this session date `
2407| 368:      formulaId: 'SESSION.DROPPED_DAILY_BAR',
2408| 374:          (rows) => `${rows.length} daily price row(s) for this session date were dropped during `
2409| 376:          (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
2410| 407:      explanation: 'No regular-session aggregation could be formed for this session date.',
2411| 436:        (rows) => `${rows.length} daily price row(s) for this session date were dropped before `
2412| 438:        (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
2413| 446:    missingEvidence.push('No bars are labelled regular for this session date.');
2414| 458:        (rows) => `${rows.length} intraday row(s) for this session date were dropped before the audit `
2415| 460:        (rows) => `${rows.length} dropped intraday row(s) may belong to this session date `
2416| 506:      'The intraday file may be incomplete for this session date.',
2417| 544:  // are reliable (ruling 5): a reliable session date bounds the row
2418| 547:  const noteDropped = (
2419| 643:      noteDropped(cells, sourceRow, primary.code, { tokenized });
2420| 645:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
2421| 651:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
2422| 659:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
2423| 73:  it('emits the fail-closed schema literals and a complete four-state summary', async () => {
2424| 74:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [], { createdAt: CREATED_AT });
2425| 124:  it('omits undefined optional keys instead of writing null', async () => {
2426| 125:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
2427| 154:  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
2428| 155:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
2429| src/io/csv.ts:290:export function parseHeaderRecord(text: string): string[] {
2430| src/io/csv.ts:342:    message: `The file has ${byteSize} bytes. The limit is ${LIMITS.maxFileBytes} bytes.`,
2431| src/io/csv.ts:426:  if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);
2432| src/io/csv.ts:784:export function parsePricesCsv(text: string, fileName: string, options: SymbolOptions<PriceField> = {}): FileParseResult<PriceRow> {
2433| src/io/csv.ts:798:export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
2434| src/io/csv.ts:815:export function parseIntradayCsv(text: string, fileName: string, options: SymbolOptions<IntradayField> = {}): FileParseResult<IntradayBar> {
2435| src/io/csv.ts:837:  if (bytes.length > LIMITS.maxFileBytes) return fileTooLarge(result, bytes.length);
2436| src/io/csv.ts:853:export function parsePricesBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<PriceField>): FileParseResult<PriceRow> {
2437| src/io/csv.ts:857:export function parseActionsBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<ActionField>): FileParseResult<CorporateAction> {
2438| src/io/csv.ts:861:export function parseIntradayBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<IntradayField>): FileParseResult<IntradayBar> {
2439| src/core/types.ts:115:  maxFileBytes: 25 * 1024 * 1024,
2440| scripts/gen-perf-data.mjs
2441| 4:  'CONFIRMED_INCONSISTENCY', 'SUSPECTED_ANOMALY', 'CONSISTENT', 'INDETERMINATE',
2442|      12 tests/unit/repro-r4-astra.test.ts
2443|      28 tests/unit/repro-r4-coordinator.test.ts
2444| 419:    ref: { file, row: 1 },
2445| 421:      'The issue named no source file or row, so the reference points at the header row (row 1) '
2446| 422:      + `of ${file}; no data row is asserted.`,
2447| 433: * unparseable value: bad dates, bad timestamps, ragged rows) and input
2448| 494:    const anchor = anchorIssue(issue, input);
2449| 497:    const where = anchor.eventDate !== undefined ? ` on ${anchor.eventDate}` : '';
2450| 503:      symbol: anchor.symbol,
2451| 504:      eventDate: anchor.eventDate,
2452| 506:        `Validation issue ${issue.code} (${issue.severity}) at ${anchor.ref.file} row ${anchor.ref.row}${where}: `
2453| 511:        rowRefs: [anchor.ref],
2454| 512:        explanation: `${anchor.note}${fieldNote}`,
2455| 517:        rowRefs: [anchor.ref],
2456|   it('a validation symbol-limit rejection names its file in limitations', async () => {
2457|     const prices = [PRICE_HEADER];
2458|     for (let i = 0; i < 21; i += 1) prices.push(`S${i},2026-03-10,50,50,50,50,50,2`);
2459|     const report = await runWorker('fix4-k04-symbols', [
2460|       { role: 'prices', fileName: 'prices.csv', text: prices.join('\n') },
2461|     ]);
2462|     expect(report.limitations.some(
2463|       (l) => l.includes('File prices:prices.csv was unavailable (TOO_MANY_SYMBOLS)'),
2464|     )).toBe(true);
2465|     expect(report.limitations.some((l) => l.includes('without a named file'))).toBe(false);
2466|     const validation = report.findings.find((f) => f.code === 'TOO_MANY_SYMBOLS')!;
2467|     expect(validation.supportingEvidence[0]?.rowRefs[0]?.file).toBe('prices:prices.csv');
2468|   });
2469| 
2470|   it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
2471| 
2472| codex
2473| 离线复跑通过了全部 357 项单测，其中两份 R4 迁移集分别为 12 项和 28 项。额外样例已复现一处证据错误，3 月 9 日被删的拆股记录被写成了 3 月 10 日跳变当天的记录。结论仍为疑似。我会继续核对合成分配组和整文件拒绝的计数边界。
2474| exec
2475| /bin/bash -lc "sed -i '/"'^for(let '"\\[j,x\\] of \\[.X,@,1/i await run(\"mix\",B,[\"X,@,mistyped,2,,\",\"Y,@,cash_dividend,bad,,\"].map(x=>x.replace(\"@\",D).replace(\"Y,\",\"\\u0022Y\\u0022z,\")),[])' /tmp/r5.cjs
2476| grep mix /tmp/r5.cjs
2477| sed -n '600,612p;624,659p' src/io/csv.ts; grep -n 'it(' tests/unit/export.test.ts|tail -6; sed -n '45,58p' scripts/gen-perf-data.mjs; sed -n '126,143p' src/core/audit.ts; grep -nE 'actionType|ACTION_TYPES' src/io/csv.ts |tail -10
2478| python3 - <<'PY'
2479| import json
2480| for k in '0 1 2 3 4 5 6 7 8 9 h5 h6 d2 d5 i'.split():
2481|  print(k,end=' ')
2482|  for f in json.load(open('/tmp/out'+k))['findings']:
2483|   for a in f['counterEvidence']:
2484|    if 'DROP' in a['formulaId'] and 'HYPOTHESIS' not in a['formulaId']:print(f['symbol']+f['category'][:2],','.join(str(x['row']) for x in a['rowRefs']),'may' in a['explanation'],end=' ')
2485|  print()
2486| PY" in /home/hatch/workspace/p048-establishment-r5
2487|  succeeded in 342ms:
2488| await run("mix",B,["X,@,mistyped,2,,","Y,@,cash_dividend,bad,,"].map(x=>x.replace("@",D).replace("Y,","u0022Yu0022z,")),[])
2489|       ? rawValue(cells, 'action_type')?.toLowerCase()
2490|       : undefined;
2491|     // Fix-4 K-06: action_type reliability uses the field's formal
2492|     // validation (membership in ACTION_TYPES), the same standard as
2493|     // calendar validity for dates. An enum-invalid value such as
2494|     // "mistyped" is unreliable attribution, never a known type.
2495|     const reliableActionType = schema.role === 'actions'
2496|       && fieldClean('action_type') && actionTypeValue !== undefined
2497|       && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
2498|     result.droppedRows.push({
2499|       role: schema.role,
2500|       file: fileName,
2501|       row: sourceRow,
2502| 
2503|   for (const [index, tokenized] of records.entries()) {
2504|     if (index === 0) continue;
2505|     const cells = tokenized.cells;
2506|     const sourceRow = tokenized.startLine;
2507|     if (tokenized.errors.length === 0 && isBlank(cells)) continue;
2508|     const record = new CsvRecord(cells, columns, result.issues, fileName, sourceRow, options.defaultSymbol);
2509|     if (tokenized.errors.length > 0) {
2510|       // Fix-2 N-11: a malformed or unterminated quote drops only its
2511|       // own record (with its true physical line) into droppedRows
2512|       // propagation; the rest of the file parses normally. Fix-3
2513|       // M-02: an unterminated quote keeps CSV semantics (content runs
2514|       // to EOF), but every swallowed physical line also becomes a
2515|       // dropped record with fully unreliable attribution, so the
2516|       // swallowed input propagates conservatively instead of
2517|       // vanishing. The PARSE_UNTERMINATED_QUOTE issue stays anchored
2518|       // at the first line.
2519|       const primary = primaryTokenizerError(tokenized);
2520|       record.error(primary.code, primary.message);
2521|       noteDropped(cells, sourceRow, primary.code, { tokenized });
2522|       for (const swallowedLine of tokenized.swallowedLines) {
2523|         noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
2524|       }
2525|       continue;
2526|     }
2527|     if (cells.length !== header.length) {
2528|       record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
2529|       noteDropped(cells, sourceRow, 'RAGGED_ROW');
2530|       continue;
2531|     }
2532|     const issueCount = result.issues.length;
2533|     const row = readRow(record);
2534|     if (row !== undefined && result.issues.length === issueCount) {
2535|       result.rows.push(row);
2536|     } else {
2537|       noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
2538| 73:  it('emits the fail-closed schema literals and a complete four-state summary', async () => {
2539| 74:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [], { createdAt: CREATED_AT });
2540| 124:  it('omits undefined optional keys instead of writing null', async () => {
2541| 125:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
2542| 154:  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
2543| 155:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
2544|   for (let day = 0; day < 2_500; day += 1) {
2545|     const date = isoDate(START, day);
2546|     const postSplit = day >= 1_250;
2547|     // Daily bar: open = close, high +1%, low -1%, volume 100 bars/day.
2548|     const close = postSplit ? 50 : 100;
2549|     const high = postSplit ? 50.5 : 101;
2550|     const low = postSplit ? 49.5 : 99;
2551|     const barVolume = postSplit ? 20000 : 10000;
2552|     priceLines.push(`PERF,${date},${close},${high},${low},${close},${close},${barVolume * 100},USD`);
2553|     for (let bar = 0; bar < 100; bar += 1) {
2554|       const minutes = 9 * 60 + 30 + bar * 3; // 09:30 + 3-minute bars
2555|       const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
2556|       const mm = String(minutes % 60).padStart(2, '0');
2557|       const barHigh = bar === 50 ? high : close * 1.005;
2558|       + (code === 'TOO_MANY_ROWS'
2559|         ? ' The manifest rowCount counts encountered data records only up to the row '
2560|           + 'limit plus one (limit rejection).'
2561|         : ''),
2562|     );
2563|   }
2564|   const files = new Set<string>();
2565|   let unnamed = false;
2566|   for (const issue of issues) {
2567|     if (issue.severity !== 'ERROR') continue;
2568|     if (issue.file !== undefined) {
2569|       if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
2570|     } else if (!unavailableCodes.has(issue.code)) {
2571|       unnamed = true;
2572|     }
2573|   }
2574|   limitations.push(...[...files].sort(compareText).map((file) =>
2575|     `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
2576| 8:  ACTION_TYPES,
2577| 599:    const actionTypeValue = schema.role === 'actions'
2578| 603:    // validation (membership in ACTION_TYPES), the same standard as
2579| 607:      && fieldClean('action_type') && actionTypeValue !== undefined
2580| 608:      && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
2581| 618:      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
2582| 802:    const actionType = record.label('action_type', ACTION_TYPES);
2583| 806:    if (!symbol || !exDate || !actionType) return;
2584| 808:      symbol, exDate, actionType, cashAmount, splitNum, splitDen,
2585| 0 XSP 6 False XSE 6 False 
2586| 1 XSP 6 True YSP 6 True XSE 6 True YSE 6 True 
2587| 2 XSP 6 True YSP 6 True XSE 6 True YSE 6 True 
2588| 3 XSP 6 True YSP 6 True XSE 6 True YSE 6 True 
2589| 4 XSP 6 True YSP 6 True XSE 6 True YSE 6 True 
2590| 5 XSP 6 True YSP 6 True XSE 6 True YSE 6 True 
2591| 6 XSP 6,7 True YSP 7 True XSE 6,7 True YSE 7 True 
2592| 7 XSP 6 False XSE 6 False 
2593| 8 XSP 6 True YSP 6 True XSE 6 True YSE 6 True 
2594| 9 XSP 6 True XSE 6 True 
2595| h5 XSP 2 False 
2596| h6 XSP 2 True YSP 2 True 
2597| d2 XDI 4 True YDI 4 True 
2598| d5 XDI 4 False 
2599| i XSE 4 False 
2600| 
2601| exec
2602| /bin/bash -lc "python3 - <<'PY'
2603| p='/tmp/r5.cjs'
2604| s=open(p).read().replace('u0022Yu0022z,',r'\\\"Y\\\"z,').replace('await run(\"mix\"', '''await run('cap',P,Array(10005).fill('x'),[],[H[0],'\"symbol',H[2]])
2605| await run('same',[...P,'X,'+D+',1,1,1,1,1,bad'],[...A,'','','Y,X,@,\"bad'],[])
2606| await run('joint',B.map(x=>x.replace(D,'2026-03-11')),['X,2026-03-10,mistyped,2,,','X,2026-03-11,cash_dividend,bad,,'],[])
2607| await run(\"mix\"''')
2608| open(p,'w').write(s)
2609| PY
2610| node /tmp/r5.cjs >/tmp/r5cases
2611| python3 - <<'PY'
2612| import json
2613| for k in 'mix joint same cap'.split():
2614|  r=json.load(open('/tmp/out'+k))
2615|  if k=='cap':print(r['inputManifest'][1],r['limitations'][-1])
2616|  for f in r['findings']:
2617|   if f['symbol']=='X':
2618|    for a in f['counterEvidence']+f['supportingEvidence']:
2619|     if a['formulaId'] in ['DIST.ACTION_RECORD','SPLIT.DROPPED_ROWS']:print(k,f.get('eventDate'),a)
2620| PY
2621| node - <<'JS'
2622| let {parsePricesBytes:p,LIMITS}=require('/tmp/r5b.cjs')
2623| for(let x of [new Uint8Array(),new Uint8Array([255]),new Uint8Array(LIMITS.maxFileBytes+1)]){let r=p(x,'p');console.log(r.unavailableCode,r.dataRowCount)}
2624| JS
2625| sed -n '195,215p;87,105p' tests/unit/audit.test.ts; grep -nE 'dropped|status' src/core/split-audit.ts |grep -E '"'^(4|5|9)'"' |head -15; grep -n 'status =' src/core/distribution-audit.ts; git status --short" in /home/hatch/workspace/p048-establishment-r5
2626|  succeeded in 4675ms:
2627| mix 2026-03-10 {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}], 'explanation': 'Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.'}
2628| Traceback (most recent call last):
2629|   File "<stdin>", line 6, in <module>
2630| KeyError: 'symbol'
2631| EMPTY_FILE 0
2632| INVALID_UTF8 0
2633| FILE_TOO_LARGE 0
2634|   it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
2635|     const { expectedStatus } = await loadAuditFixture(id);
2636|     const report = await runFixture(id);
2637| 
2638|     expect(validateAuditReportShape(report)).toEqual([]);
2639|     expect(report.rawDataModified).toBe(false);
2640|     expect(report.appVersion).toBe(APP_VERSION);
2641|     expect(report.createdAt).toBe(CREATED_AT);
2642| 
2643|     const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
2644|     expect(summaryTotal).toBe(report.findings.length);
2645|     expect(report.findings.length).toBeGreaterThan(0);
2646| 
2647|     for (const finding of report.findings) {
2648|       expect(finding.supportingEvidence.length).toBeGreaterThan(0);
2649|       expect(finding.counterEvidence.length).toBeGreaterThan(0);
2650|       expect(finding.alternatives.length).toBeGreaterThan(0);
2651|       expect(finding.missingEvidence.length).toBeGreaterThan(0);
2652|       for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
2653| });
2654| 
2655| describe('runAudit determinism and unknown handling', () => {
2656|   it('serializes byte-identically for identical input, config, and createdAt', async () => {
2657|     const first = serializeReport(await runFixture('AA-05'));
2658|     const second = serializeReport(await runFixture('AA-05'));
2659|     expect(second).toBe(first);
2660|   });
2661| 
2662|   it('changing createdAt changes only the created_at line', async () => {
2663|     const { input, config, issues } = await loadAuditFixture('AA-05');
2664|     const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
2665|     const b = serializeReport(
2666|       runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
2667|     ).split('\n');
2668|     expect(b).toHaveLength(a.length);
2669|     const differing = a.filter((line, index) => line !== b[index]);
2670|     expect(differing).toHaveLength(1);
2671|     expect(differing[0]).toContain('"created_at"');
2672|   });
2673| 
2674| 401:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
2675| 413:  if (dropped.length > 0) {
2676| 415:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
2677| 416:      + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
2678| 441:    symbol, exDate, actionRef, factor, preRowRefs, postRowRefs, droppedRowRefs,
2679| 444:    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
2680| 453:  droppedPrices: readonly DroppedRow[] = [],
2681| 454:  droppedActions: readonly DroppedRow[] = [],
2682| 460:    affectingDroppedRows(action.symbol, window.pre, window.post, {}, droppedPrices, droppedActions),
2683| 466:  droppedPrices: readonly DroppedRow[] = [],
2684| 467:  droppedActions: readonly DroppedRow[] = [],
2685| 497:      affectingDroppedRows(action.symbol, window.pre, window.post, bounds, droppedPrices, droppedActions),
2686| 561:   * usable split record exists (recorded hypothesis); 'dropped' — a
2687| 562:   * split record was provided for this symbol and date but dropped
2688| 565:   * record for this date; 'unknown' — dropped rows with unknown
2689| ?? evidence/review/astra_output_round5.txt
2690| ?? evidence/review/astra_prompt_round5.md
2691| ?? evidence/review/gates_round5.txt
2692| 
2693| exec
2694| /bin/bash -lc "python3 - <<'PY'
2695| import json
2696| for k in 'joint same cap'.split():
2697|  r=json.load(open('/tmp/out'+k))
2698|  if k=='cap':print(r['inputManifest'][1],r['limitations'][-1])
2699|  for f in r['findings']:
2700|   if f.get('symbol')=='X':
2701|    for a in f['counterEvidence']+f['supportingEvidence']:
2702|     if a['formulaId'] in ['DIST.ACTION_RECORD','SPLIT.DROPPED_ROWS']:print(k,f.get('eventDate'),a)
2703| PY
2704| grep -nE 'downgradeFor|conclusion:' src/core/{distribution,session}-audit.ts; sed -n '110,128p' tests/unit/audit.test.ts; sed -n '155,181p' src/worker/audit.worker.ts; grep -n 'it(' tests/unit/fix3-regressions.test.ts |head; git diff --stat 5ecfd8f"'^ b2f0484 -- evidence/screenshots; ls evidence/test_logs|grep -i perf; grep -n '"'keys\\|manifest\\|id)' tests/unit/export.test.ts|tail; grep -n '"'^('"\\|"'^##'"' 05_code_review/FIX4_REPORT.md" in /home/hatch/workspace/p048-establishment-r5
2705|  succeeded in 606ms:
2706| joint 2026-03-10 {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}], 'explanation': 'Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.'}
2707| joint 2026-03-11 {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}], 'explanation': 'Every usable cash distribution record for 2026-03-11 was dropped during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.'}
2708| same 2026-03-10 {'formulaId': 'SPLIT.DROPPED_ROWS', 'observed': 'INVALID_NUMBER at row 6; PARSE_UNTERMINATED_QUOTE at row 6', 'rowRefs': [{'file': 'prices:f0', 'row': 6}, {'file': 'actions:f1', 'row': 6}], 'explanation': '2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6), so the window medians were computed from incomplete input.'}
2709| {'role': 'actions', 'fileName': 'f1', 'byteSize': 20017, 'rowCount': 10001, 'sha256': 'd5cccbc5abdb6cd01946e59bf3b613b39d732d628383232d3c398cd3fc65be92'} File actions:f1 was unavailable (PARSE_UNTERMINATED_QUOTE); no usable rows could be read from it, so checks depending on it are indeterminate.
2710| src/core/distribution-audit.ts:5:import { downgradeForDroppedRows } from './split-audit';
2711| src/core/distribution-audit.ts:89:  conclusion: AuditStatus;
2712| src/core/distribution-audit.ts:235:  conclusion: AuditStatus;
2713| src/core/distribution-audit.ts:252:  if (!computable) return { conclusion: 'INDETERMINATE' };
2714| src/core/distribution-audit.ts:256:      conclusion: 'INDETERMINATE',
2715| src/core/distribution-audit.ts:266:      conclusion: 'INDETERMINATE',
2716| src/core/distribution-audit.ts:275:      conclusion: 'INDETERMINATE',
2717| src/core/distribution-audit.ts:283:      conclusion: 'INDETERMINATE',
2718| src/core/distribution-audit.ts:291:      conclusion: 'INDETERMINATE',
2719| src/core/distribution-audit.ts:299:      conclusion: 'INDETERMINATE',
2720| src/core/distribution-audit.ts:315:        conclusion: 'INDETERMINATE',
2721| src/core/distribution-audit.ts:322:    return { conclusion: 'CONSISTENT' };
2722| src/core/distribution-audit.ts:332:        conclusion: 'SUSPECTED_ANOMALY',
2723| src/core/distribution-audit.ts:339:      : { conclusion: 'CONFIRMED_INCONSISTENCY', code };
2724| src/core/distribution-audit.ts:499:    ? downgradeForDroppedRows(outcome.conclusion)
2725| src/core/session-audit.ts:53:  conclusion: AuditStatus;
2726| src/core/session-audit.ts:244:  let conclusion: AuditStatus;
2727|     }
2728| 
2729|     const multiset = report.findings
2730|       .map((finding) => `${finding.category}:${finding.status}`)
2731|       .sort();
2732|     expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
2733|     // The fixture's declared expected status is part of the multiset, and
2734|     // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
2735|     expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
2736|     const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
2737|       .filter((entry) => entry.endsWith(':CONFIRMED_INCONSISTENCY')).length;
2738|     expect(
2739|       report.findings.filter((finding) => finding.status === 'CONFIRMED_INCONSISTENCY'),
2740|     ).toHaveLength(expectedConfirmed);
2741| 
2742|     const ids = report.findings.map((finding) => finding.id);
2743|     expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
2744|   });
2745| 
2746|   if (isCancelled()) return postCancelled(requestId, post);
2747| 
2748|   progress(55, 'Validating inputs');
2749|   const pricesValidated = validatePriceRows(pricesParsed.rows);
2750|   const actionsValidated = validateActions(actionsParsed.rows);
2751|   const intradayValidated = validateIntradayRows(intradayParsed.rows);
2752|   // Fix-4 K-04: validation whole-file limit issues carry no file
2753|   // identity of their own; stamp the identity of the file they
2754|   // rejected so limitations and finding anchors name the right file
2755|   // instead of degrading to an unnamed input.
2756|   const stampLimitFile = (
2757|     validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
2758|   ): void => {
2759|     if (file === undefined) return;
2760|     for (const issue of validated.issues) {
2761|       if (issue.file === undefined
2762|         && (issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS')) {
2763|         issue.file = identityOf(file);
2764|       }
2765|     }
2766|   };
2767|   stampLimitFile(pricesValidated, pricesFile);
2768|   stampLimitFile(actionsValidated, actionsFile);
2769|   stampLimitFile(intradayValidated, intradayFile);
2770|   const issues: ValidationIssue[] = [
2771|     ...pricesParsed.issues, ...pricesValidated.issues,
2772|     ...actionsParsed.issues, ...actionsValidated.issues,
2773| 54:  it('a ragged record marks every attribution field unreliable', () => {
2774| 67:  it('two malformed fields are both unreliable while a clean field stays reliable', () => {
2775| 80:  it('an unterminated quote yields one dropped record per swallowed line', () => {
2776| 111:  it('a malformed session_date downgrades only its own symbol', async () => {
2777| 134:  it('a dropped cash row with reliable symbol but unreliable date stays within its symbol', async () => {
2778| 158:  it('a parse-dropped competing daily bar also makes the session INDETERMINATE', async () => {
2779| 182:  it('an unavailable prices file still produces a report with INDETERMINATE checks', async () => {
2780| 204:  it('pure blank lines are not counted but dropped records are', () => {
2781| 218:  it('an unterminated span counts once per physical line it covers', () => {
2782| 230:  it('split_num=-2 is a parsed domain violation (INVALID_SPLIT_RATIO, CONFIRMED)', async () => {
2783| T012-perf.txt
2784| 55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
2785| 82:    expect(Object.keys(parsed)).toEqual([
2786| 86:      'input_manifest',
2787| 94:    expect(Object.keys(summary)).toEqual([
2788| 102:    const manifest = parsed.input_manifest as Record<string, unknown>[];
2789| 103:    expect(manifest[0]).toEqual({
2790| 112:    expect(Object.keys(config)).toEqual([
2791| 124:  it('omits undefined optional keys instead of writing null', async () => {
2792| 140:    expect(Object.keys(finding)).toEqual([
2793| 160:    expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
2794| 5:## 1. 分组提交
2795| 15:## 2. 逐条修复说明
2796| 17:### fix4-1（`5ecfd8f`）
2797| 22:### fix4-2（`5d538fb`）
2798| 29:### fix4-3（`b58a876`）
2799| 34:## 3. 回归测试位置与迁移映射
2800| 46:## 4. 断言改写与理由
2801| 59:## 5. 与裁定的偏离与实现细化
2802| 67:## 6. 最终门禁
2803| 
2804| exec
2805| /bin/bash -lc "grep -nE 'downgradeForDroppedRows|conclusion: .*conclusion' src/core/{session,distribution}-audit.ts; tail -9 evidence/test_logs/T012-perf.txt; sed -n '110,127p' tests/unit/audit.test.ts; sed -n '15,45p' 05_code_review/FIX4_REPORT.md |cut -c1-120; sed -n '149,165p' 05_code_review/REVIEW_REPORT_R4.md |cut -c1-120; sed -n '315,355p;544,571p' tests/unit/repro-r4-coordinator.test.ts|grep expect; grep -n 'function auditDistribution\\|amountsUnknown,\\|function .*Hypoth' /tmp/r5b.cjs|tail; grep -n 'file\\|row' src/core/session-audit.ts|grep -E '"'^3[67]'"'" in /home/hatch/workspace/p048-establishment-r5
2806|  succeeded in 87ms:
2807| src/core/distribution-audit.ts:5:import { downgradeForDroppedRows } from './split-audit';
2808| src/core/distribution-audit.ts:499:    ? downgradeForDroppedRows(outcome.conclusion)
2809| T012 performance measurements (click Run -> results rendered, min of 3 attempts)
2810| 50000 daily rows attempt 1: 864 ms (loadavg 2.99 3.70 4.01)
2811| 50000 daily rows attempt 2: 837 ms (loadavg 2.91 3.67 4.00)
2812| 50000 daily rows attempt 3: 864 ms (loadavg 2.91 3.67 4.00)
2813| 50000 daily rows: min 837 ms of [864, 837, 864] (limit 5000 ms) -> PASS
2814| 250000 intraday rows attempt 1: 2938 ms (loadavg 3.24 3.73 4.02)
2815| 250000 intraday rows attempt 2: 4075 ms (loadavg 3.14 3.70 4.00)
2816| 250000 intraday rows attempt 3: 3901 ms (loadavg 3.14 3.70 4.00)
2817| 250000 intraday rows: min 2938 ms of [2938, 4075, 3901] (limit 8000 ms) -> PASS
2818|     }
2819| 
2820|     const multiset = report.findings
2821|       .map((finding) => `${finding.category}:${finding.status}`)
2822|       .sort();
2823|     expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
2824|     // The fixture's declared expected status is part of the multiset, and
2825|     // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
2826|     expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
2827|     const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
2828|       .filter((entry) => entry.endsWith(':CONFIRMED_INCONSISTENCY')).length;
2829|     expect(
2830|       report.findings.filter((finding) => finding.status === 'CONFIRMED_INCONSISTENCY'),
2831|     ).toHaveLength(expectedConfirmed);
2832| 
2833|     const ids = report.findings.map((finding) => finding.id);
2834|     expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
2835|   });
2836| ## 2. 逐条修复说明
2837| 
2838| ### fix4-1（`5ecfd8f`）
2839| 
2840| - **K-01 对齐可证性收紧（裁定 1）**：`tokenizeCsv` 每记录输出 `fieldCount` 与 `unterminatedFieldIndex`
2841| - **PARTIAL 关闭对照**：M-08/R-04/R-05/N-02/N-11 的残余均为同一根因（未终止豁免使错位身份可信
2842| 
2843| ### fix4-2（`5d538fb`）
2844| 
2845| - **K-02 拆股假设五档证据（裁定 2）**：`SplitHypothesis.recordExistence` 五档——①usable（有可用�
2846| - **K-03 合成分配组五档证据（裁定 2）**：合成组按可靠现金被删 / 类型不明被删分类——�
2847| - **K-05 逐行覆盖措辞（裁定 4）**：`types.ts` 新增 `droppedCoverageText`——确定覆盖组与可能覆�
2848| - **K-06 枚举可靠性（裁定 5）**：`noteDropped` 的 `reliableActionType` 增加 `ACTION_TYPES` 枚举校验，�
2849| 
2850| ### fix4-3（`b58a876`）
2851| 
2852| - **K-04 limitations 文件级表述（裁定 3）**：`errorFileLimitations` 读取 `unavailableFiles` 与 manifest，�
2853| - **K-07 rowCount 契约对账（裁定 6）**：`dataRowCount`（manifest rowCount）= tokenizer 已遇数据记录数�
2854| 
2855| ## 3. 回归测试位置与迁移映射
2856| 
2857| R4 复现 40 项（astra 12 + coordinator 28）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
2858| 
2859| | 来源 | 迁入 | 内容 |
2860| | --- | --- | --- |
2861| | `evidence/review/repro-r4-astra.test.ts` | `tests/unit/repro-r4-astra.test.ts` | K-01 A–F、K-02×2、K-03、K-04、
2862| | `evidence/review/repro-r4-coordinator.test.ts` | `tests/unit/repro-r4-coordinator.test.ts` | Q0–Q27 对照矩阵 + K
2863| | 新增 | `tests/unit/fix4-regressions.test.ts` | 16 项：末列引号可证性、五档正向措辞（dropped/unknown
2864| 
2865| `evidence/review/vitest.repro-r4.config.ts` 已删除（git 历史保留，运行日志 `repro_r4_*_run.txt` 保留）�
2866| 
2867| - **吞并传播物理面**：首行/中部/尾部未终止引号、吞并行数与 rowCount 对账（可用文件范围
2868| - **被删日线→session**：双有效行冲突双顺序、首行无效次行有效（R-24）、解析/验证双通道
2869| - **文件级不可用检查面**：actions 超限、prices 编码错误、intraday 表头错误三情形报告结构合
2870| - **带符号整数**：-0→0n、+5→5n、-2→INVALID_SPLIT_RATIO、30 位 bigint 精确、5.0/+ /--5→INVALID_NUMBE
2871| - **作用域与措辞（单一确定性集合）**：日期有界/符号有界精确、区间外不误降级、falls/ma
2872| - **累计断链与降级方向**：M-09 累计层断链保持、CONFIRMED→SUSPECTED 不误降 INDETERMINATE（Q23）�
2873| - **回归抽查**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 合计 0；1000 扰动 Worker 路径 0 CONFIR
2874| 
2875| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
2876| 
2877| 1. **对齐可证性收紧（K-01，P0）**：未终止记录仅当 cells == header 时保留前缀可靠性，其余全
2878| 2. **记录存在性证据统一（K-02、K-03，P1）**：拆股假设与合成分配组按「有效记录 / 已提供�
2879| 3. **文件级与措辞收紧（K-04、K-05、K-06、K-07）**：unavailableFiles 写入 limitations；确定/可能覆�
2880| 4. **门禁补强**：迁移弱断言改强（精确状态 + RowRef + 正向措辞）；ragged×未终止交叉矩阵入
2881| 
2882| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试
2883| 
2884|     expect(parsed.droppedRows.map((entry) => entry.row)).toEqual([3, 4]);
2885|     expect(parsed.droppedRows.every(
2886|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
2887|     expect(byCategory(report, 'SESSION', 'Y')).toEqual([]);
2888|     expect(byCategory(report, 'SESSION').every((f) => f.status !== 'CONSISTENT')).toBe(true);
2889|     expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 3 });
2890|     expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 4 });
2891|     expect(usable.dataRowCount).toBe(usable.rows.length + usable.droppedRows.length);
2892|     expect(rejected.unavailableCode).toBe('TOO_MANY_ROWS');
2893|     expect(rejected.rows).toEqual([]);
2894|     expect(rejected.droppedRows).toEqual([]);
2895|     expect(rejected.dataRowCount).toBe(LIMITS.maxPriceRows + 1);
2896|     expect(encounteredUnprocessed).toBe(LIMITS.maxPriceRows + 1);
2897|     expect(rejected.issues[0]?.message).toContain('counting stopped');
2898| 3481:function buildRecordedHypothesis(rows, anchor, prevAnchorIndex, nextAnchorIndex, splitExDates, config2, droppedPrices = [], droppedActions = []) {
2899| 3541:function buildMergedHypothesis(rows, cluster, prevAnchorIndex, nextAnchorIndex, config2, droppedPrices = [], droppedActions = [], actionsUnavailableCode) {
2900| 3698:function detectSplitHypotheses(prices, actions, config2, droppedPrices = [], droppedActions = [], unavailableFiles = {}) {
2901| 4222:    amountsUnknown,
2902| 4418:function splitRecordHypothesisText(hypothesis) {
2903| 4423:function splitCheckHypothesisText(check) {
2904| 4429:function splitNoRecordHypothesisText(hypothesis) {
2905| 4545:function distributionHypothesisText(check) {
2906| 4588:function sessionHypothesisText(check) {
2907| 360:          (rows) => `${rows.length} dropped intraday row(s) may belong to this session date `
2908| 361:            + `(attribution unknown) and were dropped during parsing or validation (${rowList(rows)})`,
2909| 369:      observed: droppedPrices.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
2910| 370:      rowRefs: droppedPriceRefs,
2911| 374:          (rows) => `${rows.length} daily price row(s) for this session date were dropped during `
2912| 375:            + `parsing or validation (${rowList(rows)})`,
2913| 376:          (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
2914| 377:            + `(attribution unknown) and were dropped during parsing or validation (${rowList(rows)})`,
2915| 
2916| exec
2917| /bin/bash -lc "sed -n '326,356p' tests/unit/repro-r4-coordinator.test.ts; sed -n '245,267p' src/core/session-audit.ts; sed -n '4188,4228p' /tmp/r5b.cjs; sed -n '550,567p' src/core/split-audit.ts; grep -nE 'split|CONFIRMED' tests/unit/repro-r4-astra.test.ts|head -12; grep -n 'toEqual\\|expect(' tests/unit/fix4-regressions.test.ts|tail -19; grep -n 'rowCount\\|manifest' tests/unit/*test.ts|grep -i 'order\\|sort'|head" in /home/hatch/workspace/p048-establishment-r5
2918|  succeeded in 0ms:
2919|       'Y,2026-03-10,"bad',
2920|       'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n');
2921|     const parsed = parseIntradayCsv(intradayText, 'intraday:intraday.csv');
2922|     expect(parsed.droppedRows.map((entry) => entry.row)).toEqual([3, 4]);
2923|     expect(parsed.droppedRows.every(
2924|       (entry) => !entry.reliableSymbol && !entry.reliableDate,
2925|     )).toBe(true);
2926|     const report = await runWorker('q13', [
2927|       {
2928|         role: 'prices', fileName: 'prices.csv',
2929|         text: [PRICE_HEADER,
2930|           'X,2026-03-10,50,50,50,50,50,2',
2931|           'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
2932|       },
2933|       { role: 'intraday', fileName: 'intraday.csv', text: intradayText },
2934|     ]);
2935|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
2936|     expect(byCategory(report, 'SESSION', 'Y')).toEqual([]);
2937|     expect(byCategory(report, 'SESSION').every((f) => f.status !== 'CONSISTENT')).toBe(true);
2938|     // X session cites both dropped lines (physical lines 3 and 4).
2939|     const refs = byCategory(report, 'SESSION', 'X')[0]!.counterEvidence
2940|       .flatMap((entry) => entry.rowRefs);
2941|     expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 3 });
2942|     expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 4 });
2943|   });
2944| });
2945| 
2946| describe('R4 new surface: dropped daily bars reach session checks', () => {
2947|   const intra = [INTRA_HEADER,
2948|     'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n');
2949| 
2950|   let code: string | undefined;
2951|   if (
2952|     ordered === undefined
2953|     || daily === undefined
2954|     || regularOnly === undefined
2955|     || unknownBars.length > 0
2956|     || dropped.length > 0
2957|     // Fix-3 M-03: a dropped daily bar for this session date (for
2958|     // example a competing duplicate removed by validation) makes the
2959|     // comparison benchmark ambiguous or missing, so the session
2960|     // cannot be verified either way.
2961|     || droppedPrices.length > 0
2962|   ) {
2963|     // Missing daily bar, missing regular bars, unparseable timestamps, or an
2964|     // unknown label: no verified regular-session conclusion is possible.
2965|     conclusion = 'INDETERMINATE';
2966|   } else if (regularMatchesDaily === true && allMatchesDaily === true) {
2967|     conclusion = 'CONSISTENT';
2968|   } else if (regularMatchesDaily === true && allMatchesDaily === false) {
2969|     conclusion = 'SUSPECTED_ANOMALY';
2970|     code = 'SESSION_CONTAMINATION_SUSPECTED';
2971|   } else if (regularMatchesDaily === false && allMatchesDaily === true) {
2972|     conclusion = 'SUSPECTED_ANOMALY';
2973|     missingEvidence.push("The Dividends field semantics are undeclared.");
2974|   }
2975|   if (config2.priceBasis === "UNKNOWN") {
2976|     missingEvidence.push(
2977|       "The price basis is undeclared, so whether the distribution amounts and P_prev share a basis cannot be verified."
2978|     );
2979|   }
2980|   if (ordinaryNegative) {
2981|     missingEvidence.push(
2982|       "Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration."
2983|     );
2984|   }
2985|   if (hasUnknownDistribution) {
2986|     missingEvidence.push("The type of the unknown cash distribution is undeclared.");
2987|   }
2988|   if (missingEvidence.length === 0) {
2989|     missingEvidence.push("The distribution inputs and semantics declarations are complete.");
2990|   }
2991|   return {
2992|     symbol,
2993|     exDate,
2994|     actionRefs,
2995|     prevRowRef: prevRow !== void 0 ? rowRef2(prevRow) : void 0,
2996|     exRowRef: exRow !== void 0 ? rowRef2(exRow) : void 0,
2997|     prevClose,
2998|     fPrev,
2999|     fEx,
3000|     mObserved,
3001|     mDistribution,
3002|     splitFactorProduct,
3003|     splitActionRefs,
3004|     intervalExDates,
3005|     droppedActionRefs,
3006|     droppedPriceRefs,
3007|     amountsUnknown,
3008|     cashDividendAmount,
3009|     ordinaryAmount,
3010|     capitalGainAmount,
3011|     returnOfCapitalAmount,
3012|     unknownAmount,
3013|     hasUnknownDistribution,
3014|   candidate: SplitFactor;
3015|   windowCandidate: SplitCandidateSelection;
3016|   singleDayRatio: Decimal;
3017|   /** Single-day ratios of every merged anchor (C-01); one entry when unmerged. */
3018|   singleDayRatios: Decimal[];
3019|   priceRatio: Decimal;
3020|   volumeRatio?: Decimal;
3021|   volumeSupport: VolumeSupport;
3022|   hasActionRecord: boolean;
3023|   /**
3024|    * Five-tier record-existence evidence (fix-4 K-02): 'usable' — a
3025|    * usable split record exists (recorded hypothesis); 'dropped' — a
3026|    * split record was provided for this symbol and date but dropped
3027|    * before the audit; 'unavailable' — the actions file was rejected
3028|    * as a whole; 'absent' — the usable actions file contains no split
3029|    * record for this date; 'unknown' — dropped rows with unknown
3030|    * attribution may include a split record, so existence cannot be
3031|    * determined. Only 'absent' supports a definite no-record claim.
3032| 25:const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
3033| 56:// X/Y 2:1 splits on 2026-03-10 with full windows (same shape as
3034| 58:function splitPrices(postClose = 50, extra: string[] = []): string {
3035| 78:  'X,2026-03-10,stock_split,,2,1',
3036| 79:  'Y,2026-03-10,stock_split,,2,1',
3037| 83:  it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
3038| 85:      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
3039| 102:  it('B: same row must downgrade CONFIRMED to SUSPECTED for both symbols', async () => {
3040| 104:      { role: 'prices', fileName: 'prices.csv', text: splitPrices(100, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
3041| 135:      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
3042| 139:          'X,2026-03-10,stock_split,,2,1',
3043| 140:          'Y,2026-03-10,stock_split,,2,1',
3044| 240:    expect(text).toContain('intraday row(s) for this session date were dropped');
3045| 241:    expect(text).toContain('may belong to this session date');
3046| 262:    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
3047| 263:    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
3048| 265:    expect(text).not.toContain('Every cash distribution record');
3049| 278:    expect(unavailable).toEqual([
3050| 283:    expect(report.limitations.some(
3051| 288:    expect(entry.rowCount).toBe(LIMITS.maxActionRows + 1);
3052| 297:    expect(report.limitations.some(
3053| 300:    expect(report.limitations.some((l) => l.includes('without a named file'))).toBe(false);
3054| 302:    expect(validation.supportingEvidence[0]?.rowRefs[0]?.file).toBe('prices:prices.csv');
3055| 314:    expect(report.limitations.some(
3056| 317:    expect(report.limitations.some((l) => l.includes('was unavailable'))).toBe(false);
3057| 328:    expect(result.unavailableCode).toBe('MULTI_LAYER_HEADER');
3058| 329:    expect(result.rows).toEqual([]);
3059| 330:    expect(result.droppedRows).toEqual([]);
3060| 331:    expect(result.dataRowCount).toBe(2);
3061| 339:    expect(result.unavailableCode).toBe('PARSE_UNTERMINATED_QUOTE');
3062| 340:    expect(result.dataRowCount).toBe(1);
3063| 
3064| exec
3065| /bin/bash -lc "grep -nEi 'session.*(一律|INDETERMINATE|suspected)|CONFIRMED.*SUSPECTED' 05_code_review/{REVIEW_REPORT_R4,FIX3_REPORT}.md |cut -c1-270|head -10; sed -n '4210,4232p' /tmp/r5b.cjs; sed -n '490,504p' src/core/distribution-audit.ts; grep -n 'downgradeForDroppedRows' src/core/split-audit.ts; grep -n 'case\\|conclusion' src/core/session-audit.ts|head -14; grep 'fix4-regressions' /tmp/r5full|wc -l; git log -1 --oneline; git ls-files | grep -Ei 'book|plan|astra_final_round4'|head" in /home/hatch/workspace/p048-establishment-r5
3066|  succeeded in 14ms:
3067| 05_code_review/REVIEW_REPORT_R4.md:53:| M-09 | FIXED | 读码 chainBroken 累计层断链（distribution-audit.ts:965-992）；探针 Q23 CONFIRMED→SUSPECTED 方向保持 |
3068| 05_code_review/REVIEW_REPORT_R4.md:67:**正确（抽查通过）**：日期有界跨 symbol 降级且不命中窗口/区间/sessionDate 时不误降级（探针 Q1/Q7/Q27、矩阵 07/08/12/19）；symbol 有界降级不波及他 symbol（Q2/Q9/Q16、矩阵 09/13）；�
3069| 05_code_review/REVIEW_REPORT_R4.md:80:- **触发 A**（拆股+session）：prices 追加 `Y,X,2026-03-10,50,50,50,50,50,"2`（9 cells）→ X 拆股与 session 均 `CONSISTENT` 且不引用该行；去掉未闭合引号的对照四检查全 INDETERMINATE——多一个�
3070| 05_code_review/REVIEW_REPORT_R4.md:81:- **触发 B**（错误 CONFIRMED）：拆股后价改 100 的矛盾基线追加同一行 → X 仍 `CONFIRMED_INCONSISTENCY`（应降 SUSPECTED）。
3071| 05_code_review/REVIEW_REPORT_R4.md:154:- **累计断链与降级方向**：M-09 累计层断链保持、CONFIRMED→SUSPECTED 不误降 INDETERMINATE（Q23）。
3072| 05_code_review/FIX3_REPORT.md:25:- **被删日线传播至 session（M-03，裁定 3）**：`checkSessions` 新增 droppedPrices 通道；被删价格行（含 `DUPLICATE_SYMBOL_DATE` 被删的重复日线）使同 (symbol, sessionDate) 的 session 检查 INDETERMINATE�
3073| 05_code_review/FIX3_REPORT.md:26:- **累计链断裂（M-09，裁定 3）**：区间内存在被删价格行时，分配累计理论链断裂并保持 undefined；观察累计链同断（区间端点可能被置换）。区间自身乘数仍参与结论判定，降级�
3074| 05_code_review/FIX3_REPORT.md:27:- **文件级不可用证据（M-04，裁定 4）**：`FileParseResult.unavailableCode` 标记整文件拒绝（`FILE_TOO_LARGE`/`INVALID_UTF8`/`EMPTY_FILE`/表头 tokenizer 错误/`MULTI_LAYER_HEADER`/`TOO_MANY_ROWS`/列结构拒绝）�
3075| 05_code_review/FIX3_REPORT.md:66:2. **M-09 断链层级**：断裂在累计累积层实现——区间理论乘数仍计算并参与本区间结论（保持 P9 的 CONFIRMED→SUSPECTED 降级语义），但累计理论（及观察）乘数置 undefined 并保持。R3 �
3076|     prevRowRef: prevRow !== void 0 ? rowRef2(prevRow) : void 0,
3077|     exRowRef: exRow !== void 0 ? rowRef2(exRow) : void 0,
3078|     prevClose,
3079|     fPrev,
3080|     fEx,
3081|     mObserved,
3082|     mDistribution,
3083|     splitFactorProduct,
3084|     splitActionRefs,
3085|     intervalExDates,
3086|     droppedActionRefs,
3087|     droppedPriceRefs,
3088|     amountsUnknown,
3089|     cashDividendAmount,
3090|     ordinaryAmount,
3091|     capitalGainAmount,
3092|     returnOfCapitalAmount,
3093|     unknownAmount,
3094|     hasUnknownDistribution,
3095|     interpretations,
3096|     conclusion,
3097|     code,
3098|     conditionalNote,
3099|   const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
3100|   const outcome = distributionConclusion(
3101|     computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
3102|     interpretations, config, ordinaryNegative,
3103|   );
3104|   const { code, conditionalNote } = outcome;
3105|   // Fix-2 N-15: dropped price rows inside the interval downgrade the
3106|   // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
3107|   const conclusion = droppedPrices.length > 0
3108|     ? downgradeForDroppedRows(outcome.conclusion)
3109|     : outcome.conclusion;
3110| 
3111|   const priceRefs: RowRef[] = [];
3112|   if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
3113|   if (exRow !== undefined) priceRefs.push(rowRef(exRow));
3114| 190:export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
3115| 444:    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
3116| 953:    conclusion: downgradeForDroppedRows(
3117| 53:  conclusion: AuditStatus;
3118| 244:  let conclusion: AuditStatus;
3119| 259:    // unknown label: no verified regular-session conclusion is possible.
3120| 260:    conclusion = 'INDETERMINATE';
3121| 262:    conclusion = 'CONSISTENT';
3122| 264:    conclusion = 'SUSPECTED_ANOMALY';
3123| 267:    conclusion = 'SUSPECTED_ANOMALY';
3124| 270:    conclusion = 'CONFIRMED_INCONSISTENCY';
3125| 278:  if (basisUnknown && conclusion === 'CONSISTENT') {
3126| 279:    conclusion = 'INDETERMINATE';
3127| 280:  } else if (basisUnknown && conclusion === 'CONFIRMED_INCONSISTENCY') {
3128| 281:    conclusion = 'SUSPECTED_ANOMALY';
3129| 500:    conclusion,
3130| 16
3131| b2f0484 P048 control: T013 fix-4 merged (357 unit + 18 e2e), R5 next
3132| evidence/review/astra_final_round4.md
3133| 
3134| exec
3135| /bin/bash -lc "python3 - <<'PY'
3136| p='/tmp/r5.cjs'
3137| s=open(p).read().replace(\"b+'\\\\nmodule\", \"\"\"b.replace('    amountsUnknown,','    amountsUnknown: (console.log(\"theory\",globalThis.key,amountsUnknown, interpretations.every(i=>i.theoreticalMultiplier===undefined)),amountsUnknown),')+'\\\\nmodule\"\"\").replace(\"let r;await\",\"globalThis.key=k;let r;await\").replace(\"await run('cap'\", \"\"\"let badI=I.map(x=>x.replaceAll('50','70'));await run('ic',P,A,badI);await run('ib',P,A,[...badI,'X,'+D+',\"bad'])
3138| await run('cf',B,A,[]);await run('cb',[...B,'Y,X,'+D+',1,1,1,1,1,\"bad'],A,[])
3139| await run('cap'\"\"\")
3140| open(p,'w').write(s)
3141| PY
3142| node /tmp/r5.cjs|head -25; grep -nE 'R-04|R-05|N-11|N-02|M-08' evidence/review/astra_final_round4.md|head -6|cut -c1-215; sed -n '275,301p' src/core/types.ts; sed -n '183,195p' src/core/split-audit.ts; grep -n 'it(' tests/unit/repro-r4-coordinator.test.ts|tail -3" in /home/hatch/workspace/p048-establishment-r5
3143|  succeeded in 518ms:
3144| ic XSPC YSPC XSEC YSEC
3145| ib XSPC YSPC XSEI YSEI
3146| cf XSPC YSPC
3147| cb XSPS YSPS
3148| cap XSPS YSPS
3149| same XSPI YSPI
3150| theory joint true true
3151| theory joint true true
3152| joint XDII XDII
3153| theory mix true true
3154| mix XDII
3155| 0 XSPI YSPC XSEI YSEC
3156| 1 XSPI YSPI XSEI YSEI
3157| 2 XSPI YSPI XSEI YSEI
3158| 3 XSPI YSPI XSEI YSEI
3159| 4 XSPI YSPI XSEI YSEI
3160| 5 XSPI YSPI XSEI YSEI
3161| 6 XSPI YSPI XSEI YSEI
3162| 7 XSPI YSPC XSEI YSEC
3163| 8 XSPI YSPI XSEI YSEI
3164| 9 XSPI YSPC XSEI YSEC
3165| h0 XSPS YSPS
3166| theory h1 true true
3167| h1 XSPS YSPS XDII
3168| h2 XSPS YSPS
3169| node:events:505
3170|     throw er; // Unhandled 'error' event
3171|     ^
3172| 
3173| Error: write EPIPE
3174|     at afterWriteDispatched (node:internal/stream_base_commons:138:10)
3175|     at writeGeneric (node:internal/stream_base_commons:126:10)
3176|     at Socket._writeGeneric (node:net:1324:11)
3177|     at Socket._write (node:net:1336:8)
3178|     at writeOrBuffer (node:internal/streams/writable:574:12)
3179|     at _write (node:internal/streams/writable:503:10)
3180|     at Writable.write (node:internal/streams/writable:512:10)
3181|     at [kWriteToConsole] (node:internal/console/constructor:314:16)
3182|     at console.log (node:internal/console/constructor:417:26)
3183|     at run (/tmp/r5.cjs:8:58)
3184| Emitted 'error' event on Socket instance at:
3185|     at Socket.onerror (node:internal/streams/readable:1054:14)
3186|     at Socket.emit (node:events:514:28)
3187|     at emitErrorNT (node:internal/streams/destroy:170:8)
3188|     at emitErrorCloseNT (node:internal/streams/destroy:129:3)
3189|     at process.processTicksAndRejections (node:internal/process/task_queues:90:21) {
3190|   errno: -32,
3191|   code: 'EPIPE',
3192|   syscall: 'write'
3193| }
3194| 
3195| Node.js v24.22.1
3196| 51:| M-08 | **PARTIALLY_FIXED** | CSV:525–527、593–604 | C:75、96 `extra leading cell`、`extra date-like cell`；F:54 `a ragged record marks every attribution field unreliable` | 普通多列、缺列已修�
3197| 54:| R-04 | **PARTIALLY_FIXED** | CSV:525–536；SES:518–534 | A:54、95；F:102 `a malformed session_date downgrades only its own symbol` | 普通畸形和吞行已覆盖，但 K-01 的错位 intraday 首行仍�
3198| 55:| R-05 | **PARTIALLY_FIXED** | CSV:525–527；DIST:836–849、862–881 | F:125 `a dropped cash row with reliable symbol but unreliable date`；C:303 `unattributable dropped action row` | 普通区间传播、�
3199| 56:| N-02 | **PARTIALLY_FIXED** | CSV:498–507、525–536、543–573；TYP:215–224 | C:345、366 `unterminated quote in the symbol field`、`malformed quote on the amount field`；F:54、67 | 日历合法性和
3200| 57:| N-11 | **PARTIALLY_FIXED** | CSV:198–232、525–527、583–599 | A:95；C:388 `BOM + CRLF + quoted CRLF keep physical row numbers`；F:80 | 独立吞并行恢复成功。未终止记录自身存在已可证
3201| 65:| PARTIALLY_FIXED | 5 | M-08、R-04、R-05、N-02、N-11 |
3202|  * An unreliable symbol could belong to any symbol.
3203|  */
3204| export function droppedSymbolExcluded(entry: DroppedRow, symbol: string): boolean {
3205|   return entry.reliableSymbol && entry.symbol !== symbol;
3206| }
3207| 
3208| /**
3209|  * A dropped row bearing on one check, with whether its attribution to
3210|  * that check is certain (reliable symbol matching the check and a
3211|  * reliable date inside the judged scope) or merely possible
3212|  * (attribution unknown). Evidence wording must keep the two apart
3213|  * (fix-3 ruling 5): certain coverage "falls in" the scope, possible
3214|  * coverage "may fall in" it.
3215|  */
3216| export interface AffectingDroppedRow {
3217|   entry: DroppedRow;
3218|   certain: boolean;
3219| }
3220| 
3221| export function affectingCertainty(
3222|   entry: DroppedRow, symbol: string, dateInScope: boolean,
3223| ): boolean {
3224|   return entry.reliableSymbol && entry.symbol === symbol
3225|     && entry.reliableDate && dateInScope;
3226| }
3227| 
3228| /**
3229| 
3230| /**
3231|  * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
3232|  * whose judged window or interval lost input rows cannot stay CONSISTENT
3233|  * (input is not sufficient) and cannot stay CONFIRMED (the deviation may
3234|  * be an artifact of the missing rows).
3235|  */
3236| export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
3237|   if (status === 'CONSISTENT') return 'INDETERMINATE';
3238|   if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
3239|   return status;
3240| }
3241| 
3242| 572:  it('Q26 dropped split-typed action, symbol unreliable + date reliable: distribution and split both downgrade', async () => {
3243| 592:  it('Q27 dropped intraday row, date reliable + symbol unreliable: cross-symbol same-date downgrade only', async () => {
3244| 620:  it('Q23 CONFIRMED distribution downgrades to SUSPECTED (not INDETERMINATE) with dropped price in interval', async () => {
3245| 
3246| exec
3247| /bin/bash -lc "node /tmp/r5.cjs >/tmp/r5cases; grep theory /tmp/r5cases; python3 - <<'PY'
3248| import json
3249| for k in 'ic ib cf cb h5 h6'.split():
3250|  for f in json.load(open('/tmp/out'+k))['findings']:
3251|   if f.get('symbol')=='X':print(k,f['category'],f['status'],[(a['rowRefs'],a['explanation'][:94]) for a in f['counterEvidence'] if 'DROP' in a['formulaId']])
3252| PY
3253| grep -nE 'R-04|session.*INDETERMINATE' 05_code_review/FIX_REPORT.md|head -3|cut -c1-255; grep -nE 'EXACT|manifest.*order|inputManifest.map' tests/unit/*.ts|head; git diff --stat; grep -n 'limited\\|limitExceeded' src/core/validate.ts|head" in /home/hatch/workspace/p048-establishment-r5
3254|  succeeded in 745ms:
3255| theory joint true true
3256| theory joint true true
3257| theory mix true true
3258| theory h1 true true
3259| theory d0 true true
3260| theory d1 false true
3261| theory d1 false false
3262| theory d2 false true
3263| theory d2 false true
3264| theory d3 true true
3265| theory d4 true true
3266| theory d5 false true
3267| theory d5 false false
3268| ic SPLIT CONSISTENT []
3269| ic SESSION CONFIRMED_INCONSISTENCY []
3270| ib SPLIT CONSISTENT []
3271| ib SESSION INDETERMINATE [([{'file': 'intraday:f2', 'row': 4}], '1 dropped intraday row(s) may belong to this session date (attribution unknown) and were dropp')]
3272| cf SPLIT CONFIRMED_INCONSISTENCY []
3273| cb SPLIT SUSPECTED_ANOMALY [([{'file': 'prices:f0', 'row': 6}], '1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians we')]
3274| h5 SPLIT SUSPECTED_ANOMALY [([{'file': 'actions:f1', 'row': 2}], 'A corporate action record declares a split at this date, but it was dropped during parsing or '), ([{'file': 'actions:f1', 'row': 2}], '1 dropped row(s) fall in the judged window, so the window medians were computed from incomplet')]
3275| h6 SPLIT SUSPECTED_ANOMALY [([{'file': 'actions:f1', 'row': 2}], '1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians we')]
3276| 9:| fix-1 状态正确性 | `d32645b` | R-01 R-02 R-03 R-04 R-05 R-16 C-01 |
3277| 26:- **R-04/R-05 被删行传递**：`FileParseResult.droppedRows`（解析器从原始单元格提取 symbol/sessionDate/exDate/actionType）；Worker 以行号对照解析前后集合生成 validation dropped。`checkSessions` 接收 droppedIntraday（�
3278| 73:| `session-audit.test.ts` CONSISTENT/CONFIRMED 用例 | 改用已声明口径配置（UNADJUSTED/UNADJUSTED）；新增默认 UNKNOWN → INDETERMINATE / SUSPECTED 降级断言 | R-08 |
3279| tests/unit/repro-r11-r12-r14-traceability.test.ts:65:    const identities = report.inputManifest.map((m) => `${m.role}:${m.fileName}`);
3280| tests/unit/repro-r2-status.test.ts:125:    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
3281| tests/unit/repro-r2-status.test.ts:151:    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
3282| tests/unit/repro-r3-coordinator.test.ts:441:    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
3283| tests/unit/worker.test.ts:47:    expect(result.report.inputManifest.map((entry) => entry.role)).toEqual(['prices', 'actions']);
3284| 21:function limitExceeded<T>(code: string, message: string): ValidationResult<T> {
3285| 43:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
3286| 48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
3287| 105:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
3288| 161:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
3289| 
3290| codex
3291| 又核实了三个边界。分配组会把同一区间内其他日期的现金身份带到本日，跨文件同号行会让确定与可能覆盖的文字无法区分，表头错误叠加超限时会静默截断计数。另有一条 session 降级结果与本轮给出的方向不同，我会注明它与旧裁定的适用范围。
3292| exec
3293| /bin/bash -lc "sed -n '26p' 05_code_review/FIX_REPORT.md; sed -n '286,304p' tests/unit/repro-r4-coordinator.test.ts; sed -n '160,177p' src/worker/audit.worker.ts; sed -n '69,84p' tests/unit/fix4-regressions.test.ts; sed -n '43,50p' 05_code_review/FIX4_REPORT.md; grep -n 'R-04\\|CONFIRMED.*SUSPECTED' 00_control/BUILD_LOG.md |head -3|cut -c1-300; grep -nE 'DROPPED_ROWS|windowCoverageText' src/core/split-audit.ts; grep -n 'it(' tests/unit/repro-r4-coordinator.test.ts|grep Q6; sed -n '186,211p' tests/unit/repro-r4-coordinator.test.ts" in /home/hatch/workspace/p048-establishment-r5
3294|  succeeded in 0ms:
3295| - **R-04/R-05 被删行传递**：`FileParseResult.droppedRows`（解析器从原始单元格提取 symbol/sessionDate/exDate/actionType）；Worker 以行号对照解析前后集合生成 validation dropped。`checkSessions` 接收 droppedIntraday（按 symbol+sessionDate 归属，无法归属者保守归属全部组）：有被删行则该日 INDETERMINATE，证据 `SESSION.DROPPED_ROWS` 引用被删行。`checkDistributionEvents` 接收 droppedActions（按 symbol+exDate）：现金类被删行存在则 INDETERMINATE，证据 `DIST.DROPPED_ACTION`；全部现金行被删的日期建合成组。签名保持向后兼容（可选参数）。
3296|           'Y,2026-03-10,stock_split,,2,1',
3297|           'Z,2026-04-10,stock_split,,2,1',
3298|           'X,2026-03-10,"bad'].join('\n'),
3299|       },
3300|     ]);
3301|     // Fix-4 K-01 rewrite (was: symbol/date reliable, Y and Z stay
3302|     // CONSISTENT): the dropped record has 3 fields against the
3303|     // 6-column header, so its alignment is unprovable — the X and
3304|     // 2026-03-10 cells could be shifted text. Attribution unknown
3305|     // reaches every split window; no symbol may stay CONSISTENT.
3306|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
3307|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
3308|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['INDETERMINATE']);
3309|     expect(JSON.stringify(byCategory(report, 'SPLIT', 'Y')[0]))
3310|       .toContain('may fall in the judged window');
3311|   });
3312| 
3313|   it('Q12 swallowed lines with CRLF inside the quote keep physical line numbers', async () => {
3314|     const text = [PRICE_HEADER,
3315|   const intradayValidated = validateIntradayRows(intradayParsed.rows);
3316|   // Fix-4 K-04: validation whole-file limit issues carry no file
3317|   // identity of their own; stamp the identity of the file they
3318|   // rejected so limitations and finding anchors name the right file
3319|   // instead of degrading to an unnamed input.
3320|   const stampLimitFile = (
3321|     validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
3322|   ): void => {
3323|     if (file === undefined) return;
3324|     for (const issue of validated.issues) {
3325|       if (issue.file === undefined
3326|         && (issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS')) {
3327|         issue.file = identityOf(file);
3328|       }
3329|     }
3330|   };
3331|   stampLimitFile(pricesValidated, pricesFile);
3332|   stampLimitFile(actionsValidated, actionsFile);
3333|     expect(dropped.date).toBe('2026-03-10');
3334|   });
3335| 
3336|   it('an extra cell before a last-column quote still defeats alignment', () => {
3337|     // 9 fields against the 8-column header: the count proof fails
3338|     // even though the quote itself sits in the final field.
3339|     const result = parsePricesCsv(
3340|       [PRICE_HEADER, 'Y,X,2026-03-10,50,50,50,50,50,"2'].join('\n'), 'prices:prices.csv',
3341|     );
3342|     expect(result.droppedRows).toHaveLength(1);
3343|     const dropped = result.droppedRows[0]!;
3344|     expect(dropped.reliableSymbol).toBe(false);
3345|     expect(dropped.reliableDate).toBe(false);
3346|     expect(dropped.symbol).toBeUndefined();
3347|     expect(dropped.date).toBeUndefined();
3348|   });
3349| 
3350| `evidence/review/vitest.repro-r4.config.ts` 已删除（git 历史保留，运行日志 `repro_r4_*_run.txt` 保留）。
3351| 
3352| ## 4. 断言改写与理由
3353| 
3354| | 测试 | 改写 | 理由 |
3355| | --- | --- | --- |
3356| | `fix3-regressions.test.ts` F:80（未终止首行前缀可靠性） | 首行 `symbol='Y'`/`sessionDate` 可靠 → 三标志全不可靠、值不携带 | 裁定 1：3 字段 vs 9 列头对齐不可证；fix-3 偏离①收窄至末列情形 |
3357| 18:- 施工 agent 在 worktree `p048-t005` 逐任务提交：T005 `16b1fca`（decimal 内核 precision 28 ROUND_HALF_EVEN、拆股因子、5 日窗口中位数、AA-01/02 全字段 oracle parity、价格/量因子互倒数属性测试；断点续跑时修 2 处测试期望对齐 oracle 顺序乘积�
3358| 21:- 设计决定（待终审确认）：T005 价格因子违反→CONFIRMED、仅成交量反驳→SUSPECTED（量为弱佐证）、量不可判→INDETERMINATE；T006 有记录锚点以记录比例装配 T005 结论（记录被反驳时 CONFIRMED 可达），无记录量口径 UNKNOWN→SUSPECTED+
3359| 22:- T009 装配要点（已定）：拆股 findings = 有记录假设（携带 T005 结论）+ 无锚点记录的事件检查（按 actionRef 去重）；validation ERROR→CONFIRMED/HIGH、WARNING→SUSPECTED/LOW；severity 映射 CONFIRMED→HIGH、SUSPECTED→MEDIUM、INDETERMINATE→LOW、CONSI
3360| 273:function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
3361| 397:      formulaId: 'SPLIT.DROPPED_ROWS',
3362| 401:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
3363| 415:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
3364| 919:      formulaId: 'SPLIT.DROPPED_ROWS',
3365| 923:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
3366| 927:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
3367| 181:  it('Q6 action_type malformed as sole error: split and distribution both downgrade', async () => {
3368|     const report = await runWorker('q6', [
3369|       { role: 'prices', fileName: 'prices.csv', text: prices },
3370|       {
3371|         role: 'actions', fileName: 'actions.csv',
3372|         text: [ACTION_HEADER,
3373|           'X,2026-03-10,stock_split,,2,1',
3374|           'X,2026-03-10,"cash_"dividend,2,,'].join('\n'),
3375|       },
3376|     ]);
3377|     // Recovered type cash_dividend is a guess: possibly a split and
3378|     // possibly cash, so neither check may stay CONSISTENT. Fix-4
3379|     // strengthening: exact statuses plus the dropped row citation.
3380|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
3381|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
3382|     const refs = byCategory(report, 'SPLIT', 'X')[0]!.counterEvidence
3383|       .flatMap((entry) => entry.rowRefs);
3384|     expect(refs).toContainEqual({ file: 'actions:actions.csv', row: 3 });
3385|   });
3386| });
3387| 
3388| describe('R4 matrix: distribution interval scoping', () => {
3389|   const distPrices = [PRICE_HEADER,
3390|     'X,2026-03-09,100,100,100,100,100,1',
3391|     'X,2026-03-10,100,100,100,100,102,1'].join('\n');
3392|   const distActions = (extra: string[]) => [ACTION_HEADER,
3393|     'X,2026-03-10,cash_dividend,2,,', ...extra].join('\n');
3394| 
3395| 2026-12-13T05:41:42.615240Z ERROR codex_api::endpoint::responses_websocket: failed to connect to Responses WebSocket stage=Unknown
3396| ERROR: Reconnecting... 2/5
3397| 2026-12-13T05:41:43.073810Z ERROR codex_api::endpoint::responses_websocket: failed to connect to Responses WebSocket stage=Unknown
3398| ERROR: Reconnecting... 3/5
````

## evidence/review/astra_output_round6.txt (part 1/5)
SHA-256: 92ee87b5161d39af104438f38af14aae89161abdfe1714b57ca60e26492fa719
Bytes: 413448
Lines: 6320
Part: 1/5, lines 1-325

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r6
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26e0b-84b6-7c73-b176-4c3d02c6f06e
0011| --------
0012| user
0013| # P048 ActionAudit — T013 Round 6 定向复审请求
0014| 
0015| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0016| 
0017| ## 背景
0018| 
0019| - 被审 commit：`0e2e141`（分支 p048-r6）。审查轮次收敛：R1 P0×7 → R2 → R3 → R4（P0×1，K-01 对齐可证性）→ R5（8 FIXED / 4 PARTIAL：K-02、K-03、K-05、K-07；新发现 L-01–L-05 全 CONFIRMED，P0=0、P1×3、P2×1、P3×1，残余已由错误结论收敛为证据证明精度）→ fix-5 已修复 L-01–L-05（commit `25aedb0` fix5-1：L-01 存在性/窗口集合分离、L-02 现金身份三分类、L-03 逐行文件身份、L-05 not-provided 档；`edbb020` fix5-2：L-04 rowCount 封顶披露 + repro-r5 迁移 + FIX5_REPORT）。
0020| - 必读：`05_code_review/REVIEW_REPORT_R5.md`（R5 裁定、L-01–L-05 明细与期望、§7 修复优先级）、`05_code_review/FIX5_REPORT.md`（fix-5 逐条修复说明、回归迁移映射、断言改写理由、6 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-5 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R5 报告各 L 项期望与 `05_code_review/astra_final_round5.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round5.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
0021| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。fix-5 新增/收紧五条证据证明精度契约：① **存在性集合与窗口集合分离**（L-01）——拆股假设「当日被删记录」档要求被删拆股行归属 certain（可靠 symbol + 可靠日期）+ 可靠拆股类型 + exDate 恰为事件日；窗口内异日被删拆股单列证据（「窗口内存在日期为 X 的被删拆股记录，与本跳变关系未知」），不得冒充当日记录；异日行不强制 unknown 档（其可靠日期已排除当日存在性，仅剩它时为 absent + 异日单列证据，与归属不明行并存时为 unknown + 异日单列证据）。② **现金身份三分类**（L-02）——certainCashDropped（可靠现金类型 + certain 归属 + exDate == 本组 exDate，唯一可证明当日现金身份者）/ possibleCashDropped（类型可靠但 symbol/日期归属不可靠，或 certain 归属但 exDate 为联合区间内他日）/ unknownTypeDropped；合成组解释与 missingEvidence 按三类分别陈述；无 certain 时入 unknown 档；金额未知（amountsUnknown）与结论 INDETERMINATE 不变。③ **逐行文件身份**（L-03）——覆盖措辞与 CODE observed 文本逐行携带 `role:fileName:row` 身份（droppedRowIdentity），跨文件同物理行号时正文可唯一对应结构化 RowRef；适用面含 droppedCoverageText 确定/可能两组、split/distribution/session 的 observed 文本、validation 锚点文本。④ **rowCount 封顶披露**（L-04）——countEncountered 全量已遇计数；仅 TOO_MANY_ROWS 拒绝把 dataRowCount 封顶为 limit+1 且消息注明 counting stopped、limitations 明示真实计数可能更高；非限额整文件拒绝（MULTI_LAYER_HEADER、表头 tokenizer 错误、表头结构错误）报完整已遇计数，对账式恒成立。⑤ **not-provided 档**（L-05）——存在性六档：usable / dropped / unavailable / absent / unknown / not-provided；可选文件未提供（AuditInput.notProvidedFiles）与「文件可用但无记录」（absent）、「已提供但不可用」（unavailable）三者区分措辞；limitations 单列未提供行。
0022| - 证据证明精度总原则（本轮审查主线）：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。
0023| 
0024| ## 任务 1：逐条裁定（9 条）
0025| 
0026| 对 L-01–L-05 与 R5 的 4 条 PARTIALLY_FIXED（K-02、K-03、K-05、K-07）逐条给出：
0027| 
0028| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0029| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX5_REPORT 的自述）；
0030| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0031| 
0032| 裁定口径（沿用 R5）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 J 项；同一证据证明精度 / 记录存在性 / 计数契约仍有直接反例的判 PARTIALLY_FIXED。注意 L 条与 K 条同根对应（L-01/L-05↔K-02、L-02↔K-03、L-03↔K-05、L-04↔K-07）：请对每对分别裁定——L 条按其具体触发场景判定，K 条按其契约全域判定（K 条契约在本轮新构造场景下是否仍有反例）。
0033| 
0034| 特别注意 FIX5_REPORT §4 断言改写与 §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、计数对账）：① L-04 实现路线——非限额拒绝不封顶报全量、封顶仅 TOO_MANY_ROWS 并披露（裁定字面为「凡封顶须披露」，实现为「非限额路径无封顶可披露」），判断该路线是否满足裁定的证明目的（计数不静默截断、对账式成立、字典与代码一致），并核查表头 tokenizer 错误的吞并行计数路径是否确实不封顶；② L-01 异日行不强制 unknown（仅剩异日行 → absent + 异日单列证据）——判断 absent 档的确定无记录陈述在此情形下是否仍可证（异日行的可靠日期是否足以排除当日存在性，是否存在异日行日期可靠但 symbol 归属不可靠等中间情形使 absent 陈述过强）；③ L-02 联合区间他日 certain 行按 possible 处理——判断该行对本组日期的 possible 措辞是否准确（其可靠日期证明它不属于本组日期，措辞是否暗示了它可能属于本组日期）、他日组自身判定是否不受影响；④ L-05 intraday 未提供由 limitations 承载、actions 未提供时分配侧由 limitations + 拆股假设 not-provided 档承载——判断承载是否完整（分配检查在 actions 未提供时确实不生成、session 检查在 intraday 未提供时确实不生成、limitations 三角色措辞齐全）；⑤ e2e 证据噪声未入提交；⑥ validate.test.ts 250k 用例负载超时噪声已干净重跑。另核查 §4 断言改写 5 处（L-04 期望 10005→10004 表头计数算术纠正、K-05/K-02/Q14 行身份措辞、K-04 封顶句改述）是否为等价收紧或改强，有无断言被弱化。若偏离或改写引入了新的证据过强或错误结论方向，计入新发现。
0035| 
0036| ## 任务 2：证据证明精度抽查（本轮重点）
0037| 
0038| 构造场景验证证据陈述不超过输入可证明事实。每个场景写明：输入构造（关键行）、按规格/契约的预期措辞与档位、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文）。至少覆盖以下六组，每组至少一例、关键组须含正反例：
0039| 
0040| 1. **存在性六档**：usable / dropped / unavailable / absent / unknown / not-provided 各构造一例，逐例核对 hypothesis、counterEvidence、missingEvidence 措辞与 RowRef 引用——仅 absent 档出现「No corporate action record declares a split at this date」与「…is missing」确定无记录陈述；dropped 档引用被删行身份与 code、missingEvidence 改述为缺可用比例；unknown 档明示存在性不可判定；unavailable 档注明拒绝 code；not-provided 档明示未提供文件、无法核实；usable 档走有记录路径。六例的结论方向（SUSPECTED 上限等）逐例核对。另查：六档判定在多候选行混合（当日 certain 被删 + 归属不明行、unavailable 与 dropped 并存等）时的档位选择是否保守且措辞不遗漏任何一类候选。
0041| 2. **窗口内异日被删拆股**（L-01 深化）：① 窗口内异日 certain 拆股行（R5 触发原样：ex_date 2026-03-09、跳变日 2026-03-10）——断言不冒充当日记录（无「declares a split at this date」）、异日单列证据引用其行身份与日期、档位为 absent 且 absent 陈述可证；② 窗口外异日拆股行——不进入窗口证据、不影响档位与结论；③ 窗口内异日行 + 归属不明行并存——档位 unknown 且异日单列证据仍在；④ 窗口内异日行 + 当日 certain 被删拆股并存——档位 dropped、当日行证明当日存在性、异日行不混入当日陈述；⑤ 异日行日期可靠但 symbol 不可靠（或类型可靠但日期仅窗口级可靠）——档位与措辞是否仍不过强；⑥ 异日行位于窗口边界（窗口首日/末日）与相邻锚点截断后的窗口边缘。
0042| 3. **现金身份三分类**（L-02 深化）：① certain 归属现金被删（可靠类型 + certain + exDate == 本组）——保留「Every cash distribution record for <exDate> was dropped」身份陈述、引用正确；② 归属不可靠现金行（日期不可靠变体 R5 A/B 原样 + symbol 不可靠变体）——入 unknown 档、无当日现金身份断言、possible 措辞限定归属；③ 联合区间他日 certain 现金行——对本组按 possible 陈述、措辞不暗示其属于本组日期、他日组自身身份判定正确；④ certain + possible + unknownType 三类同现——三类分别陈述、引用按类分组或措辞限定、金额未知与 INDETERMINATE 保持；⑤ 可用现金记录存在 + possible 现金被删行并存——金额标注与身份陈述是否仍不过强（usable 记录证明的身份范围与 possible 行的限定是否分开）。
0043| 4. **跨文件同行号逐行身份**（L-03 深化）：① prices 与 actions 各一行物理行号相同（如同为 6）且分属确定/可能两组（R5 触发原样）——正文两组行身份可辨、与结构化 RowRef 一一对应；② 同文件内确定/可能混合——行身份格式一致；③ distribution 与 session 的覆盖/observed 措辞在跨文件同行号时同样可辨；④ validation 锚点文本与 CODE observed 文本的行身份格式与 RowRef.file 一致；⑤ 三文件（prices/actions/intraday）同行号叠加情形。另查：行身份字符串在导出（JSON/HTML/CSV）中是否完整保留、CSV 公式防护是否受影响。
0044| 5. **rowCount 三情形对账**（L-04 深化）：① 正常文件——rowCount = parsed + dropped（空行除外口径）；② 限额封顶披露——TOO_MANY_ROWS 时 dataRowCount = limit+1、拒绝消息注明 counting stopped、limitations 明示真实计数可能更高、manifest 与字典 §277 表述一致；③ 表头拒绝全量计数——MULTI_LAYER_HEADER 叠加超限（R5 触发原样：10,005 条数据记录报完整已遇数而非 10,001）、表头 tokenizer 错误叠加超限、表头引号吞并行计数；④ 预 tokenize 拒绝（FILE_TOO_LARGE / INVALID_UTF8 / EMPTY_FILE）已遇为 0 的口径不变；⑤ TOO_MANY_SYMBOLS 等验证段限额与 rowCount 的关系。逐情形写出对账式并核对成立。
0045| 6. **结论方向保守性**：全轮场景汇总核对——所有降级只降不升（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED，不存在任何输入不完整情形使结论升级或维持不应有的 CONFIRMED/CONSISTENT）；无任何证据陈述强于输入事实（逐条列出本轮检查过的陈述类型：存在性档位句、身份句、覆盖句、计数句、limitations 句）；特别查：fix-5 新增的异日单列证据、possible 现金句、not-provided 句是否在任何场景下被用于支撑更强的结论或与同 finding 其他证据确定性不一致。
0046| 
0047| ## 任务 3：回归抽查
0048| 
0049| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0050| 2. repro-r5 迁移集 23 项（`tests/unit/repro-r5-astra.test.ts` 6 项 + `tests/unit/repro-r5-coordinator.test.ts` 17 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX5_REPORT §4 改写表判断改写是否为等价收紧或改强，有无断言被弱化；`tests/unit/fix5-regressions.test.ts` 14 项是否断言规格属性（异日四分支、symbol 变体与联合区间、distribution/session 身份、表头错误叠加超限与封顶披露、not-provided 三态对照）。
0051| 3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-5 未触及对齐判定路径。
0052| 4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-5 新增证据文本（异日单列、possible 句、行身份）是否引入非确定性（如 Set 迭代序、行号列表顺序）。
0053| 5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-5 的全量已遇计数（去掉封顶与提前 break）对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（计数为线性扫描、25 MiB 上限内）。
0054| 
0055| ## 输出格式
0056| 
0057| 1. **逐条裁定表**：9 条（L-01–L-05、K-02、K-03、K-05、K-07），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0058| 2. **证据证明精度抽查表**：按任务 2 六组逐场景：场景描述 / 预期 / 实际路径与陈述原文 / 判定。六档各一例与异日、现金三分类、跨文件行号、rowCount 三情形须单独成行。
0059| 3. **回归抽查**：AA-01..AA-08、repro-r5 迁移 23 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0060| 4. **新发现**：J-01、J-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0061| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0062| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0063| 
0064| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX5_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
0065| 
0066| codex
0067| 我会先核对提交、历轮裁定和规格摘录，再运行本地回归与补充场景。仓库保持只读，临时测试和报告放在仓库外。
0068| exec
0069| /bin/bash -lc 'git rev-parse --short HEAD; ls; ls 05_code_review; ls src; cat package.json | head -45; wc -l 05_code_review/{REVIEW_REPORT_R5,FIX5_REPORT,astra_final_round5}.md; grep -n "''^## " 00_control/BUILD_LOG.md|tail' in /home/hatch/workspace/p048-establishment-r6
0070|  succeeded in 0ms:
0071| 0e2e141
0072| 00_control
0073| 05_code_review
0074| LICENSE
0075| README.md
0076| THIRD_PARTY_NOTICES.md
0077| docs
0078| evidence
0079| index.html
0080| node_modules
0081| oracle
0082| package-lock.json
0083| package.json
0084| playwright.config.ts
0085| scripts
0086| src
0087| tests
0088| tsconfig.json
0089| vite.config.ts
0090| vitest.config.ts
0091| FIX2_PROGRESS.md
0092| FIX2_REPORT.md
0093| FIX3_PROGRESS.md
0094| FIX3_REPORT.md
0095| FIX4_PROGRESS.md
0096| FIX4_REPORT.md
0097| FIX5_PROGRESS.md
0098| FIX5_REPORT.md
0099| FIX_PROGRESS.md
0100| FIX_REPORT.md
0101| REVIEW_REPORT.md
0102| REVIEW_REPORT_R2.md
0103| REVIEW_REPORT_R3.md
0104| REVIEW_REPORT_R4.md
0105| REVIEW_REPORT_R5.md
0106| core
0107| data
0108| io
0109| main.tsx
0110| ui
0111| worker
0112| {
0113|   "name": "actionaudit",
0114|   "version": "0.1.0",
0115|   "private": true,
0116|   "type": "module",
0117|   "scripts": {
0118|     "dev": "vite",
0119|     "build": "vite build",
0120|     "preview": "vite preview --port 4173",
0121|     "typecheck": "tsc --noEmit",
0122|     "test": "vitest run",
0123|     "test:e2e": "playwright test",
0124|     "verify:fixtures": "node scripts/verify-fixtures.mjs"
0125|   },
0126|   "dependencies": {
0127|     "decimal.js": "^10.6.0",
0128|     "react": "^19.3.1",
0129|     "react-dom": "^19.3.1"
0130|   },
0131|   "devDependencies": {
0132|     "@playwright/test": "^1.66.0",
0133|     "@types/node": "^24.19.5",
0134|     "@types/react": "^19.3.3",
0135|     "@types/react-dom": "^19.3.0",
0136|     "@vitejs/plugin-react": "^5.2.0",
0137|     "typescript": "^5.9.3",
0138|     "vite": "^7.3.8",
0139|     "vitest": "^5.1.2"
0140|   }
0141| }
0142|   157 05_code_review/REVIEW_REPORT_R5.md
0143|    70 05_code_review/FIX5_REPORT.md
0144| wc: 05_code_review/astra_final_round5.md: No such file or directory
0145|   227 total
0146| 44:## 2026-12-13 T013 独立审查与协调员裁定
0147| 62:## 2026-12-13 T013 修复完成与合并
0148| 69:## 2026-12-13 T013 复审 round 2 与 fix-2 裁定
0149| 82:## 2026-12-13 T013 fix-2 完成与合并
0150| 88:## 2026-12-13 T013 round 3 与 fix-3 裁定
0151| 101:## 2026-12-13 T013 fix-3 完成与合并
0152| 107:## 2026-12-13 T013 round 4 与 fix-4 裁定
0153| 116:## 2026-12-13 T013 fix-4 完成与合并
0154| 122:## 2026-12-13 T013 round 5 与 fix-5 裁定
0155| 133:## 2026-12-13 T013 fix-5 完成与合并
0156| 
0157| exec
0158| /bin/bash -lc "find . -iname '*astra*'|head; node -v; ls tests/unit; find src/core src/io -type f; cat 05_code_review/FIX5_REPORT.md; tail -n+122 00_control/BUILD_LOG.md" in /home/hatch/workspace/p048-establishment-r6
0159|  succeeded in 27ms:
0160| ./evidence/review/astra_final_r1.md
0161| ./evidence/review/astra_final_r2b.md
0162| ./evidence/review/astra_final_round2.md
0163| ./evidence/review/astra_final_round3.md
0164| ./evidence/review/astra_final_round4.md
0165| ./evidence/review/astra_final_round5.md
0166| ./evidence/review/astra_output_r1.txt
0167| ./evidence/review/astra_output_r2.txt
0168| ./evidence/review/astra_output_r2b.txt
0169| ./evidence/review/astra_output_round2.txt
0170| v24.22.1
0171| audit.test.ts
0172| csv-parse.test.ts
0173| decimal.test.ts
0174| distribution-audit.test.ts
0175| export-render.test.ts
0176| export.test.ts
0177| fix3-regressions.test.ts
0178| fix4-regressions.test.ts
0179| fix5-regressions.test.ts
0180| fixture-helpers.ts
0181| oracle-parity.test.ts
0182| repro-csv-quote-scan.test.ts
0183| repro-decimal-exponent.test.ts
0184| repro-distribution-weekend.test.ts
0185| repro-export-guard.test.ts
0186| repro-export-matrix.test.ts
0187| repro-hypothesis-duplicates.test.ts
0188| repro-r01-r13-r15-splits.test.ts
0189| repro-r02-r03-r05-r06-distributions.test.ts
0190| repro-r04-r08-r10-r17-sessions.test.ts
0191| repro-r11-r12-r14-traceability.test.ts
0192| repro-r2-csv.test.ts
0193| repro-r2-dropped.test.ts
0194| repro-r2-status.test.ts
0195| repro-r22-r23-r24-input.test.ts
0196| repro-r3-astra.test.ts
0197| repro-r3-coordinator.test.ts
0198| repro-r4-astra.test.ts
0199| repro-r4-coordinator.test.ts
0200| repro-r5-astra.test.ts
0201| repro-r5-coordinator.test.ts
0202| repro-split-rally.test.ts
0203| session-audit.test.ts
0204| smoke.test.ts
0205| split-audit.test.ts
0206| split-hypothesis.test.ts
0207| types-schema.test.ts
0208| validate.test.ts
0209| validation-codes.test.ts
0210| worker.test.ts
0211| src/core/.gitkeep
0212| src/core/audit.ts
0213| src/core/decimal.ts
0214| src/core/distribution-audit.ts
0215| src/core/evidence.ts
0216| src/core/session-audit.ts
0217| src/core/split-audit.ts
0218| src/core/types.ts
0219| src/core/validate.ts
0220| src/io/.gitkeep
0221| src/io/csv.ts
0222| src/io/export.ts
0223| # P048 ActionAudit T013 fix-5 修复报告
0224| 
0225| Round 5 复审（8 FIXED / 4 PARTIAL / 新发现 L-01–L-05 全 CONFIRMED，P0=0、P1×3、P2×1、P3×1，NO-GO）的修复按协调员 fix-5 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报五条）实现。R5 复现基线：9 failed / 14 passed（23 项）；修复后 23 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3），另新增 14 项裁定分支回归。残余的 4 条 PARTIAL（K-02、K-03、K-05、K-07）与 L-01/L-05、L-02、L-03、L-04 分别同根，本轮一并关闭。
0226| 
0227| ## 1. 分组提交
0228| 
0229| | 组 | Commit | 内容 |
0230| | --- | --- | --- |
0231| | fix5-1 证据证明精度 | `25aedb0` | 裁定 1、2、3、5（L-01、L-02、L-03、L-05） |
0232| | fix5-2 计数披露 | （本 commit） | 裁定 4（L-04）+ repro-r5 迁移 |
0233| 
0234| 每组门禁证据：`evidence/test_logs/FIX5-<n>-gates.txt`；进度记录：`05_code_review/FIX5_PROGRESS.md`。
0235| 
0236| ## 2. 逐条修复说明
0237| 
0238| ### fix5-1（`25aedb0`）
0239| 
0240| - **L-01 存在性集合与窗口集合分离（裁定 1）**：`buildMergedHypothesis` 的 `certainSplitDropped` 增加 `entry.exDate === current.date`（假设事件日）条件，并保持 certain 归属（可靠 symbol + 可靠日期 + 窗口内）与可靠拆股类型双校验。窗口内异日 certain 拆股行单列 `SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT` 证据：「A dropped split record dated <exDate> (<file identity>) falls in the judged window; whether it relates to this jump is unknown」，引用其行身份，不得冒充当日记录；missingEvidence 同步单列。异日行不强制 unknown 档——其可靠日期已排除当日存在性，仅剩它时为 absent（确定无记录陈述仍可证）；`unknownActionRows` 改为非 certain-split 的 affecting action 行（归属不明或类型不可靠才使存在性不可判定）。
0241| - **L-02 现金身份要求 certain 归属（裁定 2）**：`buildCheck` 现金分类三分为 `certainCashDropped`（可靠现金类型 + certain 归属 + exDate == 本组 exDate，唯一可证明当日现金身份者）、`possibleCashDropped`（类型可靠但 symbol/日期归属不可靠，或仅对联合区间他日 certain）、`unknownTypeDropped`。合成组解释与 missingEvidence 按三类分别陈述：certain 存在时保留「Every cash distribution record for <exDate> was dropped」，possible 行单列「cash-type record(s) with attribution unknown may also involve <exDate>; whether they belong to this symbol and date cannot be proven」；无 certain 时入 unknown 档（「dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven…whether a cash distribution record exists cannot be determined」）。金额标未知（`amountsUnknown`）与结论 INDETERMINATE 不变。symbol 不可靠、日期不可靠双变体均覆盖（repro 变体 A/B 为日期变体，回归集补 symbol 变体与联合区间他日变体）。
0242| - **L-03 逐行文件身份（裁定 3）**：`types.ts` 新增 `droppedRowIdentity`（`role:fileName:row`，与 RowRef.file 身份一致）；`droppedCoverageText` 的确定/可能两组行列表、split/distribution/session 的 `CODE at row N` observed 文本、validation 锚点文本全部改逐行携带文件身份，跨文件同行号可辨且与结构化 RowRef 一一对应。
0243| - **L-05 not-provided 档位（裁定 5）**：`AuditInput.notProvidedFiles` 新增，Worker 在 actions/intraday 未提供时置位，与「已提供但不可用」（`unavailableFiles`）区分传递。`SplitHypothesis.recordExistence` 新增 `not-provided` 档：counterEvidence、missingEvidence 与 evidence.ts 假设句均按档措辞（「No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined」），与「文件可用但无记录」的 absent 档明确区分；limitations 单列未提供行（actions：「No actions file was provided…」、intraday：「No intraday file was provided; session checks could not be performed.」）。
0244| 
0245| ### fix5-2（本 commit）
0246| 
0247| - **L-04 rowCount 封顶披露（裁定 4）**：`countEncountered` 改全量已遇计数（去掉 `Math.min` 封顶与提前 break）；表头 tokenizer 错误路径的吞并行计数同样不封顶。仅 `TOO_MANY_ROWS` 拒绝把 `dataRowCount` 封顶为 limit+1，拒绝消息注明 counting stopped 且真实计数可能更高；limitations 封顶句改述为「The manifest rowCount is capped at the row limit plus one (limit rejection); the true encountered record count may be higher.」。非限额整文件拒绝（MULTI_LAYER_HEADER、表头 tokenizer 错误、表头结构错误）报完整已遇计数，对账式恒成立。`docs/DATA_DICTIONARY.md` §277 对账式注明封顶情形，§262 补 fix-5 证据精度契约（L-01/L-02/L-03/L-05）；`types.ts`/`export.ts` 计数注释同步。
0248| - **repro-r5 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r5.config.ts` 删除（运行日志保留，同 fix-4 口径）。
0249| 
0250| ## 3. 回归测试位置与迁移映射
0251| 
0252| R5 复现 23 项（astra 6 + coordinator 17）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
0253| 
0254| | 来源 | 迁入 | 内容 |
0255| | --- | --- | --- |
0256| | `evidence/review/repro-r5-astra.test.ts` | `tests/unit/repro-r5-astra.test.ts` | L-01、L-02 A/B、L-03、L-04、L-05（6 项） |
0257| | `evidence/review/repro-r5-coordinator.test.ts` | `tests/unit/repro-r5-coordinator.test.ts` | Q1–Q18 对照矩阵 + Q7b/Q8/Q9 缺陷（17 项） |
0258| | 新增 | `tests/unit/fix5-regressions.test.ts` | 14 项：L-01 异日措辞/窗外/双行/unknown 交叉、L-02 symbol 变体+联合区间、L-03 distribution/session 身份、L-04 表头错误叠加超限/封顶披露/不误报封顶、L-05 三态对照（未提供/可用空文件/不可用） |
0259| 
0260| ## 4. 断言改写与理由
0261| 
0262| | 测试 | 改写 | 理由 |
0263| | --- | --- | --- |
0264| | repro-r5-astra L-04 期望计数 | `dataRowCount == 10005` → `10004` | 原断言把表头行计入已遇数据记录（10005 = 文件总行数），与 rowCount 契约「表头除外」及 coordinator Q9 口径（100002）矛盾；10004 = 重复表头行 1 + 现金记录 10003，为完整已遇计数。缺陷断言强度不变（封顶值 10001 仍被拒），属复现测试算术纠正而非弱化，测试内已注明 |
0265| | fix4-regressions K-05 两处行列表 | `(row 22)`/`(row 23)` → `(prices:prices.csv:22)`/`(prices:prices.csv:23)` | 裁定 3：覆盖措辞逐行携带文件身份 |
0266| | fix4-regressions K-02 dropped 行引用 | `INVALID_SPLIT_RATIO at row 2` → `INVALID_SPLIT_RATIO at actions:actions.csv:2` | 裁定 3：同类逐行措辞携带文件身份 |
0267| | repro-r4-coordinator Q14 | `DUPLICATE_SYMBOL_DATE at row 3` → `DUPLICATE_SYMBOL_DATE at prices:prices.csv:3` | 裁定 3：同上 |
0268| | fix4-regressions K-04 limitations 精确句 | 封顶句改述为「is capped at the row limit plus one (limit rejection); the true encountered record count may be higher」 | 裁定 4：封顶披露须明示真实计数可能更高 |
0269| 
0270| 另：distribution unknown 档句式在代码侧保留「whether a cash distribution record exists cannot be determined」子串（日期置于其后），fix4 既有断言无须改写。既有单测其余 352 项无一改写即全过。
0271| 
0272| ## 5. 与裁定的偏离与实现细化
0273| 
0274| 1. **L-04 实现路线**：裁定字面为「凡封顶（含表头拒绝叠加超限）须披露」；实现采用 R5 报告修复方向的第二路线——非限额拒绝不封顶、报完整已遇计数（复现断言 10004/100002 亦按此口径），封顶只发生在 `TOO_MANY_ROWS` 且披露真实计数可能更高。表头拒绝叠加超限情形因此无封顶可披露，manifest 计数完整，满足裁定的证明目的（计数不静默截断）。
0275| 2. **L-01 异日行不强制 unknown**：可靠日期的异日拆股行可明确排除其当日存在性，故仅剩异日行时为 absent 档 + 异日单列证据（R5 期望「异日记录可明确排除且无其他候选时为 absent」）；与归属不明行并存时为 unknown 档 + 异日单列证据。回归集四分支全覆盖。
0276| 3. **L-02 联合区间他日 certain 行**：certain 归属但 exDate 为联合区间内他日的现金行，对本组日期按 possibleCash 处理（其可靠日期证明它不属于本组日期）；同区间他日组自身的现金身份判定不受影响。回归集联合区间用例覆盖。
0277| 4. **L-05 intraday 侧**：intraday 未提供时无 session 检查可承载档位措辞，由 limitations 单列行承载；actions 未提供时分配侧无检查生成，同样由 limitations + 拆股假设 not-provided 档承载（同 fix-4 偏离②的落点口径）。
0278| 5. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试、文档与门禁日志（同 fix-4 偏离⑤）。
0279| 6. **环境噪声（如实记录）**：fix5-2 门禁首跑时 `validate.test.ts` 的 250k 行用例在机器负载 ~15 下触发 5s 默认超时（单独加长超时即过，本轮未触及 validate 代码）；负载回落后全量重跑干净通过，证据日志为干净运行。
0280| 
0281| ## 6. 最终门禁
0282| 
0283| | 命令 | Exit | 结果 |
0284| | --- | --- | --- |
0285| | `npm run typecheck` | 0 | — |
0286| | `npm run test` | 0 | 39 files / 394 tests 全过（基线 357 + repro-r5 迁移 23 + 新增 14） |
0287| | `npm run build` | 0 | — |
0288| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0289| | `npm run test:e2e` | 0 | 18 passed（含 perf 50k/250k） |
0290| | `node scripts/verify-privacy.mjs` | 0 | 全 PASS |
0291| 
0292| Repro 基线 9 failed / 14 passed（23 tests）→ 迁移后 23/23 全绿，缺陷断言未弱化（L-04 一处算术纠正见 §4）。两组门禁证据：`evidence/test_logs/FIX5-1-gates.txt`（368 tests）、`FIX5-2-gates.txt`（394 tests），六命令 exit 均为 0。
0293| ## 2026-12-13 T013 round 5 与 fix-5 裁定
0294| 
0295| - R5 裁定（commit 78c783a，merge d81b6e1）：12 条中 8 FIXED / 4 PARTIAL（K-02、K-03、K-05、K-07）/ 0 NOT_FIXED；K-01 对齐可证性完整成立（20 组矩阵全对）。新发现 L-01–L-05 全 CONFIRMED：P0=0、P1×3（L-01 窗口内异日被删拆股被误述为当日记录、L-02 归属不可靠现金行证明特定日期身份、L-03 跨文件同行号措辞不可辨）、P2×1（L-04 rowCount 静默封顶无披露）、P3×1（L-05 未提供可选文件仍用 absent 档）。残余已由错误结论收敛为证据证明精度（结论方向均保守）。总评 NO-GO（P1 未清零）。
0296| - 协调员 fix-5 裁定：
0297|   - **L-01 存在性集合与窗口集合分离**：「当日被删记录」档位要求被删拆股行 exDate == 事件日（归属可靠）；窗口内异日被删拆股单列措辞（「窗口内存在日期为 X 的被删拆股记录，与本跳变关系未知」），不得冒充当日记录。
0298|   - **L-02**：现金类型可靠但 symbol/日期归属不可靠的行，不得用于证明特定日期的现金身份；合成组对该日期金额标未知、措辞入 unknown 档。
0299|   - **L-03**：覆盖措辞逐行携带文件身份（`role:fileName:row`），跨文件同行号可辨。
0300|   - **L-04**：rowCount 封顶时 limitations 明示（「rowCount capped at limit+1; true record count may exceed」类表述，含表头拒绝叠加超限情形）。
0301|   - **L-05**：可选文件未提供单列档位（not provided），与「文件可用但无记录」区分措辞。
0302| - fix-5 后 Astra round 6 定向复审（L 条逐条 + 证据证明精度抽查）；P0/P1=0 → T014。
0303| 
0304| ## 2026-12-13 T013 fix-5 完成与合并
0305| 
0306| - fix-5 两 commit：`25aedb0`（L-01 存在性/窗口分离、L-02 现金身份三分类、L-03 逐行文件身份、L-05 not-provided 档）、`edbb020`（L-04 rowCount 封顶披露 + repro 迁移 + FIX5_REPORT）。L-01–L-05 全修，repro-r5 基线 9 failed/14 passed → 23/23 全绿。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 394/394，e2e 18/18。逐 commit 合并（merge ef6a911、91ce8c4），树一致。
0307| - 偏离 6 项（FIX5_REPORT §5）协调员接受：L-04 非限额拒绝不封顶报全量（封顶仅 TOO_MANY_ROWS 并披露）；L-01 异日行不强制 unknown；L-02 联合区间他日 certain 行按 possible；L-05 intraday/分配侧由 limitations 承载；e2e 噪声未入提交；负载超时噪声已干净重跑。断言改写 5 处（L-04 期望 10005→10004 为表头计数算术纠正，缺陷强度不变）。
0308| - 下一步：Astra round 6 定向复审（L-01–L-05 + 4 PARTIAL 逐条裁定、证据证明精度抽查、存在性五档+not-provided 六档措辞核对）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0309| 
0310| exec
0311| /bin/bash -lc 'mkdir -p /tmp/r6 /mnt/data; cp -r src tests scripts docs oracle vitest.config.ts package.json /tmp/r6; ln -s "$PWD/node_modules" /tmp/r6/node_modules; cd /tmp/r6; npm test -- --no-cache > /tmp/unit 2>&1' in /home/hatch/workspace/p048-establishment-r6
0312| exec
0313| /bin/bash -lc "grep -E '"'^#|期望|K-0[2357] |§'"' 05_code_review/REVIEW_REPORT_R5.md; grep -nE '"'^#|§'"' evidence/review/astra_final_round5.md|head -40; tail /tmp/unit; cat tests/unit/fix5-regressions.test.ts" in /home/hatch/workspace/p048-establishment-r6
0314|  succeeded in 289ms:
0315| # P048 ActionAudit — T013 定向复审报告（Round 5）
0316| ## 1. 元信息
0317| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 4 报告 `05_code_review/REVIEW_REPORT_R4.md`、修复报告 `05_code_review/FIX4_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0318| ## 2. 总评：不可进入发布冻结（NO-GO）
0319| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R4 P0×1 → R5 P0×0，残余由错误结论收敛为证据证明精度。修复须另开全新会话（任务卡纪律），优先级见 §7。
0320| ## 3. 逐条裁定核实（12 条）
0321| 协调员核实结论与 Astra 一致（8 FIXED / 4 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R4：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 L 项；同一对齐/存在性/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round5.md` §1，此处记协调员核实方式。
0322| | K-02 | **PARTIALLY_FIXED** | 五档典型样本全对（探针 Q5/Q6、F4 三项）；窗口覆盖被用作当日存在性证明（L-01），未提供 actions 文件落入 absent（L-05） |
0323| | K-03 | **PARTIALLY_FIXED** | 金额未知与单行/同日混合正确（探针 Q13）；reliableCashDropped 只查类型不查归属确定性，归属不可靠现金行证明特定日期身份（L-02，探针 Q7b 同根） |
0324| | K-05 | **PARTIALLY_FIXED** | 读码 droppedCoverageText 分组（types.ts:307-320）；同文件混合正确，跨文件同行号时正文行号列表不可辨（L-03，探针 Q8 同根） |
0325| | K-07 | **PARTIALLY_FIXED** | 正常/限额/普通表头拒绝三情形对账成立（探针 Q14）；表头拒绝叠加超限时 countEncountered 静默封顶且无披露（L-04，探针 Q9 同根） |
````

