## evidence/review/astra_output_round2.txt (part 3/4)
SHA-256: 94644aad8289960c3c055b21d08b3473d34f49e0c7e83fc72c5c38932bc74b3b
Bytes: 298154
Lines: 4979
Part: 3/4, lines 2337-4306

````text
2337|       ),
2338|       missingEvidence: ensureStrings(
2339|         hypothesis.missingEvidence,
2340|         'The window and basis declarations are complete.',
2341|       ),
2342|     });
2343|   }
2344| 
2345|   for (const check of checks) {
2346|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
2347|     const fallbackRefs = [check.actionRef];
2348|     drafts.push({
2349|       category: 'SPLIT',
2350|       code: splitCode(check.conclusion),
2351|       status: check.conclusion,
2352|       severity: severityForStatus(check.conclusion, 'SPLIT'),
2353|       symbol: check.symbol,
2354|       eventDate: check.exDate,
2355|       hypothesis: splitCheckHypothesisText(check),
2356|       supportingEvidence: ensureEvidence(
2357|         check.supportingEvidence, fallbackRefs,
2358|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
2359|       ),
2360|       counterEvidence: ensureEvidence(
2361|         check.counterEvidence, fallbackRefs,
2362|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
2363|       ),
2364|       alternatives: ensureStrings(
2365|         check.alternatives,
2366|         'Market price movement during the window can affect the median ratios.',
2367|       ),
2368|       missingEvidence: ensureStrings(
2369|         check.missingEvidence,
2370|         'The window and basis declarations are complete.',
2371|       ),
2372|     });
2373|   }
2374| 
2375|   for (const hypothesis of hypotheses) {
2376|     if (hypothesis.hasActionRecord) continue;
2377|     const fallbackRefs = [...hypothesis.preRowRefs, ...hypothesis.postRowRefs];
2378|     drafts.push({
2379|       category: 'SPLIT',
2380|       code: SPLIT_LIKE_JUMP_NO_RECORD,
2381|       status: hypothesis.conclusion,
2382|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
2383|       symbol: hypothesis.symbol,
2384| export const INDETERMINATE_VALIDATION_CODES: ReadonlySet<string> = new Set([
2385|   'AMBIGUOUS_STRUCTURE',
2386|   'EMPTY_FILE',
2387|   'FILE_TOO_LARGE',
2388|   'INVALID_CSV',
2389|   'INVALID_DATE',
2390|   'INVALID_NUMBER',
2391|   'INVALID_SESSION_LABEL',
2392|   'INVALID_TIMESTAMP',
2393|   'INVALID_UTF8',
2394|   'MISSING_ACTION_FIELD',
2395|   'MISSING_REQUIRED_COLUMN',
2396|   'MISSING_SYMBOL',
2397|   'MISSING_VALUE',
2398|   'MULTI_LAYER_HEADER',
2399|   'PARSE_STRUCTURE_MISMATCH',
2400|   'RAGGED_ROW',
2401|   'SESSION_LABEL_MISSING',
2402|   'TIMESTAMP_MISSING_OFFSET',
2403|   'TOO_MANY_ROWS',
2404|   'TOO_MANY_SYMBOLS',
2405|   'UNKNOWN_ACTION_TYPE',
2406| ]);
2407| 
2408|   label<T extends string>(field: 'action_type' | 'session', labels: readonly T[]): T | undefined {
2409|     const isSession = field === 'session';
2410|     const value = isSession ? this.optional(field) : this.required(field);
2411|     if (value === undefined) {
2412|       if (isSession) this.error('SESSION_LABEL_MISSING', 'A session label is required.', field);
2413|       return;
2414|     }
2415|     const normalized = value.toLowerCase();
2416|     const label = labels.find((candidate) => candidate === normalized);
2417|     if (label !== undefined) return label;
2418|     this.error(
2419|       isSession ? 'INVALID_SESSION_LABEL' : 'UNKNOWN_ACTION_TYPE',
2420|       `${field} has an unrecognized value ${describeValue(value)}.`,
2421|       field,
2422|     );
2423|   }
2424| 
2425|   timestamp(): string | undefined {
2426|     const value = this.required('timestamp');
2427|     if (value === undefined) return;
2428|     const match = TIMESTAMP_PATTERN.exec(value);
2429|     if (match && !match[2]) {
2430|       this.error('TIMESTAMP_MISSING_OFFSET', `Timestamp ${describeValue(value)} requires a UTC offset.`, 'timestamp');
2431|     } else if (!match || Number.isNaN(Date.parse(value))) {
2432|       this.error('INVALID_TIMESTAMP', `Timestamp ${describeValue(value)} is invalid.`, 'timestamp');
2433|     } else {
2434|       return value;
2435|     }
2436|   }
2437| 
2438|   ohlcv(): Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'volume'> | undefined {
2439|       message: 'A daily prices CSV is required before an audit can run.',
2440|     });
2441|     return;
2442|   }
2443| 
2444|   // R-11: RowRefs identify a source file by name, so two roles sharing a
2445|   // file name would make refs ambiguous against the manifest hashes. On a
2446|   // name collision every colliding file gets the identity
2447|   // `${role}:${fileName}`, used consistently as parser sourceFile,
2448|   // manifest fileName, and row-ref file. Unique names stay untouched.
2449|   const nameCounts = new Map<string, number>();
2450|   for (const file of files) nameCounts.set(file.fileName, (nameCounts.get(file.fileName) ?? 0) + 1);
2451|   const identityOf = (file: WorkerFilePayload): string =>
2452|     (nameCounts.get(file.fileName) ?? 0) > 1 ? `${file.role}:${file.fileName}` : file.fileName;
2453| 
2454|   progress(10, 'Parsing prices');
2455|   if (isCancelled()) return postCancelled(requestId, post);
2456| 
2457|   progress(85, 'Running audit');
2458|   const input: AuditInput = {
2459|     prices: pricesValidated.rows,
2460|     actions: actionsValidated.rows,
2461|     intraday: intradayValidated.rows,
2462|     manifest,
2463|     droppedIntraday: [
2464|       ...intradayParsed.droppedRows,
2465|       ...validationDropped(intradayParsed.rows, intradayValidated, (row) => ({
2466|         sessionDate: row.sessionDate,
2467|       })),
2468|     ],
2469|     droppedActions: [
2470|       ...actionsParsed.droppedRows,
2471|       ...validationDropped(actionsParsed.rows, actionsValidated, (row) => ({
2472|         exDate: row.exDate,
2473|         actionType: row.actionType,
2474|       })),
2475|     ],
2476|   };
2477|   // The worker owns the wall clock; the core stays clock-free (RunAuditOptions).
2478|   const report = runAudit(input, config, issues, { createdAt: new Date().toISOString() });
2479|   if (isCancelled()) return postCancelled(requestId, post);
2480| 
2481|   progress(95, 'Preparing timeline');
2482|   const timeline = buildTimeline(pricesValidated.rows);
2483|   cancelledRequestIds.delete(requestId);
2484|   const loadSeqRef = useRef<Record<FileRole, number>>({ prices: 0, actions: 0, intraday: 0 });
2485| 
2486|   const handleFile = async (role: FileRole, file: File | undefined) => {
2487|     if (!file) return;
2488|     const seq = ++loadSeqRef.current[role];
2489|     onLoadingChange(role, true);
2490|     try {
2491|       const slot = await slotFromFile(role, file);
2492|       if (loadSeqRef.current[role] !== seq) return;
2493|       onSlotsChange((previous) => ({ ...previous, [role]: slot }));
2494|     } finally {
2495|       if (loadSeqRef.current[role] === seq) onLoadingChange(role, false);
2496|     }
2497|   };
2498| 
2499|   const handleMapping = (role: FileRole, field: string, header: string) => {
2500|     // R-22: "(none)" records the '' sentinel so the parser knows the
2501|     // column must not be read, instead of deleting the key (which the
2502|     // parser would read as "auto-match by standard name").
2503|     onSlotsChange((previous) => {
2504|       const slot = previous[role];
2505|       if (!slot) return previous;
2506|       return { ...previous, [role]: { ...slot, mapping: { ...slot.mapping, [field]: header } } };
2507|     });
2508|   };
2509| 
2510|   const clearSlot = (role: FileRole) => {
2511|     loadSeqRef.current[role] += 1;
2512|     onLoadingChange(role, false);
2513|     onSlotsChange((previous) => {
2514|       const next = { ...previous };
2515|       delete next[role];
2516|       return next;
2517|     });
2518|   };
2519| 
2520|   return (
2521|     <section className="card" aria-label="Import files">
2522|       <div className="card-head">
2523|         <h2>1. Import CSV files</h2>
2524|         <button type="button" className="btn btn-secondary" data-testid="load-demo" onClick={onLoadDemo}>
2525|   const loadDemo = useCallback(async () => {
2526|     const prices = new File([demoPricesCsv], 'demo-aa05-prices.csv', { type: 'text/csv' });
2527|     const actions = new File([demoActionsCsv], 'demo-aa05-actions.csv', { type: 'text/csv' });
2528|     handleLoadingChange('prices', true);
2529|     handleLoadingChange('actions', true);
2530|     try {
2531|       const [pricesSlot, actionsSlot] = await Promise.all([
2532|         slotFromFile('prices', prices),
2533|         slotFromFile('actions', actions),
2534|       ]);
2535|       // R-21: merge into the latest slots instead of replacing them, so
2536|       // a file the user picked meanwhile is never clobbered.
2537|       setSlots((previous) => ({ ...previous, prices: pricesSlot, actions: actionsSlot }));
2538|       setErrorMessage(null);
2539|     } finally {
2540|       handleLoadingChange('prices', false);
2541|       handleLoadingChange('actions', false);
2542|     }
2543|   }, [handleLoadingChange]);
2544| 
2545|   const runAudit = useCallback(async () => {
2546|     // R-20: allocate the generation/requestId and enter the running
2547|     for (const role of FILE_ROLES) {
2548|       const slot = snapshotSlots[role];
2549|       if (!slot) continue;
2550|       const bytes = await slot.file.arrayBuffer();
2551|       files.push({ role, fileName: slot.file.name, bytes });
2552|       transfers.push(bytes);
2553|     }
2554|     if (runGenerationRef.current !== generation) return;
2555| 
2556|     const mappings: Partial<Record<FileRole, Record<string, string>>> = {};
2557|     for (const role of FILE_ROLES) {
2558|       const slot = snapshotSlots[role];
2559|       if (slot && Object.keys(slot.mapping).length > 0) mappings[role] = { ...slot.mapping };
2560|     }
2561|     const request: WorkerRequest = {
2562|       type: 'AUDIT',
2563|       requestId,
2564|   const first = stripped[0];
2565|   if (first !== undefined && FORMULA_LEAD_CHARS.has(first)) {
2566|     return `'${text}`;
2567|   }
2568|   return text;
2569| }
2570| 
2571| /**
2572|  * Encodes one CSV field per RFC 4180 plus the formula-injection guard:
2573|  * fields containing a comma, quote, CR, or LF are wrapped in double
2574|  * quotes with inner quotes doubled.
2575|  */
2576| export function csvField(text: string): string {
2577|   const guarded = guardFormulaLead(text);
2578|   if (/[",\r\n]/.test(guarded)) {
2579|     return `"${guarded.replaceAll('"', '""')}"`;
2580|   }
2581|   return guarded;
2582| }
2583| 
2584| 42:  /** Exact manifest rowCount per role (R-25: proves the full input ran). */
2585| 67:  // manifest rowCounts must match the generated files exactly.
2586| 69:    await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
2587| 72:    await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
2588| 91:  priceTolerancePct: number;
2589| 92:  volumeSupportTolerancePct: number;
2590| 93:  sessionPriceTolerancePct: number;
2591| 94:  sessionVolumeTolerancePct: number;
2592| 104:  priceTolerancePct: 8,
2593| 105:  volumeSupportTolerancePct: 45,
2594| 106:  sessionPriceTolerancePct: 0.1,
2595| 107:  sessionVolumeTolerancePct: 0.5,
2596| 119:export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
2597| 284:    'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct', 'sessionVolumeTolerancePct',
2598|       return `${entry.exDate}: D=${decimalToString(total)}, multiplier=${decimalToString(multiplier)}`;
2599|     });
2600|     supportingEvidence.push({
2601|       formulaId: 'DIST.INTERVAL_JOINT',
2602|       observed: perEvent.join('; '),
2603|       rowRefs: [...clusterActions.map(rowRef), ...evidenceRefs],
2604|       explanation:
2605|         `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
2606|         + 'multipliers are multiplied together and compared once with the single observed '
2607|         + 'multiplier; the interval is never counted twice.',
2608|     });
2609|   }
2610|   for (const interpretation of interpretations) {
2611|     if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
2612|     supportingEvidence.push({
2613|       formulaId: 'DIST.MULTIPLIER_MATCH',
2614|       observed: decimalToString(mDistribution!),
2615|       expected: decimalToString(interpretation.theoreticalMultiplier),
2616|       rowRefs: evidenceRefs,
2617|       explanation:
2618|         `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
2619|         + (joint
2620|           ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
2621|           : `interpretation (1 - D/P_prev with D = ${decimalToString(interpretation.distributionAmount)}).`),
2622|     });
2623|   }
2624| tests/unit/audit.test.ts:198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
2625| tests/unit/export-render.test.ts:225:  it('is deterministic: the same report renders byte-identically twice', async () => {
2626| tests/unit/oracle-parity.test.ts:45:  it('is deterministic: repeated oracle runs are byte-identical', () => {
2627| tests/unit/split-hypothesis.test.ts:70:  it('chooses the jump candidate from the window median, in line with the oracle (R-18)', () => {
2628| 
2629| codex
2630| 已核对八个 fixture 的状态断言。区间联合检查里有一处会影响结论的差异，理论金额按整个区间计算，被删行却只传给单个日期。我会继续核对累计链、文件身份和 oracle 的边界行为。
2631| exec
2632| /bin/bash -lc "sed -n '119,136p' src/core/types.ts; sed -n '133,146p' src/io/export.ts; sed -n '35,42p;98,108p' src/worker/audit.worker.ts; sed -n '47,75p' src/ui/ImportWizard.tsx; sed -n '504,535p' src/core/split-audit.ts; sed -n '57,71p;96,139p;186,198p;290,308p' oracle/reference_math.py; sed -n '55,73p' src/core/audit.ts; grep -nE 'it\\(|test\\(' tests/unit/split-audit.test.ts|grep '"'^1[67]'"'; grep -n 'TIMESTAMP_PARTS' src/core/session-audit.ts; grep -nEi 'split|1250' scripts/gen-perf-data.mjs; grep -nE 'R-09|R-18|R-21|R-25|R-26|R-14' 05_code_review/REVIEW_REPORT.md; grep -nE 'actionType|cashAmount' src/io/csv.ts; sed -n '112,138p' src/core/distribution-audit.ts; grep -n 'modulePreload' vite.config.ts; grep -n '1000' tests/unit/audit.test.ts" in /home/hatch/workspace/p048-establishment-r2
2633|  succeeded in 0ms:
2634| export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
2635|   { num: 2n, den: 1n },
2636|   { num: 3n, den: 1n },
2637|   { num: 4n, den: 1n },
2638|   { num: 5n, den: 1n },
2639|   { num: 10n, den: 1n },
2640|   { num: 20n, den: 1n },
2641|   { num: 1n, den: 2n },
2642|   { num: 1n, den: 3n },
2643|   { num: 1n, den: 4n },
2644|   { num: 1n, den: 5n },
2645|   { num: 1n, den: 10n },
2646|   { num: 1n, den: 20n },
2647| ];
2648| 
2649| export const REPORT_SCHEMA_VERSION = 'actionaudit.report/v1';
2650| 
2651| // RowRef refines Book §7.2's number[] to retain the source file identity alongside each physical row.
2652| 
2653| /**
2654|  * Spreadsheet formula-injection guard (OWASP, hardened by S-01): after
2655|  * stripping any whitespace / zero-width / control-character prefix, a
2656|  * value whose first remaining character is one of `= + - @ | %` is
2657|  * prefixed with a single quote so spreadsheet apps treat it as text,
2658|  * never a formula. The guard does not rely on the CSV parser's trim:
2659|  * control-prefixed symbols survive parsing and must still be guarded.
2660|  */
2661| function guardFormulaLead(text: string): string {
2662|   if (text.length === 0) return text;
2663|   const stripped = text.replace(GUARD_PREFIX_PATTERN, '');
2664|   const first = stripped[0];
2665|   if (first !== undefined && FORMULA_LEAD_CHARS.has(first)) {
2666|   cancelledRequestIds.delete(requestId);
2667|   post({ type: 'ERROR', requestId, code: 'CANCELLED', message: 'The audit was cancelled.' });
2668| }
2669| 
2670| function findFile(files: readonly WorkerFilePayload[], role: WorkerFilePayload['role']): WorkerFilePayload | undefined {
2671|   return files.find((file) => file.role === role);
2672| }
2673| 
2674|   const { requestId, files, mappings, defaultSymbol, config } = request;
2675|   const progress = (percent: number, stage: string) => post({ type: 'PROGRESS', requestId, percent, stage });
2676|   const isCancelled = () => cancelledRequestIds.has(requestId);
2677| 
2678|   if (isCancelled()) return postCancelled(requestId, post);
2679| 
2680|   const pricesFile = findFile(files, 'prices');
2681|   if (!pricesFile) {
2682|     post({
2683|       type: 'ERROR',
2684|       requestId,
2685|  * header record (R-23) so quoted commas/newlines in headers preview
2686|  * exactly as they will parse.
2687|  */
2688| export function previewHeaders(text: string): string[] {
2689|   return parseHeaderRecord(text);
2690| }
2691| 
2692| export function suggestMapping(role: FileRole, headers: readonly string[]): Record<string, string> {
2693|   const mapping: Record<string, string> = {};
2694|   for (const field of ROLE_FIELDS[role]) {
2695|     const match = headers.find((header) => normalizeHeader(header) === field);
2696|     if (match !== undefined) mapping[field] = match;
2697|   }
2698|   return mapping;
2699| }
2700| 
2701| export async function slotFromFile(role: FileRole, file: File): Promise<ImportedSlot> {
2702|   const headers = previewHeaders(await file.text());
2703|   return { file, headers, mapping: suggestMapping(role, headers) };
2704| }
2705| 
2706| export function missingRequiredFields(
2707|   role: FileRole,
2708|   slot: ImportedSlot | undefined,
2709|   defaultSymbol: string,
2710| ): string[] {
2711|   if (!slot) return role === 'prices' ? ['prices file'] : [];
2712|   // '' is the explicit "do not read this column" sentinel (R-22); it
2713|   // counts as unmapped for required fields, exactly like an absent key.
2714|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
2715|   if (priceRatio === undefined) return undefined;
2716| 
2717|   const windowCandidate = selectSplitCandidate(priceRatio);
2718|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
2719|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
2720|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
2721|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
2722|     : undefined;
2723|   const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
2724|   const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
2725| 
2726|   const check = checkSplitWindow({ pre, post }, record, config);
2727|   return {
2728|     symbol: current.symbol,
2729|     eventDate: record.exDate,
2730|     declaredExDate: record.exDate,
2731|     firstObservedDate: current.date,
2732|     fromDate: previous.date,
2733|     candidate: check.factor,
2734|     windowCandidate,
2735|     singleDayRatio: anchor.singleDayRatio,
2736|     singleDayRatios: [anchor.singleDayRatio],
2737|     priceRatio,
2738|     volumeRatio,
2739|     volumeSupport,
2740|     hasActionRecord: true,
2741|     actionRef: check.actionRef,
2742|     preRowRefs: pre.map(rowRef),
2743|     postRowRefs: post.map(rowRef),
2744|     conclusion: check.conclusion,
2745|     supportingEvidence: check.supportingEvidence,
2746| def price_windows(rows, date, prev_ex_date=None, next_ex_date=None):
2747|     # R-01/R-18: windows are isolated by neighbouring split ex-dates of
2748|     # the same symbol, mirroring the TypeScript sortedPriceWindows bounds.
2749|     before = [
2750|         row for row in rows
2751|         if row["date"] < date and (prev_ex_date is None or row["date"] >= prev_ex_date)
2752|     ][-WINDOW_SIZE:]
2753|     after = [
2754|         row for row in rows
2755|         if row["date"] >= date and (next_ex_date is None or row["date"] < next_ex_date)
2756|     ][:WINDOW_SIZE]
2757|     return before, after
2758| 
2759| 
2760| def median_volume(rows):
2761|     cumulative_price = cumulative_volume = ONE
2762|     # R-18: cumulative factors accumulate per symbol; the top-level pair
2763|     # stays the product over all splits for single-symbol compatibility.
2764|     cumulative_by_symbol = {}
2765|     split_actions = [
2766|         action for action in actions
2767|         if action["action_type"] in SPLIT_TYPES
2768|         and action.get("split_num") and action.get("split_den")
2769|     ]
2770|     ex_dates_by_symbol = {}
2771|     for action in split_actions:
2772|         ex_dates_by_symbol.setdefault(action["symbol"], []).append(action["ex_date"])
2773|     windows = []
2774|     position_by_symbol = {}
2775|     for action in split_actions:
2776|         ex_date = action["ex_date"]
2777|         symbol = action["symbol"]
2778|         num = Decimal(action["split_num"])
2779|         den = Decimal(action["split_den"])
2780|         ratio = num / den
2781|         price_factor = ONE / ratio
2782|         cumulative_price *= price_factor
2783|         cumulative_volume *= ratio
2784|         symbol_cumulative = cumulative_by_symbol.setdefault(
2785|             symbol, {"price": ONE, "volume": ONE},
2786|         )
2787|         symbol_cumulative["price"] *= price_factor
2788|         symbol_cumulative["volume"] *= ratio
2789|         siblings = ex_dates_by_symbol[symbol]
2790|         position = position_by_symbol.get(symbol, 0)
2791|         position_by_symbol[symbol] = position + 1
2792|         prev_ex_date = siblings[position - 1] if position > 0 else None
2793|         next_ex_date = siblings[position + 1] if position + 1 < len(siblings) else None
2794|         windows.append(split_window(
2795|             prices_by_symbol.get(symbol, []), ex_date, ratio, prev_ex_date, next_ex_date,
2796|         ))
2797|         splits.append({
2798|             "exDate": ex_date,
2799|             "num": decimal_text(num),
2800|             "den": decimal_text(den),
2801|             "ratio": decimal_text(ratio),
2802|             "priceFactor": decimal_text(price_factor),
2803|             "volumeFactor": decimal_text(ratio),
2804|         })
2805| def kind_amount(kind, totals):
2806|     ordinary = totals.get("cash_dividend", ZERO)
2807|     capital_gain = totals.get("capital_gain_distribution", ZERO)
2808|     unknown = totals.get("unknown_cash_distribution", ZERO)
2809|     if kind == "ordinary":
2810|         return ordinary
2811|     if kind == "total":
2812|         return ordinary + capital_gain
2813|     if kind == "double_count":
2814|         return ordinary + 2 * capital_gain
2815|     return ordinary + capital_gain + unknown
2816| 
2817| 
2818| 
2819|         def text_or_none(value):
2820|             return decimal_text(value) if value is not None else None
2821| 
2822|         distributions.append({
2823|             "exDate": events[0][0],
2824|             "exDates": [ex_date for ex_date, _ in events],
2825|             "prevClose": decimal_text(prev_close),
2826|             "fPrev": decimal_text(f_prev),
2827|             "fEx": decimal_text(f_ex),
2828|             "mObserved": decimal_text(observed),
2829|             "splitFactorProduct": decimal_text(split_product) if has_split else None,
2830|             "mDistribution": decimal_text(m_distribution),
2831|             "ordinaryAmount": decimal_text(ordinary),
2832|             "capitalGainAmount": decimal_text(capital_gain),
2833|             "returnOfCapitalAmount": decimal_text(return_of_capital),
2834|             "unknownAmount": decimal_text(unknown),
2835|             "mOrdinary": text_or_none(theoretical["ordinary"]),
2836|             "mTotal": text_or_none(theoretical["total"]),
2837|  * Deterministic finding order: category (SPLIT, DISTRIBUTION, SESSION,
2838|  * VALIDATION), then symbol, event date, and the first supporting row
2839|  * reference; code and hypothesis break any remaining tie so identical
2840|  * inputs always serialize byte-identically.
2841|  */
2842| function compareDrafts(a: FindingDraft, b: FindingDraft): number {
2843|   const aRef = firstRowRef(a);
2844|   const bRef = firstRowRef(b);
2845|   return CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category]
2846|     || compareText(a.symbol ?? '', b.symbol ?? '')
2847|     || compareText(a.eventDate ?? '', b.eventDate ?? '')
2848|     || compareText(aRef.file, bRef.file)
2849|     || aRef.row - bRef.row
2850|     || compareText(a.code ?? '', b.code ?? '')
2851|     || compareText(a.hypothesis, b.hypothesis);
2852| }
2853| 
2854| function findingId(index: number): string {
2855|   return `F-${String(index + 1).padStart(4, '0')}`;
2856| 161:  it('confirms an inconsistency when the observed ratio matches a different concrete factor (R-07)', () => {
2857| 177:  it('only suspects an anomaly when the deviation matches no concrete factor (R-07)', () => {
2858| 65:const TIMESTAMP_PARTS = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.(\d+))?)?)(Z|[+-]\d{2}:\d{2})$/;
2859| 83:  const match = TIMESTAMP_PARTS.exec(timestamp);
2860| 11:// (parse -> validate -> split/distribution/session scans -> report)
2861| 38:// R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
2862| 39:// doubles) so the perf run must also produce a SPLIT finding; intraday
2863| 40:// bars switch to post-split values the same day, keeping every session
2864| 47:    const postSplit = day >= 1_250;
2865| 49:    const close = postSplit ? 50 : 100;
2866| 50:    const high = postSplit ? 50.5 : 101;
2867| 51:    const low = postSplit ? 49.5 : 99;
2868| 52:    const barVolume = postSplit ? 20000 : 10000;
2869| 17:**核实方法**：协调员逐条阅读了 Astra 26 条发现引用的源码行，并对每条 P0/P1 与多数 P2 编写了最小复现（本地行为测试，断言规格正确行为，失败即复现缺陷）。Astra 自称「实测」的发现均经协调员独立复现确认；静态类发现（R-18、R-19、R-25、R-26）经协调员逐行读码确认；R-20、R-21 的代码路径已确认、真实浏览器时序未验证，标注 UNVERIFIED（时序部分）。协调员另行发现 4 条 Astra 未报告的问题（C-01、C-02、C-03、S-01），均已复现。
2870| 26:| P1 | 12 | R-08 – R-15、R-18、R-19、R-21、R-22 |
2871| 27:| P2 | 9 | R-16、R-17、R-20、R-23、R-25、R-26、C-02、C-03、S-01 |
2872| 51:| 4 | UNKNOWN 变 CONSISTENT | 显式未知语义处理正确；过滤丢弃与部分口径未传递导致错误升级 | R-04、R-05、R-08、R-09、R-14、R-22 |
2873| 54:| 7 | 外部网络或持久化 | 产品源码无外联/持久化发现；验收证明范围不足 | R-26 |
2874| 58:重点 7 覆盖说明：Astra 静态检索 + 协调员复核（`grep` 全仓 fetch/XHR/WebSocket/storage/cookie/dangerouslySetInnerHTML 均无产品代码命中；`index.html` 无外部资源；`vite.config.ts` 无远程配置；PapaParse 仅以本地文本调用、未启用下载模式）。T012 的 Playwright 网络拦截测试（`tests/privacy/network.spec.ts`）为运行时证据；其证明范围缺口见 R-26。
2875| 151:### 4.9 R-09 分配检查不考虑未知价格口径
2876| 198:### 4.14 R-14 验证错误统一映射为确定性矛盾，混淆输入不足和公式违反
2877| 231:### 4.18 R-18 分配累计和跳变 oracle 存在独立性及一致性覆盖缺口
2878| 255:### 4.21 R-21 导入界面异步读取可能覆盖已选择的其他文件
2879| 286:### 4.25 R-25 性能验收没有证明 250,000 条 intraday 均进入审计
2880| 293:### 4.26 R-26 隐私验收的证明范围小于项目书要求
2881| 344:- **隐私静态面**：产品源码无 fetch/XHR/WebSocket/EventSource/sendBeacon/localStorage/sessionStorage/IndexedDB/Cache/cookie 调用，无远程字体/CDN/分析 SDK（证明范围缺口见 R-26）。
2882| 351:3. **P1 传递与追溯**：R-08/R-09 口径传递、R-11 文件身份唯一、R-12/R-13 证据引用补全、R-14 验证状态分级、R-15 exDate 保留、R-22 显式不映射、R-21 导入竞态。
2883| 352:4. **门禁补强**：R-18 oracle 按 symbol 独立重算（含累计分配、窗口统计量对齐）、R-19 fixture 全报告断言（错误确认计数为 0）、R-25 性能证明改断言 manifest 行数、R-26 隐私针集与运行时覆盖补全。
2884| 368:| `evidence/review/repro-r02-r03-r05-r06-distributions.test.ts` | R-02、R-03、R-05、R-06、R-09、R-16 |
2885| 372:| `evidence/review/repro-r11-r12-r14-traceability.test.ts` | R-11、R-12、R-14 |
2886| 382:未验证事项（如实记录）：真实浏览器生产构建的网络/持久化运行时行为（T012 已有 Playwright 证据，本轮未重跑 e2e）；R-20/R-21 的浏览器真实时序；50k/250k 浏览器端性能实测；第三方依赖逐行审阅（仅静态检索网络/存储 API）；不同浏览器引擎对亚毫秒时间戳的行为一致性。
2887| 447:    const actionType = rawValue(cells, 'action_type')?.toLowerCase();
2888| 455:      ...(actionType !== undefined ? { actionType } : {}),
2889| 623:    const actionType = record.label('action_type', ACTION_TYPES);
2890| 624:    const cashAmount = record.decimal('cash_amount');
2891| 627:    if (!symbol || !exDate || !actionType) return;
2892| 629:      symbol, exDate, actionType, cashAmount, splitNum, splitDen,
2893| }
2894| 
2895| function groupCashActions(actions: readonly CorporateAction[]): DistributionGroup[] {
2896|   const groups = new Map<string, DistributionGroup>();
2897|   for (const action of actions) {
2898|     if (!CASH_ACTION_TYPES.has(action.actionType)) continue;
2899|     const key = `${action.symbol}\u0000${action.exDate}`;
2900|     const group = groups.get(key) ?? { symbol: action.symbol, exDate: action.exDate, actions: [] };
2901|     group.actions.push(action);
2902|     groups.set(key, group);
2903|   }
2904|   return [...groups.values()].sort((a, b) =>
2905|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
2906| }
2907| 
2908| function amountOf(actions: readonly CorporateAction[], actionType: string): Decimal {
2909|   return sumDecimals(
2910|     actions
2911|       .filter((action) => action.actionType === actionType)
2912|       .map((action) => action.cashAmount ?? new Decimal(0)),
2913|   );
2914| }
2915| 
2916| interface EventAmounts {
2917|   ordinary: Decimal;
2918|   capitalGain: Decimal;
2919|   unknown: Decimal;
2920| 11:  build: { modulePreload: { polyfill: false } },
2921| 163:      'SYNTH,2026-03-04,100,100,100,100,100,1000000,USD',
2922| 164:      'SYNTH,2026-03-05,100,100,100,100,100,1000000,USD',
2923| 165:      'SYNTH,2026-03-06,100,100,100,100,100,1000000,USD',
2924| 166:      'SYNTH,2026-03-09,100,100,100,100,100,1000000,USD',
2925| 167:      'SYNTH,2026-03-10,100,100,100,100,100,1000000,USD',
2926| 168:      'SYNTH,2026-03-11,100,100,100,100,100,1000000,USD',
2927| 
2928| exec
2929| /bin/bash -lc "sed -n '151,158p;231,237p;255,261p;286,292p' 05_code_review/REVIEW_REPORT.md; sed -n '461,484p;620,650p' src/io/csv.ts; sed -n '224,247p;428,449p;470,477p' src/core/distribution-audit.ts; sed -n '47,68p;148,162p' src/worker/audit.worker.ts; grep -n 'GUARD_PREFIX\\|FORMULA_LEAD' src/io/export.ts; grep -nE '1_000|1000 pertur' tests/unit/*test.ts |grep -iE 'worker|perturb|seed'; grep -n 'defaultSymbol' src/ui/App.tsx; sed -n '75,94p' oracle/reference_math.py; sed -n '72,85p' src/core/split-audit.ts; grep -n 'INVALID\\|MISSING\\|code:' src/core/*.ts|grep -vE 'evidence|validate|types'|head -25" in /home/hatch/workspace/p048-establishment-r2
2930|  succeeded in 0ms:
2931| ### 4.9 R-09 分配检查不考虑未知价格口径
2932| 
2933| - **严重度**：P1｜**状态**：CONFIRMED
2934| - **位置**：`src/core/distribution-audit.ts:175-241`、`:270-293`、`:401-432`
2935| - **问题**：`D/P_prev` 计算不检查价格口径声明；Adj Close 与 Dividends 语义已知即可无条件 `CONSISTENT`。价格口径（拆股调整与否）影响 P_prev 与每股金额的同口径性。
2936| - **触发**：AA-04 型输入，`priceBasis=UNKNOWN`、其余已声明 → `DISTRIBUTION CONSISTENT`。
2937| - **期望**（§6.3、§6.5、计划 §0.5）：未知价格口径下保留条件性算术结果，不作无条件一致判定。
2938| - **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`。
2939| ### 4.18 R-18 分配累计和跳变 oracle 存在独立性及一致性覆盖缺口
2940| 
2941| - **严重度**：P1｜**状态**：CONFIRMED（静态逐行确认）
2942| - **位置**：`oracle/reference_math.py:86-113`、`:116-141`、`:145-195`；`src/core/split-audit.ts:330-337`；`tests/unit/distribution-audit.test.ts:335-375`；`tests/unit/oracle-parity.test.ts:33-39`
2943| - **问题**：① oracle 累计拆股因子跨全部 symbol 共用（两 symbol 各一拆股时累计量因子得 6）；② 只计算第一笔拆股窗口；③ 跳变候选用单日比例 + `math.log(float)`，TS 用 Decimal 窗口中位数，统计量不同；④ oracle 不计算累计分配乘数，单测以 TS Decimal 连乘 oracle 单笔结果代替独立重算。
2944| - **期望**（§6.1–§6.3、§11；计划 §6.2：对拆股因子、分配乘数、session 聚合独立计算）：oracle 按相同数学定义、按 symbol 独立重算。
2945| - **影响**：R-03 类区间复用错误无法被 oracle 对照排除。
2946| ### 4.21 R-21 导入界面异步读取可能覆盖已选择的其他文件
2947| 
2948| - **严重度**：P1｜**状态**：代码路径 CONFIRMED，浏览器时序 UNVERIFIED
2949| - **位置**：`src/ui/ImportWizard.tsx:59-62`、`:86-90`；`src/ui/App.tsx:86-90`；`tests/privacy/perf.spec.ts:43-50`
2950| - **问题**：`handleFile` 在 `await slotFromFile` 后以渲染期 `slots` 快照整体写回；两次导入在首个 `file.text()` 完成前启动时，后完成者覆盖先完成者的角色槽位。`importReady` 不检查其他文件是否仍在加载，可选 intraday 可被静默丢失后直接审计。perf 测试注释已记录同类时序问题并以等待规避。
2951| - **期望**（§7.4、§11）：实际审计输入与 manifest 须对应用户选择的文件集合。
2952| - **修复方向**：函数式状态更新（基于最新 slots 合并单角色），并以加载中状态禁用继续/运行。
2953| ### 4.25 R-25 性能验收没有证明 250,000 条 intraday 均进入审计
2954| 
2955| - **严重度**：P2｜**状态**：CONFIRMED（静态确认）
2956| - **位置**：`tests/privacy/perf.spec.ts:41-61`、`:94-108`；`src/core/session-audit.ts:301-330`（每组一个 check）
2957| - **问题**：以 `2500 findings` 作为 250k 行参与计算的证明，但 finding 数由 symbol+日期分组数决定：2500 日各 1 条与各 100 条均得 2500。测试未断言 manifest `rowCount` 或验证丢弃数。`error-box` 为空不能排除报告内过滤。
2958| - **说明**：不质疑 min-of-3 口径，不表示实际性能违反阈值；仅证明力不足。
2959| 
2960|     const cells = data[index] ?? [];
2961|     const quoteError = quoteErrors.get(index);
2962|     if (quoteError === undefined && isBlank(cells)) continue;
2963|     const record = new CsvRecord(cells, columns, result.issues, fileName, sourceRow, options.defaultSymbol);
2964|     if (quoteError !== undefined) {
2965|       record.error('INVALID_CSV', quoteError);
2966|       noteDropped(cells, sourceRow, 'INVALID_CSV');
2967|       continue;
2968|     }
2969|     if (cells.length !== header.length) {
2970|       record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
2971|       noteDropped(cells, sourceRow, 'RAGGED_ROW');
2972|       continue;
2973|     }
2974|     const issueCount = result.issues.length;
2975|     const row = readRow(record);
2976|     if (row !== undefined && result.issues.length === issueCount) {
2977|       result.rows.push(row);
2978|     } else {
2979|       noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
2980|     }
2981|   }
2982|   return result;
2983| }
2984|   return parseCsv(text, fileName, ACTION_SCHEMA, options, (record) => {
2985|     const symbol = record.symbol();
2986|     const exDate = record.date('ex_date');
2987|     const actionType = record.label('action_type', ACTION_TYPES);
2988|     const cashAmount = record.decimal('cash_amount');
2989|     const splitNum = record.integer('split_num');
2990|     const splitDen = record.integer('split_den');
2991|     if (!symbol || !exDate || !actionType) return;
2992|     return {
2993|       symbol, exDate, actionType, cashAmount, splitNum, splitDen,
2994|       currency: record.optional('currency'), sourceRef: record.optional('source_ref'),
2995|       sourceFile: record.sourceFile, sourceRow: record.sourceRow,
2996|     };
2997|   });
2998| }
2999| 
3000| export function parseIntradayCsv(text: string, fileName: string, options: SymbolOptions<IntradayField> = {}): FileParseResult<IntradayBar> {
3001|   return parseCsv(text, fileName, INTRADAY_SCHEMA, options, (record) => {
3002|     const symbol = record.symbol();
3003|     const sessionDate = record.date('session_date');
3004|     const timestamp = record.timestamp();
3005|     const session = record.label('session', SESSION_LABELS);
3006|     const ohlcv = record.ohlcv();
3007|     if (!symbol || !sessionDate || !timestamp || !session || !ohlcv) return;
3008|     return {
3009|       ...ohlcv, symbol, sessionDate, timestamp, session,
3010|       sourceFile: record.sourceFile, sourceRow: record.sourceRow,
3011|     };
3012|   });
3013| }
3014| 
3015|   hasUnknownDistribution: boolean,
3016|   returnOfCapitalAmount: Decimal,
3017|   capitalGainAmount: Decimal,
3018|   interpretations: readonly DistributionInterpretation[],
3019|   config: AuditConfig,
3020|   ordinaryNegative = false,
3021| ): ConclusionOutcome {
3022|   const byKind = (kind: DistributionInterpretationKind) =>
3023|     interpretations.find((item) => item.kind === kind)!;
3024| 
3025|   if (!computable) return { conclusion: 'INDETERMINATE' };
3026| 
3027|   if (ordinaryNegative) {
3028|     return {
3029|       conclusion: 'INDETERMINATE',
3030|       conditionalNote:
3031|         'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
3032|         + 'the capital-gain total, so the derived ordinary amount would be negative: the records '
3033|         + 'contradict the declared field semantics and the distribution cannot be judged.',
3034|     };
3035|   }
3036| 
3037|   if (config.adjCloseSemantics === 'UNKNOWN') {
3038|     return {
3039|   const priceRefs: RowRef[] = [];
3040|   if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
3041|   if (exRow !== undefined) priceRefs.push(rowRef(exRow));
3042|   const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
3043| 
3044|   const supportingEvidence: EvidenceItem[] = [{
3045|     formulaId: 'DIST.ACTION_RECORD',
3046|     observed:
3047|       `cashDividend=${decimalToString(cashDividendAmount)}, `
3048|       + `ordinary=${decimalToString(ordinaryAmount)}, `
3049|       + `capitalGain=${decimalToString(capitalGainAmount)}, `
3050|       + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
3051|       + `unknown=${decimalToString(unknownAmount)}`,
3052|     rowRefs: actionRefs,
3053|     explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
3054|       ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
3055|         + 'The cash_dividend records transcribe a Dividends field that already includes capital '
3056|         + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
3057|       : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`,
3058|   }];
3059|   if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
3060|     supportingEvidence.push({
3061|   if (joint && prevClose !== undefined && !prevClose.isZero()) {
3062|     const perEvent = cluster.groups.map((entry, index) => {
3063|       const amounts = clusterEvents[index]!;
3064|       const total = kindAmount('TOTAL', amounts);
3065|       const multiplier = new Decimal(1).minus(total.div(prevClose));
3066|       return `${entry.exDate}: D=${decimalToString(total)}, multiplier=${decimalToString(multiplier)}`;
3067|     });
3068|     supportingEvidence.push({
3069|  */
3070| function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
3071|   parsed: readonly T[],
3072|   validated: { rows: T[]; issues: ValidationIssue[] },
3073|   identity: (row: T) => Partial<DroppedRow>,
3074| ): DroppedRow[] {
3075|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
3076|   const dropped: DroppedRow[] = [];
3077|   for (const row of parsed) {
3078|     if (kept.has(row.sourceRow)) continue;
3079|     const issue = validated.issues.find(
3080|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
3081|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
3082|     dropped.push({
3083|       file: row.sourceFile,
3084|       row: row.sourceRow,
3085|       code: issue?.code ?? 'VALIDATION_DROPPED',
3086|       symbol: row.symbol,
3087|       ...identity(row),
3088|     });
3089|   }
3090|   return dropped;
3091|   if (isCancelled()) return postCancelled(requestId, post);
3092| 
3093|   progress(55, 'Validating inputs');
3094|   const pricesValidated = validatePriceRows(pricesParsed.rows);
3095|   const actionsValidated = validateActions(actionsParsed.rows);
3096|   const intradayValidated = validateIntradayRows(intradayParsed.rows);
3097|   const issues: ValidationIssue[] = [
3098|     ...pricesParsed.issues, ...pricesValidated.issues,
3099|     ...actionsParsed.issues, ...actionsValidated.issues,
3100|     ...intradayParsed.issues, ...intradayValidated.issues,
3101|   ];
3102|   if (isCancelled()) return postCancelled(requestId, post);
3103| 
3104|   progress(70, 'Building input manifest');
3105|   const manifest = [
3106| 128:const FORMULA_LEAD_CHARS = new Set(['=', '+', '-', '@', '|', '%']);
3107| 132:const GUARD_PREFIX_PATTERN = /^[\s\u200B\u200C\u200D\uFEFF\u0000-\u001F\u007F]+/u;
3108| 144:  const stripped = text.replace(GUARD_PREFIX_PATTERN, '');
3109| 146:  if (first !== undefined && FORMULA_LEAD_CHARS.has(first)) {
3110| 41:  const [defaultSymbol, setDefaultSymbol] = useState('');
3111| 104:      && FILE_ROLES.every((role) => missingRequiredFields(role, slots[role], defaultSymbol).length === 0),
3112| 105:    [slots, defaultSymbol],
3113| 140:    const snapshotDefaultSymbol = defaultSymbol;
3114| 166:      defaultSymbol: snapshotDefaultSymbol.trim() === '' ? undefined : snapshotDefaultSymbol.trim(),
3115| 173:  }, [slots, defaultSymbol, config, createWorker]);
3116| 230:            defaultSymbol={defaultSymbol}
3117| def split_window(rows, ex_date, ratio, prev_ex_date=None, next_ex_date=None):
3118|     before, after = price_windows(rows, ex_date, prev_ex_date, next_ex_date)
3119|     pre_close = median(row["close"] for row in before)
3120|     post_close = median(row["close"] for row in after)
3121|     pre_volume = median_volume(before)
3122|     post_volume = median_volume(after)
3123|     return {
3124|         "exDate": ex_date,
3125|         "preMedianClose": decimal_text(pre_close),
3126|         "postMedianClose": decimal_text(post_close),
3127|         "priceRatio": decimal_text(pre_close / post_close),
3128|         "preMedianVolume": decimal_text(pre_volume),
3129|         "postMedianVolume": decimal_text(post_volume),
3130|         "volumeRatio": decimal_text(post_volume / pre_volume),
3131|         "expectedPostCloseUnadjusted": decimal_text(pre_close / ratio),
3132|         "hasSplitRecord": True,
3133|     }
3134| 
3135| 
3136| def describe_splits(actions, prices_by_symbol):
3137|   // from another split's segment never enter this event's medians, so two
3138|   // correct adjacent splits cannot contaminate each other.
3139|   const start = firstIndexOnOrAfter(rows, exDate);
3140|   const preFloor = bounds.prevExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.prevExDate) : 0;
3141|   const postCeiling = bounds.nextExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.nextExDate) : rows.length;
3142|   return {
3143|     pre: rows.slice(Math.max(preFloor, start - SPLIT_WINDOW_SIZE), start),
3144|     post: rows.slice(start, Math.min(postCeiling, start + SPLIT_WINDOW_SIZE)),
3145|   };
3146| }
3147| 
3148| export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
3149|   return sortedPriceWindows([...rows].sort(comparePriceRows), exDate);
3150| }
3151| src/core/distribution-audit.ts:307:    return { conclusion: 'CONFIRMED_INCONSISTENCY', code: 'CAPITAL_GAIN_DOUBLE_COUNT' };
3152| src/core/distribution-audit.ts:310:    return { conclusion: 'CONFIRMED_INCONSISTENCY', code: 'CAPITAL_GAIN_NOT_ADJUSTED' };
3153| src/core/session-audit.ts:209:  let code: string | undefined;
3154| src/core/split-audit.ts:381:export type VolumeSupport = 'SUPPORTS' | 'CONTRADICTS' | 'MISSING' | 'UNDECLARED_BASIS';
3155| src/core/split-audit.ts:424:  if (volumeRatio === undefined) return 'MISSING';
3156| src/core/split-audit.ts:647:  } else if (volumeSupport === 'MISSING') {
3157| src/core/split-audit.ts:677:    conclusion: volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
3158| 
3159| exec
3160| /bin/bash -lc "sed -n '51,74p;255,288p' src/core/evidence.ts; grep -n 'rowRefs\\|row_refs' src/core/types.ts; sed -n '49,56p' oracle/reference_math.py; sed -n '328,342p' src/core/distribution-audit.ts; grep -nE '1000|1_000' tests/unit/*test.ts|grep 'it(' |head; grep -n 'bound\\|candidate' tests/unit/split-hypothesis.test.ts|head; sed -n '120,128p' tests/privacy/perf.spec.ts; sed -n '15,28p' scripts/verify-privacy.mjs; sed -n '128,142p;180,206p' src/ui/App.tsx" in /home/hatch/workspace/p048-establishment-r2
3161|  succeeded in 0ms:
3162| function copyEvidence(items: readonly EvidenceItem[]): EvidenceItem[] {
3163|   return items.map((item) => ({ ...item, rowRefs: item.rowRefs.map((ref) => ({ ...ref })) }));
3164| }
3165| 
3166| /**
3167|  * Guarantees the frozen report shape without fabricating evidence: items
3168|  * missing row references inherit the finding's own anchor refs (taken from
3169|  * the underlying check), and an empty array gains an explicit scan entry.
3170|  */
3171| function ensureEvidence(
3172|   items: readonly EvidenceItem[],
3173|   fallbackRefs: readonly RowRef[],
3174|   scanFormulaId: string,
3175|   scanExplanation: string,
3176| ): EvidenceItem[] {
3177|   const copied = copyEvidence(items).map((item) =>
3178|     item.rowRefs.length > 0 ? item : { ...item, rowRefs: fallbackRefs.map((ref) => ({ ...ref })) },
3179|   );
3180|   if (copied.length === 0) {
3181|     copied.push({
3182|       formulaId: scanFormulaId,
3183|       observed: 'none',
3184|       rowRefs: fallbackRefs.map((ref) => ({ ...ref })),
3185|       explanation: scanExplanation,
3186|   return (
3187|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
3188|     + `(ordinary ${decimalToString(check.ordinaryAmount)}, `
3189|     + `capital gain ${decimalToString(check.capitalGainAmount)}).${joint}${note}`
3190|   );
3191| }
3192| 
3193| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
3194|   return checks.map((check) => ({
3195|     category: 'DISTRIBUTION' as const,
3196|     code: check.code,
3197|     status: check.conclusion,
3198|     severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
3199|     symbol: check.symbol,
3200|     eventDate: check.exDate,
3201|     hypothesis: distributionHypothesisText(check),
3202|     supportingEvidence: ensureEvidence(
3203|       check.supportingEvidence, check.actionRefs,
3204|       'DIST.SUPPORTING_EVIDENCE_SCAN', 'The multiplier comparisons yielded no supporting evidence.',
3205|     ),
3206|     counterEvidence: ensureEvidence(
3207|       check.counterEvidence, check.actionRefs,
3208|       'DIST.COUNTER_EVIDENCE_SCAN', 'The available multiplier comparisons yielded no counter-evidence.',
3209|     ),
3210|     alternatives: ensureStrings(
3211|       check.alternatives,
3212|       'The provider Adj Close semantics may differ from the declared semantics.',
3213|     ),
3214|     missingEvidence: ensureStrings(
3215|       check.missingEvidence,
3216|       'The distribution inputs and semantics declarations are complete.',
3217|     ),
3218|   }));
3219| }
3220| 146:  rowRefs: RowRef[];
3221| 340:  const { rowRefs } = value;
3222| 341:  if (!Array.isArray(rowRefs) || rowRefs.length === 0) {
3223| 342:    problems.push(`${path}.rowRefs must be a non-empty array`);
3224| 345:  for (const [index, ref] of rowRefs.entries()) {
3225| 346:    const refPath = `${path}.rowRefs[${index}]`;
3226| def median(values):
3227|     ordered = sorted(values)
3228|     middle = len(ordered) // 2
3229|     if len(ordered) % 2:
3230|         return ordered[middle]
3231|     return (ordered[middle - 1] + ordered[middle]) / 2
3232| 
3233| 
3234|   const { symbol, exDate, actions } = group;
3235|   const actionRefs = actions.map(rowRef);
3236|   const { prevRow, exRow } = cluster;
3237|   const intervalExDates = cluster.groups.map((entry) => entry.exDate);
3238|   const joint = cluster.groups.length > 1;
3239| 
3240|   const cashDividendAmount = amountOf(actions, 'cash_dividend');
3241|   const capitalGainAmount = amountOf(actions, 'capital_gain_distribution');
3242|   const returnOfCapitalAmount = amountOf(actions, 'return_of_capital');
3243|   const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
3244|   const hasUnknownDistribution = actions.some(
3245|     (action) => action.actionType === 'unknown_cash_distribution',
3246|   );
3247| 
3248|   // R-06 semantic merge: cash_dividend records transcribe the source
3249| 43:describe('split candidate selection (T006)', () => {
3250| 44:  it('selects the frozen candidate with the smallest log residual', () => {
3251| 53:  it('breaks exact log-residual ties by frozen candidate order', () => {
3252| 70:  it('chooses the jump candidate from the window median, in line with the oracle (R-18)', () => {
3253| 91:      jump: { priceRatio: string; windowPriceRatio: string; candidateRatio: string };
3254| 94:    expect(oracle.jump.candidateRatio).toBe('3');
3255| 98:    expect(str(hypotheses[0]!.candidate.ratio)).toBe(oracle.jump.candidateRatio);
3256| 111:    expect(str(hypothesis.candidate.ratio)).toBe(jump.candidateRatio);
3257| 147:    expect(str(hypotheses[0]!.candidate.ratio)).toBe('4');
3258| 156:    expect(str(hypotheses[0]!.candidate.ratio)).toBe('0.2');
3259|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
3260|     },
3261|     8_000,
3262|     '250000 intraday rows',
3263|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
3264|   );
3265|   await screenshot(page, 'T012-perf-250000-intraday.png');
3266|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
3267| });
3268| const NEEDLES = [
3269|   { label: 'localStorage', pattern: /\blocalStorage\b/i },
3270|   { label: 'sessionStorage', pattern: /\bsessionStorage\b/i },
3271|   { label: 'indexedDB', pattern: /\bindexedDB\b/i },
3272|   { label: 'sendBeacon', pattern: /\bsendBeacon\b/i },
3273|   { label: 'analytics', pattern: /\banalytics\b/i },
3274|   { label: 'fetch(', pattern: /\bfetch\s*\(/i },
3275|   { label: 'XMLHttpRequest', pattern: /\bXMLHttpRequest\b/i },
3276|   { label: 'WebSocket', pattern: /\bWebSocket\b/i },
3277|   { label: 'EventSource', pattern: /\bEventSource\b/i },
3278|   { label: 'document.cookie', pattern: /\bdocument\.cookie\b/i },
3279|   { label: 'caches', pattern: /\bcaches\b/i },
3280| ];
3281| 
3282| 
3283|   const runAudit = useCallback(async () => {
3284|     // R-20: allocate the generation/requestId and enter the running
3285|     // state synchronously on click, before any file read. A second
3286|     // click (or a cancel) supersedes this generation, and the reads
3287|     // below re-check it before anything is posted to the worker — so
3288|     // the last click's configuration is always the one that runs.
3289|     const generation = ++runGenerationRef.current;
3290|     const requestId = newRequestId();
3291|     currentRequestIdRef.current = requestId;
3292|     const snapshotSlots = slots;
3293|     const snapshotConfig = { ...config };
3294|     const snapshotDefaultSymbol = defaultSymbol;
3295|     setErrorMessage(null);
3296|     setProgress({ percent: 0, stage: 'Reading files' });
3297|     if (worker) {
3298|       const cancel: WorkerRequest = { type: 'CANCEL', requestId: currentRequestIdRef.current };
3299|       worker.postMessage(cancel);
3300|       worker.terminate();
3301|     }
3302|     // Invalidate the requestId so no late message can land, then rebuild.
3303|     currentRequestIdRef.current = '';
3304|     workerRef.current = createWorker();
3305|     setProgress({ percent: 0, stage: '' });
3306|     setStage('profile');
3307|   }, [createWorker]);
3308| 
3309|   const startOver = useCallback(() => {
3310|     runGenerationRef.current += 1;
3311|     currentRequestIdRef.current = '';
3312|     setReport(null);
3313|     setTimeline([]);
3314|     setSelectedFindingId(null);
3315|     setErrorMessage(null);
3316|     setStage('import');
3317|   }, []);
3318| 
3319|   return (
3320|     <main className="app">
3321|       <header className="app-header">
3322|         <h1>ActionAudit</h1>
3323|         <p className="tagline">
3324| 
3325| exec
3326| /bin/bash -lc "sed -n '646,673p' src/core/distribution-audit.ts; sed -n '174,180p' src/ui/App.tsx; grep -nE 'perturb|1,000' tests/unit/*ts|head; sed -n '25,40p' src/core/split-audit.ts; grep -n 'it(' tests/unit/repro-*|wc -l; grep -n 'SPLIT\\|split' src/core/validate.ts|head; grep -nE 'validateAuditReportShape|actionRefs' src/core/{audit,distribution-audit}.ts" in /home/hatch/workspace/p048-establishment-r2
3327|  succeeded in 0ms:
3328|   return {
3329|     symbol,
3330|     exDate,
3331|     actionRefs,
3332|     prevRowRef: prevRow !== undefined ? rowRef(prevRow) : undefined,
3333|     exRowRef: exRow !== undefined ? rowRef(exRow) : undefined,
3334|     prevClose,
3335|     fPrev,
3336|     fEx,
3337|     mObserved,
3338|     mDistribution,
3339|     splitFactorProduct,
3340|     splitActionRefs,
3341|     intervalExDates,
3342|     droppedActionRefs,
3343|     cashDividendAmount,
3344|     ordinaryAmount,
3345|     capitalGainAmount,
3346|     returnOfCapitalAmount,
3347|     unknownAmount,
3348|     hasUnknownDistribution,
3349|     interpretations,
3350|     conclusion,
3351|     code,
3352|     conditionalNote,
3353|     supportingEvidence,
3354|     counterEvidence,
3355|     alternatives: [
3356| 
3357|   const cancelAudit = useCallback(() => {
3358|     // R-20: invalidate the generation first so a run still reading its
3359|     // files can never post after the cancel.
3360|     runGenerationRef.current += 1;
3361|     const worker = workerRef.current;
3362|     if (worker) {
3363| tests/unit/csv-parse.test.ts:100:    const grouped = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,"1,000",98,1000000,USD\n`, 'p.csv');
3364| tests/unit/fixture-helpers.ts:57:// Fixed-seed perturbation sweep generator (Book §11), shared by the
3365| tests/unit/fixture-helpers.ts:73:export function perturbationPriceRows(random: () => number): PriceRow[] {
3366| tests/unit/split-hypothesis.test.ts:13:  perturbationPriceRows,
3367| tests/unit/split-hypothesis.test.ts:234:describe('1000-case perturbation sweep (T006, seed 20261213)', () => {
3368| tests/unit/split-hypothesis.test.ts:240:        all.push(...detectSplitHypotheses(perturbationPriceRows(random), [], UNADJUSTED));
3369| tests/unit/worker.test.ts:8:import { mulberry32, perturbationPriceRows, PERTURBATION_SEED } from './fixture-helpers';
3370| tests/unit/worker.test.ts:134:// R-19: the 1000-case perturbation sweep also runs through the full
3371| tests/unit/worker.test.ts:138:describe('1000-case perturbation sweep through the Worker (R-19, seed 20261213)', () => {
3372| tests/unit/worker.test.ts:143:      const rows = perturbationPriceRows(random);
3373| }
3374| 
3375| export function cumulativeSplitFactors(
3376|   factors: readonly SplitFactor[],
3377| ): { priceFactor: Decimal; volumeFactor: Decimal } {
3378|   let priceFactor = new Decimal(1);
3379|   let volumeFactor = new Decimal(1);
3380|   for (const factor of factors) {
3381|     priceFactor = priceFactor.mul(factor.priceFactor);
3382|     volumeFactor = volumeFactor.mul(factor.volumeFactor);
3383|   }
3384|   return { priceFactor, volumeFactor };
3385| }
3386| 
3387| function compareText(a: string, b: string): number {
3388|   if (a < b) return -1;
3389| 40
3390| 111:    const { actionType, splitNum, splitDen, cashAmount } = row;
3391| 113:    if (actionType === 'stock_split' || actionType === 'reverse_split') {
3392| 114:      if (splitNum === undefined) {
3393| 115:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
3394| 117:      if (splitDen === undefined) {
3395| 118:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
3396| 120:      if (splitNum !== undefined && splitDen !== undefined) {
3397| 121:        const validDirection = actionType === 'stock_split' ? splitNum > splitDen : splitNum < splitDen;
3398| 122:        if (splitNum <= 0n || splitDen <= 0n || !validDirection) {
3399| 123:          issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
3400| src/core/distribution-audit.ts:50:  actionRefs: RowRef[];
3401| src/core/distribution-audit.ts:329:  const actionRefs = actions.map(rowRef);
3402| src/core/distribution-audit.ts:431:  const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
3403| src/core/distribution-audit.ts:441:    rowRefs: actionRefs,
3404| src/core/distribution-audit.ts:505:      rowRefs: actionRefs,
3405| src/core/distribution-audit.ts:520:      rowRefs: actionRefs,
3406| src/core/distribution-audit.ts:589:      rowRefs: actionRefs,
3407| src/core/distribution-audit.ts:649:    actionRefs,
3408| 
3409| codex
3410| # ActionAudit 发布前独立复审报告 · Round 2
3411| 
3412| **审查对象**：`de5d22d`  
3413| **审查方式**：本地只读静态审查  
3414| **发布建议**：**暂不进入 T014 发布冻结。**
3415| 
3416| 本轮发现，上一轮主要修复方向已经落实，但仍存在能够产生错误审计结论的组合输入，以及若干独立验收缺口。
3417| 
3418| 本次没有修改、创建或删除文件，没有访问外部系统，没有执行可能产生缓存、日志或构建产物的测试。以下复现均为合成本地行为测试设计，代码推导结果与实际运行结果严格区分。安全相关部分仅核对既有修复及验收覆盖，未开展新的安全漏洞挖掘。
3419| 
3420| ## 1. Round 1 逐条裁定
3421| 
3422| ### 1.1 汇总
3423| 
3424| | 裁定 | 数量 |
3425| |---|---:|
3426| | FIXED | 24 |
3427| | PARTIALLY_FIXED | 6 |
3428| | NOT_FIXED | 0 |
3429| | 合计 | 30 |
3430| 
3431| 以下测试文件均相对于 `tests/unit/`，另外标注路径的 E2E、privacy 测试除外。测试覆盖表示存在相应回归用例，本轮没有重新执行。
3432| 
3433| 为便于阅读，源码证据采用以下缩写。
3434| 
3435| | 缩写 | 文件 |
3436| |---|---|
3437| | SPL | `src/core/split-audit.ts` |
3438| | DIST | `src/core/distribution-audit.ts` |
3439| | SES | `src/core/session-audit.ts` |
3440| | EVD | `src/core/evidence.ts` |
3441| | VAL | `src/core/validate.ts` |
3442| | CSV | `src/io/csv.ts` |
3443| | EXP | `src/io/export.ts` |
3444| | WRK | `src/worker/audit.worker.ts` |
3445| | ORA | `oracle/reference_math.py` |
3446| | APP | `src/ui/App.tsx` |
3447| | IMP | `src/ui/ImportWizard.tsx` |
3448| 
3449| ### 1.2 R-01–R-10
3450| 
3451| | ID | 裁定 | 证据 | 回归测试文件及用例名 |
3452| |---|---|---|---|
3453| | R-01 | FIXED | SPL:67–80、317–346、468–499、716–742。同 symbol 相邻 exDate 截断事件窗，相邻锚点截断假设窗。 | `repro-r01-r13-r15-splits.test.ts:43` — `two correct consecutive 2:1 splits produce no confirmed inconsistency` |
3454| | R-02 | FIXED | DIST:396–418。筛选 `(prevDate, exRowDate]` 内有效拆股，计算 `mObserved × splitFactorProduct`。 | `repro-r02-r03-r05-r06-distributions.test.ts:45` — `combined split+dividend factor 0.49 is not a confirmed inconsistency` |
3455| | R-03 | FIXED | DIST:165–201、729–792。按 symbol 和前后价格行聚类，理论逐事件连乘，累计逐区间更新。被删行组合问题另见 N-01。 | `repro-r02-r03-r05-r06-distributions.test.ts:68` — `two weekend distributions of 2 are not both consistent on one 0.98 move`；`repro-distribution-weekend.test.ts:36` — `does not confirm inconsistency when the factor reflects both weekend distributions` |
3456| | R-04 | **PARTIALLY_FIXED** | CSV:436–455、514–518、551–562；WRK:179–184；SES:210–215、445–460。正常缺失标签可以降级，但部分无法可靠归属的行仍会被错误定向。见 N-02。 | `repro-r04-r08-r10-r17-sessions.test.ts:47` — `session is not consistent when a same-day bar has no label` |
3457| | R-05 | **PARTIALLY_FIXED** | DIST:373–374、706–727、746–748。支持同日缺失及合成组，未将同区间其他日期的 droppedRows 一并传入；部分归属失败路径亦不完整。见 N-01、N-02、N-03。 | `repro-r02-r03-r05-r06-distributions.test.ts:87` — `distribution stays indeterminate when a same-day amount is missing` |
3458| | R-06 | FIXED | DIST:141–156、235–244、348–367、519–525。INCLUDES 派生普通金额，负值降级，解释基于派生值。 | `repro-r02-r03-r05-r06-distributions.test.ts:116,125` — `correct total-once factor 0.958 is consistent`、`double-counted factor 0.928 is a confirmed double count`；`distribution-audit.test.ts:240` — `AA-05 literal records contradict an INCLUDES_CAPITAL_GAINS declaration (R-06)` |
3459| | R-07 | FIXED | SPL:156–183、254–272。先要求观察值反驳期望，再检查冻结候选及 1.0，普通偏差保持 SUSPECTED。另有候选重叠边界，见 N-08。 | `repro-split-rally.test.ts:39` — `rally inside the post window is not a confirmed inconsistency`；`split-audit.test.ts:161,177` — `confirms an inconsistency when the observed ratio matches a different concrete factor (R-07)`、`only suspects an anomaly when the deviation matches no concrete factor (R-07)` |
3460| | R-08 | FIXED | SES:236–241。任一口径 UNKNOWN 时，一致降 INDETERMINATE，确认降 SUSPECTED。 | `repro-r04-r08-r10-r17-sessions.test.ts:64` — `default UNKNOWN config keeps the session conclusion conditional` |
3461| | R-09 | FIXED | DIST:292–305。TOTAL 匹配分支明确检查 priceBasis。原裁定要求的一致性约束已满足，反向不匹配另见 N-04。 | `repro-r02-r03-r05-r06-distributions.test.ts:137` — `unknown price basis keeps the distribution conclusion conditional` |
3462| | R-10 | FIXED | SES:65、82–104。按实际毫秒、小数剩余六位、sourceRow 排序。 | `repro-r04-r08-r10-r17-sessions.test.ts:80` — `earlier sub-ms bar provides the open`；`oracle-parity.test.ts:119` — `orders sub-millisecond bars by instant in TS and oracle alike (R-10)` |
3463| 
3464| ### 1.3 R-11–R-20
3465| 
3466| | ID | 裁定 | 证据 | 回归测试文件及用例名 |
3467| |---|---|---|---|
3468| | R-11 | **PARTIALLY_FIXED** | WRK:116–127、135–147、163–169；EVD:353–361；`src/ui/Overview.tsx:50–55`。一般重名已解决，但生成的身份与另一原始名称仍可能重复。见 N-05。 | `repro-r11-r12-r14-traceability.test.ts:45` — `every row ref resolves to exactly one manifest hash` |
3469| | R-12 | FIXED | SES:287–307。日线及 unknown 标签分别进入证据。 | `repro-r11-r12-r14-traceability.test.ts:68` — `indeterminate session evidence cites the daily row and the unknown bar` |
3470| | R-13 | FIXED | SPL:129–145、186–217。无期望比值仍保留观察值及窗口引用。 | `repro-r01-r13-r15-splits.test.ts:88` — `observed ratio evidence cites the price rows it was computed from` |
3471| | R-14 | **PARTIALLY_FIXED** | EVD:408–446。ERROR 代码集覆盖完整，但 CSV:539–548 将不可解析整数与确定性数值违反共用 code，导致错误确认。见 N-06。 | `repro-r11-r12-r14-traceability.test.ts:92,110` — `a missing session label alone does not confirm an inconsistency`、`an oversized-file error is indeterminate, not a formula violation` |
3472| | R-15 | FIXED | SPL:515–521；EVD:90–95、156、186；`src/ui/Timeline.tsx:157,251`。声明日期与首次观察日期分离。 | `repro-r01-r13-r15-splits.test.ts:67` — `finding eventDate keeps the declared exDate 2026-03-07` |
3473| | R-16 | FIXED | DIST:759–790。`started` 区分首次初始化与断链，已为 undefined 的累计值不会重启。缺失金额未正确产生断链另见 N-07。 | `repro-r02-r03-r05-r06-distributions.test.ts:153` — `a broken cumulative chain stays uncomputable` |
3474| | R-17 | FIXED | SES:266–286。regular/all 四种结果及不可判断分支分别构造文本。 | `repro-r04-r08-r10-r17-sessions.test.ts:94` — `all-aggregate evidence does not claim regular differs when both match` |
3475| | R-18 | **PARTIALLY_FIXED** | ORA:57–68、94–148、151–183、199–323。已有独立累计及中位数计算，但锚点、缺失区间、字段语义等数学定义尚未完整对齐。见 N-09。 | `split-audit.test.ts:276` — `accumulates split factors per symbol in line with the oracle (R-18)`；`split-hypothesis.test.ts:70` — `chooses the jump candidate from the window median, in line with the oracle (R-18)`；`distribution-audit.test.ts:386` — `accumulates multipliers across ex-dates in line with the oracle` |
3476| | R-19 | FIXED | `tests/unit/audit.test.ts:75–126`。精确多重集、expectedStatus、确认计数和连续 ID 均有断言。 | `audit.test.ts:87` — `%s produces a shape-valid report with the exact expected findings`；`worker.test.ts:138` — `1000-case perturbation sweep through the Worker (R-19, seed 20261213)` |
3477| | R-20 | FIXED | APP:130–154、175–187、192–199。读取前分配代次，取消与重新开始使旧代次失效。 | `tests/e2e/audit-flow.spec.ts:207` — `flow 9: cancel during read, re-run with another profile — last run wins` |
3478| 
3479| ### 1.4 R-21–R-26、S-01、C-01–C-03
3480| 
3481| | ID | 裁定 | 证据 | 回归测试文件及用例名 |
3482| |---|---|---|---|
3483| | R-21 | **PARTIALLY_FIXED** | IMP:102–115、128–137；APP:109–127、239、262。手动导入使用角色序号，但 Demo 另走异步路径，仍可能覆盖较新的选择。见 N-10。 | `tests/e2e/audit-flow.spec.ts:234` — `flow 10: import race — large then small file, manifest keeps both` |
3484| | R-22 | FIXED | CSV:314–324；IMP:73–80、117–126。显式空字符串哨兵贯通 UI 和解析器。 | `repro-r22-r23-r24-input.test.ts:15,26` — `a field the user unmapped contributes no values`、`a required field mapped to the sentinel is a missing-column error` |
3485| | R-23 | FIXED | CSV:123–130；IMP:50–65。预览与正式解析复用记录解析规则。 | `repro-r22-r23-r24-input.test.ts:36` — `preview keeps a quoted comma header as one column` |
3486| | R-24 | FIXED | VAL:60–98。先校验字段，再执行唯一键及币种注册。 | `repro-r22-r23-r24-input.test.ts:48` — `the valid second row for the same symbol+date survives validation` |
3487| | R-25 | FIXED | `tests/privacy/perf.spec.ts:67–73,99–127`；`scripts/gen-perf-data.mjs:38–52`。已落实协调员指定 manifest 精确行数及 SPLIT 存在断言。证明范围见 §3.5。 | `tests/privacy/perf.spec.ts:99,113` — `perf: 50,000 daily rows audit within 5s`、`perf: 250,000 intraday rows audit within 8s` |
3488| | R-26 | FIXED | `scripts/verify-privacy.mjs:15–26`；`tests/privacy/storage.spec.ts:39–51`；`tests/privacy/network.spec.ts:71–95`。已补齐裁定要求的验收项。 | `tests/privacy/storage.spec.ts:17` — `privacy: audit leaves browser storage empty`；`tests/privacy/network.spec.ts:71` — `privacy: exported HTML opened via file:// makes zero network requests` |
3489| | S-01 | FIXED | EXP:128–149、157–163、205。既有前缀防护及字段编码已接入导出路径。 | `repro-export-matrix.test.ts:23` — `guards every whitespace/control-prefixed formula lead`；`repro-export-guard.test.ts:20` — `control: known leads stay guarded` |
3490| | C-01 | FIXED | SPL:542–577、601–610、716–745。按间距合并，组合窗口评分，并记录单日比值证据。 | `repro-hypothesis-duplicates.test.ts:31,39` — `emits one hypothesis for one two-day split-like move`、`emits one hypothesis for two consecutive halvings (100 -> 50 -> 25)` |
3491| | C-02 | FIXED | CSV:81–98、182–228。仅字段起始引号启动引用状态。 | `repro-csv-quote-scan.test.ts:16` — `parses rows whose unquoted symbol contains a quote character` |
3492| | C-03 | FIXED | CSV:520–548；`src/core/decimal.ts:16`。十进制长度、指数限制和科学计数输出均已实施。 | `repro-decimal-exponent.test.ts:23,35` — `rejects an extreme-exponent field at parse time and bounds serialization`、`accepts exponent 30 and rejects exponent 31 and over-long fields` |
3493| 
3494| ### 1.5 协调员裁定专项核对
3495| 
3496| | 裁定 | 核对结果 |
3497| |---|---|
3498| | R-06 语义化合并 | 符合。按每个 exDate 派生普通金额，联合区间检查任一普通金额为负。 |
3499| | R-07 确认标准 | 主要路径符合。候选集为 12 项加 1.0，额外存在候选与期望之间的容差排除条件。 |
3500| | R-01 窗口隔离 | 符合。事件窗和锚点窗分别处理。 |
3501| | C-01 假设合并 | 符合。相邻索引间距不超过 5 合并。 |
3502| | R-02 因子剥离 | 符合。有效拆股严格使用左开右闭观察区间。 |
3503| | R-03 区间联合 | 完整输入符合。缺失输入在区间成员之间传播不完整。 |
3504| | R-16 累计断链 | 已形成 undefined 的链符合。缺失金额被转换为零时，断链条件未形成。 |
3505| | R-04/R-05 droppedRows | 部分符合。正常删除路径贯通，归属失败及区间传播存在缺口。 |
3506| | R-08/R-09 口径约束 | 明文规定的降级规则符合。分配反向确认仍有额外问题。 |
3507| | R-14 验证分级 | 代码集枚举完整，个别 code 的产生条件混合了不同语义。 |
3508| 
3509| ## 2. 新发现清单
3510| 
3511| 以下每条复现均可使用内存中的合成 CSV、固定配置和本地纯函数或 Worker 请求完成，无需真实证券数据或网络。
3512| 
3513| ### N-01 · P0 · 同一观察区间的被删现金行未传播至全部成员
3514| 
3515| **位置**：`src/core/distribution-audit.ts:354–374,706–748,765–790`
3516| 
3517| **触发条件**
3518| 
3519| 两个不同除息日期共用前后价格行，其中一个日期有被删除的现金记录。
3520| 
3521| `clusterEvents` 使用整个区间的有效事件，而 `buildCheck` 只接收 `droppedFor(group)`。因此两个使用相同观察乘数的检查，可以得到不同的输入完整性判断。
3522| 
3523| **本地行为测试**
3524| 
3525| - 周五 Close 为 100，AdjClose 为 98。
3526| - 周一 Close 为 100，AdjClose 为 100。
3527| - 周六现金分配 2。
3528| - 周日现金分配金额缺失。
3529| - 声明全部相关口径，采用 ORDINARY_ONLY。
3530| 
3531| 静态推导结果为周六检查可能返回 CONSISTENT，周日合成检查返回 INDETERMINATE。两者均使用同一个 `0.98` 观察乘数。
3532| 
3533| **期望行为**：依据 §6.3、§6.5、计划 §0，同一区间全部成员应共享缺失事实，均降 INDETERMINATE，并引用周日被删行。
3534| 
3535| **建议**：在生成区间后聚合、去重 droppedRows，再传入每个成员检查及累计逻辑。
3536| 
3537| ---
3538| 
3539| ### N-02 · P0 · 日期或 symbol 无法可靠提取时，保守降级不完整
3540| 
3541| **位置**：`src/io/csv.ts:41,436–455,514–518,551–562`；`src/core/session-audit.ts:445–460`；`src/core/distribution-audit.ts:706–727`
3542| 
3543| **触发条件**
3544| 
3545| `rawDate` 只检查日期字符串形状，正式日期解析还检查实际日历。另一个差异是 droppedRows 提取 symbol 时始终允许回退至 defaultSymbol，正式解析在已经映射 symbol 列时要求该单元格有值。
3546| 
3547| **本地行为测试 A**
3548| 
3549| 同一 symbol 具有一组可完全匹配日线的 regular bars，另有一条 `session_date=2026-02-30` 的记录。
3550| 
3551| 该记录正式解析失败，但 droppedRows 可以保留 `2026-02-30`，创建单独的无效日期组。其他有效日期不会收到无法归属的缺失标记。
3552| 
3553| **本地行为测试 B**
3554| 
3555| 设置 defaultSymbol 为 AAA，显式映射 symbol 列。输入 BBB 的完整 session，以及一条 symbol 为空的记录。
3556| 
3557| 正式解析报告 MISSING_SYMBOL，droppedRows 却可能将该行归给 AAA。BBB 组仍可能获得 CONSISTENT。
3558| 
3559| **期望行为**：依据 §6.4、§6.5、计划 §0，不能可靠识别日期或证券时，应执行与无法归属行一致的保守处理。只有确实使用默认证券映射时才能直接归入 defaultSymbol。
3560| 
3561| ---
3562| 
3563| ### N-03 · P1 · 全部现金行被删的合成组可能生成空证据引用
3564| 
3565| **位置**：`src/core/distribution-audit.ts:329,433–445,527–535,649,716–718`；`src/core/evidence.ts:60–74,262–280`；`src/core/types.ts:340–343`
3566| 
3567| **触发条件**
3568| 
3569| 某日期所有现金记录均因缺失金额或格式错误被删除。
3570| 
3571| 创建的合成组具有 `actions: []`，因此 `actionRefs=[]`。`DIST.ACTION_RECORD` 使用该空数组，组装 finding 时传给 `ensureEvidence` 的 fallback 同样为空。
3572| 
3573| **本地行为测试**
3574| 
3575| 输入两日有效价格和一条缺失 cash_amount 的现金分配。检查生成的 DISTRIBUTION finding 及 `validateAuditReportShape(report)`。
3576| 
3577| 静态推导应得到 INDETERMINATE，并存在引用被删行的反证，但同时至少一项 `rowRefs` 仍为空。
3578| 
3579| **期望行为**：依据 §7.4，报告中的证据引用满足冻结结构。合成组应以 droppedActionRefs 作为来源，并明确说明原始记录被删除。
3580| 
3581| 该问题中 finding 尚存在其他可用来源，因此按报告结构验收缺陷计 P1。
3582| 
3583| ---
3584| 
3585| ### N-04 · P0 · 未声明 priceBasis 的分配偏差仍可被确认
3586| 
3587| **位置**：`src/core/distribution-audit.ts:279–312,627–629`
3588| 
3589| **触发条件**
3590| 
3591| Adj Close 和 Dividends 语义明确，priceBasis 为 UNKNOWN，TOTAL 不匹配。
3592| 
3593| 代码只在 TOTAL 匹配时检查 priceBasis。DOUBLE_COUNT、ORDINARY_ONLY 及普通不匹配分支仍直接返回 CONFIRMED_INCONSISTENCY。
3594| 
3595| **本地行为测试**
3596| 
3597| - P_prev = 100。
3598| - 普通现金分配为 2。
3599| - `m_observed = 0.95`。
3600| - `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`。
3601| - `dividendsFieldSemantics=ORDINARY_ONLY`。
3602| - `priceBasis=UNKNOWN`。
3603| 
3604| 理论 TOTAL 为 0.98。代码将进入最终确认分支。
3605| 
3606| **期望行为**：依据 §6.3、§6.5 和 §11，D 与 P_prev 是否具有共同价格口径尚未确认时，保留条件性偏差证据，不产生确定性确认。
3607| 
3608| **与 R-09 的关系**：原裁定明确要求的 CONSISTENT 降级已落地。本条针对另一方向的错误确认，单独计为新发现。
3609| 
3610| ---
3611| 
3612| ### N-05 · P0 · 消歧后的文件身份仍可能与第三个原始文件名重合
3613| 
3614| **位置**：`src/worker/audit.worker.ts:116–127,135–147,163–169`；`src/core/evidence.ts:353–361`
3615| 
3616| **触发条件**
3617| 
3618| 三个不同角色的输入文件名中，一组原始名称重复，第三个原始名称恰好等于已生成的角色前缀名称。
3619| 
3620| **本地行为测试**
3621| 
3622| 使用三个不同内容的合成 `WorkerFilePayload`。
3623| 
3624| | 角色 | 原始文件名 | 当前身份 |
3625| |---|---|---|
3626| | prices | `data.csv` | `prices:data.csv` |
3627| | actions | `data.csv` | `actions:data.csv` |
3628| | intraday | `prices:data.csv` | `prices:data.csv` |
3629| 
3630| 检查 manifest 中 fileName 唯一性及每个 RowRef 对应的 SHA-256 数量。
3631| 
3632| 当前生成规则只统计原始名称冲突，最终第一项与第三项仍具有相同身份。
3633| 
3634| **期望行为**：依据 §7.4，每个引用恰好解析到一个 manifest 条目。应在全部身份生成后验证最终唯一性，或使用独立于展示名称的稳定来源身份。
3635| 
3636| **范围说明**：这一边界可以在 Worker 接口层直接验证，文件名在特定操作系统的可选性可能不同。
3637| 
3638| ---
3639| 
3640| ### N-06 · P0 · 非数值整数输入被分类为确定性公式违反
3641| 
3642| **位置**：`src/io/csv.ts:539–548`；`src/core/validate.ts:63–65,120–124`；`src/core/evidence.ts:408–446`
3643| 
3644| **触发条件**
3645| 
3646| volume、split_num、split_den 的文本无法解析成整数。
3647| 
3648| CSV 层将整数格式错误和超长字段分别编码为 INVALID_VOLUME 或 INVALID_SPLIT_RATIO。这两个 code 均位于确定性确认集合。
3649| 
3650| **本地行为测试**
3651| 
3652| 分别输入以下原始值，其他字段保持有效。
3653| 
3654| | 字段 | 合成值 | 当前推导结果 |
3655| |---|---|---|
3656| | volume | `N/A` | CONFIRMED_INCONSISTENCY |
3657| | split_num | `unknown` | CONFIRMED_INCONSISTENCY |
3658| | split_den | 65 位十进制整数 | CONFIRMED_INCONSISTENCY |
3659| 
3660| 这些输入没有形成可以验证正负、方向或比例关系的有效数值。
3661| 
3662| **期望行为**：依据 §6.1、§6.5、§11，格式错误和长度超限应属于输入不足。已成功解析的负量、非正比例及方向错误才属于可以确认的矛盾。
3663| 
3664| **建议**：将整数解析失败归入独立解析 code 或 INVALID_NUMBER，保留验证层的确定性 code。
3665| 
3666| ---
3667| 
3668| ### N-07 · P1 · 缺失金额被隐式当作零，理论累计链仍可能继续
3669| 
3670| **位置**：`src/core/distribution-audit.ts:127–132,170–181,373–374,421–425,765–790`
3671| 
3672| **触发条件**
3673| 
3674| 区间内包含被删现金行或缺失金额，但存在可用的前一日收盘价。
3675| 
3676| `amountOf` 对缺失金额使用零，空合成组求和也得到零。`computable=false` 会约束结论，但构造理论解释和累计链没有使用相同完整性条件。
3677| 
3678| **本地行为测试**
3679| 
3680| 连续三个独立区间，P_prev 均为 100，现金分配金额依次为 2、缺失、3。
3681| 
3682| 理论 TOTAL 链可能形成：
3683| 
3684| | 区间 | 当前推导累计 |
3685| |---|---:|
3686| | 1 | 0.98 |
3687| | 2 | 0.98 |
3688| | 3 | 0.9506 |
3689| 
3690| 第二个区间的未知分配实际被计算为乘数 1。
3691| 
3692| **期望行为**：依据 §6.3、§6.5 及 R-16 裁定，无法计算的理论乘数应为 undefined，后续理论累计保持 undefined。观察链如仍有独立可计算数据，可分别保留。
3693| 
3694| ---
3695| 
3696| ### N-08 · P2 · 拆股替代候选的判定比裁定多一道容差条件
3697| 
3698| **位置**：`src/core/split-audit.ts:156–177`；`src/core/types.ts:104,119–132`
3699| 
3700| **触发条件**
3701| 
3702| 实际记录比例接近冻结候选，但观察值已经超出记录比例容差，同时仍在冻结候选容差内。
3703| 
3704| 当前判断同时要求：
3705| 
3706| 1. 观察值不支持期望比例。
3707| 2. 观察值支持替代候选。
3708| 3. 替代候选本身也不支持期望比例。
3709| 
3710| 第三项超出了协调员原文直接描述的两个判断。
3711| 
3712| **本地行为测试**
3713| 
3714| 使用默认价格容差 8%，记录比例 `21:10`，观察价格比值 `1.9`，冻结候选 `2:1`。
3715| 
3716| - 观察值相对 2.1 的偏差约 9.52%。
3717| - 观察值相对 2.0 的偏差为 5%。
3718| - 2.0 相对 2.1 的偏差约 4.76%。
3719| 
3720| 当前逻辑排除 2.0 候选，保持 SUSPECTED。
3721| 
3722| **期望行为**：依据 §6.1、§6.2 及 R-07 裁定，应明确“另一具体候选”是否要求与记录比例的容差区间分离。现实现更保守，尚未发现该差异产生错误确认，因此计 P2。
3723| 
3724| ---
3725| 
3726| ### N-09 · P1 · Oracle 尚未完整复现 TS 的区间、锚点和断链定义
3727| 
3728| **位置**：`oracle/reference_math.py:49–68,75–89,104–134,151–183,186–198,218–248,267–288,341–344,403`；对应 TS 证据见 §3.3。
3729| 
3730| **本地行为测试**
3731| 
3732| 1. 无记录价格序列 `100 → 50 → 25`，比较合并假设的窗口比值。
3733| 2. 首个分配日期早于所有价格，第二个分配日期具有有效观察区间。
3734| 3. 首区间缺少 AdjClose，但具备前收盘价和现金金额。
3735| 4. INCLUDES 模式下 cash=4.2、capitalGain=3。
3736| 5. 同一证券、同一 exDate 的两笔拆股记录。
3737| 
3738| 上述输入覆盖锚点合并、首区间缺失、独立理论链、字段语义及重复 exDate。
3739| 
3740| **期望行为**：依据 §6.1–§6.4、§11，oracle 应独立计算具有相同数学定义的可对照字段。具体差异见 §3.3。
3741| 
3742| ---
3743| 
3744| ### N-10 · P1 · Demo 与手动导入没有共享最新选择代次
3745| 
3746| **位置**：`src/ui/App.tsx:109–127`；`src/ui/ImportWizard.tsx:102–115,139–142`
3747| 
3748| **触发条件**
3749| 
3750| `loadDemo` 与手动导入并行，二者操作相同角色。
3751| 
3752| 手动导入维护 `loadSeqRef`，Demo 路径直接合并 prices 和 actions，未参与该序号。二者还共用布尔式角色加载状态。
3753| 
3754| **本地行为测试**
3755| 
3756| 使用可控制完成顺序的本地合成 File 读取。
3757| 
3758| 1. 启动 Demo 加载，暂缓其读取完成。
3759| 2. 选择自定义 prices，先完成自定义读取。
3760| 3. 再完成 Demo 读取。
3761| 4. 核对界面文件名及最终 manifest。
3762| 
3763| 当前路径允许较早启动的 Demo 覆盖后选文件。反向顺序还可能提前清除仍在读取的角色标记。
3764| 
3765| **期望行为**：依据 §7.4、§11，所有改变同一角色文件的入口共享代次管理，最后一次选择胜出，运行前所有当前读取均已结束。
3766| 
3767| ---
3768| 
3769| ### N-11 · P2 · 畸形尾随引号可能丢失具体物理行错误归属
3770| 
3771| **位置**：`src/io/csv.ts:81–110,190–218,377–386,411–420`
3772| 
3773| **触发条件**
3774| 
3775| 扫描器将字段中的第一个非转义闭引号视为引用结束，记录解析器在发现闭引号之后存在非分隔符字符时则继续寻找闭引号。
3776| 
3777| 两套状态机可能产生不同记录数量，提前进入 PARSE_STRUCTURE_MISMATCH。
3778| 
3779| **本地行为测试**
3780| 
3781| 使用合成 actions CSV，第一条数据的引号字段闭合后紧跟普通字符，下一物理行是完整有效记录。
3782| 
3783| ```csv
3784| symbol,ex_date,action_type,cash_amount
3785| "AAA"x,2026-03-01,cash_dividend,2
3786| BBB,2026-03-02,cash_dividend,3
3787| ```
3788| 
3789| 检查结果是否保留第 2 行的 INVALID_CSV 及第 3 行的有效记录。
3790| 
3791| 静态推导存在整文件结构错误提前返回的路径，具体引用行可能退化为文件级第 1 行。
3792| 
3793| **期望行为**：依据 §7.4、计划 §0，在可以明确定位畸形记录时，至少应保留其真实起始物理行及具体错误。对于无法可靠恢复的文件，可以拒绝整体解析并报告明确位置。
3794| 
3795| ---
3796| 
3797| ### N-12 · P3 · Findings 显示数量与已渲染数量不一致
3798| 
3799| **位置**：`src/ui/Findings.tsx:48–60,97–102,122–132`
3800| 
3801| **触发条件**
3802| 
3803| 筛选结果大于 250，尚未展开 Show all。
3804| 
3805| 计数显示采用 `visible.length`，实际 DOM 列表使用 `visible.slice(0,250)`。
3806| 
3807| **本地行为测试**
3808| 
3809| 传入 251 条 finding，保持默认筛选及未展开状态。
3810| 
3811| 界面显示 `251 of 251 shown`，实际只存在 250 个 finding 按钮。
3812| 
3813| **期望行为**：依据 §7.4 对报告可检查性的要求，区分匹配条数与实际显示条数，例如 `Showing 250 of 251 matching findings`。该问题不改变审计结论。
3814| 
3815| ---
3816| 
3817| ## 3. 新代码面专项审查
3818| 
3819| ### 3.1 CSV 解析器
3820| 
3821| #### RFC 4180 语义与行为用例
3822| 
3823| 下表以原始 CSV 字段或记录片段描述本地测试。物理换行用转义表示。
3824| 
3825| | 场景 | 合成本地输入 | 静态核对结果 |
3826| |---|---|---|
3827| | 引号内逗号 | `"AAA,BBB"` | 已查无发现。完整保留一个字段。 |
3828| | 双引号转义 | `"A""B"` | 已查无发现。解析为 `A"B`。 |
3829| | 空引用字段 | `""` | 已查无发现。保持空字段。 |
3830| | CRLF | `a,b\r\nc,d` | 已查无发现。记录边界规范化，物理行增加一次。 |
3831| | 混合行尾 | `a,b\r\nc,d\ne,f\rg,h` | 已查无发现。宽松接受 CRLF、LF、CR。 |
3832| | BOM | `\uFEFFsymbol,...` | 已查无发现。文件起始 BOM 被移除。 |
3833| | 引号内换行 | `"A\r\nB",2\r\nC,3` | 已查无发现。引号内 CRLF 保留，下条记录起始物理行为 3。 |
3834| | 尾随空行 | `a,b\n\n` | 已查无发现。扫描留存物理行，业务解析跳过空白记录。 |
3835| | 尾随分隔符 | `a,b,` | 已查无发现。保留第三个空字段。 |
3836| | 超长十进制 | 65 字符数字 | 已查无发现。受 C-03 数值长度约束。 |
3837| | 未闭合引号 | 最后一条记录 `"AAA,2` | 已查无发现。记录解析产生 unterminated 错误，并有起始记录索引。 |
3838| | 畸形尾随引号 | `"AAA"x,2` 后接有效行 | 有发现，见 N-11。 |
3839| | 未引用字段内裸引号 | `AA"A,2` | 与严格 RFC 4180 有差异，按 C-02 裁定保留字面引号。 |
3840| 
3841| **代码依据**：CSV:60–115、123–130、182–250、353–386、459–481、520–548。
3842| 
3843| **与严格 RFC 4180 的差异**
3844| 
3845| - 接受单独 LF、CR 行尾。
3846| - 接受未引用字段内部的字面双引号。
3847| - 业务层对字段执行 trim，并忽略所有单元格均为空白的记录。
3848| - 文件起始 BOM 作为编码兼容处理移除。
3849| 
3850| 以上属于明确的兼容性行为或上层业务规则，不应对外宣称完全严格的 RFC 4180 校验。
3851| 
3852| 超长普通文本字段未发现损坏其字段内容或物理行归属的直接证据。解析器仍主要依靠文件总字节上限约束普通文本字段。本轮没有实测内存或吞吐量，也没有执行旧版 PapaParse 的差分测试，无法证明全部历史行为等价。
3853| 
3854| ### 3.2 Findings 分页及选择
3855| 
3856| **位置**：`src/ui/Findings.tsx:20–60,97–132`
3857| 
3858| | 检查项 | 结论 |
3859| |---|---|
3860| | 初始渲染 | 已查无发现。最多渲染 250 条。 |
3861| | 筛选重置 | 已查无发现。四种筛选及 findings 变化触发 `setExpanded(false)`。 |
3862| | 第 251 条选中 | 已查无发现。索引 `>=250` 触发自动展开。 |
3863| | 已展开后改变筛选 | 已查无发现。先复位，若选中项仍位于首屏之外，后续 effect 可重新展开。 |
3864| | 筛选排除已选项 | 不强制修改筛选条件，自动展开不会使已被筛除的 finding 重新出现。 |
3865| | Show all 可达性 | 已查无发现。使用真实 button，结果超过 250 时提供展开入口。 |
3866| | 显示计数 | N-12。 |
3867| | Show all 性能 | 未实测。展开后全量渲染，复杂度随匹配 finding 数量增长。 |
3868| 
3869| 这里实际采用“首批 250 条 + 全部展开”，没有独立的第二页、上一页或下一页。展开使页外选择项进入 DOM，但代码中未见自动滚动到选中行的处理，因此本轮仅确认其可渲染性。
3870| 
3871| ### 3.3 Oracle 独立重算与 TS 数学定义
3872| 
3873| | 数学定义 | TS | Oracle | 裁定 |
3874| |---|---|---|---|
3875| | 拆股因子 `r`、`1/r` | SPL:22–37 | ORA:112–123 | 对齐 |
3876| | 分 symbol 累计拆股 | SPL:27–37，调用方分组 | ORA:99–123、140–148 | `cumulativeBySymbol` 对齐，兼容顶层字段仍跨 symbol 连乘 |
3877| | 相邻不同 exDate 截断窗口 | SPL:67–80、329–344 | ORA:57–68、104–134 | 一般情况对齐 |
3878| | 同日多拆股窗口 | TS 对日期去重 | Oracle 逐记录追加日期 | 不对齐，Oracle 可能产生空窗口 |
3879| | 空窗口及零成交量 | TS 使用 undefined 和降级 | ORA:49–55、75–89 直接取中位数和除法 | 不对齐 |
3880| | 冻结候选的中位数评分 | SPL:364 起、552–565 | ORA:167–174 | 单一正常跳变基本对齐 |
3881| | 跳变锚点选择 | SPL:439–459、693–745 | ORA:151–167 | 不对齐，Oracle 仅保留全局最大单日跳变 |
3882| | 相邻锚点合并 | SPL:542–577、739–742 | ORA:151–183 | 不对齐 |
3883| | 同时存在记录及无记录跳变 | SPL:693–745 | ORA:403 | 不对齐，只要存在拆股记录就关闭整个 jump 结果 |
3884| | 分配区间聚类 | DIST:729–744 | ORA:217–228 | 对有效唯一价格日期对齐 |
3885| | 同区间事件乘数连乘 | DIST:176–181 | ORA:272–280 | 对齐 |
3886| | 拆股因子剥离 | DIST:400–417 | ORA:254–261 | 对齐 |
3887| | INCLUDES 派生普通金额 | DIST:348–367 | ORA:186–198、267–279 | 不对齐，Oracle 固定以现金字段作为普通金额 |
3888| | 缺少 prevRow/exRow | DIST:735–744、765–790 | ORA:220–223 | 不对齐，Oracle 直接跳过区间 |
3889| | 缺少 AdjClose | TS 观察链与理论链分别计算 | ORA:245–248 | 不对齐，Oracle 将全部链置空 |
3890| | 已断链不重启 | DIST:772–783 | ORA:282–288 | 对已建立的 null/undefined 状态基本对齐 |
3891| | 时间戳精度 | SES:82–104，纳秒尺度 | ORA:341–344，Python datetime 微秒尺度 | 微秒以上精度不对齐 |
3892| 
3893| **关键结论**：R-18 已有显著改善，但独立 oracle 仍不足以覆盖本次实际发现的组合边界。
3894| 
3895| 尤其应增加以下最小对照：
3896| 
3897| - `100 → 50 → 25` 的组合跳变。
3898| - 首个分配无前收盘价，随后出现完整区间。
3899| - AdjClose 缺失而理论金额完整。
3900| - `INCLUDES_CAPITAL_GAINS` 下普通金额与 TOTAL 的差异。
3901| - 相同毫秒、相同微秒、不同纳秒的两条 bar。
3902| 
3903| ### 3.4 droppedRows、文件身份及联合区间
3904| 
3905| #### droppedRows
3906| 
3907| | 场景 | 结果 |
3908| |---|---|
3909| | 解析阶段丢弃正常可定位行 | 已查无发现，CSV:446–480。 |
3910| | 验证阶段丢弃正常可定位行 | 已查无发现，WRK:48–68、179–190。 |
3911| | symbol 和日期均可提取 | 正常按键归组。 |
3912| | symbol 真正为 undefined | SES:450–460、DIST:720–727 存在保守传播。 |
3913| | 日期真正为 undefined | 已知 symbol 时覆盖该证券已有组。 |
3914| | 字符串符合日期形状但日历无效 | N-02。 |
3915| | 映射的 symbol 为空且配置 defaultSymbol | N-02。 |
3916| | 全部现金行删除 | 会建立合成组，证据引用存在 N-03。 |
3917| | 同观察区间其他日期删除 | N-01。 |
3918| | 缺失金额后的累计 | N-07。 |
3919| 
3920| 另需注意，`DIST:706–707` 只接纳 actionType 未提供或属于已知现金类型的被删行。无法识别的非空 action_type 会进入验证错误，但不直接进入现金分配的保守传播。建议在后续验收明确这种记录是否属于潜在现金事件，避免依靠猜测补充业务语义。
3921| 
3922| #### 文件身份
3923| 
3924| 一般的 `prices.csv` 与同名 `actions.csv` 已正确使用角色前缀。无冲突名称保持原名，Overview 展示 manifest 身份，lookupIssueRow 按来源文件和物理行定位。
3925| 
3926| 同角色多文件在当前 UI 中没有独立槽位。Worker 接口的 `findFile` 使用 `.find`，重复角色时只选择第一份，这一行为不能等同于支持同角色多文件。
3927| 
3928| 最终名称的全局唯一性存在 N-05。
3929| 
3930| #### 联合区间及累计链
3931| 
3932| 完整输入的算术路径已查无发现。例如：
3933| 
3934| | 区间 | 分配金额 | 前收盘价 | 理论 TOTAL | 累计 TOTAL |
3935| |---|---|---:|---:|---:|
3936| | A | 2、3，两个 exDate | 100 | `0.98×0.97=0.9506` | 0.9506 |
3937| | B | 1 | 100 | 0.99 | 0.941094 |
3938| | C | 4 | 100 | 0.96 | 0.90345024 |
3939| 
3940| DIST:470–484 为联合区间生成逐日期金额及乘数证据。DIST:771–790 每个区间选择一个代表更新累计，并将累计结果复制给区间内各检查，完整输入下没有重复连乘。
3941| 
3942| 不完整输入存在 N-01、N-07。
3943| 
3944| ### 3.5 AA-01–AA-08 回归与确定性
3945| 
3946| #### Fixture 精确断言
3947| 
3948| 逐项核对 `tests/unit/audit.test.ts:75–126` 与八份 `fixture.json` 的 expectedStatus。
3949| 
3950| | Fixture | 精确期望多重集 | expectedStatus | 核对 |
3951| |---|---|---|---|
3952| | AA-01 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
3953| | AA-02 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
3954| | AA-03 | `SPLIT:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
3955| | AA-04 | `DISTRIBUTION:CONSISTENT` ×1 | CONSISTENT | 一致 |
3956| | AA-05 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
3957| | AA-06 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
3958| | AA-07 | `SESSION:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
3959| | AA-08 | `SESSION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
3960| 
3961| **已查无发现。** 精确数组比较会排除额外 finding、重复 finding 和类别错误。独立确认数量断言进一步覆盖错误 CONFIRMED。
3962| 
3963| 这是测试断言与 fixture 期望的静态一致性结论。本轮没有重新生成八份审计结果。
3964| 
3965| #### 字节确定性
3966| 
3967| **已查无发现，前提是输入、配置与 createdAt 完全相同。**
3968| 
3969| - `src/core/audit.ts:55–73` 固定类别、symbol、事件日期、首行引用、code 和 hypothesis 排序。
3970| - `src/core/audit.ts:117–120,150–158` 对 manifest 排序，并在 finding 排序后分配 ID。
3971| - `src/io/export.ts:47–114` 显式构造序列化键及可选字段，最后使用固定缩进 JSON.stringify。
3972| - `tests/unit/audit.test.ts:198–214` 覆盖相同 createdAt 的字节一致性及仅改变 createdAt 的差异。
3973| - `tests/unit/export-render.test.ts:225` 覆盖同一报告的重复渲染。
3974| 
3975| Worker 在 `src/worker/audit.worker.ts:193–194` 使用当前时间，因此两个独立实际运行的 JSON 不保证包含完全相同的时间戳。核心函数的确定性契约仍然成立。
3976| 
3977| #### R-25 性能门禁的剩余证明范围
3978| 
3979| 协调员指定的检查已经补齐，但要区分两个数量：
3980| 
3981| - CSV:390–396 的 `dataRowCount` 是非空原始数据记录数量。
3982| - WRK:163–169 将该数量写入 manifest。
3983| - WRK:175–178 交给审计的则是验证通过后的行集合。
3984| 
3985| 因此精确 manifest 行数能证明输入规模；单独依靠它仍无法证明 250,000 行全部进入聚合。建议下一轮增加有效记录数或合成数据的精确日成交量断言。
3986| 
3987| 本轮没有进行性能计时。FIX_REPORT 所记载的 6873ms 是上一轮最低一次测量值。
3988| 
3989| ### 3.6 时间戳纳秒与 UTC 偏移
3990| 
3991| **位置**：CSV:42、582–593；SES:65、82–104。
3992| 
3993| | 合成输入 | 预期 | 静态核对 |
3994| |---|---|---|
3995| | `2026-03-09T09:30:00.000000001-04:00` 与 `2026-03-09T13:30:00.000000001Z` | 同一时刻，按来源行稳定排序 | 已查无发现 |
3996| | `2026-03-09T09:30:00-05:00` 与 `2026-03-09T14:30:00Z` | 同一时刻 | 已查无发现 |
3997| | `2026-03-09T19:15:00+05:45` 与 `2026-03-09T13:30:00Z` | 同一时刻 | 已查无发现 |
3998| | `.000000001Z` 与 `.000000002Z` | 前者更早 | 已查无发现，剩余六位字符串保留纳秒差异 |
3999| | `.1Z` 与 `.100000000Z` | 同一时刻 | 已查无发现 |
4000| | `2026-03-09T13:30:00` | 缺少 offset，拒绝 | 已查无发现，TIMESTAMP_MISSING_OFFSET |
4001| | `2026-03-09T23:59:60Z` | 不可解析时拒绝 | 依赖 Date.parse，通常进入 INVALID_TIMESTAMP |
4002| | 超过九位小数 | 纳秒之后的精度不参与比较 | 精度边界，当前正则允许更长小数 |
4003| 
4004| 偏移处理使用整个 timestamp 计算实际毫秒，再比较同一毫秒内剩余的小数位。分钟级偏移和负偏移不会改变小数秒的相对顺序。
4005| 
4006| TS 与 Python oracle 在第七至第九位小数上存在精度差异，已计入 N-09。不同浏览器的 Date.parse 实际兼容性本轮未运行验证。
4007| 
4008| ## 4. R-14 全量 issue code 核对
4009| 
4010| 检索范围为 CSV 解析和验证中的实际 issue 产生点，以及 EVD:408–446 的映射集合。
4011| 
4012| 共核对 **30 个 ValidationIssue code**，其中 7 个确定性错误、21 个输入不足错误、2 个警告。另有两个 droppedRows 内部后备标记，单独列出。
4013| 
4014| ### 4.1 CONFIRMED_INCONSISTENCY
4015| 
4016| | Code | 产生位置 | 核对结论 |
4017| |---|---|---|
4018| | INVALID_OHLC | VAL:35 | 正确 |
4019| | DUPLICATE_SYMBOL_DATE | VAL:77 | 正确 |
4020| | NON_POSITIVE_PRICE | VAL:29、67 | 正确 |
4021| | INVALID_VOLUME | CSV:545；VAL:64、170 | **混合语义，见 N-06** |
4022| | INVALID_CASH_AMOUNT | VAL:136 | 正确 |
4023| | INVALID_SPLIT_RATIO | CSV:545；VAL:123 | **混合语义，见 N-06** |
4024| | CURRENCY_CONFLICT | VAL:83 | 正确 |
4025| 
4026| ### 4.2 INDETERMINATE
4027| 
4028| | Code | 产生位置 | 核对结论 |
4029| |---|---|---|
4030| | AMBIGUOUS_STRUCTURE | CSV:305、339、344 | 正确 |
4031| | EMPTY_FILE | CSV:373、381 | 正确 |
4032| | FILE_TOO_LARGE | CSV:279 | 正确 |
4033| | INVALID_CSV | CSV:415、466 | 正确 |
4034| | INVALID_DATE | CSV:562 | 正确 |
4035| | INVALID_NUMBER | CSV:536 | 正确 |
4036| | INVALID_SESSION_LABEL | CSV:576 | 正确 |
4037| | INVALID_TIMESTAMP | CSV:589 | 正确 |
4038| | INVALID_UTF8 | CSV:665 | 正确 |
4039| | MISSING_ACTION_FIELD | VAL:115、118、134 | 正确 |
4040| | MISSING_REQUIRED_COLUMN | CSV:319、328、330 | 正确 |
4041| | MISSING_SYMBOL | CSV:321、332、517 | 正确 |
4042| | MISSING_VALUE | CSV:510 | 正确 |
4043| | MULTI_LAYER_HEADER | CSV:400 | 正确 |
4044| | PARSE_STRUCTURE_MISMATCH | CSV:385 | 正确 |
4045| | RAGGED_ROW | CSV:471 | 正确 |
4046| | SESSION_LABEL_MISSING | CSV:569 | 正确 |
4047| | TIMESTAMP_MISSING_OFFSET | CSV:587 | 正确 |
4048| | TOO_MANY_ROWS | CSV:404；VAL:43、105、161 | 正确 |
4049| | TOO_MANY_SYMBOLS | VAL:48 | 正确 |
4050| | UNKNOWN_ACTION_TYPE | CSV:576 | 正确 |
4051| 
4052| ### 4.3 WARNING → SUSPECTED_ANOMALY
4053| 
4054| | Code | 产生位置 | 核对结论 |
4055| |---|---|---|
4056| | UNKNOWN_COLUMN | CSV:427 | 正确，警告路径 |
4057| | UNEXPECTED_FIELD | VAL:128、141、147 | 正确，警告路径 |
4058| 
4059| ### 4.4 内部后备标记
4060| 
4061| | Code | 位置 | 性质 |
4062| |---|---|---|
4063| | PARSE_DROPPED | CSV:480 | droppedRows 后备原因 |
4064| | VALIDATION_DROPPED | WRK:63 | droppedRows 后备原因 |
4065| 
4066| 这两个标记没有直接作为新增 ValidationIssue 发出，因此不属于遗漏的 ERROR 枚举。
4067| 
4068| `validationStatusForIssue` 只对确定性集合进行正向检查，其余 ERROR 默认 INDETERMINATE。显式输入不足集合主要用于文档化和覆盖检查。
4069| 
4070| **最终裁定**：未发现实际发出的 ERROR code 漏列。发现两个 code 的解析端与验证端语义冲突，直接影响错误确认数量，R-14 不能判完全修复。
4071| 
4072| ## 5. 总评与发布门禁
4073| 
4074| ### 5.1 按指定规则计数
4075| 
4076| Round 1 的 PARTIALLY_FIXED 按原严重度计入，新发现按本轮严重度计入。
4077| 
4078| | 来源 | P0 | P1 | P2 | P3 |
4079| |---|---:|---:|---:|---:|
4080| | Round 1 未完全修复 | 2 | 4 | 0 | 0 |
4081| | 本轮新发现 | 5 | 4 | 2 | 1 |
4082| | **合计** | **7** | **8** | **2** | **1** |
4083| 
4084| 具体对应如下。
4085| 
4086| - 旧 P0：R-04、R-05。
4087| - 旧 P1：R-11、R-14、R-18、R-21。
4088| - 新 P0：N-01、N-02、N-04、N-05、N-06。
4089| - 新 P1：N-03、N-07、N-09、N-10。
4090| - 新 P2：N-08、N-11。
4091| - 新 P3：N-12。
4092| 
4093| 以上为用户指定的逐 ID 门禁计数。旧项和新项之间存在共同根因，例如 R-11 与 N-05、R-14 与 N-06、R-18 与 N-09，不能将合计数理解为完全独立的根因数量。
4094| 
4095| ### 5.2 修复优先级建议
4096| 
4097| | 顺序 | 工作 | 关联发现 |
4098| |---|---|---|
4099| | 1 | 统一无法归属行的识别及区间级传播 | R-04、R-05、N-01、N-02 |
4100| | 2 | 将价格口径约束扩展至分配确认分支，区分解析失败和公式违反 | R-14、N-04、N-06 |
4101| | 3 | 保证最终文件身份唯一及合成组证据完整 | R-11、N-03、N-05 |
4102| | 4 | 让缺失理论金额真正中断累计链 | N-07 |
4103| | 5 | 补齐 oracle 独立重算、边界对照和 Demo 竞态 | R-18、R-21、N-09、N-10 |
4104| | 6 | 完善候选边界、CSV 错误归属和显示计数 | N-08、N-11、N-12 |
4105| 
4106| ### 5.3 冻结裁定
4107| 
4108| **NO-GO。**
4109| 
4110| 当前尚未满足 `00_control/BUILD_LOG.md` 中的 P0/P1 清零要求。最重要的阻断因素是输入不完整时仍可能输出 CONSISTENT 或 CONFIRMED_INCONSISTENCY，以及文件身份无法保证全局唯一。
4111| 
4112| 上一轮 224 个单测、16 个 E2E 通过的记录与本轮结论并不矛盾。已有测试大部分覆盖单一缺陷复现，本轮主要发现集中在多项修复同时作用的组合场景。
4113| 
4114| ## 6. 实际读取文件声明
4115| 
4116| 以下列出本轮实际读取或检索过内容的文件。部分文件按相关函数、行区间、断言和关键词定向读取，未将其表述为逐字全文审阅。
4117| 
4118| ### 6.1 控制与审查材料
4119| 
4120| - `05_code_review/REVIEW_REPORT.md`
4121| - `05_code_review/FIX_REPORT.md`
4122| - `00_control/BUILD_LOG.md`，T013 协调员裁定及修复合并末节
4123| 
4124| ### 6.2 产品源码及配置
4125| 
4126| - `src/core/audit.ts`
4127| - `src/core/decimal.ts`
4128| - `src/core/distribution-audit.ts`
4129| - `src/core/evidence.ts`
4130| - `src/core/session-audit.ts`
4131| - `src/core/split-audit.ts`
4132| - `src/core/types.ts`
4133| - `src/core/validate.ts`
4134| - `src/io/csv.ts`
4135| - `src/io/export.ts`
4136| - `src/worker/audit.worker.ts`
4137| - `src/ui/App.tsx`
4138| - `src/ui/ImportWizard.tsx`
4139| - `src/ui/Findings.tsx`
4140| - `src/ui/Overview.tsx`
4141| - `src/ui/Timeline.tsx`
4142| - `vite.config.ts`
4143| 
4144| ### 6.3 Oracle 与验收脚本
4145| 
4146| - `oracle/reference_math.py`
4147| - `scripts/gen-perf-data.mjs`
4148| - `scripts/verify-privacy.mjs`
4149| 
4150| ### 6.4 Round 1 回归用例
4151| 
4152| - `tests/unit/repro-csv-quote-scan.test.ts`
4153| - `tests/unit/repro-decimal-exponent.test.ts`
4154| - `tests/unit/repro-distribution-weekend.test.ts`
4155| - `tests/unit/repro-export-guard.test.ts`
4156| - `tests/unit/repro-export-matrix.test.ts`
4157| - `tests/unit/repro-hypothesis-duplicates.test.ts`
4158| - `tests/unit/repro-r01-r13-r15-splits.test.ts`
4159| - `tests/unit/repro-r02-r03-r05-r06-distributions.test.ts`
4160| - `tests/unit/repro-r04-r08-r10-r17-sessions.test.ts`
4161| - `tests/unit/repro-r11-r12-r14-traceability.test.ts`
4162| - `tests/unit/repro-r22-r23-r24-input.test.ts`
4163| - `tests/unit/repro-split-rally.test.ts`
4164| 
4165| ### 6.5 其他测试及 fixture
4166| 
4167| - `tests/unit/audit.test.ts`
4168| - `tests/unit/csv-parse.test.ts`
4169| - `tests/unit/distribution-audit.test.ts`
4170| - `tests/unit/export-render.test.ts`
4171| - `tests/unit/fixture-helpers.ts`
4172| - `tests/unit/oracle-parity.test.ts`
4173| - `tests/unit/session-audit.test.ts`
4174| - `tests/unit/split-audit.test.ts`
4175| - `tests/unit/split-hypothesis.test.ts`
4176| - `tests/unit/worker.test.ts`
4177| - `tests/e2e/audit-flow.spec.ts`
4178| - `tests/privacy/network.spec.ts`
4179| - `tests/privacy/perf.spec.ts`
4180| - `tests/privacy/storage.spec.ts`
4181| - `tests/fixtures/AA-01/fixture.json` 至 `tests/fixtures/AA-08/fixture.json` 的 expectedStatus 字段
4182| 
4183| ### 6.6 审查限制
4184| 
4185| - 本轮基于源码静态推导，未执行单测、E2E、oracle、生产构建或性能测试。
4186| - 未逐一重新审阅八份 fixture 的全部原始数据和手写 derivation。
4187| - 未对旧版 PapaParse 实施运行时差分验证。
4188| - 未实际验证浏览器异步调度、浏览器间 Date.parse 差异及 Show all 的渲染耗时。
4189| - 未对第三方依赖开展逐行审查。
4190| - 未开展新的安全漏洞挖掘。
4191| - 全程未对仓库执行写入、删除、提交或外部请求。
4192| 
4193| **最终结论：24 项 FIXED，6 项 PARTIALLY_FIXED，新增 12 项发现。发布冻结条件尚未满足。**
4194| tokens used
4195| 77,275
4196| # ActionAudit 发布前独立复审报告 · Round 2
4197| 
4198| **审查对象**：`de5d22d`  
4199| **审查方式**：本地只读静态审查  
4200| **发布建议**：**暂不进入 T014 发布冻结。**
4201| 
4202| 本轮发现，上一轮主要修复方向已经落实，但仍存在能够产生错误审计结论的组合输入，以及若干独立验收缺口。
4203| 
4204| 本次没有修改、创建或删除文件，没有访问外部系统，没有执行可能产生缓存、日志或构建产物的测试。以下复现均为合成本地行为测试设计，代码推导结果与实际运行结果严格区分。安全相关部分仅核对既有修复及验收覆盖，未开展新的安全漏洞挖掘。
4205| 
4206| ## 1. Round 1 逐条裁定
4207| 
4208| ### 1.1 汇总
4209| 
4210| | 裁定 | 数量 |
4211| |---|---:|
4212| | FIXED | 24 |
4213| | PARTIALLY_FIXED | 6 |
4214| | NOT_FIXED | 0 |
4215| | 合计 | 30 |
4216| 
4217| 以下测试文件均相对于 `tests/unit/`，另外标注路径的 E2E、privacy 测试除外。测试覆盖表示存在相应回归用例，本轮没有重新执行。
4218| 
4219| 为便于阅读，源码证据采用以下缩写。
4220| 
4221| | 缩写 | 文件 |
4222| |---|---|
4223| | SPL | `src/core/split-audit.ts` |
4224| | DIST | `src/core/distribution-audit.ts` |
4225| | SES | `src/core/session-audit.ts` |
4226| | EVD | `src/core/evidence.ts` |
4227| | VAL | `src/core/validate.ts` |
4228| | CSV | `src/io/csv.ts` |
4229| | EXP | `src/io/export.ts` |
4230| | WRK | `src/worker/audit.worker.ts` |
4231| | ORA | `oracle/reference_math.py` |
4232| | APP | `src/ui/App.tsx` |
4233| | IMP | `src/ui/ImportWizard.tsx` |
4234| 
4235| ### 1.2 R-01–R-10
4236| 
4237| | ID | 裁定 | 证据 | 回归测试文件及用例名 |
4238| |---|---|---|---|
4239| | R-01 | FIXED | SPL:67–80、317–346、468–499、716–742。同 symbol 相邻 exDate 截断事件窗，相邻锚点截断假设窗。 | `repro-r01-r13-r15-splits.test.ts:43` — `two correct consecutive 2:1 splits produce no confirmed inconsistency` |
4240| | R-02 | FIXED | DIST:396–418。筛选 `(prevDate, exRowDate]` 内有效拆股，计算 `mObserved × splitFactorProduct`。 | `repro-r02-r03-r05-r06-distributions.test.ts:45` — `combined split+dividend factor 0.49 is not a confirmed inconsistency` |
4241| | R-03 | FIXED | DIST:165–201、729–792。按 symbol 和前后价格行聚类，理论逐事件连乘，累计逐区间更新。被删行组合问题另见 N-01。 | `repro-r02-r03-r05-r06-distributions.test.ts:68` — `two weekend distributions of 2 are not both consistent on one 0.98 move`；`repro-distribution-weekend.test.ts:36` — `does not confirm inconsistency when the factor reflects both weekend distributions` |
4242| | R-04 | **PARTIALLY_FIXED** | CSV:436–455、514–518、551–562；WRK:179–184；SES:210–215、445–460。正常缺失标签可以降级，但部分无法可靠归属的行仍会被错误定向。见 N-02。 | `repro-r04-r08-r10-r17-sessions.test.ts:47` — `session is not consistent when a same-day bar has no label` |
4243| | R-05 | **PARTIALLY_FIXED** | DIST:373–374、706–727、746–748。支持同日缺失及合成组，未将同区间其他日期的 droppedRows 一并传入；部分归属失败路径亦不完整。见 N-01、N-02、N-03。 | `repro-r02-r03-r05-r06-distributions.test.ts:87` — `distribution stays indeterminate when a same-day amount is missing` |
4244| | R-06 | FIXED | DIST:141–156、235–244、348–367、519–525。INCLUDES 派生普通金额，负值降级，解释基于派生值。 | `repro-r02-r03-r05-r06-distributions.test.ts:116,125` — `correct total-once factor 0.958 is consistent`、`double-counted factor 0.928 is a confirmed double count`；`distribution-audit.test.ts:240` — `AA-05 literal records contradict an INCLUDES_CAPITAL_GAINS declaration (R-06)` |
4245| | R-07 | FIXED | SPL:156–183、254–272。先要求观察值反驳期望，再检查冻结候选及 1.0，普通偏差保持 SUSPECTED。另有候选重叠边界，见 N-08。 | `repro-split-rally.test.ts:39` — `rally inside the post window is not a confirmed inconsistency`；`split-audit.test.ts:161,177` — `confirms an inconsistency when the observed ratio matches a different concrete factor (R-07)`、`only suspects an anomaly when the deviation matches no concrete factor (R-07)` |
4246| | R-08 | FIXED | SES:236–241。任一口径 UNKNOWN 时，一致降 INDETERMINATE，确认降 SUSPECTED。 | `repro-r04-r08-r10-r17-sessions.test.ts:64` — `default UNKNOWN config keeps the session conclusion conditional` |
4247| | R-09 | FIXED | DIST:292–305。TOTAL 匹配分支明确检查 priceBasis。原裁定要求的一致性约束已满足，反向不匹配另见 N-04。 | `repro-r02-r03-r05-r06-distributions.test.ts:137` — `unknown price basis keeps the distribution conclusion conditional` |
4248| | R-10 | FIXED | SES:65、82–104。按实际毫秒、小数剩余六位、sourceRow 排序。 | `repro-r04-r08-r10-r17-sessions.test.ts:80` — `earlier sub-ms bar provides the open`；`oracle-parity.test.ts:119` — `orders sub-millisecond bars by instant in TS and oracle alike (R-10)` |
4249| 
4250| ### 1.3 R-11–R-20
4251| 
4252| | ID | 裁定 | 证据 | 回归测试文件及用例名 |
4253| |---|---|---|---|
4254| | R-11 | **PARTIALLY_FIXED** | WRK:116–127、135–147、163–169；EVD:353–361；`src/ui/Overview.tsx:50–55`。一般重名已解决，但生成的身份与另一原始名称仍可能重复。见 N-05。 | `repro-r11-r12-r14-traceability.test.ts:45` — `every row ref resolves to exactly one manifest hash` |
4255| | R-12 | FIXED | SES:287–307。日线及 unknown 标签分别进入证据。 | `repro-r11-r12-r14-traceability.test.ts:68` — `indeterminate session evidence cites the daily row and the unknown bar` |
4256| | R-13 | FIXED | SPL:129–145、186–217。无期望比值仍保留观察值及窗口引用。 | `repro-r01-r13-r15-splits.test.ts:88` — `observed ratio evidence cites the price rows it was computed from` |
4257| | R-14 | **PARTIALLY_FIXED** | EVD:408–446。ERROR 代码集覆盖完整，但 CSV:539–548 将不可解析整数与确定性数值违反共用 code，导致错误确认。见 N-06。 | `repro-r11-r12-r14-traceability.test.ts:92,110` — `a missing session label alone does not confirm an inconsistency`、`an oversized-file error is indeterminate, not a formula violation` |
4258| | R-15 | FIXED | SPL:515–521；EVD:90–95、156、186；`src/ui/Timeline.tsx:157,251`。声明日期与首次观察日期分离。 | `repro-r01-r13-r15-splits.test.ts:67` — `finding eventDate keeps the declared exDate 2026-03-07` |
4259| | R-16 | FIXED | DIST:759–790。`started` 区分首次初始化与断链，已为 undefined 的累计值不会重启。缺失金额未正确产生断链另见 N-07。 | `repro-r02-r03-r05-r06-distributions.test.ts:153` — `a broken cumulative chain stays uncomputable` |
4260| | R-17 | FIXED | SES:266–286。regular/all 四种结果及不可判断分支分别构造文本。 | `repro-r04-r08-r10-r17-sessions.test.ts:94` — `all-aggregate evidence does not claim regular differs when both match` |
4261| | R-18 | **PARTIALLY_FIXED** | ORA:57–68、94–148、151–183、199–323。已有独立累计及中位数计算，但锚点、缺失区间、字段语义等数学定义尚未完整对齐。见 N-09。 | `split-audit.test.ts:276` — `accumulates split factors per symbol in line with the oracle (R-18)`；`split-hypothesis.test.ts:70` — `chooses the jump candidate from the window median, in line with the oracle (R-18)`；`distribution-audit.test.ts:386` — `accumulates multipliers across ex-dates in line with the oracle` |
4262| | R-19 | FIXED | `tests/unit/audit.test.ts:75–126`。精确多重集、expectedStatus、确认计数和连续 ID 均有断言。 | `audit.test.ts:87` — `%s produces a shape-valid report with the exact expected findings`；`worker.test.ts:138` — `1000-case perturbation sweep through the Worker (R-19, seed 20261213)` |
4263| | R-20 | FIXED | APP:130–154、175–187、192–199。读取前分配代次，取消与重新开始使旧代次失效。 | `tests/e2e/audit-flow.spec.ts:207` — `flow 9: cancel during read, re-run with another profile — last run wins` |
4264| 
4265| ### 1.4 R-21–R-26、S-01、C-01–C-03
4266| 
4267| | ID | 裁定 | 证据 | 回归测试文件及用例名 |
4268| |---|---|---|---|
4269| | R-21 | **PARTIALLY_FIXED** | IMP:102–115、128–137；APP:109–127、239、262。手动导入使用角色序号，但 Demo 另走异步路径，仍可能覆盖较新的选择。见 N-10。 | `tests/e2e/audit-flow.spec.ts:234` — `flow 10: import race — large then small file, manifest keeps both` |
4270| | R-22 | FIXED | CSV:314–324；IMP:73–80、117–126。显式空字符串哨兵贯通 UI 和解析器。 | `repro-r22-r23-r24-input.test.ts:15,26` — `a field the user unmapped contributes no values`、`a required field mapped to the sentinel is a missing-column error` |
4271| | R-23 | FIXED | CSV:123–130；IMP:50–65。预览与正式解析复用记录解析规则。 | `repro-r22-r23-r24-input.test.ts:36` — `preview keeps a quoted comma header as one column` |
4272| | R-24 | FIXED | VAL:60–98。先校验字段，再执行唯一键及币种注册。 | `repro-r22-r23-r24-input.test.ts:48` — `the valid second row for the same symbol+date survives validation` |
4273| | R-25 | FIXED | `tests/privacy/perf.spec.ts:67–73,99–127`；`scripts/gen-perf-data.mjs:38–52`。已落实协调员指定 manifest 精确行数及 SPLIT 存在断言。证明范围见 §3.5。 | `tests/privacy/perf.spec.ts:99,113` — `perf: 50,000 daily rows audit within 5s`、`perf: 250,000 intraday rows audit within 8s` |
4274| | R-26 | FIXED | `scripts/verify-privacy.mjs:15–26`；`tests/privacy/storage.spec.ts:39–51`；`tests/privacy/network.spec.ts:71–95`。已补齐裁定要求的验收项。 | `tests/privacy/storage.spec.ts:17` — `privacy: audit leaves browser storage empty`；`tests/privacy/network.spec.ts:71` — `privacy: exported HTML opened via file:// makes zero network requests` |
4275| | S-01 | FIXED | EXP:128–149、157–163、205。既有前缀防护及字段编码已接入导出路径。 | `repro-export-matrix.test.ts:23` — `guards every whitespace/control-prefixed formula lead`；`repro-export-guard.test.ts:20` — `control: known leads stay guarded` |
4276| | C-01 | FIXED | SPL:542–577、601–610、716–745。按间距合并，组合窗口评分，并记录单日比值证据。 | `repro-hypothesis-duplicates.test.ts:31,39` — `emits one hypothesis for one two-day split-like move`、`emits one hypothesis for two consecutive halvings (100 -> 50 -> 25)` |
4277| | C-02 | FIXED | CSV:81–98、182–228。仅字段起始引号启动引用状态。 | `repro-csv-quote-scan.test.ts:16` — `parses rows whose unquoted symbol contains a quote character` |
4278| | C-03 | FIXED | CSV:520–548；`src/core/decimal.ts:16`。十进制长度、指数限制和科学计数输出均已实施。 | `repro-decimal-exponent.test.ts:23,35` — `rejects an extreme-exponent field at parse time and bounds serialization`、`accepts exponent 30 and rejects exponent 31 and over-long fields` |
4279| 
4280| ### 1.5 协调员裁定专项核对
4281| 
4282| | 裁定 | 核对结果 |
4283| |---|---|
4284| | R-06 语义化合并 | 符合。按每个 exDate 派生普通金额，联合区间检查任一普通金额为负。 |
4285| | R-07 确认标准 | 主要路径符合。候选集为 12 项加 1.0，额外存在候选与期望之间的容差排除条件。 |
4286| | R-01 窗口隔离 | 符合。事件窗和锚点窗分别处理。 |
4287| | C-01 假设合并 | 符合。相邻索引间距不超过 5 合并。 |
4288| | R-02 因子剥离 | 符合。有效拆股严格使用左开右闭观察区间。 |
4289| | R-03 区间联合 | 完整输入符合。缺失输入在区间成员之间传播不完整。 |
4290| | R-16 累计断链 | 已形成 undefined 的链符合。缺失金额被转换为零时，断链条件未形成。 |
4291| | R-04/R-05 droppedRows | 部分符合。正常删除路径贯通，归属失败及区间传播存在缺口。 |
4292| | R-08/R-09 口径约束 | 明文规定的降级规则符合。分配反向确认仍有额外问题。 |
4293| | R-14 验证分级 | 代码集枚举完整，个别 code 的产生条件混合了不同语义。 |
4294| 
4295| ## 2. 新发现清单
4296| 
4297| 以下每条复现均可使用内存中的合成 CSV、固定配置和本地纯函数或 Worker 请求完成，无需真实证券数据或网络。
4298| 
4299| ### N-01 · P0 · 同一观察区间的被删现金行未传播至全部成员
4300| 
4301| **位置**：`src/core/distribution-audit.ts:354–374,706–748,765–790`
4302| 
4303| **触发条件**
4304| 
4305| 两个不同除息日期共用前后价格行，其中一个日期有被删除的现金记录。
4306| 
````

