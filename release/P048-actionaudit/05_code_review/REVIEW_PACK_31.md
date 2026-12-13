## evidence/review/astra_output_round3.txt (part 3/4)
SHA-256: 4f0b7b74d163aabb3f5503979e5e7195e46c9ae7338f810226da283ea1e40796
Bytes: 317419
Lines: 5695
Part: 3/4, lines 2954-5078

````text
2954| exec
2955| /bin/bash -lc "sed -n '410,456p;475,514p;570,591p' src/core/distribution-audit.ts; sed -n '154,172p' tests/unit/export.test.ts; sed -n '40,68p' tests/unit/repro-r11*; sed -n '108,140p;169,193p' src/ui/ImportWizard.tsx; grep -n 'maxSymbols\\|TOO_MANY_SYMBOLS' src/{core/*.ts,io/*.ts}; grep -n -E 'rowCount|dropped|rows' src/core/audit.ts|head; grep -nE 'anchor|missing|dropped|fallback' src/core/evidence.ts|head -24; grep -nE 'it\\(' tests/unit/repro-csv*" in /home/hatch/workspace/p048-establishment-r3
2956|  succeeded in 0ms:
2957|   const currencyConflict = currencies.size > 1;
2958| 
2959|   const prevClose = prevRow?.close;
2960|   let fPrev: Decimal | undefined;
2961|   let fEx: Decimal | undefined;
2962|   let mObserved: Decimal | undefined;
2963|   if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
2964|     fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
2965|   }
2966|   if (exRow?.adjClose !== undefined) {
2967|     fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
2968|   }
2969|   if (fPrev !== undefined && fEx !== undefined) {
2970|     mObserved = ratioOrUndefined(fPrev, fEx);
2971|   }
2972| 
2973|   // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
2974|   // their factor 1/r to m_observed; strip it back out (m_dist = m_obs × Πr)
2975|   // so the distribution comparison sees only the distribution factor. D is
2976|   // per share on the P_prev basis (Book §6.3), matching the stripped value.
2977|   const intervalSplits = prevRow !== undefined && exRow !== undefined
2978|     ? splitActions.filter((action) =>
2979|       action.symbol === symbol
2980|       && isValidSplit(action)
2981|       && action.exDate > prevRow.date
2982|       && action.exDate <= exRow.date)
2983|     : [];
2984|   let splitFactorProduct: Decimal | undefined;
2985|   let mDistribution = mObserved;
2986|   if (intervalSplits.length > 0 && mObserved !== undefined) {
2987|     splitFactorProduct = intervalSplits.reduce(
2988|       (product, action) => product.mul(
2989|         new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
2990|       ),
2991|       new Decimal(1),
2992|     );
2993|     mDistribution = mObserved.mul(splitFactorProduct);
2994|   }
2995|   const splitActionRefs = intervalSplits.map(rowRef);
2996|   const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
2997|   const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
2998|   const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
2999| 
3000|   // Fix-2 N-13: a split record dropped inside the interval leaves the
3001|   // split factor unknown, so the observed multiplier cannot be stripped
3002|   // and the distribution cannot be judged.
3003|   const splitFactorUnknown = droppedSplits.length > 0;
3004|   if (exRow !== undefined) priceRefs.push(rowRef(exRow));
3005|   const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
3006| 
3007|   const supportingEvidence: EvidenceItem[] = [{
3008|     formulaId: 'DIST.ACTION_RECORD',
3009|     observed:
3010|       `cashDividend=${decimalToString(cashDividendAmount)}, `
3011|       + `ordinary=${decimalToString(ordinaryAmount)}, `
3012|       + `capitalGain=${decimalToString(capitalGainAmount)}, `
3013|       + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
3014|       + `unknown=${decimalToString(unknownAmount)}`,
3015|     rowRefs: actionRefs,
3016|     explanation: actions.length === 0
3017|       ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
3018|         + 'the references cite the dropped records, whose amounts are unknown.'
3019|       : config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
3020|         ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
3021|           + 'The cash_dividend records transcribe a Dividends field that already includes capital '
3022|           + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
3023|         : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`,
3024|   }];
3025|   if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
3026|     supportingEvidence.push({
3027|       formulaId: 'DIST.ADJ_FACTOR',
3028|       observed: decimalToString(mObserved),
3029|       rowRefs: evidenceRefs,
3030|       explanation:
3031|         `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
3032|         + 'so m_observed = F_prev/F_ex.',
3033|     });
3034|   }
3035|   if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
3036|     supportingEvidence.push({
3037|       formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
3038|       observed: decimalToString(mDistribution),
3039|       expected: decimalToString(mObserved),
3040|       rowRefs: [...splitActionRefs, ...evidenceRefs],
3041|       explanation:
3042|         `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
3043|         + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
3044|         'The Dividends field is declared to include capital gains, yet the cash_dividend total '
3045|         + 'is smaller than the capital-gain total: subtracting would make the ordinary amount '
3046|         + 'negative, so the records contradict the declared semantics.',
3047|     });
3048|   }
3049|   if (dropped.length > 0) {
3050|     counterEvidence.push({
3051|       formulaId: 'DIST.DROPPED_ACTION',
3052|       observed: dropped.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
3053|       rowRefs: droppedCashRefs,
3054|       explanation:
3055|         `${dropped.length} action row(s) bearing on this distribution were dropped during parsing `
3056|         + 'or validation, so the total distribution amount is unknown and the check cannot be judged.',
3057|     });
3058|   }
3059|   if (droppedSplits.length > 0) {
3060|     counterEvidence.push({
3061|       formulaId: 'DIST.DROPPED_SPLIT_ACTION',
3062|       observed: droppedSplits.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
3063|       rowRefs: droppedSplitRefs,
3064|       explanation:
3065|         `${droppedSplits.length} split record(s) inside the observation interval were dropped `
3066|   it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
3067|     const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
3068|       { code: 'B_CODE', severity: 'WARNING', message: 'Second by code.', file: 'prices.csv', row: 9 },
3069|       { code: 'A_CODE', severity: 'WARNING', message: 'First by row.', file: 'prices.csv', row: 3 },
3070|     ], { createdAt: CREATED_AT });
3071|     expect(report.findings.map((finding) => finding.code)).toEqual(['A_CODE', 'B_CODE']);
3072|     expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
3073|   });
3074| });
3075|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
3076|   return result.report;
3077| }
3078| 
3079| describe('R-11 identical file names make RowRefs ambiguous', () => {
3080|   it('every row ref resolves to exactly one manifest hash', async () => {
3081|     const report = await runWorker('r11', DECLARED, [
3082|       {
3083|         role: 'prices', fileName: 'same.csv',
3084|         text: [PRICE_HEADER,
3085|           'X,2026-03-06,100,100,100,100,100,1',
3086|           'X,2026-03-09,50,50,50,50,50,2',
3087|         ].join('\n'),
3088|       },
3089|       {
3090|         role: 'actions', fileName: 'same.csv',
3091|         text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,2,1'].join('\n'),
3092|       },
3093|     ]);
3094|     const split = report.findings.find((f) => f.category === 'SPLIT');
3095|     const refs = [...(split?.supportingEvidence ?? []), ...(split?.counterEvidence ?? [])]
3096|       .flatMap((e) => e.rowRefs.map((r) => `${e.formulaId} ${r.file}:${r.row}`));
3097|     // Fix-2 N-05 supersedes the R-11 collision-only scheme: the manifest
3098|     // keeps original names (both files are 'same.csv'), and uniqueness
3099|     // lives in the identity `${role}:${fileName}` that RowRefs carry.
3100|     const identities = report.inputManifest.map((m) => `${m.role}:${m.fileName}`);
3101|     expect(new Set(identities).size).toBe(identities.length);
3102|     expect(refs.some((r) => r.includes('prices:same.csv:'))).toBe(true);
3103|     expect(refs.some((r) => r.includes('actions:same.csv:'))).toBe(true);
3104|   defaultSymbol, onDefaultSymbolChange, onLoadDemo,
3105| }: ImportWizardProps) {
3106|   const handleFile = async (role: FileRole, file: File | undefined) => {
3107|     if (!file) return;
3108|     const seq = beginLoad(role);
3109|     try {
3110|       const slot = await slotFromFile(role, file);
3111|       if (!isLoadCurrent(role, seq)) return;
3112|       onSlotsChange((previous) => ({ ...previous, [role]: slot }));
3113|     } finally {
3114|       endLoad(role, seq);
3115|     }
3116|   };
3117| 
3118|   const handleMapping = (role: FileRole, field: string, header: string) => {
3119|     // R-22: "(none)" records the '' sentinel so the parser knows the
3120|     // column must not be read, instead of deleting the key (which the
3121|     // parser would read as "auto-match by standard name").
3122|     onSlotsChange((previous) => {
3123|       const slot = previous[role];
3124|       if (!slot) return previous;
3125|       return { ...previous, [role]: { ...slot, mapping: { ...slot.mapping, [field]: header } } };
3126|     });
3127|   };
3128| 
3129|   const clearSlot = (role: FileRole) => {
3130|     invalidateLoad(role);
3131|     onSlotsChange((previous) => {
3132|       const next = { ...previous };
3133|       delete next[role];
3134|       return next;
3135|     });
3136|   };
3137|                 data-testid={`file-${role}`}
3138|                 onChange={(event) => void handleFile(role, event.target.files?.[0])}
3139|               />
3140|             </div>
3141|             <p className="muted">{ROLE_LABELS[role].note}</p>
3142|             {loadingRoles.has(role) ? (
3143|               <p className="muted" data-testid={`slot-loading-${role}`}>Reading file…</p>
3144|             ) : null}
3145|             {slot ? (
3146|               <>
3147|                 <p className="file-meta">
3148|                   <strong>{slot.file.name}</strong>
3149|                   {' · '}{(slot.file.size / 1024).toFixed(1)} KB
3150|                   {' · '}{slot.headers.length} header columns
3151|                   {' '}
3152|                   <button type="button" className="btn-link" onClick={() => clearSlot(role)}>Remove</button>
3153|                 </p>
3154|                 <div className="mapping-grid">
3155|                   {ROLE_FIELDS[role].map((field) => {
3156|                     const isMissing = missing.includes(field);
3157|                     return (
3158|                       <label key={field} className={isMissing ? 'mapping-field mapping-missing' : 'mapping-field'}>
3159|                         <span>
3160|                           {field}
3161|                           {ROLE_REQUIRED[role].includes(field) || field === 'symbol' ? ' *' : ''}
3162| src/core/evidence.ts:452:  'TOO_MANY_SYMBOLS',
3163| src/core/types.ts:111:  maxSymbols: 20,
3164| src/core/validate.ts:47:  if (symbolCount > LIMITS.maxSymbols) {
3165| src/core/validate.ts:48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
3166| 94:    'Raw input data is not modified; the report only describes the supplied rows.',
3167| 107:    `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
3168| 111:      'At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.',
3169| 139:        input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
3170| 142:        input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
3171| 147:        input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
3172| 151:      checkSessions(input.prices, input.intraday, config, input.droppedIntraday ?? []),
3173| 17:// counter-evidence, alternative explanations, and missing evidence, each
3174| 18:// evidence item anchored to real source rows. This module only converts the
3175| 57: * missing row references inherit the finding's own anchor refs (taken from
3176| 62:  fallbackRefs: readonly RowRef[],
3177| 67:    item.rowRefs.length > 0 ? item : { ...item, rowRefs: fallbackRefs.map((ref) => ({ ...ref })) },
3178| 73:      rowRefs: fallbackRefs.map((ref) => ({ ...ref })),
3179| 80:function ensureStrings(items: readonly string[], fallback: string): string[] {
3180| 81:  return items.length > 0 ? [...items] : [fallback];
3181| 132: * a hypothesis anchored on an action record carries that record's T005
3182| 134: * no anchoring hypothesis stand alone, and record-less hypotheses are
3183| 142:  const anchoredRefs = new Set<string>();
3184| 147:    if (anchoredRefs.has(key)) continue;
3185| 148:    anchoredRefs.add(key);
3186| 149:    const fallbackRefs = [hypothesis.actionRef];
3187| 159:        hypothesis.supportingEvidence, fallbackRefs,
3188| 163:        hypothesis.counterEvidence, fallbackRefs,
3189| 170:      missingEvidence: ensureStrings(
3190| 171:        hypothesis.missingEvidence,
3191| 178:    if (anchoredRefs.has(refKey(check.actionRef))) continue;
3192| 179:    const fallbackRefs = [check.actionRef];
3193| 189:        check.supportingEvidence, fallbackRefs,
3194| 193:        check.counterEvidence, fallbackRefs,
3195| 200:      missingEvidence: ensureStrings(
3196| 201:        check.missingEvidence,
3197| 16:  it('parses rows whose unquoted symbol contains a quote character', () => {
3198| 
3199| codex
3200| 262 项单测已全部通过。额外的 Worker 对照测试复现了误判，包括未终止引号吞掉下一条有效记录，以及重复日线已让拆股和分配降级、同日 session 却仍报一致。我会把这些反例和已有回归覆盖分开列出。
3201| exec
3202| /bin/bash -lc "sed -n '45,86p' src/core/validate.ts; sed -n '220,240p' src/core/evidence.ts; sed -n '118,157p' tests/unit/repro-r2-dropped.test.ts; grep -nE 'every|rowRefs|toBe\\(' tests/unit/repro-r2-dropped.test.ts|tail -26; grep -n 'export function' src/io/export.ts; grep -n 'CASH\\|missing\\|cash_amount' src/io/csv.ts |tail -9; grep -n 'const rendered' src/ui/Findings.tsx; sed -n '553,577p' oracle/reference_math.py; cat /tmp/r3rerun|tail -9" in /home/hatch/workspace/p048-establishment-r3
3203|  succeeded in 0ms:
3204| 
3205|   const symbolCount = new Set(rows.map((row) => row.symbol)).size;
3206|   if (symbolCount > LIMITS.maxSymbols) {
3207|     return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
3208|   }
3209| 
3210|   const datesBySymbol = new Map<string, Set<string>>();
3211|   const currencies = new Map<string, string>();
3212|   const issues: ValidationIssue[] = [];
3213|   const validRows: PriceRow[] = [];
3214| 
3215|   for (const row of rows) {
3216|     const issueCount = issues.length;
3217|     const { symbol, date, currency, adjClose } = row;
3218| 
3219|     validateOhlc(row, issues);
3220|     // The CSV parser already rejects negative volume, but validation must also
3221|     // catch rows constructed by any other path.
3222|     if (row.volume < 0n) {
3223|       issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
3224|     }
3225|     if (adjClose?.lte(0)) {
3226|       issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `adj_close must be positive. Received ${adjClose}.`, 'adj_close'));
3227|     }
3228| 
3229|     // R-24: an invalid row must not occupy the (symbol, date) dedupe key
3230|     // or the symbol's currency slot — the first *valid* row wins, and a
3231|     // later valid row for the same key survives when the earlier row was
3232|     // rejected. Two valid rows for one key still yield DUPLICATE.
3233|     if (issues.length === issueCount) {
3234|       const dates = datesBySymbol.get(symbol);
3235|       if (dates?.has(date)) {
3236|         issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
3237|       } else {
3238|         if (currency !== undefined) {
3239|           const expected = currencies.get(symbol);
3240|           if (expected !== undefined && currency !== expected) {
3241|             issues.push(rowIssue(
3242|               row, 'CURRENCY_CONFLICT',
3243|               `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
3244|               'currency',
3245|             ));
3246|         'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
3247|       ),
3248|       counterEvidence: ensureEvidence(
3249|         hypothesis.counterEvidence, fallbackRefs,
3250|         'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
3251|       ),
3252|       alternatives: ensureStrings(
3253|         hypothesis.alternatives,
3254|         'A genuine market price shock can move the price by a split-like ratio.',
3255|       ),
3256|       missingEvidence: ensureStrings(
3257|         hypothesis.missingEvidence,
3258|         'A corporate action record for the suspected split is missing.',
3259|       ),
3260|     });
3261|   }
3262| 
3263|   return drafts;
3264| }
3265| 
3266| function distributionHypothesisText(check: DistributionCheck): string {
3267|     ], 'AAA');
3268|     const session = report.findings.find(
3269|       (f) => f.category === 'SESSION' && f.symbol === 'BBB',
3270|     );
3271|     // Spec-correct: the symbol column is mapped, so an empty symbol cell
3272|     // is unattributable; BBB cannot be verified CONSISTENT.
3273|     expect(session?.status).not.toBe('CONSISTENT');
3274|   });
3275| });
3276| 
3277| describe('N-03 synthetic group evidence refs', () => {
3278|   it('report shape stays valid when every cash row of a date was dropped', async () => {
3279|     const report = await runWorker('n03', DECLARED, [
3280|       {
3281|         role: 'prices', fileName: 'prices.csv',
3282|         text: [PRICE_HEADER,
3283|           'X,2026-03-10,100,100,100,100,98,1',
3284|           'X,2026-03-11,100,100,100,100,100,1',
3285|         ].join('\n'),
3286|       },
3287|       {
3288|         role: 'actions', fileName: 'actions.csv',
3289|         text: [ACTION_HEADER, 'X,2026-03-11,cash_dividend,,,'].join('\n'),
3290|       },
3291|     ]);
3292|     expect(validateAuditReportShape(report)).toEqual([]);
3293|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
3294|     expect(dist).toBeDefined();
3295|     for (const evidence of [...(dist?.supportingEvidence ?? []), ...(dist?.counterEvidence ?? [])]) {
3296|       expect(evidence.rowRefs.length).toBeGreaterThan(0);
3297|     }
3298|   });
3299| });
3300| 
3301| describe('N-07 theoretical cumulative chain with a missing amount', () => {
3302|   it('theoretical cumulative stays undefined after a missing-amount interval', () => {
3303|     const prices = parsePricesCsv([PRICE_HEADER,
3304|       'X,2026-03-09,100,100,100,100,98,1',
3305|       'X,2026-03-10,100,100,100,100,100,1',
3306|       'X,2026-03-11,100,100,100,100,100,1',
3307| 76:    expect(dists.every((f) => f.status !== 'CONSISTENT')).toBe(true);
3308| 100:    expect(session?.status).not.toBe('CONSISTENT');
3309| 124:    expect(session?.status).not.toBe('CONSISTENT');
3310| 129:  it('report shape stays valid when every cash row of a date was dropped', async () => {
3311| 147:      expect(evidence.rowRefs.length).toBeGreaterThan(0);
3312| 205:    expect(dist?.status).not.toBe('CONFIRMED_INCONSISTENCY');
3313| 230:    expect(dist?.status).not.toBe('CONSISTENT');
3314| 255:    expect(split?.status).not.toBe('CONSISTENT');
3315| 278:    expect(dist?.status).toBe('INDETERMINATE');
3316| 280:      .flatMap((e) => e.rowRefs.map((r) => r.row));
3317| 300:    expect(dist?.status).toBe('SUSPECTED_ANOMALY');
3318| 320:    expect(dist?.status).toBe('CONSISTENT');
3319| 348:    expect(split?.status).toBe('INDETERMINATE');
3320| 353:  it('a cash row with an unextractable ex-date downgrades every interval of its symbol', async () => {
3321| 371:    expect(dist?.status).toBe('INDETERMINATE');
3322| 392:    expect(split?.status).toBe('INDETERMINATE');
3323| 82:export function serializeReport(report: AuditReport): string {
3324| 119:export function escapeHtml(text: string): string {
3325| 157:export function csvField(text: string): string {
3326| 188:export function renderFindingsCsv(report: AuditReport): string {
3327| 271:export function renderReportHtml(report: AuditReport): string {
3328| 327:export function exportFileName(report: AuditReport, kind: 'json' | 'html' | 'csv'): string {
3329| 316:    // required field mapped to '' is a missing required column; an
3330| 330:        report('MISSING_REQUIRED_COLUMN', `The column ${describeValue(mappedName)} mapped to ${field} is missing.`, field);
3331| 332:        report('MISSING_REQUIRED_COLUMN', `The required column ${field} is missing.`, field);
3332| 428:  // instead of judging the surviving rows as if nothing were missing.
3333| 537:    if (value === undefined) this.error('MISSING_VALUE', `The required value for ${field} is missing.`, field);
3334| 544:    this.error('MISSING_SYMBOL', 'The symbol is missing.', 'symbol');
3335| 650:    const cashAmount = record.decimal('cash_amount');
3336| 52:  const rendered = expanded ? visible : visible.slice(0, FINDINGS_PAGE_SIZE);
3337| 
3338| 
3339| def audit(fixture_dir):
3340|     config = read_config(fixture_dir)
3341|     price_rows = read_csv(fixture_dir / "prices.csv")
3342|     price_rows.sort(key=lambda row: (row["symbol"], row["date"]))
3343|     prices_by_symbol = {}
3344|     daily_rows = {}
3345|     for row in price_rows:
3346|         price = parse_bar(row)
3347|         adjusted_close = row.get("adj_close")
3348|         price["adj_close"] = Decimal(adjusted_close) if adjusted_close else None
3349|         prices_by_symbol.setdefault(row["symbol"], []).append(price)
3350|         daily_rows[(row["symbol"], row["date"])] = price
3351| 
3352|     actions = read_csv(fixture_dir / "actions.csv", optional=True)
3353|     actions.sort(key=lambda row: row["ex_date"])
3354|     splits, cumulative_price, cumulative_volume, window, windows, cumulative_by_symbol = (
3355|         describe_splits(actions, prices_by_symbol)
3356|     )
3357|     intraday_rows = read_csv(fixture_dir / "intraday.csv", optional=True)
3358|     return {
3359|         "fixture": fixture_dir.name,
3360|         "splits": splits,
3361|         "cumulativePriceFactor": decimal_text(cumulative_price),
3362| 
3363|  Test Files  30 passed (30)
3364|       Tests  262 passed (262)
3365|    Start at  04:45:03
3366|    Duration  18.78s (tests 85%, import 10%, transform 3%, worker 1%)
3367| 
3368|     Isolate  30 workers spawned · ~664ms startup each (spawn + environment, per file)
3369|              at least ~5.97s faster with isolate: false — reuses workers across files instead of one per file
3370| 
3371| 
3372| exec
3373| /bin/bash -lc "cat >>/tmp/r3.ts <<EOF
3374| import assert from 'node:assert/strict'
3375| import {serializeReport,renderFindingsCsv,renderReportHtml} from '"'$PWD/src/io/export'"'
3376| for(let name of ['same.csv','prices:same.csv']){
3377| let rep=await runWorker('id',DECLARED,[[PRICE_HEADER,...P,p(10)],[ACTION_HEADER,S,C],[INTRA_HEADER,B]].map((x,i)=>({role:['prices','actions','intraday'][i],fileName:i===1?name:'same.csv',text:x.join('\\n')})).reverse())
3378| let keys=rep.inputManifest.map(m=>m.role+':'+m.fileName)
3379| assert.deepEqual(keys,['prices:same.csv','actions:'+name,'intraday:same.csv'])
3380| for(let e of rep.findings.flatMap(f=>[...f.supportingEvidence,...f.counterEvidence]))for(let ref of e.rowRefs)assert.equal(keys.filter(x=>x===ref.file).length,1)
3381| for(let out of [serializeReport(rep),renderFindingsCsv(rep),renderReportHtml(rep)])for(let k of keys)assert(out.includes(k))
3382| }
3383| await r('reverse',[...P.slice(0,5),p(10).replace('50,50,50,50','70,70,70,70'),...P.slice(5)],[S,C],[B])
3384| await r('over2',P,[S,...Array(10000).fill(C)])
3385| await r('only',P,[C.replace(',2,',',,')])
3386| await r('outside2',P,[S,C,C.replace('-10','-11').replace(',2,',',,').slice(1)])
3387| await r('splitbad',P,[S,C,'X,xxx,stock_split,,x,1'])
3388| await r('blank',P,[S,C],[B,'\"'])
3389| EOF
3390| sed -i '/"'^console.log(id/i for(let x of f.findings){for(let e of x.counterEvidence.filter(e=>e.formulaId.includes("DROP"))){assert(!["CONSISTENT","CONFIRMED_INCONSISTENCY"].includes(x.status));assert(e.rowRefs.length>0);assert(x.missingEvidence.some(t=>/drop/i.test(t)))} }'"\\nif([\"splitbad\",\"blank\",\"over2\"].includes(id))console.log(f.inputManifest.map(m=>m.rowCount),f.findings.map(x=>x.missingEvidence.filter(t=>/drop/i.test(t))))' /tmp/r3.ts
3391| node_modules/.bin/esbuild /tmp/r3.ts --bundle --platform=node --format=esm --outfile=/tmp/r3.mjs && node /tmp/r3.mjs|tail -21; grep -n 'droppedActionRefs' src/core/evidence.ts; sed -n '420,439p' src/core/session-audit.ts; grep -nE 'function isBlank|return cells' src/io/csv.ts; grep -nE 'rowCount|test\\(' tests/privacy/perf.spec.ts|tail -10" in /home/hatch/workspace/p048-establishment-r3
3392|  succeeded in 556ms:
3393| 
3394|   ../../../../tmp/r3.mjs  201.8kb
3395| 
3396| ⚡ Done in 44ms
3397| outside2 SP10=CONSISTENT:/0 DI10=INDETERMINATE:a4/1 VAundefined=INDETERMINATEMISSING_SYMBOL
3398| [ 10, 3 ] [
3399|   [
3400|     '1 row(s) inside the judged window were dropped before the audit (INVALID_DATE); at least one dropped row could not be attributed to a symbol or date; the window input is incomplete.'
3401|   ],
3402|   [
3403|     '1 split record(s) inside the observation interval were dropped before the audit (INVALID_DATE); the split factor is unknown.'
3404|   ],
3405|   [],
3406|   []
3407| ]
3408| splitbad SP10=INDETERMINATE:a4/1 DI10=INDETERMINATE:a4/1 VAundefined=INDETERMINATEINVALID_DATE VAundefined=INDETERMINATEINVALID_NUMBER
3409| [ 10, 2, 1 ] [
3410|   [],
3411|   [],
3412|   [
3413|     '1 intraday row(s) for this session date were dropped before the audit (PARSE_UNTERMINATED_QUOTE); at least one dropped row could not be attributed to a symbol or session date; their session labels and values are unavailable.'
3414|   ],
3415|   []
3416| ]
3417| blank SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEPARSE_UNTERMINATED_QUOTE
3418| 275:      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
3419| 280:      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
3420|   };
3421| }
3422| 
3423| export function checkSessions(
3424|   prices: readonly PriceRow[],
3425|   intraday: readonly IntradayBar[],
3426|   config: AuditConfig,
3427|   droppedIntraday: readonly DroppedRow[] = [],
3428| ): SessionCheck[] {
3429|   const dailyByKey = new Map<string, PriceRow>();
3430|   for (const row of prices) {
3431|     dailyByKey.set(`${row.symbol}\u0000${row.date}`, row);
3432|   }
3433| 
3434|   interface SessionGroup {
3435|     symbol: string;
3436|     sessionDate: string;
3437|     bars: IntradayBar[];
3438|     dropped: DroppedRow[];
3439|   }
3440| 355:function isBlank(cells: string[]): boolean {
3441| 356:  return cells.every((cell) => cell.trim() === '');
3442| 42:  /** Exact manifest rowCount per role (R-25: proves the full input ran). */
3443| 43:  rowCounts: Record<string, string>;
3444| 67:  // manifest rowCounts must match the generated files exactly.
3445| 68:  for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
3446| 69:    await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
3447| 99:test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
3448| 107:    { rowCounts: { prices: '50000' } },
3449| 113:test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
3450| 124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
3451| 
3452| exec
3453| /bin/bash -lc "node /tmp/r3.mjs|grep -E 'reverse|over2|only|10001'; sed -n '81,110p' src/io/export.ts; sed -n '88,103p' src/core/validate.ts; sed -n '91,110p' tests/unit/repro-r2-status.test.ts; sed -n '44,56p' src/ui/Findings.tsx; sed -n '188,197p' src/core/split-audit.ts; grep -n 'UNTERMINATED\\|MISMATCH' src/core/evidence.ts; grep -nE '"'^[''^/]*it'"\\(' tests/unit/repro-r11*|tail -6; grep -n 'isBlank' src/io/csv.ts" in /home/hatch/workspace/p048-establishment-r3
3454|  succeeded in 1088ms:
3455| reverse SP10=SUSPECTED:p8/1 DI10=SUSPECTED:p8/1 SE10=CONFIRMED:/0 VAundefined=CONFIRMEDDUPLICATE_SYMBOL_DATE
3456| [ 10, 10001 ] [ [], [] ]
3457| over2 SP10=SUSPECTED:/0 VAundefined=INDETERMINATETOO_MANY_ROWS
3458| only SP10=SUSPECTED:/0 DI10=INDETERMINATE:a2/1 VAundefined=INDETERMINATEMISSING_ACTION_FIELD
3459|  */
3460| export function serializeReport(report: AuditReport): string {
3461|   const serialized = {
3462|     schema_version: report.schemaVersion,
3463|     app_version: report.appVersion,
3464|     created_at: report.createdAt,
3465|     input_manifest: report.inputManifest.map((entry) => ({
3466|       role: entry.role,
3467|       file_name: entry.fileName,
3468|       sha256: entry.sha256,
3469|       bytes: entry.byteSize,
3470|       rows: entry.rowCount,
3471|     })),
3472|     config: {
3473|       price_basis: report.config.priceBasis,
3474|       volume_basis: report.config.volumeBasis,
3475|       adj_close_semantics: report.config.adjCloseSemantics,
3476|       dividends_field_semantics: report.config.dividendsFieldSemantics,
3477|       price_tolerance_pct: report.config.priceTolerancePct,
3478|       volume_support_tolerance_pct: report.config.volumeSupportTolerancePct,
3479|       session_price_tolerance_pct: report.config.sessionPriceTolerancePct,
3480|       session_volume_tolerance_pct: report.config.sessionVolumeTolerancePct,
3481|     },
3482|     summary: {
3483|       consistent: report.summary.CONSISTENT,
3484|       suspected_anomaly: report.summary.SUSPECTED_ANOMALY,
3485|       confirmed_inconsistency: report.summary.CONFIRMED_INCONSISTENCY,
3486|       indeterminate: report.summary.INDETERMINATE,
3487|     },
3488|     findings: report.findings.map(serializeFinding),
3489|         }
3490|         if (issues.length === issueCount) {
3491|           if (dates) dates.add(date);
3492|           else datesBySymbol.set(symbol, new Set([date]));
3493|           if (currency !== undefined && !currencies.has(symbol)) currencies.set(symbol, currency);
3494|         }
3495|       }
3496|     }
3497| 
3498|     if (issues.length === issueCount) validRows.push(row);
3499|   }
3500| 
3501|   return { rows: validRows, issues };
3502| }
3503| 
3504| export function validateActions(rows: CorporateAction[]): ValidationResult<CorporateAction> {
3505|         ].join('\n'),
3506|       },
3507|       {
3508|         role: 'actions' as const, fileName: 'actions.csv',
3509|         text: [ACTION_HEADER, 'X,2026-03-11,cash_dividend,2,,'].join('\n'),
3510|       },
3511|     ];
3512|     const unknown = await runWorker('n04-plain-unknown', { ...DECLARED, priceBasis: 'UNKNOWN' }, files);
3513|     expect(unknown.findings.find((f) => f.category === 'DISTRIBUTION')?.status)
3514|       .toBe('SUSPECTED_ANOMALY');
3515|     const declared = await runWorker('n04-plain-declared', DECLARED, files);
3516|     expect(declared.findings.find((f) => f.category === 'DISTRIBUTION')?.status)
3517|       .toBe('CONFIRMED_INCONSISTENCY');
3518|   });
3519| });
3520| 
3521| describe('N-05 file identity double collision', () => {
3522|   it('every RowRef resolves to exactly one manifest entry when a literal name equals an identity', async () => {
3523|     const report = await runWorker('n-c', DECLARED, [
3524|       {
3525|       return true;
3526|     });
3527|   }, [findings, statusFilter, categoryFilter, symbolFilter, search]);
3528| 
3529|   // Render at most one page of rows: a 250k-bar audit yields thousands
3530|   // of findings, and painting every row delays the results view. The
3531|   // full list is one click away, and selecting a finding outside the
3532|   // rendered page (e.g. from the timeline) expands the list.
3533|   const rendered = expanded ? visible : visible.slice(0, FINDINGS_PAGE_SIZE);
3534|   useEffect(() => {
3535|     setExpanded(false);
3536|   }, [statusFilter, categoryFilter, symbolFilter, search, findings]);
3537|   useEffect(() => {
3538| export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
3539|   if (status === 'CONSISTENT') return 'INDETERMINATE';
3540|   if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
3541|   return status;
3542| }
3543| 
3544| /**
3545|  * Whether a dropped row dated `date` would have fallen inside the judged
3546|  * window: within the isolation bounds, and not displaced by a full
3547|  * window on its side (a full pre window of 5 rows already excludes
3548| 28:export const SPLIT_FACTOR_MISMATCH = 'SPLIT_FACTOR_MISMATCH';
3549| 127:  return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
3550| 447:  'PARSE_UNTERMINATED_QUOTE',
3551| 45:  it('every row ref resolves to exactly one manifest hash', async () => {
3552| 73:  it('indeterminate session evidence cites the daily row and the unknown bar', async () => {
3553| 98:  it('a missing session label alone does not confirm an inconsistency', async () => {
3554| 116:  it('an oversized-file error is indeterminate, not a formula violation', () => {
3555| 355:function isBlank(cells: string[]): boolean {
3556| 398:    if (isBlank(cells)) continue;
3557| 487:    if (tokenized.error === undefined && isBlank(cells)) continue;
3558| 
3559| exec
3560| /bin/bash -lc "cat >>/tmp/r3.ts <<'EOF'
3561| await r('cleanCash',P,[C])
3562| await r('orphanCash',P,[C,C.replace('-10','-11').slice(1)])
3563| await r('badCash',P,[C,C.replace('-10','-11')])
3564| await r('sameDayBad',P,[C,C.replace(',2,',',,')])
3565| await r('afterShort',[...P.slice(0,-1),'X,2026-03-15,x,1,1,1,1,1'])
3566| await r('suspect',P,[],[])
3567| EOF
3568| node_modules/.bin/esbuild /tmp/r3.ts --bundle --platform=node --format=esm --outfile=/tmp/r3.mjs && node /tmp/r3.mjs|tail -6; sed -n '296,319p' tests/e2e/audit-flow.spec.ts; grep -nE 'file|File' src/ui/Overview.tsx|head; grep -nE 'it\\(' tests/unit/repro-r2-csv.test.ts; sed -n '52,68p' tests/unit/validation-codes.test.ts; git diff --stat" in /home/hatch/workspace/p048-establishment-r3
3569|  succeeded in 1547ms:
3570| 
3571|   ../../../../tmp/r3.mjs  202.1kb
3572| 
3573| ⚡ Done in 76ms
3574| cleanCash SP10=SUSPECTED:/0 DI10=CONSISTENT:/0
3575| orphanCash SP10=SUSPECTED:/0 DI10=INDETERMINATE:a3/1 VAundefined=INDETERMINATEMISSING_SYMBOL
3576| badCash SP10=SUSPECTED:/0 DI10=CONSISTENT:/0 DI11=CONFIRMED:/0
3577| sameDayBad SP10=SUSPECTED:/0 DI10=INDETERMINATE:a3/1 VAundefined=INDETERMINATEMISSING_ACTION_FIELD
3578| afterShort SP10=INDETERMINATE:p11/1 DI10=CONFIRMED:/0 VAundefined=INDETERMINATEINVALID_NUMBER
3579| suspect SP10=SUSPECTED:/0
3580|     for (let i = 0; i < 251; i += 1) {
3581|       days.push(new Date(start + i * 86_400_000).toISOString().slice(0, 10));
3582|     }
3583|     const pricesCsv = [
3584|       'symbol,date,open,high,low,close,adj_close,volume',
3585|       ...days.map((date) => `X,${date},100,100,100,100,100,1`),
3586|     ].join('\n');
3587|     const intradayCsv = [
3588|       'symbol,session_date,timestamp,session,open,high,low,close,volume',
3589|       ...days.map((date) => `X,${date},${date}T10:00:00Z,regular,100,100,100,100,1`),
3590|     ].join('\n');
3591|     await page.getByTestId('file-prices').setInputFiles({
3592|       name: 'many-prices.csv', mimeType: 'text/csv', buffer: Buffer.from(pricesCsv),
3593|     });
3594|     await page.getByTestId('file-intraday').setInputFiles({
3595|       name: 'many-intraday.csv', mimeType: 'text/csv', buffer: Buffer.from(intradayCsv),
3596|     });
3597|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
3598|     await goToProfile(page);
3599|     await setProfile(page, fixtureProfile('AA-07'));
3600|     await runAudit(page, 60_000);
3601| 
3602|     await expect(page.getByTestId('findings-count'))
3603|       .toHaveText('Showing 250 of 251 matching findings (251 total)');
3604| 46:          <tr><th>Role</th><th>File</th><th>Rows</th><th>Bytes</th><th>SHA-256</th></tr>
3605| 50:            <tr key={`${entry.role}-${entry.fileName}`} data-testid={`manifest-row-${entry.role}`}>
3606| 52:              <td>{entry.fileName}</td>
3607| 61:      <h3>Declared profile</h3>
3608| 50:  it('valid row after a malformed-quote row survives with a row-level error', () => {
3609| 60:  it('the malformed record enters droppedRows with its physical line and identity', () => {
3610| 75:  it('a malformed-quote cash row downgrades its distribution through droppedRows', async () => {
3611| 98:  it('reports PARSE_UNTERMINATED_QUOTE on the record start line and drops only that record', () => {
3612| 109:  it('an unterminated intraday record downgrades the session day through droppedRows', async () => {
3613| 129:  it('CR-only file with a quoted field parses with correct physical rows', () => {
3614| 137:  it('quoted field with embedded CRLF keeps later physical rows correct', () => {
3615|       }
3616|     }
3617|   });
3618| 
3619|   it('grades parse failures INDETERMINATE and parsed contradictions CONFIRMED', () => {
3620|     const grade = (code: string) =>
3621|       validationStatusForIssue({ code, severity: 'ERROR', message: 'probe' });
3622|     // Parse failures (N-06): unparseable values confirm nothing.
3623|     for (const code of ['INVALID_NUMBER', 'INVALID_DATE', 'INVALID_TIMESTAMP', 'RAGGED_ROW', 'INVALID_CSV']) {
3624|       expect(grade(code), code).toBe('INDETERMINATE');
3625|     }
3626|     // Parsed domain contradictions confirm.
3627|     for (const code of [
3628|       'INVALID_VOLUME', 'NON_POSITIVE_PRICE', 'INVALID_OHLC', 'DUPLICATE_SYMBOL_DATE',
3629|       'INVALID_CASH_AMOUNT', 'INVALID_SPLIT_RATIO', 'CURRENCY_CONFLICT',
3630|     ]) {
3631|       expect(grade(code), code).toBe('CONFIRMED_INCONSISTENCY');
3632| 
3633| exec
3634| /bin/bash -lc "cat >>/tmp/r3.ts <<'EOF'
3635| await r('doubleAction',P,[S,C,'\"X\"z,2026-03-10,\"cash_\"dividend,2,,'])
3636| await r('doubleDate',P,[S,C],[B,'\"X\"z,\"2026-03-\"11,2026-03-10T10:00:00Z,regular,50,50,50,50,2'])
3637| await r('singleAction',P,[S,C,'X,2026-03-10,\"cash_\"dividend,2,,'])
3638| await r('overQuote',P,[S,C],[B,'X,2026-03-10,\"oops'])
3639| EOF
3640| node_modules/.bin/esbuild /tmp/r3.ts --bundle --platform=node --format=esm --outfile=/tmp/r3.mjs && node /tmp/r3.mjs |tail -4; sed -n '192,198p' 05_code_review/REVIEW_REPORT_R2.md; sed -n '445,458p' src/io/csv.ts; grep -n 'rowCount\\|dataRowCount' tests/unit/csv-parse.test.ts|head" in /home/hatch/workspace/p048-establishment-r3
3641|  succeeded in 1025ms:
3642| 
3643|   ../../../../tmp/r3.mjs  202.4kb
3644| 
3645| ⚡ Done in 27ms
3646| doubleAction SP10=CONSISTENT:/0 DI10=INDETERMINATE:a4/1 VAundefined=INDETERMINATEINVALID_CSV
3647| doubleDate SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEINVALID_CSV
3648| singleAction SP10=INDETERMINATE:a4/1 DI10=INDETERMINATE:a4/1 VAundefined=INDETERMINATEINVALID_CSV
3649| overQuote SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEPARSE_UNTERMINATED_QUOTE
3650| - **位置**：`src/io/csv.ts:81-110,190-218,377-386,411-420`
3651| - **问题**：扫描器将字段内第一个非转义闭引号视为引用结束；记录解析器在闭引号后跟非分隔符字符时继续寻找下一个闭引号（吞并后续行）。两状态机记录数不一致 → `PARSE_STRUCTURE_MISMATCH` 整文件拒绝，后续有效行丢失，错误归属退化为文件级。
3652| - **触发**：actions CSV 第 2 行 `"AAA"x,2026-03-01,cash_dividend,2`、第 3 行有效记录 → 整文件 0 行可用（实测断言失败）。fail-closed（不产生错误结论），但可定位的畸形行未保留真实物理行与具体错误，有效行被连带拒绝。属 C-02 修复（扫描/解析语义一致）的残余分歧面。
3653| - **期望**（§7.4、计划 §0）：可定位的畸形记录保留真实起始物理行与 INVALID_CSV 错误，其余有效行保留；无法可靠恢复时拒绝整体并报告明确位置。
3654| - **复现**：`repro-r2-astra.test.ts` N-11（rows 为空，断言失败）。
3655| - **修复方向**：统一两状态机对畸形尾随引号的恢复语义（解析器在闭引号后遇非分隔符时按扫描器语义结束引用、字段余部按未引用文本续读并记录行级错误），或记录数不一致时降级为逐行保守模式而非整文件拒绝。
3656| 
3657|   ) => {
3658|     // Fix-2 N-11: a tokenizer-error field's recovered value is a guess
3659|     // (e.g. `"X"y` recovers as `Xy`), so attribution treats it as
3660|     // unextractable and the checks downgrade conservatively. An
3661|     // unterminated quote also swallows every later field.
3662|     const reliable = (field: string): boolean => {
3663|       if (tokenizerError === undefined) return true;
3664|       const columnIndex = columns.get(field);
3665|       if (columnIndex === undefined) return true;
3666|       return tokenizerError.code === 'PARSE_UNTERMINATED_QUOTE'
3667|         ? columnIndex < tokenizerError.fieldIndex
3668|         : columnIndex !== tokenizerError.fieldIndex;
3669|     };
3670|     const attributedValue = (field: string): string | undefined =>
3671| 31:    expect(result.dataRowCount).toBe(2);
3672| 
3673| codex
3674| # P048 ActionAudit — T013 Round 3 定向复审报告
3675| 
3676| **被审提交：`b6946c5`｜结论：NO-GO，暂不可进入 T014 发布冻结。**
3677| 
3678| 本轮复审确认 fix-2 已解决多数原始复现问题，但组合输入仍能产生错误的 `CONSISTENT` 和 `CONFIRMED_INCONSISTENCY`。尤其是多字段 CSV 错误、未终止引号吞并后续记录，以及被删日线未传播至 session 检查。
3679| 
3680| | 项目 | 结果 |
3681| |---|---:|
3682| | 复审条目 | 21 |
3683| | FIXED | 16 |
3684| | PARTIALLY_FIXED | 5 |
3685| | NOT_FIXED | 0 |
3686| | 新发现 P0 | 3 |
3687| | 新发现 P1 | 2 |
3688| | 新发现 P2 | 2 |
3689| | 新发现 P3 | 0 |
3690| | 单元测试 | **262/262 通过** |
3691| 
3692| 本轮使用本地源码、合成 CSV、实际 `handleAuditRequest` Worker 处理函数及独立 Python oracle。额外复现脚本仅存放在 `/tmp`，未修改仓库受版本控制的文件。首次单测因沙箱限制无法启动 Python，解除该执行限制后完整复跑通过。
3693| 
3694| 冻结规格在当前工作树内没有副本，使用了本地已有的 `p048-extracted/PROJECT_BOOK.md`、`IMPLEMENTATION_PLAN.md`，版本均为 1.0.0。浏览器 E2E 和性能门禁本轮进行了源码与断言复查，未重新计时运行。
3695| 
3696| 另有一处术语差异：实际冻结规格 §6.5 和代码使用 `SUSPECTED_ANOMALY`，下文简称 SUSPECTED。
3697| 
3698| ---
3699| 
3700| # 1. 逐条裁定表
3701| 
3702| 为缩短表格，以下文件使用简写，行号均针对 `b6946c5`。
3703| 
3704| | 简写 | 实际文件 |
3705| |---|---|
3706| | CSV | `src/io/csv.ts` |
3707| | W | `src/worker/audit.worker.ts` |
3708| | A | `src/core/audit.ts` |
3709| | S | `src/core/split-audit.ts` |
3710| | D | `src/core/distribution-audit.ts` |
3711| | T | `src/core/session-audit.ts` |
3712| | V | `src/core/validate.ts` |
3713| | E | `src/core/evidence.ts` |
3714| | O | `oracle/reference_math.py` |
3715| | RD | `tests/unit/repro-r2-dropped.test.ts` |
3716| | RS | `tests/unit/repro-r2-status.test.ts` |
3717| | RC | `tests/unit/repro-r2-csv.test.ts` |
3718| | OP | `tests/unit/oracle-parity.test.ts` |
3719| | E2E | `tests/e2e/audit-flow.spec.ts` |
3720| 
3721| 测试名称较长的，以文件行号及可唯一定位的用例名称前缀标识。
3722| 
3723| ## 1.1 Round 1 遗留六项
3724| 
3725| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
3726| |---|---|---|---|---|
3727| | R-04 | **PARTIALLY_FIXED** | CSV:435–479；W:183–188；T:209–220、455–465 | `repro-r04-r08-r10-r17-sessions.test.ts:47` `session is not consistent when a same-day bar has no label`；RD:81、105。部分有效，主要断言非一致 | 直接缺标签、非法日历日期、空 symbol 已修复，但多畸形字段和吞行仍可绕过保守归属，见 M-01、M-02。 |
3728| | R-05 | **PARTIALLY_FIXED** | D:358–359、403–404、799–852、885–891 | RD:55 `both interval members downgrade...`、129 `report shape stays valid...`、210 `distribution is not CONSISTENT...`。覆盖原始路径，但未精确验证全部成员和引用 | 已实现区间传播及合成组，但多个畸形字段仍可能造成错误行动归属，且缺 symbol、日期可靠时存在区间外误降级。 |
3729| | R-11 | **FIXED** | W:125–149、166–173；E:376–397 | `repro-r11-r12-r14-traceability.test.ts:45` `every row ref resolves to exactly one manifest hash`；RS:108、136。有效 | Worker 全部 sourceFile 使用角色身份，manifest 保留原名。额外实测三文件同名和冒号字面名均唯一解析。 |
3730| | R-14 | **FIXED** | CSV:566–581；V:63–65、121–124；E:412–470 | `validation-codes.test.ts:34、47、56`，RS:158、170、186。有效 | 输入解析失败与已解析的域矛盾分级分离，码集互斥且有陈旧码检查。负数 CSV 的词法分类另见观察说明。 |
3731| | R-18 | **FIXED** | O:161–208、220–308、310–347、360–445 | OP:174、195、225、280 四项现算测试。有效但覆盖范围有限 | R2 指定的锚点、INCLUDES、断链、同日多拆股四个数学差异已对齐。未证明完整解析及 droppedRows 等价。 |
3732| | R-21 | **FIXED** | `src/ui/App.tsx:56–86、132–156、271、294`；`ImportWizard.tsx:110–119、133–139` | E2E:234 flow 10、258 flow 11。有真实时序断言，但双向并发覆盖不足 | demo 和手动导入已共享每角色代次，过期读取不得提交或清除新代次加载状态。 |
3733| 
3734| ## 1.2 Round 2 新发现十五项
3735| 
3736| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
3737| |---|---|---|---|---|
3738| | N-01 | **FIXED** | D:824–841、885–891 | RD:55 `both interval members downgrade when one member amount is missing`。偏弱 | 区间内归并去重后传给每个成员。本轮实测两个成员均 INDETERMINATE 且引用同一被删行；原测试只要求结果非空且均非一致。 |
3739| | N-02 | **PARTIALLY_FIXED** | CSV:435–456、467–479；T:455–465 | RD:81 `a 2026-02-30 intraday row...`、105 `the dropped row is not silently attributed...`。部分有效 | R2 两个原始输入已修复，多个错误字段仍会错误保留猜测出的身份，见 M-01。 |
3740| | N-03 | **FIXED** | D:358–359、478–489；E:275、280 | RD:129 `report shape stays valid when every cash row of a date was dropped`。有效但不充分 | 合成组有被删记录引用，报告结构有效。本轮另验证实际 actions 行号。 |
3741| | N-04 | **FIXED** | D:300–335 | RS:58 `double-count match does not CONFIRM...`、84 `a plain mismatch also downgrades...`。有效 | 三个确认分支共用 `confirm()`，UNKNOWN 统一降 SUSPECTED，匹配时保持 INDETERMINATE。 |
3742| | N-05 | **FIXED** | W:118–149、164–173；E:376–397 | RS:108 `every RowRef resolves to exactly one manifest entry...`、136 `identities stay unique...`。强 | 直接检验身份集合唯一及全部 RowRef 恰映射一个 manifest 条目，符合 §7.4。 |
3743| | N-06 | **FIXED** | CSV:40、566–581；V:121–124；E:438–447 | RS:158 `volume "N/A"...`、170 `split_num "unknown"...`、186 `a parsed but misdirected split ratio...`。有效 | 非数值和超长整数均进入 INVALID_NUMBER，已解析的反向比例仍确认矛盾。 |
3744| | N-07 | **FIXED** | D:179–189、403–404、459–461、917–933 | RD:153 `theoretical cumulative stays undefined...`、397 `the observed chain continues...`。强 | 缺失金额使理论乘数及后续累计保持 undefined，观察链独立。 |
3745| | N-08 | **FIXED** | S:151–177 | RS:204 `recorded 21:10 with observed 1.9...`、223 `a separated alternative still confirms...`。强 | 已按协调员修订的三条件标准同时验证阴性及阳性。 |
3746| | N-09 | **FIXED** | O:175–194、243–308、310–347、415–445 | OP:174、195、225、280。有效 | Python 独立计算四种原始差异，当前 parity 全过。 |
3747| | N-10 | **FIXED** | `App.tsx:70–86、139–154`；`ImportWizard.tsx:112–118、134` | E2E:258 `flow 11: demo load and manual pick share the load generation...`。部分有效 | 代码代次守卫成立。flow 11 第二次 demo 在手动读取完成后启动，未真正覆盖相反方向并发。 |
3748| | N-11 | **PARTIALLY_FIXED** | CSV:120–214、446–456、489–495 | RC:50、60、75、98、109、129、137。部分有效 | 尾随畸形引号恢复已修复。未终止引号仍可能吞后续有效行，单行多个错误也仅保存首个错误。 |
3749| | N-12 | **FIXED** | `src/ui/Findings.tsx:52、100` | E2E:293 `flow 12: findings count matches the rendered rows beyond one page`。有效 | 数量同时区分 rendered、matching、total，测试验证 250/251 和展开结果。 |
3750| | N-13 | **FIXED** | D:449–460、585–594、686–692、844–852 | RD:182 `distribution is not CONFIRMED...`、325 `downgrades the recorded split check...`。部分有效 | 区间内删除拆股使剥离因子不可计算，实际返回 INDETERMINATE。原始分配测试只要求非确认。 |
3751| | N-14 | **PARTIALLY_FIXED** | D:799–803；S:240–248；CSV:446–462 | RD:210 `distribution is not CONSISTENT when a same-date row of unknown type was dropped`。偏弱 | 普通拼写错误已覆盖两个检查通道，但畸形 action_type 作为第二个错误字段时可被错误认作已知现金类型，见 M-01。 |
3752| | N-15 | **FIXED** | W:196–203；S:200–211、233–239、417、798–820；D:469–471、857–865 | RD:235、262、284、303、374。有效，首个用例偏弱 | R2 指定的拆股与分配传播已经实现，满窗、短窗、区间隔离及双向降级实测正确。日线到 session 的遗漏单列 M-03。 |
3753| 
3754| **裁定口径：** 对原始缺陷已经修复、但新增独立检查通道遗漏的情况，保留原条目 FIXED 并新增 M 项。对于同一个归属或错误恢复契约仍存在直接反例的条目，判 PARTIALLY_FIXED。
3755| 
3756| ## 1.3 FIX2_REPORT §5 五项偏离复核
3757| 
3758| | 偏离 | 裁定 | 代码与理由 |
3759| |---|---|---|
3760| | ① 未识别类型扩大至拆股窗口 | **接受，有实现例外** | S:240–248 排除已知现金类，将其余可能含拆股的记录按窗口保守传播。S:188–192、417 保证只降不升。正常未知字符串路径正确，但多错误字段使类型被错误恢复，见 M-01。 |
3761| | ② 理论链断裂扩展至货币冲突、派生负值 | **接受** | D:397–410、459–461、921–925；O:415–438。输入单位冲突或普通金额为负时无法建立可信乘数，断链符合 §6.3、§6.5。 |
3762| | ③ tokenizer 错误字段不得用于归属 | **原则接受，实现不完整** | CSV:167–180 使用 `error ??=`，CSV:450–456 只排除单个 fieldIndex。多字段错误和未终止引号存在 M-01、M-02。 |
3763| | ④ 分配价格覆盖包含两端点 | **接受** | D:857–865。与端点同日的被删价格可能竞争端点，实测重复日期同时触发 VALIDATION 及分配降级。行动日期仍应采用开闭区间。 |
3764| | ⑤ 移除 PARSE_STRUCTURE_MISMATCH | **接受** | CSV:120–214、379；E:438–452；`validation-codes.test.ts:34–54`。单 tokenizer 后无需双扫描一致性错误码，现有码集检查通过。 |
3765| 
3766| 五项偏离中，**第三项的实际实现产生了新的 P0 反例**。
3767| 
3768| ---
3769| 
3770| # 2. droppedRows 传播矩阵抽查
3771| 
3772| ## 2.1 测试方法
3773| 
3774| 直接调用 `src/worker/audit.worker.ts` 导出的 `handleAuditRequest`，传入 UTF-8 CSV 字节，检查 RESULT 中的 findings、状态、counterEvidence、missingEvidence、manifest 和 RowRef。
3775| 
3776| 测试配置：
3777| 
3778| ```text
3779| priceBasis              UNADJUSTED
3780| volumeBasis             UNADJUSTED
3781| adjCloseSemantics       TOTAL_RETURN_ADJUSTED
3782| dividendsFieldSemantics ORDINARY_ONLY
3783| ```
3784| 
3785| 基础数据为 X，日期 2026-03-05 至 2026-03-14：
3786| 
3787| ```csv
3788| symbol,date,open,high,low,close,adj_close,volume
3789| X,2026-03-09,100,100,100,100,98,1
3790| X,2026-03-10,50,50,50,50,50,2
3791| ```
3792| 
3793| 03-05～09 每日使用首行数值，03-10～14 每日使用第二行数值，构成拆股前后各五行。
3794| 
3795| 基础行动：
3796| 
3797| ```csv
3798| symbol,ex_date,action_type,cash_amount,split_num,split_den
3799| X,2026-03-10,stock_split,,2,1
3800| X,2026-03-10,cash_dividend,2,,
3801| ```
3802| 
3803| 基础 intraday：
3804| 
3805| ```csv
3806| symbol,session_date,timestamp,session,open,high,low,close,volume
3807| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
3808| ```
3809| 
3810| 基础结果为 SPLIT CONSISTENT、DISTRIBUTION CONFIRMED、SESSION CONSISTENT。刻意保留一个分配不匹配，便于检查 CONFIRMED 的降级方向。移除拆股行动后，分配基线为 CONSISTENT，跳变假设为 SUSPECTED。
3811| 
3812| 下表使用：
3813| 
3814| - **C** = CONSISTENT
3815| - **I** = INDETERMINATE
3816| - **S** = SUSPECTED_ANOMALY
3817| - **F** = CONFIRMED_INCONSISTENCY
3818| - `p12`、`a4`、`i3` 分别表示 prices 第 12 行、actions 第 4 行、intraday 第 3 行。实际 RowRef 包含完整角色身份。
3819| 
3820| ## 2.2 组合测试结果
3821| 
3822| | # | 组合与关键输入 | 预期 | 实际路径与结果 | 判定 |
3823| |---|---|---|---|---|
3824| | 01 | 价格，归属齐全，追加 `X,2026-03-10,abc,50,50,50,50,2` | 拆股 C→I，分配 F→S，validation I | CSV:563、507 → W:198–203 → S:233–239、417；D:469–471、857–865。实际 I/S/I，均引用 p12 | 正确 |
3825| | 02 | 价格，归属齐全，追加同日有效重复价格 | 拆股 C→I，分配 F→S，重复键 validation F | V:74–77 → W:48–70、198–203 → S:417、D:469。实际 I/S/F，引用 p12 | 正确 |
3826| | 03 | 无拆股记录，价格重复 | 无记录假设保持 S，不得 C/F，并附缺失事实 | S:798–820、842。实际 S，引用 p12，missingEvidence 有 dropped | 正确 |
3827| | 04 | 现金，归属齐全，追加 `X,2026-03-10,cash_dividend,,,` | 分配 I，拆股不受已知现金类型影响 | V:133–136 → W:189–195 → D:403–404、824–841。实际 I，引用 a4；拆股 C | 正确 |
3828| | 05 | 仅 03-08、03-10 两个价格端点，03-09 缺金额，03-10 有现金 | 两个区间成员均 I，引用同一被删行 | D:824–841、868–891。实际 03-09、03-10 均 I、均引用 a3 | 正确 |
3829| | 06 | 拆股方向错误 `X,2026-03-10,stock_split,,1,2` | 拆股 I、分配 I、validation F | V:121–124 → W:189–195 → S:240–248、D:456–460。实际 I/I/F，引用 a4 | 正确 |
3830| | 07 | 未识别类型 `X,2026-03-10,typo,2,,` | 拆股和分配均 I | CSV:591–600、462 → S:240–248、D:799–803。实际 I/I，引用 a4 | 正确 |
3831| | 08 | 拆股，仅 symbol 可提取 `X,xxx,stock_split,,x,1` | X 的相关拆股和分配均 I | CSV:435–440 → S:246–248、D:847–849。实际 I/I，均引用 a4，但分配误称确定落在区间内 | 状态正确，M-06 |
3832| | 09 | intraday，归属齐全，session=`bad` | SESSION C→I，validation I | CSV:591–600 → W:183–188 → T:209–220、309–315、370–376。实际 I，引用 i3 | 正确 |
3833| | 10 | intraday，归属齐全，timestamp=`2026-03-10Z` | SESSION C→I | CSV:489–507 → T:455–465、209–220。实际 I，INVALID_TIMESTAMP，引用 i3 | 正确 |
3834| | 11 | intraday，仅 symbol，session_date=`xxx` | X 全部 session I | CSV:435–440 → T:455–465。实际 I，引用 i3，注明归属不明 | 正确 |
3835| | 12 | intraday，symbol、session_date 均空 | 所有相关 session I | CSV:467–479 → T:455–465。实际 I，引用 i3；validation MISSING_SYMBOL、MISSING_VALUE | 正确 |
3836| | 13 | intraday，volume 为 65 位数字 | 行级输入不足，SESSION I | CSV:566–581 → W:183–188 → T:215–220。实际 I，INVALID_NUMBER，引用 i3 | 正确 |
3837| | 14 | intraday，末行 session=`"regular`，引号未终止 | SESSION I，引用起始物理行 | CSV:164–172、489–495 → T:455–465。实际 I，引用 i3，PARSE_UNTERMINATED_QUOTE | 正确 |
3838| | 15 | intraday，两个字段均为畸形尾随引号 | symbol 不可靠，X session 应 I | CSV:178–186、450–456 → T:455–465。实际 X 为 C，另生成错误身份的 I | **错误，M-01** |
3839| | 16 | intraday，Y 未终止引号后接 X 有效冲突 bar | 后续记录恢复，或相关检查保守降级 | CSV:164–172、201–204 → T:455–465。实际 X 为 C，冲突 bar 消失 | **错误，M-02** |
3840| | 17 | 价格，同日 50 和 70 两条冲突日线，同时提供 intraday 50 | 所有依赖该日线的检查降级 | A:138–151。拆股 I、分配 S，session 仍 C；交换两行，session 变 F | **错误，M-03** |
3841| | 18 | actions 超限，1 条拆股加 10000 条现金 | 超限输入明确拒绝，或相关假设显式携带不可用行动文件事实 | CSV:408–410 → W:137–140、189–195。validation I，跳变 S，但无行动文件丢失证据 | **证据缺口，M-04** |
3842| | 19 | 全部现金记录被删，仅 `X,2026-03-10,cash_dividend,,,` | 产生合成组 I，证据不得为空 | D:358–359、478–489、575–584。实际 I，引用 a2 | 正确 |
3843| | 20 | action_type 未终止 `X,2026-03-10,"bad` | 类型不可靠，拆股与分配均 I | CSV:450–462 → S:240–248、D:799–803。实际 I/I，引用 a4 | 正确 |
3844| 
3845| ## 2.3 边界专项 A：价格窗口
3846| 
3847| | 场景 | 输入变化 | 实际结果 | 判定 |
3848| |---|---|---|---|
3849| | 满前窗首行之前一天 | 03-05 至 03-09 满五行，追加 03-04 坏价格 | SPLIT C，不引用该行 | 正确 |
3850| | 满后窗末行之后一天 | 03-10 至 03-14 满五行，追加 03-15 坏价格 | SPLIT C，不引用该行 | 正确 |
3851| | 短前窗 | 删除原 03-05，追加 03-04 坏价格 | SPLIT I，引用 p11 | 正确 |
3852| | 短后窗 | 删除原 03-14，追加 03-15 坏价格 | SPLIT I，引用 p11 | 正确 |
3853| | 满窗端点同日重复 | 追加 03-10 重复价格 | SPLIT I，引用 p12 | 正确 |
3854| | 下一拆股隔离界 | 增加 03-13 拆股，同时追加 03-13 重复价格 | 03-10 仍 C，03-13 检查引用被删行并降级 | 正确 |
3855| 
3856| 核心判定在 `src/core/split-audit.ts:200–211`：
3857| 
3858| ```ts
3859| if (lowerInclusive !== undefined && date < lowerInclusive) return false;
3860| if (upperExclusive !== undefined && date >= upperExclusive) return false;
3861| if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
3862| if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
3863| return true;
3864| ```
3865| 
3866| 该实现正确区分了满窗位移、短窗可补入以及相邻事件隔离界。
3867| 
3868| **裁定：此专项未发现新的窗口方向错误。**
3869| 
3870| ## 2.4 边界专项 B：分配区间外行动
3871| 
3872| 检查目标区间 `(2026-03-09, 2026-03-10]`。
3873| 
3874| | 输入变化 | 预期 | 实际 | 判定 |
3875| |---|---|---|---|
3876| | 被删拆股 exDate=03-09 | 不影响 03-10 分配 | 03-10 保持 F | 正确 |
3877| | 被删拆股 exDate=03-11 | 不影响 03-10 分配 | 03-10 保持 F | 正确 |
3878| | 被删现金 exDate=03-09，symbol=X | 独立形成前一区间合成组 | 03-09 I，03-10 保持 F | 正确 |
3879| | 被删现金 exDate=03-11，symbol 为空 | 日期足以排除 03-10 区间 | 03-10 从 C 降 I | **错误，M-05** |
3880| | 被删现金 exDate=03-09，symbol 为空 | 左端点之外，不应影响当前区间 | 03-10 从 F 降 I | **错误，M-05** |
3881| 
3882| 已知拆股路径 `D:844–852` 正确使用开闭区间。现金不可归属路径 `D:837–839` 仅过滤 symbol，遗漏仍然可靠的日期条件。
3883| 
3884| ## 2.5 两条不变量裁定
3885| 
3886| ### 不变量 ①：只降不升
3887| 
3888| `S:188–192` 的公共降级函数本身正确：
3889| 
3890| ```ts
3891| if (status === 'CONSISTENT') return 'INDETERMINATE';
3892| if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
3893| return status;
3894| ```
3895| 
3896| 本轮额外检查了含 `DROPPED` 反证的 findings，均未保留 C 或 F。
3897| 
3898| 但**系统级不变量不成立**。M-01、M-02、M-03 都能让被删事实根本没有进入目标检查，使其继续给出 C 或 F。仅验证降级函数无法发现这些错误。
3899| 
3900| ### 不变量 ②：降级必须有被删行证据及 missingEvidence
3901| 
3902| 正常行级传播路径通过抽查：
3903| 
3904| - 拆股记录型：S:370–379、388–397。
3905| - 无记录假设：S:808–820。
3906| - 分配：D:575–605、677–700。
3907| - Session：T:309–315、370–376。
3908| 
3909| 直接命中的行级测试均有实际 RowRef 和说明缺失的 missingEvidence。
3910| 
3911| 存在三个例外：
3912| 
3913| 1. 未进入检查的被删行完全缺证，见 M-01～M-03。
3914| 2. 文件级拒绝未转为相关检查的缺失输入证据，见 M-04。
3915| 3. 不可归属的行动被表述为确定落入区间，见 M-06。
3916| 
3917| ### PARSE_DROPPED 与 VALIDATION_DROPPED
3918| 
3919| W:48–70、183–203 将解析和验证两阶段都汇入相同的 dropped 上下文。实际记录通常携带具体错误码，`PARSE_DROPPED`、`VALIDATION_DROPPED` 是找不到具体错误码时的回退值。
3920| 
3921| 本轮对照确认：
3922| 
3923| | 删除原因 | validation | 拆股 | 分配 |
3924| |---|---|---|---|
3925| | 价格非数值 | I | I | S |
3926| | 重复有效价格 | F | I | S |
3927| | 行动拆股比例非数值 | I | I | I |
3928| | 行动拆股方向矛盾 | F | I | I |
3929| 
3930| 同一行的 VALIDATION F 与相关业务检查 I/S 可以同时成立。前者确认输入自身已经违反确定性约束，后者说明剩余输入不足以支持业务结论。
3931| 
3932| ---
3933| 
3934| # 3. 新发现
3935| 
3936| ## M-01 — P0：同一记录多个畸形字段，后续错误字段仍被当作可靠身份
3937| 
3938| **位置**
3939| 
3940| - `src/io/csv.ts:135–139、164–180、446–462`
3941| - `src/core/session-audit.ts:455–465`
3942| - `src/core/split-audit.ts:240–248`
3943| 
3944| **触发条件**
3945| 
3946| 一个 CSV 逻辑记录有两个以上畸形字段。tokenizer 只保留第一个错误的 fieldIndex。
3947| 
3948| ```ts
3949| error ??= {
3950|   code: 'INVALID_CSV',
3951|   ...
3952|   fieldIndex: cells.length,
3953| };
3954| ```
3955| 
3956| 归属判断只排除这个索引：
3957| 
3958| ```ts
3959| return tokenizerError.code === 'PARSE_UNTERMINATED_QUOTE'
3960|   ? columnIndex < tokenizerError.fieldIndex
3961|   : columnIndex !== tokenizerError.fieldIndex;
3962| ```
3963| 
3964| 第二个畸形字段的恢复值被认作可靠值。
3965| 
3966| ### 本地行为复现 A：session
3967| 
3968| 在基础日线下提交：
3969| 
3970| ```csv
3971| note,symbol,session_date,timestamp,session,open,high,low,close,volume
3972| a,X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
3973| "a"b,"Y"z,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
3974| ```
3975| 
3976| 通过 Worker 运行，实际得到：
3977| 
3978| ```text
3979| SESSION X   2026-03-10 CONSISTENT
3980| SESSION Yz  2026-03-10 INDETERMINATE
3981| VALIDATION INVALID_CSV INDETERMINATE
3982| ```
3983| 
3984| X 的检查没有引用第 3 行。
3985| 
3986| 第二个字段 `"Y"z` 本身已经畸形，恢复出的 `Yz` 无法作为可靠 symbol。
3987| 
3988| ### 本地行为复现 B：拆股
3989| 
3990| 在基础行动之后追加：
3991| 
3992| ```csv
3993| "X"z,2026-03-10,"cash_"dividend,2,,
3994| ```
3995| 
3996| 实测：
3997| 
3998| ```text
3999| SPLIT         CONSISTENT
4000| DISTRIBUTION  INDETERMINATE
4001| VALIDATION    INVALID_CSV
4002| ```
4003| 
4004| 仅保留一个错误字段作为对照：
4005| 
4006| ```csv
4007| X,2026-03-10,"cash_"dividend,2,,
4008| ```
4009| 
4010| 实测 SPLIT 和 DISTRIBUTION 均为 INDETERMINATE。
4011| 
4012| 增加一个错误字段反而使拆股检查恢复为 CONSISTENT，直接违反只降不升原则。
4013| 
4014| **期望行为**
4015| 
4016| 依据 §6.2、§6.4、§6.5、§7.4 及计划 §0，所有畸形字段都必须视为不可可靠提取。
4017| 
4018| **建议修复**
4019| 
4020| tokenizer 独立保存：
4021| 
4022| - 首个或全部诊断错误。
4023| - 全部不可靠字段索引。
4024| - 未终止引用导致的不可提取起始索引。
4025| 
4026| 归属逻辑按完整可靠性集合判定。增加 symbol、date、action_type 分别为第二个错误字段的回归。
4027| 
4028| ---
4029| 
4030| ## M-02 — P0：未终止引号吞并后续有效记录，可令其他 symbol 误判一致
4031| 
4032| **位置**
4033| 
4034| - `src/io/csv.ts:147–172、199–204、489–495`
4035| - `src/core/session-audit.ts:455–465`
4036| - `tests/unit/repro-r2-csv.test.ts:98–107`
4037| 
4038| **输入构造**
4039| 
4040| 基础日线 X 在 03-10 的 OHLC 均为 50，volume=2。
4041| 
4042| ```csv
4043| symbol,session_date,timestamp,session,open,high,low,close,volume
4044| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
4045| Y,2026-03-10,"bad
4046| X,2026-03-10,2026-03-10T10:00:00Z,regular,70,70,70,70,2
4047| ```
4048| 
4049| **实际路径**
4050| 
4051| tokenizer 搜索后续闭引号失败后执行：
4052| 
4053| ```ts
4054| segments.push(text.slice(segmentStart, length));
4055| ...
4056| index = length;
4057| ```
4058| 
4059| 第 4 行进入第 3 行的未终止字段。只生成一条属于 Y 的 droppedRow。
4060| 
4061| **本地 Worker 实测**
4062| 
4063| ```text
4064| SESSION X  CONSISTENT
4065| SESSION Y  INDETERMINATE
4066| VALIDATION PARSE_UNTERMINATED_QUOTE row=3
4067| ```
4068| 
4069| 删除第 3 行、保留两条 X bar 的对照结果：
4070| 
4071| ```text
4072| SESSION X  CONFIRMED_INCONSISTENCY
4073| ```
4074| 
4075| 损坏的 Y 行导致 X 的真实冲突数据消失，X 获得错误一致结论。
4076| 
4077| **期望行为**
4078| 
4079| 依据 §6.4、§6.5、§7.4 和 N-11 裁定，后续可恢复记录应保留。无法无歧义恢复合法多行引用时，必须将未解析尾部可能涉及其他记录这一事实传播至相关检查。
4080| 
4081| 现有 RC:98 测试把未终止引号放在文件最后，没有覆盖后续有效数据。
4082| 
4083| **建议修复**
4084| 
4085| 保留合法多行引用语义。确认 EOF 未闭合之后，再采用明确的错误恢复策略；如果无法可靠恢复边界，至少将未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。
4086| 
4087| ---
4088| 
4089| ## M-03 — P0：被删日线未传播至 session，重复日线顺序决定 C 或 F
4090| 
4091| **位置**
4092| 
4093| - `src/core/validate.ts:71–77、89–98`
4094| - `src/worker/audit.worker.ts:196–203`
4095| - `src/core/audit.ts:138–151`
4096| - `src/core/session-audit.ts:423–433、455–476`
4097| 
4098| **根因**
4099| 
4100| W 已构造 `droppedPrices`，拆股和分配均收到它，但 session 调用为：
4101| 
4102| ```ts
4103| checkSessions(
4104|   input.prices,
4105|   input.intraday,
4106|   config,
4107|   input.droppedIntraday ?? [],
4108| )
4109| ```
4110| 
4111| 没有传递 droppedPrices。
4112| 
4113| **输入构造**
4114| 
4115| 同一 symbol、日期的两条合法日线彼此冲突：
4116| 
4117| ```csv
4118| symbol,date,open,high,low,close,adj_close,volume
4119| X,2026-03-10,50,50,50,50,50,2
4120| X,2026-03-10,70,70,70,70,50,2
4121| ```
4122| 
4123| intraday：
4124| 
4125| ```csv
4126| symbol,session_date,timestamp,session,open,high,low,close,volume
4127| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
4128| ```
4129| 
4130| 使用基础前后价格及行动，通过 Worker 运行两次，仅交换这两条日线的文件顺序。
4131| 
4132| | 文件顺序 | SPLIT | DISTRIBUTION | SESSION | VALIDATION |
4133| |---|---|---|---|---|
4134| | 50 在前，70 在后 | I | S | **C** | F，重复键 |
4135| | 70 在前，50 在后 | S | S | **F** | F，重复键 |
4136| 
4137| 两次 SESSION 均没有被删日线 RowRef 和 missingEvidence。
4138| 
4139| **期望行为**
4140| 
4141| 依据 §6.4 的日线对照要求、§6.5 的充分输入要求及本轮“可能影响的全部检查”原则，存在同日竞争日线时无法确定应使用哪一条作为可靠基准。
4142| 
4143| 建议两者统一为 INDETERMINATE，至少不得保留 C 或 F。
4144| 
4145| fix-2 原裁定列举价格传播时仅明确写出拆股和分配，这里属于此前未列出的跨检查遗漏。
4146| 
4147| **建议修复**
4148| 
4149| 为 `checkSessions` 增加被删日线上下文。按 symbol、date 归属，未知日期扩大至该 symbol 全部 session，未知 symbol 再保守扩大。证据中区分被删日线和被删 intraday。
4150| 
4151| ---
4152| 
4153| ## M-04 — P1：行动文件整体超限时，相关假设缺少行动输入不可用证据
4154| 
4155| **位置**
4156| 
4157| - `src/io/csv.ts:395–410`
4158| - `src/worker/audit.worker.ts:137–140、166–173、189–195`
4159| - `src/core/audit.ts:106–111、138–147`
4160| - `src/core/split-audit.ts:798–820`
4161| 
4162| **输入构造**
4163| 
4164| 保留基础 100→50 价格数据，行动文件为：
4165| 
4166| ```text
4167| 第 2 行      X,2026-03-10,stock_split,,2,1
4168| 其余 10000 行 X,2026-03-10,cash_dividend,2,,
4169| ```
4170| 
4171| 共 10001 条数据记录，超过 `src/core/types.ts:113` 的 10000 限制。
4172| 
4173| **本地 Worker 实测**
4174| 
4175| ```text
4176| manifest.actions.rowCount = 10001
4177| VALIDATION TOO_MANY_ROWS  INDETERMINATE
4178| SPLIT                     SUSPECTED_ANOMALY
4179| DISTRIBUTION              无结果
4180| ```
4181| 
4182| SPLIT 的 dropped 反证为空，missingEvidence 未指出行动文件超限而整体不可用。
4183| 
4184| CSV:408–410 在建立逐行 droppedRows 之前返回。随后核心以空行动数组生成无记录假设。
4185| 
4186| **期望行为**
4187| 
4188| 依据 §6.2、§6.5、§7.4，输入文件存在但整体无法审计时，应区分：
4189| 
4190| - 已完整审计，未找到对应行动。
4191| - 行动文件无法解析，因此无法判断是否存在记录。
4192| 
4193| 当前 validation 和全局 limitations 能提示错误，但单条假设的证据链不足。
4194| 
4195| **严重度说明**
4196| 
4197| 实测假设仍被限制在 SUSPECTED，没有观察到误确认，故列 P1。
4198| 
4199| **建议修复**
4200| 
4201| 增加文件级输入完整性状态。对超限、缺少必要列等整体拒绝场景，阻止相关审计运行，或向相关 findings 提供文件级缺失事实及可定位的文件引用。无需为超限文件创建大量虚构 droppedRows。
4202| 
4203| ---
4204| 
4205| ## M-05 — P2：现金行动缺 symbol 但日期可靠，错误影响区间外分配
4206| 
4207| **位置**
4208| 
4209| - `src/core/distribution-audit.ts:803–816、824–840`
4210| - 对照 `src/core/distribution-audit.ts:844–852`
4211| 
4212| **输入构造**
4213| 
4214| 基础价格数据，行动仅包含：
4215| 
4216| ```csv
4217| symbol,ex_date,action_type,cash_amount,split_num,split_den
4218| X,2026-03-10,cash_dividend,2,,
4219| ,2026-03-11,cash_dividend,2,,
4220| ```
4221| 
4222| 目标区间为 `(03-09,03-10]`。
4223| 
4224| **本地 Worker 实测**
4225| 
4226| | 输入 | 03-10 分配结果 |
4227| |---|---|
4228| | 只有第 2 行 | CONSISTENT |
4229| | 追加缺 symbol 的 03-11 行 | INDETERMINATE，引用 actions:3 |
4230| 
4231| 代码：
4232| 
4233| ```ts
4234| for (const entry of unattributable) {
4235|   if (entry.symbol === undefined || entry.symbol === symbol) add(entry);
4236| }
4237| ```
4238| 
4239| 即使 exDate 已可靠提取，日期约束也被丢弃。
4240| 
4241| **期望行为**
4242| 
4243| 依据 §6.3、§6.5 及本轮区间外边界要求，未知 symbol 应扩大可能的 symbol 集合，仍然可以使用可靠日期排除无关区间。
4244| 
4245| 03-11 的现金记录不会落入截至 03-10 的观察区间。
4246| 
4247| **严重度说明**
4248| 
4249| 属于过度保守，未产生错误确认或错误一致。
4250| 
4251| **建议修复**
4252| 
4253| 现金不可归属路径与 `clusterSplitDropped` 共用开闭区间过滤逻辑，分别判断 symbol 和日期的可靠性。
4254| 
4255| ---
4256| 
4257| ## M-06 — P2：不可归属的行动在证据中被描述为确定落在区间内
4258| 
4259| **位置**
4260| 
4261| - `src/core/distribution-audit.ts:575–594、680–692、844–852`
4262| - 对照 `src/core/distribution-audit.ts:693–700`
4263| 
4264| **输入构造**
4265| 
4266| ```csv
4267| X,xxx,stock_split,,x,1
4268| ```
4269| 
4270| exDate 不可提取，symbol 为 X。
4271| 
4272| **实际输出**
4273| 
4274| 分配降级 INDETERMINATE，引用正确的 actions 第 4 行，但 missingEvidence 输出：
4275| 
4276| ```text
4277| 1 split record(s) inside the observation interval were dropped
4278| before the audit (INVALID_DATE); the split factor is unknown.
4279| ```
4280| 
4281| 同一输入的拆股检查正确说明了无法归属日期：
4282| 
4283| ```text
4284| at least one dropped row could not be attributed to a symbol or date
4285| ```
4286| 
4287| **期望行为**
4288| 
4289| 依据 §7.4 和计划 §0.8，应区分已确定落入区间和无法排除落入区间。
4290| 
4291| 当前日期为 `xxx`，没有证据证明它一定发生在该区间内。
4292| 
4293| **建议修复**
4294| 
4295| 与 D:693–700 的价格分支一致，为现金及拆股行动分别增加不可归属说明，并在缺失证据中保留归属不确定性。
4296| 
4297| ---
4298| 
4299| ## M-07 — P1：仅含未终止空引用的错误记录未计入 manifest 行数
4300| 
4301| **位置**
4302| 
4303| - `src/io/csv.ts:164–172、355–356、395–401、483–495`
4304| - `src/worker/audit.worker.ts:166–173`
4305| 
4306| **输入构造**
4307| 
4308| ```csv
4309| symbol,session_date,timestamp,session,open,high,low,close,volume
4310| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
4311| "
4312| ```
4313| 
4314| **本地 Worker 实测**
4315| 
4316| ```text
4317| manifest.intraday.rowCount = 1
4318| VALIDATION PARSE_UNTERMINATED_QUOTE row=3
4319| SESSION INDETERMINATE
4320| counterEvidence RowRef = intraday:same:3
4321| ```
4322| 
4323| tokenizer 将最后一条错误记录恢复为 `cells=['']`，并携带错误。
4324| 
4325| 计数阶段：
4326| 
4327| ```ts
4328| if (isBlank(cells)) continue;
4329| ```
4330| 
4331| 实际处理阶段：
4332| 
4333| ```ts
4334| if (tokenized.error === undefined && isBlank(cells)) continue;
4335| ```
4336| 
4337| 同一条记录在两处受到不同处理。它进入了错误与被删证据，却没有计入 manifest 数据记录数。
4338| 
4339| **期望行为**
4340| 
4341| 依据 §7.4 的 manifest 行数与原始输入可追溯要求，计数阶段和实际记录处理阶段应采用一致的空记录标准。
4342| 
4343| 这里存在两条逻辑数据记录，其中一条解析失败。其他普通解析失败的数据行会被计入 rowCount。
4344| 
4345| **严重度说明**
4346| 
4347| 该例实际状态降级正确，但 manifest 对实际参与解析和错误报告的数据记录计数不完整。由于本项目以可核验审计证据为发布条件，列 P1。
4348| 
4349| **建议修复**
4350| 
4351| 统一 `isIgnorableRecord()` 判定，并用于数据行计数与逐行处理。增加仅含 `"`、空引用未闭合以及正常空行的对照回归。
4352| 
4353| ---
4354| 
4355| # 4. 新代码面审查
4356| 
4357| ## 4.1 单一 tokenizer
4358| 
4359| | 检查点 | 证据 | 结论 |
4360| |---|---|---|
4361| | 快速路径 | CSV:120–128 | 无引号、无 CR 时按 LF 分割，普通输入物理行号正确 |
4362| | 慢速路径 | CSV:130–214 | 正常引号字段、转义引号、分隔符处理集中于同一个状态机 |
4363| | 字段起始引号 | CSV:140–162 | 仅字段开头进入 quoted 状态 |
4364| | 字段内引号 | CSV:189–197；`repro-csv-quote-scan.test.ts:16` | C-02 语义成立，`AB"CD` 保留字面引号 |
4365| | 尾随畸形引号 | CSV:174–186；RC:50、60、75 | 单个错误可定位，下一记录继续解析 |
4366| | 未终止引号位于 EOF | CSV:164–172；RC:98、109 | 起始物理行正确 |
4367| | 未终止引号后仍有记录 | CSV:147–172 | **M-02，错误吞行** |
4368| | 多个错误字段可靠性 | CSV:167–180、450–456 | **M-01，只跟踪首个错误** |
4369| | 引号内 CRLF | CSV:152、165；RC:137 | 既有测试通过，后续物理行正确 |
4370| | CR-only | RC:129 | 通过 |
4371| | 空文件 | CSV:373–383 | 本轮实测 EMPTY_FILE，0 行 |
4372| | 仅表头 | CSV:392–401、483–487 | 本轮实测 0 行、无行级错误 |
4373| | BOM+CRLF | CSV:373、120–214 | 本轮实测两条数据 sourceRow 为 2、3，与 LF 快速路径一致 |
4374| | 未终止空字段计数 | CSV:398、487 | **M-07，计数和处理标准不一致** |
4375| 
4376| 关于字段超长：当前真正参与本轮实测的是 65 位整数字段上限，CSV:570。没有将整数长度限制扩大解释成所有文本字段都存在相同长度限制。
4377| 
4378| ### 负量分类观察
4379| 
4380| CSV:40 的整数正则为 `/^\d+$/`，所以 CSV 中的 `-1` 实际产生 INVALID_NUMBER，未到达 V:63–65 的负量确认分支。本轮实测如此。
4381| 
4382| 这与现有 CSV 测试和整数词法定义相符。`INVALID_VOLUME` 的确定性确认分支仍可处理由其他入口构造的负 bigint。
4383| 
4384| 因此本轮不另计 M 项。但建议冻结前明确文档中“负量确认”指已解析数值域，避免读者预期 `volume=-1` 的 CSV 必然输出 CONFIRMED。
4385| 
4386| ## 4.2 文件身份、anchorIssue 与导出
4387| 
4388| ### 实测身份组合
4389| 
4390| | prices | actions | intraday | 唯一映射 |
4391| |---|---|---|---|
4392| | `same.csv` | `same.csv` | `same.csv` | 通过 |
4393| | `same.csv` | `prices:same.csv` | `same.csv` | 通过 |
4394| 
4395| 第二组实际身份：
4396| 
4397| ```text
4398| prices:same.csv
4399| actions:prices:same.csv
4400| intraday:same.csv
4401| ```
4402| 
4403| 本轮额外执行了以下断言：
4404| 
4405| - 反序传入三个文件，manifest 顺序仍为 prices、actions、intraday。
4406| - 每个 supportingEvidence 和 counterEvidence 的 `RowRef.file` 恰对应一个 manifest 条目。
4407| - 三个身份均出现在 JSON、HTML 和 CSV 导出中。
4408| 
4409| 代码证据：
4410| 
4411| | 路径 | 位置 |
4412| |---|---|
4413| | 解析身份 | W:125–149 |
4414| | 原始文件名及 manifest | W:164–173 |
4415| | 无文件名 validation issue 重建身份 | E:392–397 |
4416| | 已有文件身份的 validation issue | E:376–390 |
4417| | JSON RowRef | `src/io/export.ts:53` |
4418| | CSV RowRef | `src/io/export.ts:167–172` |
4419| | HTML RowRef | `src/io/export.ts:212–213` |
4420| | UI 证据 | `src/ui/EvidenceInspector.tsx:18、25–26` |
4421| | UI manifest 原始文件名及角色 | `src/ui/Overview.tsx:46–52` |
4422| 
4423| **结论：Worker 产品路径未发现身份碰撞或导出身份不一致。**
4424| 
4425| 边界说明：直接调用核心 `runAudit` 并自行传入未规范化的 `sourceFile` 或 `issue.file`，E:377–390 会照用传入值。现有 `audit.test.ts:259、266` 也使用原始文件名。因而身份规范化保证建立在 Worker 输入契约上，不能据此宣称所有任意构造的核心输入均具有规范身份。
4426| 
4427| ## 4.3 Oracle 独立性与 parity
4428| 
4429| ### 独立性裁定：通过
4430| 
4431| `oracle/reference_math.py:11–18、41–58、555–575` 采用 Python 标准库 decimal、CSV/JSON 及文件读取逻辑。
4432| 
4433| 检查结果：
4434| 
4435| - 没有从 `expected.json` 获取计算答案。
4436| - 没有调用 TS 产品代码。
4437| - 没有 import 编译后的 TS 产物。
4438| - `fixture.json` 只提供声明配置。
4439| - 使用原始 CSV 重新构造价格、行动及 intraday 数学对象。
4440| 
4441| `tests/unit/oracle-parity.test.ts:20、41–46、157` 中，expected 文件由测试侧读取，现算 oracle 结果来自独立 Python 进程。
4442| 
4443| ### 新增四项 parity 的实际证明力
4444| 
4445| | 测试 | Oracle 路径 | TS 对照 | 裁定 |
4446| |---|---|---|---|
4447| | OP:174 锚点合并 | O:220–308 | TS hypotheses 的 candidate 与 window ratio | 真正现算对照，100→50→25 合并为 4:1 |
4448| | OP:195 INCLUDES | O:310–347 | TS ordinaryAmount、TOTAL multiplier | 真正现算对照 |
4449| | OP:225 双断链 | O:360–445 | TS cumulative theoretical、observed | 真正现算，第一组同时检查双方预期为空，第二组直接比较 0.9506 |
4450| | OP:280 同日多拆股 | O:161–208 | TS cumulative factor | 累计因子真正现算对照，窗口两个 ratio 主要由 oracle 侧断言 |
4451| 
4452| ### droppedRows 证明力缺口
4453| 
4454| **不能将当前 oracle parity 解释为 droppedRows 传播已经独立验证。**
4455| 
4456| 关键原因：
4457| 
4458| 1. O:555–575 直接读取原始 CSV，未实现 Worker 的两阶段 droppedRows 生命周期。
4459| 2. OP:225 的缺金额用例直接调用 `parseActionsCsv` 后将 `actions.rows` 传入 `checkDistributionEvents`，未通过 Worker 的 `validateActions` 删除及重建过程。
4460| 3. Oracle 的缺金额处理 O:340–347 可以模拟数学输入缺项，但没有覆盖错误 CSV 恢复字段可靠性。
4461| 4. 同日多拆股 parity 未逐项比较 TS 与 oracle 的全部窗口证据。
4462| 
4463| 未证明的范围包括：
4464| 
4465| - PARSE_DROPPED 与 VALIDATION_DROPPED 的等价传播。
4466| - 不可归属 symbol/date 的扩散范围。
4467| - 被删价格对拆股窗口及分配端点的影响。
4468| - 有效记录与被删记录之间的区间聚合。
4469| - 未识别行动仍可能是拆股的处理。
4470| - 具体报告状态、RowRef、missingEvidence、manifest 行数。
4471| 
4472| 建议为这些属性维护独立的输入—预期状态矩阵。无需让数学 oracle 再实现整个产品 CSV 解析器。
4473| 
4474| ## 4.4 loadSeq 共享代次
4475| 
4476| 核心实现：
4477| 
4478| - `App.tsx:70–75` 为每个角色递增代次。
4479| - `App.tsx:76–82` 检查当前代次并仅清理对应 loading。
4480| - `App.tsx:83–86` Remove 使旧代次失效。
4481| - `App.tsx:139–154` demo 按角色取得代次，完成时逐角色判断。
4482| - `ImportWizard.tsx:112–118` 手动读取提交前验证代次。
4483| - `App.tsx:271、294` Continue 和 Run 均受 loadingRoles 限制。
4484| 
4485| | 交错操作 | 静态追踪结果 |
4486| |---|---|
4487| | demo 读取中手动选择 prices | 手动 prices 代次更大，demo 仅能更新仍有效的 actions |
4488| | 手动读取中点击 demo | demo 取得更大代次，旧手动完成后无法写入 |
4489| | Remove 后旧 demo 完成 | Remove 递增相应代次，旧 demo 不得恢复该角色 |
4490| | 连续两次 demo | 第二次取得两个新代次，第一次完成时两项均过期 |
4491| | demo 完成后手动替换单槽位 | 仅替换该角色，其他角色保持 |
4492| | 旧代次先完成 | `endLoad` 检查 seq，不能提前取消新读取的 loading |
4493| | Run 前 | 当前 UI 按钮要求 loadingRoles.size 为 0 |
4494| 
4495| **静态裁定：未发现这五种交错下的新代次错误。**
4496| 
4497| 测试覆盖仍有一个明确限制：E2E:258–290 先延迟 demo，再选择手动文件，等待两秒之后重新点击 demo。第二次点击没有与未完成的手动读取交错。
4498| 
4499| 建议增加受控 Promise 的时序测试，明确验证旧读取先完成时 Continue 和 Run 仍然禁用。本轮未将这一补测建议独立计为缺陷。
4500| 
4501| ---
4502| 
4503| # 5. 回归抽查
4504| 
4505| ## 5.1 AA-01 至 AA-08 精确结果集合
4506| 
4507| `tests/unit/audit.test.ts:74–84、87–126` 定义精确 category/status 多重集合，并单独计数 CONFIRMED。
4508| 
4509| 本轮完整运行通过。
4510| 
4511| | Fixture | 预期精确集合 | 实际 | 错误 CONFIRMED |
4512| |---|---|---|---:|
4513| | AA-01 | SPLIT CONSISTENT | 一致 | 0 |
4514| | AA-02 | SPLIT CONSISTENT | 一致 | 0 |
4515| | AA-03 | SPLIT SUSPECTED | 一致 | 0 |
4516| | AA-04 | DISTRIBUTION CONSISTENT | 一致 | 0 |
4517| | AA-05 | DISTRIBUTION INDETERMINATE | 一致 | 0 |
4518| | AA-06 | DISTRIBUTION INDETERMINATE | 一致 | 0 |
4519| | AA-07 | SESSION SUSPECTED | 一致 | 0 |
4520| | AA-08 | SESSION INDETERMINATE | 一致 | 0 |
4521| 
4522| **通过，8/8 精确集合一致，错误确认合计 0。**
4523| 
4524| 该套测试还逐条检查 supportingEvidence、counterEvidence、alternatives、missingEvidence 非空以及 RowRef 非空，见 `audit.test.ts:100–110`。
4525| 
4526| 范围限制是 fixture helper 直接构造核心输入，干净 fixture 的通过不能反证本轮组合缺陷。
4527| 
4528| ## 5.2 1000 扰动 Worker 路径
4529| 
4530| `tests/unit/worker.test.ts:138–180`：
4531| 
4532| - 固定种子 20261213。
4533| - 1000 次扰动。
4534| - 每次生成真实 CSV 字节。
4535| - 调用 `handleAuditRequest`。
4536| - 获取 RESULT 并筛选 SPLIT。
4537| - 每个 SPLIT 状态必须是 SUSPECTED 或 INDETERMINATE。
4538| - 另要求累计检测出的拆股假设大于 300，避免没有任何检测结果造成空通过。
4539| 
4540| 本轮测试实际通过。
4541| 
4542| **裁定：1000 次 Worker 路径中 0 CONFIRMED、0 CONSISTENT 的约束仍成立。**
4543| 
4544| 这里覆盖的是 Worker 请求处理函数全路径，未涉及浏览器跨线程消息调度。
4545| 
4546| ## 5.3 确定性序列化
4547| 
4548| | 属性 | 代码 | 测试 | 裁定 |
4549| |---|---|---|---|
4550| | 同输入、配置、createdAt 字节一致 | A:157–164；`export.ts:82–110` | `audit.test.ts:198–201` | 通过 |
4551| | createdAt 单独变化 | `export.ts:86` | `audit.test.ts:204–213` | 通过 |
4552| | findings 排序 | A:56–76、157 | `export.test.ts:154–160` | 有覆盖，主要验证行号排序 |
4553| | ID 分配 | A:157–158 | `audit.test.ts:124–126`；`export.test.ts:160` | 通过 |
4554| | manifest 顺序 | A:117–120、164 | `worker.test.ts:47`，本轮额外反序三文件测试 | 通过 |
4555| | JSON 顶层、summary、config、finding 键序 | `export.ts:82–110` | `export.test.ts:82–112、140` | 通过 |
4556| 
4557| `export.test.ts:154` 用例名称声称覆盖 category、symbol、event date 和首引用排序，但实际构造的是两条 VALIDATION issue，主要区分 row 3 和 row 9。
4558| 
4559| 建议补充多类别、多 symbol、同日期并列的排序回归，现有检查没有独立证明所有比较器分支。
4560| 
4561| ## 5.4 性能门禁证明力
4562| 
4563| `tests/privacy/perf.spec.ts:48–74、99–126`：
4564| 
4565| | 性能场景 | 当前断言 |
4566| |---|---|
4567| | 50000 日线 | manifest prices 精确等于 50000，限时 5 秒 |
4568| | 250000 intraday | manifest prices=2500、intraday=250000，限时 8 秒 |
4569| | 植入异常 | 250k 场景额外要求至少一个 SPLIT finding 可见 |
4570| 
4571| 当前断言确实比仅等待结果页面展示更强。
4572| 
4573| 但 W:166–173 使用的是：
4574| 
4575| ```ts
4576| pricesParsed.dataRowCount
4577| actionsParsed.dataRowCount
4578| intradayParsed.dataRowCount
4579| ```
4580| 
4581| CSV:395–401 在正式逐行解析和业务验证之前计算该数字。
4582| 
4583| 所以该门禁能证明文件中的逻辑数据记录规模，无法单独证明有多少有效记录实际经过核心聚合。M-07 还揭示某些 tokenizer 错误记录甚至存在计数不一致。
4584| 
4585| **明确意见：需要补有效行数断言。**
4586| 
4587| 建议保留现有 manifest 行数检查，再增加：
4588| 
4589| 1. 合成性能输入的解析错误和验证错误数量均为 0。
4590| 2. `pricesValidated.rows.length` 精确等于 50000 或 2500。
4591| 3. `intradayValidated.rows.length` 精确等于 250000。
4592| 4. performance fixture 的被删行数明确为 0。
4593| 5. 植入异常按预期 symbol、eventDate、category、status 精确匹配。
4594| 
4595| 可通过测试专用统计、独立 fixture 验证或 Worker 测试获取这些数据，不一定需要修改冻结报告 schema。
4596| 
4597| 当前性能用例只断言一个 SPLIT 可见，尚不能严密证明可见项就是预先植入的那一条。
4598| 
4599| 该项延续 R2 观察意见。本轮未重新测量实际耗时，也未额外计入 M 项。
4600| 
4601| ---
4602| 
4603| # 6. 已查无发现项
4604| 
4605| 以下路径已经实测或完成针对性代码审查，在列明范围内无需重复从零审查。
4606| 
4607| | 路径 | 范围及结论 |
4608| |---|---|
4609| | 拆股满窗位移 | 首行之前一天、末行之后一天均不会误降级 |
4610| | 拆股短窗 | 两侧可补入范围内的被删价格均会降级 |
4611| | 拆股隔离界 | 下一拆股日期不会污染上一事件窗口 |
4612| | 已知 symbol、日期的现金区间传播 | 同观察区间全部成员共享被删事实 |
4613| | 已知日期的被删拆股 | `(prevDate,exRowDate]` 左开右闭正确 |
4614| | 单一未知行动字符串 | 同时进入拆股及分配保守路径 |
4615| | 合成现金组结构 | 无有效现金行时仍有真实被删记录引用 |
4616| | 理论与观察累计链 | 缺金额断理论链，缺 Adj Close 单独断观察链 |
4617| | UNKNOWN priceBasis | 普通不匹配、重复计入及资本利得遗漏共用确认守卫 |
4618| | 整数不可解析 | `N/A`、`unknown`、65 位数字均按输入不足处理 |
4619| | 解析、验证行级通道 | 非数值和重复日期均能传播至拆股及分配 |
4620| | 无记录拆股 | 扰动及被删价格场景未产生 C/F |
4621| | CSV 正常物理行 | BOM、LF、CRLF、CR-only、合法引号内换行及字段内字面引号 |
4622| | 文件身份 | 三文件同名、字面冒号前缀、manifest 唯一映射 |
4623| | 导出身份 | JSON、HTML、CSV 均保留实际角色身份 |
4624| | Oracle 独立数学重算 | 未读 expected 答案，未调用 TS 产品代码 |
4625| | UI 共享代次 | 五种指定交错操作的代码路径未发现代次守卫遗漏 |
4626| | Findings 数量 | rendered/matching/total 计算与分页逻辑一致 |
4627| | 固定八个 fixture | 精确状态集合全部通过，错误确认 0 |
4628| | 确定性 | 固定 createdAt 序列化及既有键序测试通过 |
4629| 
4630| ---
4631| 
4632| # 7. 总评与发布建议
4633| 
4634| ## 7.1 缺陷统计
4635| 
4636| | 严重度 | 数量 | ID |
4637| |---|---:|---|
4638| | **P0** | **3** | M-01、M-02、M-03 |
4639| | **P1** | **2** | M-04、M-07 |
4640| | P2 | 2 | M-05、M-06 |
4641| | P3 | 0 | — |
4642| | **合计** | **7** | M-01–M-07 |
4643| 
4644| R-04、R-05、N-02、N-11、N-14 的 PARTIALLY_FIXED 与上述 M 项共享根因，不重复计入新缺陷总数。
4645| 
4646| ## 7.2 建议修复顺序
4647| 
4648| ### 第一优先级：消除错误结论方向
4649| 
4650| 1. **M-01：完整追踪所有不可靠 tokenizer 字段。**
4651| 2. **M-02：修复未闭合引用后的记录恢复及无法恢复时的保守传播。**
4652| 3. **M-03：将被删日线传播至 session 对照检查。**
4653| 
4654| 这三项均已有本地真实 Worker 行为反例，且能产生确定性的错误结论。
4655| 
4656| ### 第二优先级：补齐输入完整性证据
4657| 
4658| 4. **M-04：建立文件整体拒绝时的输入不可用传播。**
4659| 5. **M-07：统一 manifest 数据记录计数与正式解析的空记录条件。**
4660| 
4661| ### 第三优先级：收紧保守范围及呈现
4662| 
4663| 6. M-05：现金行动缺 symbol 时继续使用可靠日期进行区间排除。
4664| 7. M-06：区分区间内确定归属和无法排除归属。
4665| 
4666| ## 7.3 下一轮必须保留的回归断言
4667| 
4668| 建议 fix-3 至少固定以下属性：
4669| 
4670| - 同一 CSV 行两个及以上畸形字段，分别覆盖 symbol、日期、action_type。
4671| - 未终止引号后接同 symbol 和不同 symbol 的有效记录。
4672| - 冲突重复日线交换顺序后，session 均不允许 C/F。
4673| - 所有降级结果同时断言精确状态、角色身份、物理行号和 missingEvidence。
4674| - 同区间成员明确断言成员数量、各自日期及每个成员的精确状态。
4675| - 文件整体超限和行级错误分别检查。
4676| - 性能 fixture 验证实际有效行数。
4677| - demo 与手动读取双向真正交错，验证旧代次不得提前清除 loading。
4678| 
4679| ---
4680| 
4681| **最终裁定：NO-GO。**
4682| 
4683| fix-2 的主要架构改动有效，262 项现有单元测试全部通过。但本轮仍有 **3 个 P0、2 个 P1**。按照既定冻结条件，应继续 T013 修复及定向复审，清零 P0/P1 后再进入 T014。
4684| tokens used
4685| 90,453
4686| # P048 ActionAudit — T013 Round 3 定向复审报告
4687| 
4688| **被审提交：`b6946c5`｜结论：NO-GO，暂不可进入 T014 发布冻结。**
4689| 
4690| 本轮复审确认 fix-2 已解决多数原始复现问题，但组合输入仍能产生错误的 `CONSISTENT` 和 `CONFIRMED_INCONSISTENCY`。尤其是多字段 CSV 错误、未终止引号吞并后续记录，以及被删日线未传播至 session 检查。
4691| 
4692| | 项目 | 结果 |
4693| |---|---:|
4694| | 复审条目 | 21 |
4695| | FIXED | 16 |
4696| | PARTIALLY_FIXED | 5 |
4697| | NOT_FIXED | 0 |
4698| | 新发现 P0 | 3 |
4699| | 新发现 P1 | 2 |
4700| | 新发现 P2 | 2 |
4701| | 新发现 P3 | 0 |
4702| | 单元测试 | **262/262 通过** |
4703| 
4704| 本轮使用本地源码、合成 CSV、实际 `handleAuditRequest` Worker 处理函数及独立 Python oracle。额外复现脚本仅存放在 `/tmp`，未修改仓库受版本控制的文件。首次单测因沙箱限制无法启动 Python，解除该执行限制后完整复跑通过。
4705| 
4706| 冻结规格在当前工作树内没有副本，使用了本地已有的 `p048-extracted/PROJECT_BOOK.md`、`IMPLEMENTATION_PLAN.md`，版本均为 1.0.0。浏览器 E2E 和性能门禁本轮进行了源码与断言复查，未重新计时运行。
4707| 
4708| 另有一处术语差异：实际冻结规格 §6.5 和代码使用 `SUSPECTED_ANOMALY`，下文简称 SUSPECTED。
4709| 
4710| ---
4711| 
4712| # 1. 逐条裁定表
4713| 
4714| 为缩短表格，以下文件使用简写，行号均针对 `b6946c5`。
4715| 
4716| | 简写 | 实际文件 |
4717| |---|---|
4718| | CSV | `src/io/csv.ts` |
4719| | W | `src/worker/audit.worker.ts` |
4720| | A | `src/core/audit.ts` |
4721| | S | `src/core/split-audit.ts` |
4722| | D | `src/core/distribution-audit.ts` |
4723| | T | `src/core/session-audit.ts` |
4724| | V | `src/core/validate.ts` |
4725| | E | `src/core/evidence.ts` |
4726| | O | `oracle/reference_math.py` |
4727| | RD | `tests/unit/repro-r2-dropped.test.ts` |
4728| | RS | `tests/unit/repro-r2-status.test.ts` |
4729| | RC | `tests/unit/repro-r2-csv.test.ts` |
4730| | OP | `tests/unit/oracle-parity.test.ts` |
4731| | E2E | `tests/e2e/audit-flow.spec.ts` |
4732| 
4733| 测试名称较长的，以文件行号及可唯一定位的用例名称前缀标识。
4734| 
4735| ## 1.1 Round 1 遗留六项
4736| 
4737| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
4738| |---|---|---|---|---|
4739| | R-04 | **PARTIALLY_FIXED** | CSV:435–479；W:183–188；T:209–220、455–465 | `repro-r04-r08-r10-r17-sessions.test.ts:47` `session is not consistent when a same-day bar has no label`；RD:81、105。部分有效，主要断言非一致 | 直接缺标签、非法日历日期、空 symbol 已修复，但多畸形字段和吞行仍可绕过保守归属，见 M-01、M-02。 |
4740| | R-05 | **PARTIALLY_FIXED** | D:358–359、403–404、799–852、885–891 | RD:55 `both interval members downgrade...`、129 `report shape stays valid...`、210 `distribution is not CONSISTENT...`。覆盖原始路径，但未精确验证全部成员和引用 | 已实现区间传播及合成组，但多个畸形字段仍可能造成错误行动归属，且缺 symbol、日期可靠时存在区间外误降级。 |
4741| | R-11 | **FIXED** | W:125–149、166–173；E:376–397 | `repro-r11-r12-r14-traceability.test.ts:45` `every row ref resolves to exactly one manifest hash`；RS:108、136。有效 | Worker 全部 sourceFile 使用角色身份，manifest 保留原名。额外实测三文件同名和冒号字面名均唯一解析。 |
4742| | R-14 | **FIXED** | CSV:566–581；V:63–65、121–124；E:412–470 | `validation-codes.test.ts:34、47、56`，RS:158、170、186。有效 | 输入解析失败与已解析的域矛盾分级分离，码集互斥且有陈旧码检查。负数 CSV 的词法分类另见观察说明。 |
4743| | R-18 | **FIXED** | O:161–208、220–308、310–347、360–445 | OP:174、195、225、280 四项现算测试。有效但覆盖范围有限 | R2 指定的锚点、INCLUDES、断链、同日多拆股四个数学差异已对齐。未证明完整解析及 droppedRows 等价。 |
4744| | R-21 | **FIXED** | `src/ui/App.tsx:56–86、132–156、271、294`；`ImportWizard.tsx:110–119、133–139` | E2E:234 flow 10、258 flow 11。有真实时序断言，但双向并发覆盖不足 | demo 和手动导入已共享每角色代次，过期读取不得提交或清除新代次加载状态。 |
4745| 
4746| ## 1.2 Round 2 新发现十五项
4747| 
4748| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
4749| |---|---|---|---|---|
4750| | N-01 | **FIXED** | D:824–841、885–891 | RD:55 `both interval members downgrade when one member amount is missing`。偏弱 | 区间内归并去重后传给每个成员。本轮实测两个成员均 INDETERMINATE 且引用同一被删行；原测试只要求结果非空且均非一致。 |
4751| | N-02 | **PARTIALLY_FIXED** | CSV:435–456、467–479；T:455–465 | RD:81 `a 2026-02-30 intraday row...`、105 `the dropped row is not silently attributed...`。部分有效 | R2 两个原始输入已修复，多个错误字段仍会错误保留猜测出的身份，见 M-01。 |
4752| | N-03 | **FIXED** | D:358–359、478–489；E:275、280 | RD:129 `report shape stays valid when every cash row of a date was dropped`。有效但不充分 | 合成组有被删记录引用，报告结构有效。本轮另验证实际 actions 行号。 |
4753| | N-04 | **FIXED** | D:300–335 | RS:58 `double-count match does not CONFIRM...`、84 `a plain mismatch also downgrades...`。有效 | 三个确认分支共用 `confirm()`，UNKNOWN 统一降 SUSPECTED，匹配时保持 INDETERMINATE。 |
4754| | N-05 | **FIXED** | W:118–149、164–173；E:376–397 | RS:108 `every RowRef resolves to exactly one manifest entry...`、136 `identities stay unique...`。强 | 直接检验身份集合唯一及全部 RowRef 恰映射一个 manifest 条目，符合 §7.4。 |
4755| | N-06 | **FIXED** | CSV:40、566–581；V:121–124；E:438–447 | RS:158 `volume "N/A"...`、170 `split_num "unknown"...`、186 `a parsed but misdirected split ratio...`。有效 | 非数值和超长整数均进入 INVALID_NUMBER，已解析的反向比例仍确认矛盾。 |
4756| | N-07 | **FIXED** | D:179–189、403–404、459–461、917–933 | RD:153 `theoretical cumulative stays undefined...`、397 `the observed chain continues...`。强 | 缺失金额使理论乘数及后续累计保持 undefined，观察链独立。 |
4757| | N-08 | **FIXED** | S:151–177 | RS:204 `recorded 21:10 with observed 1.9...`、223 `a separated alternative still confirms...`。强 | 已按协调员修订的三条件标准同时验证阴性及阳性。 |
4758| | N-09 | **FIXED** | O:175–194、243–308、310–347、415–445 | OP:174、195、225、280。有效 | Python 独立计算四种原始差异，当前 parity 全过。 |
4759| | N-10 | **FIXED** | `App.tsx:70–86、139–154`；`ImportWizard.tsx:112–118、134` | E2E:258 `flow 11: demo load and manual pick share the load generation...`。部分有效 | 代码代次守卫成立。flow 11 第二次 demo 在手动读取完成后启动，未真正覆盖相反方向并发。 |
4760| | N-11 | **PARTIALLY_FIXED** | CSV:120–214、446–456、489–495 | RC:50、60、75、98、109、129、137。部分有效 | 尾随畸形引号恢复已修复。未终止引号仍可能吞后续有效行，单行多个错误也仅保存首个错误。 |
4761| | N-12 | **FIXED** | `src/ui/Findings.tsx:52、100` | E2E:293 `flow 12: findings count matches the rendered rows beyond one page`。有效 | 数量同时区分 rendered、matching、total，测试验证 250/251 和展开结果。 |
4762| | N-13 | **FIXED** | D:449–460、585–594、686–692、844–852 | RD:182 `distribution is not CONFIRMED...`、325 `downgrades the recorded split check...`。部分有效 | 区间内删除拆股使剥离因子不可计算，实际返回 INDETERMINATE。原始分配测试只要求非确认。 |
4763| | N-14 | **PARTIALLY_FIXED** | D:799–803；S:240–248；CSV:446–462 | RD:210 `distribution is not CONSISTENT when a same-date row of unknown type was dropped`。偏弱 | 普通拼写错误已覆盖两个检查通道，但畸形 action_type 作为第二个错误字段时可被错误认作已知现金类型，见 M-01。 |
4764| | N-15 | **FIXED** | W:196–203；S:200–211、233–239、417、798–820；D:469–471、857–865 | RD:235、262、284、303、374。有效，首个用例偏弱 | R2 指定的拆股与分配传播已经实现，满窗、短窗、区间隔离及双向降级实测正确。日线到 session 的遗漏单列 M-03。 |
4765| 
4766| **裁定口径：** 对原始缺陷已经修复、但新增独立检查通道遗漏的情况，保留原条目 FIXED 并新增 M 项。对于同一个归属或错误恢复契约仍存在直接反例的条目，判 PARTIALLY_FIXED。
4767| 
4768| ## 1.3 FIX2_REPORT §5 五项偏离复核
4769| 
4770| | 偏离 | 裁定 | 代码与理由 |
4771| |---|---|---|
4772| | ① 未识别类型扩大至拆股窗口 | **接受，有实现例外** | S:240–248 排除已知现金类，将其余可能含拆股的记录按窗口保守传播。S:188–192、417 保证只降不升。正常未知字符串路径正确，但多错误字段使类型被错误恢复，见 M-01。 |
4773| | ② 理论链断裂扩展至货币冲突、派生负值 | **接受** | D:397–410、459–461、921–925；O:415–438。输入单位冲突或普通金额为负时无法建立可信乘数，断链符合 §6.3、§6.5。 |
4774| | ③ tokenizer 错误字段不得用于归属 | **原则接受，实现不完整** | CSV:167–180 使用 `error ??=`，CSV:450–456 只排除单个 fieldIndex。多字段错误和未终止引号存在 M-01、M-02。 |
4775| | ④ 分配价格覆盖包含两端点 | **接受** | D:857–865。与端点同日的被删价格可能竞争端点，实测重复日期同时触发 VALIDATION 及分配降级。行动日期仍应采用开闭区间。 |
4776| | ⑤ 移除 PARSE_STRUCTURE_MISMATCH | **接受** | CSV:120–214、379；E:438–452；`validation-codes.test.ts:34–54`。单 tokenizer 后无需双扫描一致性错误码，现有码集检查通过。 |
4777| 
4778| 五项偏离中，**第三项的实际实现产生了新的 P0 反例**。
4779| 
4780| ---
4781| 
4782| # 2. droppedRows 传播矩阵抽查
4783| 
4784| ## 2.1 测试方法
4785| 
4786| 直接调用 `src/worker/audit.worker.ts` 导出的 `handleAuditRequest`，传入 UTF-8 CSV 字节，检查 RESULT 中的 findings、状态、counterEvidence、missingEvidence、manifest 和 RowRef。
4787| 
4788| 测试配置：
4789| 
4790| ```text
4791| priceBasis              UNADJUSTED
4792| volumeBasis             UNADJUSTED
4793| adjCloseSemantics       TOTAL_RETURN_ADJUSTED
4794| dividendsFieldSemantics ORDINARY_ONLY
4795| ```
4796| 
4797| 基础数据为 X，日期 2026-03-05 至 2026-03-14：
4798| 
4799| ```csv
4800| symbol,date,open,high,low,close,adj_close,volume
4801| X,2026-03-09,100,100,100,100,98,1
4802| X,2026-03-10,50,50,50,50,50,2
4803| ```
4804| 
4805| 03-05～09 每日使用首行数值，03-10～14 每日使用第二行数值，构成拆股前后各五行。
4806| 
4807| 基础行动：
4808| 
4809| ```csv
4810| symbol,ex_date,action_type,cash_amount,split_num,split_den
4811| X,2026-03-10,stock_split,,2,1
4812| X,2026-03-10,cash_dividend,2,,
4813| ```
4814| 
4815| 基础 intraday：
4816| 
4817| ```csv
4818| symbol,session_date,timestamp,session,open,high,low,close,volume
4819| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
4820| ```
4821| 
4822| 基础结果为 SPLIT CONSISTENT、DISTRIBUTION CONFIRMED、SESSION CONSISTENT。刻意保留一个分配不匹配，便于检查 CONFIRMED 的降级方向。移除拆股行动后，分配基线为 CONSISTENT，跳变假设为 SUSPECTED。
4823| 
4824| 下表使用：
4825| 
4826| - **C** = CONSISTENT
4827| - **I** = INDETERMINATE
4828| - **S** = SUSPECTED_ANOMALY
4829| - **F** = CONFIRMED_INCONSISTENCY
4830| - `p12`、`a4`、`i3` 分别表示 prices 第 12 行、actions 第 4 行、intraday 第 3 行。实际 RowRef 包含完整角色身份。
4831| 
4832| ## 2.2 组合测试结果
4833| 
4834| | # | 组合与关键输入 | 预期 | 实际路径与结果 | 判定 |
4835| |---|---|---|---|---|
4836| | 01 | 价格，归属齐全，追加 `X,2026-03-10,abc,50,50,50,50,2` | 拆股 C→I，分配 F→S，validation I | CSV:563、507 → W:198–203 → S:233–239、417；D:469–471、857–865。实际 I/S/I，均引用 p12 | 正确 |
4837| | 02 | 价格，归属齐全，追加同日有效重复价格 | 拆股 C→I，分配 F→S，重复键 validation F | V:74–77 → W:48–70、198–203 → S:417、D:469。实际 I/S/F，引用 p12 | 正确 |
4838| | 03 | 无拆股记录，价格重复 | 无记录假设保持 S，不得 C/F，并附缺失事实 | S:798–820、842。实际 S，引用 p12，missingEvidence 有 dropped | 正确 |
4839| | 04 | 现金，归属齐全，追加 `X,2026-03-10,cash_dividend,,,` | 分配 I，拆股不受已知现金类型影响 | V:133–136 → W:189–195 → D:403–404、824–841。实际 I，引用 a4；拆股 C | 正确 |
4840| | 05 | 仅 03-08、03-10 两个价格端点，03-09 缺金额，03-10 有现金 | 两个区间成员均 I，引用同一被删行 | D:824–841、868–891。实际 03-09、03-10 均 I、均引用 a3 | 正确 |
4841| | 06 | 拆股方向错误 `X,2026-03-10,stock_split,,1,2` | 拆股 I、分配 I、validation F | V:121–124 → W:189–195 → S:240–248、D:456–460。实际 I/I/F，引用 a4 | 正确 |
4842| | 07 | 未识别类型 `X,2026-03-10,typo,2,,` | 拆股和分配均 I | CSV:591–600、462 → S:240–248、D:799–803。实际 I/I，引用 a4 | 正确 |
4843| | 08 | 拆股，仅 symbol 可提取 `X,xxx,stock_split,,x,1` | X 的相关拆股和分配均 I | CSV:435–440 → S:246–248、D:847–849。实际 I/I，均引用 a4，但分配误称确定落在区间内 | 状态正确，M-06 |
4844| | 09 | intraday，归属齐全，session=`bad` | SESSION C→I，validation I | CSV:591–600 → W:183–188 → T:209–220、309–315、370–376。实际 I，引用 i3 | 正确 |
4845| | 10 | intraday，归属齐全，timestamp=`2026-03-10Z` | SESSION C→I | CSV:489–507 → T:455–465、209–220。实际 I，INVALID_TIMESTAMP，引用 i3 | 正确 |
4846| | 11 | intraday，仅 symbol，session_date=`xxx` | X 全部 session I | CSV:435–440 → T:455–465。实际 I，引用 i3，注明归属不明 | 正确 |
4847| | 12 | intraday，symbol、session_date 均空 | 所有相关 session I | CSV:467–479 → T:455–465。实际 I，引用 i3；validation MISSING_SYMBOL、MISSING_VALUE | 正确 |
4848| | 13 | intraday，volume 为 65 位数字 | 行级输入不足，SESSION I | CSV:566–581 → W:183–188 → T:215–220。实际 I，INVALID_NUMBER，引用 i3 | 正确 |
4849| | 14 | intraday，末行 session=`"regular`，引号未终止 | SESSION I，引用起始物理行 | CSV:164–172、489–495 → T:455–465。实际 I，引用 i3，PARSE_UNTERMINATED_QUOTE | 正确 |
4850| | 15 | intraday，两个字段均为畸形尾随引号 | symbol 不可靠，X session 应 I | CSV:178–186、450–456 → T:455–465。实际 X 为 C，另生成错误身份的 I | **错误，M-01** |
4851| | 16 | intraday，Y 未终止引号后接 X 有效冲突 bar | 后续记录恢复，或相关检查保守降级 | CSV:164–172、201–204 → T:455–465。实际 X 为 C，冲突 bar 消失 | **错误，M-02** |
4852| | 17 | 价格，同日 50 和 70 两条冲突日线，同时提供 intraday 50 | 所有依赖该日线的检查降级 | A:138–151。拆股 I、分配 S，session 仍 C；交换两行，session 变 F | **错误，M-03** |
4853| | 18 | actions 超限，1 条拆股加 10000 条现金 | 超限输入明确拒绝，或相关假设显式携带不可用行动文件事实 | CSV:408–410 → W:137–140、189–195。validation I，跳变 S，但无行动文件丢失证据 | **证据缺口，M-04** |
4854| | 19 | 全部现金记录被删，仅 `X,2026-03-10,cash_dividend,,,` | 产生合成组 I，证据不得为空 | D:358–359、478–489、575–584。实际 I，引用 a2 | 正确 |
4855| | 20 | action_type 未终止 `X,2026-03-10,"bad` | 类型不可靠，拆股与分配均 I | CSV:450–462 → S:240–248、D:799–803。实际 I/I，引用 a4 | 正确 |
4856| 
4857| ## 2.3 边界专项 A：价格窗口
4858| 
4859| | 场景 | 输入变化 | 实际结果 | 判定 |
4860| |---|---|---|---|
4861| | 满前窗首行之前一天 | 03-05 至 03-09 满五行，追加 03-04 坏价格 | SPLIT C，不引用该行 | 正确 |
4862| | 满后窗末行之后一天 | 03-10 至 03-14 满五行，追加 03-15 坏价格 | SPLIT C，不引用该行 | 正确 |
4863| | 短前窗 | 删除原 03-05，追加 03-04 坏价格 | SPLIT I，引用 p11 | 正确 |
4864| | 短后窗 | 删除原 03-14，追加 03-15 坏价格 | SPLIT I，引用 p11 | 正确 |
4865| | 满窗端点同日重复 | 追加 03-10 重复价格 | SPLIT I，引用 p12 | 正确 |
4866| | 下一拆股隔离界 | 增加 03-13 拆股，同时追加 03-13 重复价格 | 03-10 仍 C，03-13 检查引用被删行并降级 | 正确 |
4867| 
4868| 核心判定在 `src/core/split-audit.ts:200–211`：
4869| 
4870| ```ts
4871| if (lowerInclusive !== undefined && date < lowerInclusive) return false;
4872| if (upperExclusive !== undefined && date >= upperExclusive) return false;
4873| if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
4874| if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
4875| return true;
4876| ```
4877| 
4878| 该实现正确区分了满窗位移、短窗可补入以及相邻事件隔离界。
4879| 
4880| **裁定：此专项未发现新的窗口方向错误。**
4881| 
4882| ## 2.4 边界专项 B：分配区间外行动
4883| 
4884| 检查目标区间 `(2026-03-09, 2026-03-10]`。
4885| 
4886| | 输入变化 | 预期 | 实际 | 判定 |
4887| |---|---|---|---|
4888| | 被删拆股 exDate=03-09 | 不影响 03-10 分配 | 03-10 保持 F | 正确 |
4889| | 被删拆股 exDate=03-11 | 不影响 03-10 分配 | 03-10 保持 F | 正确 |
4890| | 被删现金 exDate=03-09，symbol=X | 独立形成前一区间合成组 | 03-09 I，03-10 保持 F | 正确 |
4891| | 被删现金 exDate=03-11，symbol 为空 | 日期足以排除 03-10 区间 | 03-10 从 C 降 I | **错误，M-05** |
4892| | 被删现金 exDate=03-09，symbol 为空 | 左端点之外，不应影响当前区间 | 03-10 从 F 降 I | **错误，M-05** |
4893| 
4894| 已知拆股路径 `D:844–852` 正确使用开闭区间。现金不可归属路径 `D:837–839` 仅过滤 symbol，遗漏仍然可靠的日期条件。
4895| 
4896| ## 2.5 两条不变量裁定
4897| 
4898| ### 不变量 ①：只降不升
4899| 
4900| `S:188–192` 的公共降级函数本身正确：
4901| 
4902| ```ts
4903| if (status === 'CONSISTENT') return 'INDETERMINATE';
4904| if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
4905| return status;
4906| ```
4907| 
4908| 本轮额外检查了含 `DROPPED` 反证的 findings，均未保留 C 或 F。
4909| 
4910| 但**系统级不变量不成立**。M-01、M-02、M-03 都能让被删事实根本没有进入目标检查，使其继续给出 C 或 F。仅验证降级函数无法发现这些错误。
4911| 
4912| ### 不变量 ②：降级必须有被删行证据及 missingEvidence
4913| 
4914| 正常行级传播路径通过抽查：
4915| 
4916| - 拆股记录型：S:370–379、388–397。
4917| - 无记录假设：S:808–820。
4918| - 分配：D:575–605、677–700。
4919| - Session：T:309–315、370–376。
4920| 
4921| 直接命中的行级测试均有实际 RowRef 和说明缺失的 missingEvidence。
4922| 
4923| 存在三个例外：
4924| 
4925| 1. 未进入检查的被删行完全缺证，见 M-01～M-03。
4926| 2. 文件级拒绝未转为相关检查的缺失输入证据，见 M-04。
4927| 3. 不可归属的行动被表述为确定落入区间，见 M-06。
4928| 
4929| ### PARSE_DROPPED 与 VALIDATION_DROPPED
4930| 
4931| W:48–70、183–203 将解析和验证两阶段都汇入相同的 dropped 上下文。实际记录通常携带具体错误码，`PARSE_DROPPED`、`VALIDATION_DROPPED` 是找不到具体错误码时的回退值。
4932| 
4933| 本轮对照确认：
4934| 
4935| | 删除原因 | validation | 拆股 | 分配 |
4936| |---|---|---|---|
4937| | 价格非数值 | I | I | S |
4938| | 重复有效价格 | F | I | S |
4939| | 行动拆股比例非数值 | I | I | I |
4940| | 行动拆股方向矛盾 | F | I | I |
4941| 
4942| 同一行的 VALIDATION F 与相关业务检查 I/S 可以同时成立。前者确认输入自身已经违反确定性约束，后者说明剩余输入不足以支持业务结论。
4943| 
4944| ---
4945| 
4946| # 3. 新发现
4947| 
4948| ## M-01 — P0：同一记录多个畸形字段，后续错误字段仍被当作可靠身份
4949| 
4950| **位置**
4951| 
4952| - `src/io/csv.ts:135–139、164–180、446–462`
4953| - `src/core/session-audit.ts:455–465`
4954| - `src/core/split-audit.ts:240–248`
4955| 
4956| **触发条件**
4957| 
4958| 一个 CSV 逻辑记录有两个以上畸形字段。tokenizer 只保留第一个错误的 fieldIndex。
4959| 
4960| ```ts
4961| error ??= {
4962|   code: 'INVALID_CSV',
4963|   ...
4964|   fieldIndex: cells.length,
4965| };
4966| ```
4967| 
4968| 归属判断只排除这个索引：
4969| 
4970| ```ts
4971| return tokenizerError.code === 'PARSE_UNTERMINATED_QUOTE'
4972|   ? columnIndex < tokenizerError.fieldIndex
4973|   : columnIndex !== tokenizerError.fieldIndex;
4974| ```
4975| 
4976| 第二个畸形字段的恢复值被认作可靠值。
4977| 
4978| ### 本地行为复现 A：session
4979| 
4980| 在基础日线下提交：
4981| 
4982| ```csv
4983| note,symbol,session_date,timestamp,session,open,high,low,close,volume
4984| a,X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
4985| "a"b,"Y"z,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
4986| ```
4987| 
4988| 通过 Worker 运行，实际得到：
4989| 
4990| ```text
4991| SESSION X   2026-03-10 CONSISTENT
4992| SESSION Yz  2026-03-10 INDETERMINATE
4993| VALIDATION INVALID_CSV INDETERMINATE
4994| ```
4995| 
4996| X 的检查没有引用第 3 行。
4997| 
4998| 第二个字段 `"Y"z` 本身已经畸形，恢复出的 `Yz` 无法作为可靠 symbol。
4999| 
5000| ### 本地行为复现 B：拆股
5001| 
5002| 在基础行动之后追加：
5003| 
5004| ```csv
5005| "X"z,2026-03-10,"cash_"dividend,2,,
5006| ```
5007| 
5008| 实测：
5009| 
5010| ```text
5011| SPLIT         CONSISTENT
5012| DISTRIBUTION  INDETERMINATE
5013| VALIDATION    INVALID_CSV
5014| ```
5015| 
5016| 仅保留一个错误字段作为对照：
5017| 
5018| ```csv
5019| X,2026-03-10,"cash_"dividend,2,,
5020| ```
5021| 
5022| 实测 SPLIT 和 DISTRIBUTION 均为 INDETERMINATE。
5023| 
5024| 增加一个错误字段反而使拆股检查恢复为 CONSISTENT，直接违反只降不升原则。
5025| 
5026| **期望行为**
5027| 
5028| 依据 §6.2、§6.4、§6.5、§7.4 及计划 §0，所有畸形字段都必须视为不可可靠提取。
5029| 
5030| **建议修复**
5031| 
5032| tokenizer 独立保存：
5033| 
5034| - 首个或全部诊断错误。
5035| - 全部不可靠字段索引。
5036| - 未终止引用导致的不可提取起始索引。
5037| 
5038| 归属逻辑按完整可靠性集合判定。增加 symbol、date、action_type 分别为第二个错误字段的回归。
5039| 
5040| ---
5041| 
5042| ## M-02 — P0：未终止引号吞并后续有效记录，可令其他 symbol 误判一致
5043| 
5044| **位置**
5045| 
5046| - `src/io/csv.ts:147–172、199–204、489–495`
5047| - `src/core/session-audit.ts:455–465`
5048| - `tests/unit/repro-r2-csv.test.ts:98–107`
5049| 
5050| **输入构造**
5051| 
5052| 基础日线 X 在 03-10 的 OHLC 均为 50，volume=2。
5053| 
5054| ```csv
5055| symbol,session_date,timestamp,session,open,high,low,close,volume
5056| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
5057| Y,2026-03-10,"bad
5058| X,2026-03-10,2026-03-10T10:00:00Z,regular,70,70,70,70,2
5059| ```
5060| 
5061| **实际路径**
5062| 
5063| tokenizer 搜索后续闭引号失败后执行：
5064| 
5065| ```ts
5066| segments.push(text.slice(segmentStart, length));
5067| ...
5068| index = length;
5069| ```
5070| 
5071| 第 4 行进入第 3 行的未终止字段。只生成一条属于 Y 的 droppedRow。
5072| 
5073| **本地 Worker 实测**
5074| 
5075| ```text
5076| SESSION X  CONSISTENT
5077| SESSION Y  INDETERMINATE
5078| VALIDATION PARSE_UNTERMINATED_QUOTE row=3
````

