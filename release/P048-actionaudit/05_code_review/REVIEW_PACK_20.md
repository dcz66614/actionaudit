## evidence/review/astra_output_round10.txt (part 3/3)
SHA-256: 3178a4b63e2a3e935272bea028767e047754c0dc84891181f0bcf116b2f1838d
Bytes: 251435
Lines: 4189
Part: 3/3, lines 3192-4189

````text
3192|     ? decimalToString(check.price.observedRatio)
3193|     : 'unavailable';
3194|   const expected = check.expectedPostClose !== undefined
3195|     ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
3196|     : '';
3197|   return declaration + `the window-median close ratio is ${observed}${expected}.`;
3198| }
3199| 
3200| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
3201|   const { candidate } = hypothesis;
3202|   const volume = hypothesis.volumeRatio !== undefined
3203|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
3204|     : '';
3205|   const { observedRatio, expectedRatio } = side;
3206|   if (observedRatio !== undefined && expectedRatio !== undefined) {
3207|     side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
3208|     side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
3209|   }
3210|   return side;
3211| }
3212| 
3213| /**
3214|  * R-07 confirmation standard (separation condition accepted by the
3215|  * fix-2 N-08 ruling): a median-ratio deviation is heuristic evidence
3216|  * (Book §6.1: market movement is not a mathematical identity), so it
3217|  * confirms an inconsistency only when the observed ratio matches a
3218|  * different concrete factor — another frozen candidate, or 1.0 (no
3219|  * split effect) — within tolerance, refutes the recorded factor beyond
3220|  * tolerance, and the alternative candidate is itself separated from
3221|  * the recorded factor beyond tolerance. The separation condition
3222|  * matters: when the candidate and the recorded factor are within
3223|  * tolerance of each other, an observation matching the candidate
3224|  * cannot deterministically distinguish "candidate factor" from
3225|  * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
3226|  * A deviation matching no concrete alternative also stays
3227|  * SUSPECTED_ANOMALY.
3228|  */
3229| function matchedAlternativeCandidate(
3230|   observed: Decimal, expected: Decimal, tolerancePct: number,
3231| ): Decimal | undefined {
3232|   const candidates = [
3233|   const missing: string[] = [
3234|     `${coverage} and ${single ? 'was' : 'were'} dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}).`,
3235|   ];
3236|   if (prices.length > 0) {
3237|     const certain = prices.some((row) => row.certain);
3238|     const priceInput = certain ? 'The window price input is incomplete.' : 'The window price input may be incomplete.';
3239|     explanation.push(hasMedians
3240|       ? certain
3241|         ? 'The dropped price input means the window medians were computed from incomplete input.'
3242|         : 'The dropped price input means the window medians may rest on incomplete input.'
3243|       : priceInput);
3244|     missing.push(priceInput);
3245|   }
3246|   if (actions.length > 0) {
3247|     const actionInput = actions.some((row) => row.certain)
3248|       ? 'The corporate-action input for the window is incomplete.'
3249|       : 'The corporate-action input for the window may be incomplete.';
3250|     explanation.push(actionInput);
3251|     missing.push(actionInput);
3252|   }
3253|   return {
3254|     evidence: {
3255|       formulaId: 'SPLIT.DROPPED_ROWS',
3256|       observed: droppedEvidenceText(dropped),
3257|       rowRefs,
3258|       explanation: explanation.join(' '),
3259|     },
3260| 880:      rowRefs: [...splitActionRefs, ...evidenceRefs, ...droppedSplitRefs,
3261| 927:      formulaId: 'DIST.INTERVAL_JOINT',
3262| 929:      rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
3263| 948:      formulaId: 'DIST.MULTIPLIER_MATCH',
3264| 951:      rowRefs: evidenceRefs,
3265| 961:      formulaId: 'DIST.RETURN_OF_CAPITAL',
3266| 963:      rowRefs: actionRefs,
3267| 978:      formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
3268| 983:      rowRefs: actionRefs,
3269| 992:      formulaId: 'DIST.DROPPED_ACTION',
3270| 994:      rowRefs: droppedCashRefs,
3271| 1003:      formulaId: 'DIST.DROPPED_SPLIT_ACTION',
3272| 1005:      rowRefs: droppedSplitRefs,
3273| 1014:      formulaId: 'DIST.DROPPED_PRICE_ROW',
3274| 1016:      rowRefs: droppedPriceRefs,
3275| 1027:      formulaId: 'DIST.MULTIPLIER_MISMATCH',
3276| 1030:      rowRefs: evidenceRefs,
3277| 1038:      formulaId: 'DIST.DOUBLE_COUNT',
3278| 1043:      rowRefs: evidenceRefs,
3279| 1056:      formulaId: 'DIST.CAPITAL_GAIN_NOT_ADJUSTED',
3280| 1061:      rowRefs: evidenceRefs,
3281| 1073:      formulaId: 'DIST.COUNTER_EVIDENCE_SCAN',
3282| 1075:      rowRefs: actionRefs,
3283| 137:  it('unknown price basis keeps the distribution conclusion conditional', () => {
3284| 
3285| exec
3286| /bin/bash -lc "cat >> evidence/review/r10.test.ts <<'EOF'
3287| it('recorded gap',async()=>{
3288|  const f=splitFinding(await workerReport(mergedPrices('USD'),['X,2026-03-10,stock_split,,4,1,EUR']))
3289|  expect(f.status).toBe('INDETERMINATE')
3290|  expect(JSON.stringify(f)).toContain('prices.csv:5')
3291|  expect(JSON.stringify(f)).toContain('first trading day on or after the ex-date in the price data is 2026-03-11')
3292| })
3293| it('unknown sibling fallback',async()=>{
3294|  const r=await workerReport(corePrices(),['X,2026-03-10,cash_dividend,2,,,EUR','X,2026-03-11,unknown_cash_distribution,1,,,EUR'])
3295|  const f=r.findings.find(f=>f.category==='DISTRIBUTION'&&f.eventDate===EVENT_DATE)"'!
3296|  expect(f.status).toBe('"'INDETERMINATE')
3297|  expect(f.hypothesis).toContain('unknown cash distribution')
3298|  expect(f.missingEvidence.join()).toContain('declarations are complete')
3299| })
3300| it('zero only',()=>{
3301|  const r=coreReport({prices:blank,actions:[action('cash_dividend',0,2,'EUR')]})
3302|  console.log(r.limitations.filter(l=>l.includes(currencyAssumption)),r.findings.map(f=>f.missingEvidence))
3303| })
3304| it('mixed session basis',()=>{
3305|  const daily=price(EVENT_DATE,50,5,'EUR')
3306|  const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:daily.volume,sourceFile:'intraday:i.csv',sourceRow:2}
3307|  for(const currency of ['EUR',undefined]){
3308|  const r=coreReport({prices:[{...daily,currency}],intraday:[bar]})
3309|  expect(r.findings.find(f=>f.category==='SESSION')"'!.status).toBe('"'CONSISTENT')
3310|  }
3311| })
3312| EOF
3313| node_modules/.bin/vitest run --config evidence/review/r10.config.ts --silent=false 2>&1|tail -38; nl -ba evidence/review/r10.test.ts|grep -E \"it\\\\('\"; sed -n '190,206p' src/core/split-audit.ts" in /home/hatch/workspace/p048-establishment-r10
3314|  succeeded in 1762ms:
3315|   'Currency is not declared for price row prices:prices.csv:3, so a common pricing basis for the amounts and prices cannot be proven.'
3316| ]
3317| undefined [
3318|   'Currency is not declared for amount row actions:actions.csv:3, so a common pricing basis for the amounts and prices cannot be proven.'
3319| ]
3320| undefined [
3321|   'Currency is not declared for amount row actions:actions.csv:3, so a common pricing basis for the amounts and prices cannot be proven.'
3322| ]
3323| 
3324| stdout | evidence/review/r10.test.ts > joint and strip USD
3325| USD [
3326|   'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'
3327| ]
3328| USD [
3329|   'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'
3330| ]
3331| USD [
3332|   'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'
3333| ]
3334| USD [
3335|   'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'
3336| ]
3337| 
3338| stdout | evidence/review/r10.test.ts > zero only
3339| [
3340|   'Where no currency is declared for any of the compared amount or price rows, the audit assumes a common currency basis for those rows; amounts, ratios, and conclusions in findings that depend on that assumption rely on it.'
3341| ] [
3342|   [
3343|     'The distribution inputs and semantics declarations are complete apart from currency declarations: no currency is declared for the compared rows, so this check assumes a common currency basis.'
3344|   ]
3345| ]
3346| 
3347| 
3348|  Test Files  1 passed (1)
3349|       Tests  15 passed (15)
3350|    Start at  08:40:04
3351|    Duration  872ms (transform 43%, tests 37%, import 19%, worker 1%)
3352| 
3353|     94	it('joint partial reliance',()=>{
3354|    102	it('single incomplete disclosure control',()=>{
3355|    107	it('negative sibling fallback',()=>{
3356|    112	 for(const i of [1,5])it('recorded median '+i+currency,()=>{
3357|    118	 it('joint and strip '+currency,()=>{
3358|    133	it('bad numeric gap',async()=>{
3359|    139	it('session and interval drops',()=>{
3360|    149	it('recorded gap',async()=>{
3361|    155	it('unknown sibling fallback',async()=>{
3362|    162	it('zero only',()=>{
3363|    166	it('mixed session basis',()=>{
3364|   return dropped.filter(({ entry, certain }) =>
3365|     certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT');
3366| }
3367| 
3368| function checkSide(
3369|   basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
3370|   denominator: Decimal | undefined, tolerancePct: number,
3371| ): SplitSideCheck {
3372|   const side: SplitSideCheck = { basis };
3373|   if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
3374|   if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
3375|   if (numerator !== undefined && denominator !== undefined) {
3376|     const observedRatio = ratioOrUndefined(numerator, denominator);
3377|     if (observedRatio !== undefined) side.observedRatio = observedRatio;
3378|   }
3379|   const { observedRatio, expectedRatio } = side;
3380|   if (observedRatio !== undefined && expectedRatio !== undefined) {
3381| 
3382| exec
3383| /bin/bash -lc "sed -n '300,316p' tests/unit/fix9-regressions.test.ts; nl -ba src/core/split-audit.ts|sed -n '470,483p'; sed -n '180,205p' src/core/distribution-audit.ts; grep -n '§' src/core/session-audit.ts; sed -n '82,104p' tests/unit/fix9-regressions.test.ts; git diff --stat" in /home/hatch/workspace/p048-establishment-r10
3384|  succeeded in 0ms:
3385|       action('cash_dividend', 2, 2, 'EUR'), action('capital_gain_distribution', 1, 3, undefined),
3386|       action('return_of_capital', 0, 4, undefined),
3387|     ], CONFIG);
3388|     expect(check!.ordinaryComputable).toBe(false);
3389|     expect(check!.missingEvidence.join(' ')).toContain('Currency is not declared for amount row actions:actions.csv:3');
3390|     expect(check!.missingEvidence.join(' ')).not.toContain('actions:actions.csv:4');
3391|   });
3392| 
3393|   it('assumes a common basis when the only declaration is on a zero action', () => {
3394|     const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
3395|     const actions = [action('cash_dividend', 2, 2, undefined), action('capital_gain_distribution', 0, 3, 'EUR')];
3396|     const [check] = checkDistributionEvents(prices, actions, CONFIG);
3397|     expect(check!.currencyBasisProven).toBe(true);
3398|     expect(check!.commonCurrencyBasisAssumed).toBe(true);
3399|   });
3400| });
3401| 
3402|    470	  if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
3403|    471	
3404|    472	  const supportingEvidence: EvidenceItem[] = [{
3405|    473	    formulaId: 'SPLIT.ACTION_RECORD',
3406|    474	    observed: `${splitNum}:${splitDen}`,
3407|    475	    rowRefs: [actionRef],
3408|    476	    explanation:
3409|    477	      `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
3410|    478	      + (post[0] !== undefined
3411|    479	        ? ` The first trading day on or after the ex-date in the price data is ${post[0].date}.`
3412|    480	        : ''),
3413|    481	  }];
3414|    482	  const counterEvidence: EvidenceItem[] = [];
3415|    483	  const windowRefs = [...preRowRefs, ...postRowRefs];
3416| function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
3417|   const sums = new Map<string | undefined, Decimal>();
3418|   for (const row of rows) {
3419|     sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3420|   }
3421|   const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
3422|   return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
3423|     .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
3424| }
3425| 
3426| interface EventAmounts {
3427|   ordinary: Decimal;
3428|   capitalGain: Decimal;
3429|   unknown: Decimal;
3430| }
3431| 
3432| function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
3433|   switch (kind) {
3434|     case 'ORDINARY_ONLY':
3435|       return amounts.ordinary;
3436|     case 'TOTAL':
3437|       return amounts.ordinary.plus(amounts.capitalGain);
3438|     case 'DOUBLE_COUNT':
3439|       return amounts.ordinary.plus(amounts.capitalGain.mul(2));
3440|     case 'UNKNOWN_COUNTED':
3441|       return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
3442| 10:// Book §6.4: intraday bars carry explicit pre/regular/post/unknown labels.
3443| 281:  // R-08 (Plan §0.5): the comparison presumes the daily and intraday series
3444|     { currency: undefined, label: 'undeclared' },
3445|     { currency: 'USD', label: 'USD' },
3446|   ])('withholds both ratios when the interior price row is $label', async ({ currency, label }) => {
3447|     const prices = mergedPrices(currency);
3448|     // Worker validation drops declared currency conflicts before the split audit.
3449|     const report = currency === undefined
3450|       ? await workerReport(prices)
3451|       : runAudit({ prices, actions: [], intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
3452|     const finding = splitFinding(report);
3453|     const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];
3454| 
3455|     expect(finding.status).toBe('INDETERMINATE');
3456|     expect(finding.code).toBeUndefined();
3457|     const formulaIds = evidence.map(({ formulaId }) => formulaId);
3458|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
3459|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.PRICE_RATIO');
3460|     const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN');
3461|     expect(blocker?.observed).toContain(`prices:prices.csv:5 (${label})`);
3462|     expect(blocker?.rowRefs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
3463|   });
3464| 
3465|   it('gates the hypothesis through the Worker when validation drops the USD interior row', async () => {
3466|     const finding = splitFinding(await workerReport(mergedPrices('USD')));
3467| 
3468| codex
3469| All 554 existing tests and the fixture verifier passed. The new probes reproduced two evidence problems despite conservative statuses. A recorded split calls the first surviving row the first trading day, and a joint distribution claims complete declarations while naming an unknown distribution. I’m checking the final row references and tightening the probe assertions.
3470| exec
3471| /bin/bash -lc "python3 - <<'PY'
3472| p='evidence/review/r10.test.ts'
3473| s=open(p).read().replace(\" console.log(r.findings.filter(f=>f.category==='DISTRIBUTION').map(f=>[f.eventDate,f.missingEvidence]))\",\" expect(r.findings.find(f=>f.eventDate===EVENT_DATE)"'!.missingEvidence.join()).toContain('"'declarations are complete')\").replace(\" console.log(currency,c.missingEvidence)\",\" if(currency===undefined)expect(c.missingEvidence.join()).toContain(endpoint?'prices.csv:3':'actions.csv:3')\\n else expect(c.missingEvidence.join()).toContain('EUR, USD')\").replace(\" console.log(r.limitations.filter(l=>l.includes(currencyAssumption)),r.findings.map(f=>f.missingEvidence))\",\" expect(r.limitations.join()).toContain(currencyAssumption)\").replace(\" for(const f of r.findings.filter(f=>f.category==='DISTRIBUTION')){\",\" expect(r.findings.filter(f=>f.category==='DISTRIBUTION')).toHaveLength(2)\\n for(const f of r.findings.filter(f=>f.category==='DISTRIBUTION')){\")
3474| open(p,'w').write(s)
3475| PY
3476| cat >> evidence/review/r10.test.ts <<'EOF'
3477| it('session missing middle bar and currency-conflict daily drop',()=>{
3478|  const daily=price(EVENT_DATE,50,5,'EUR')
3479|  const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:1n,sourceFile:'intraday:i.csv',sourceRow:2}
3480|  const intraday=[bar,{...bar,timestamp:EVENT_DATE+'T15:32:00Z',sourceRow:4}]
3481|  const droppedIntraday:DroppedRow[]=[{...conflict,role:'intraday',sessionDate:EVENT_DATE,file:bar.sourceFile,row:3,code:'INVALID_NUMBER'}]
3482|  for(const input of [{prices:[daily],droppedIntraday},{prices:[],droppedPrices:[conflict]}]){
3483|  const f=coreReport({...input,intraday}).findings.find(f=>f.category==='SESSION')"'!
3484|  expect(f.status).toBe('"'INDETERMINATE')
3485|  expect(JSON.stringify(f)).toContain(input.prices.length?'i.csv:3':'prices.csv:5')
3486|  }
3487| })
3488| it('conflicting price versus action cannot be located from the finding',()=>{
3489|  const a=coreReport({prices:corePrices(),actions:[{...cash,currency:'USD'}]})
3490|  const b=coreReport({prices:corePrices().map((p,i)=>i?{...p,currency:'USD'}:p),actions:[cash]})
3491|  expect(a.findings).toEqual(b.findings)
3492| })
3493| EOF
3494| node_modules/.bin/vitest run --config evidence/review/r10.config.ts 2>&1|tail -28; grep -n \"it('\" evidence/review/r10.test.ts; git status --short" in /home/hatch/workspace/p048-establishment-r10
3495|  succeeded in 1204ms:
3496| 
3497|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r10
3498| 
3499| 
3500|  Test Files  1 passed (1)
3501|       Tests  17 passed (17)
3502|    Start at  08:40:30
3503|    Duration  606ms (tests 42%, transform 39%, import 17%, worker 2%)
3504| 
3505| 94:it('joint partial reliance',()=>{
3506| 103:it('single incomplete disclosure control',()=>{
3507| 108:it('negative sibling fallback',()=>{
3508| 113: for(const i of [1,5])it('recorded median '+i+currency,()=>{
3509| 119: it('joint and strip '+currency,()=>{
3510| 135:it('bad numeric gap',async()=>{
3511| 141:it('session and interval drops',()=>{
3512| 151:it('recorded gap',async()=>{
3513| 157:it('unknown sibling fallback',async()=>{
3514| 164:it('zero only',()=>{
3515| 168:it('mixed session basis',()=>{
3516| 176:it('session missing middle bar and currency-conflict daily drop',()=>{
3517| 187:it('conflicting price versus action cannot be located from the finding',()=>{
3518| ?? evidence/review/astra_output_round10.txt
3519| ?? evidence/review/astra_prompt_round10.md
3520| ?? evidence/review/r10.config.ts
3521| ?? evidence/review/r10.test.ts
3522| 
3523| codex
3524| # ActionAudit Round 10 — Independent review
3525| 
3526| **Recommendation: NO-GO for release freeze.**
3527| 
3528| Reviewed commit `116c193`, including fixes `ea917e1` and `40b9ae4`.
3529| 
3530| The original round 9 triggers have been corrected. However, broader testing exposed residual evidence and disclosure problems, including two P1 findings. No incorrect strong conclusion was reproduced within the tested, supported input contract.
3531| 
3532| | Severity | Count |
3533| |---|---:|
3534| | P0 | 0 |
3535| | P1 | 2 |
3536| | P2 | 2 |
3537| | P3 | 0 |
3538| 
3539| All **554 existing unit tests passed**, including the 14 migrated round 9 tests and 27 fix-9 regressions. The independent fixture verifier also passed.
3540| 
3541| ## 1. Per-item verdicts
3542| 
3543| File references below are relative to `src/core/`. Regression references use `R9` for `tests/unit/repro-r9-coordinator.test.ts` and `Fix9` for `tests/unit/fix9-regressions.test.ts`.
3544| 
3545| | ID | Verdict | Code evidence | Regression location |
3546| |---|---|---|---|
3547| | F-01 | **FIXED** | `split-audit.ts:135–191, 451–456, 861–885, 896–904, 945–954`; `evidence.ts:248` | R9:69–93, Fix9:80–143 |
3548| | F-02 | **FIXED** | `distribution-audit.ts:661–681`. Interpretation amounts use their actual component rows. | R9:94–112, Fix9:145–184 |
3549| | F-03 | **FIXED** | `distribution-audit.ts:154–167, 504–511, 536–546`. Zero cash amounts are excluded from currency participation. | R9:113–120, Fix9:272–315 |
3550| | F-04 | **PARTIALLY_FIXED** | `audit.ts:216–223`; `distribution-audit.ts:682–690, 888–895`. The reliance predicate misses a displayed per-event calculation. | R9:121–135, Fix9:194–270; new probe:94 |
3551| | F-05 | **FIXED** | `session-audit.ts:367–386, 441–473`. Singular and plural templates use the actual dropped-row count. | R9:136–158, Fix9:317–361 |
3552| | F-06 | **FIXED** | `split-audit.ts:1094–1125`; `evidence.ts:151–153`. Unproven-currency hypotheses use neutral wording. | R9:159–171, Fix9:363–382 |
3553| | K-03 | **PARTIALLY_FIXED** | The original currency and dependency gates are corrected. Evidence completeness and provability still have counterexamples at `split-audit.ts:477–480` and `distribution-audit.ts:1188–1193`. | R9:69–258, Fix9:80–382; new probes:94, 151, 157 |
3554| 
3555| I applied the round 9 distinction between an original defect and an independent adjacent defect. F-01's actual ratio gate is fixed even though the recorded-split evidence has a separate dating defect, E-01.
3556| 
3557| ## 2. Gate row-set completeness matrix
3558| 
3559| | Computation | Scenario and observed behavior | Assessment |
3560| |---|---|---|
3561| | Merged split single-day ratios and combined jump | EUR window with blank or USD interior price. `INDETERMINATE`, no split-like code, no judged ratio evidence, offending row named. | **PASS** |
3562| | Recorded split pre/post median | Blank and USD variants independently placed in participating pre and post rows. Both sides downgraded and named the affected row. | **PASS** |
3563| | Worker currency-conflict drop | USD interior price rejected by validation. The hypothesis identifies the dropped row and distinguishes event date from surviving observation date. | **PASS** |
3564| | Worker bad-numeric control | Replaced the same interior close with malformed numeric text. Event remained dated to the first surviving post-jump price. | **PASS** |
3565| | Recorded split with dropped ex-date price | Currency gate correctly downgrades. Action-record evidence incorrectly describes the first trading day. | **E-01** |
3566| | Split-factor stripping | Joint interval with a known 2:1 split and blank/USD endpoint or amount. Stripped observed multiplier remains available, theoretical comparisons withheld. | **PASS** |
3567| | Distribution joint product | Blank/USD second-event amount or endpoint. Both event conclusions become `INDETERMINATE`; no theoretical product. Blank rows named. Declared conflicts lack precise attribution. | **E-04** |
3568| | Distribution component totals | Blank ROC and unknown-category currency preserve independent TOTAL amounts. Dependent interpretations are withheld. | **PASS** |
3569| | Zero-value participants | Blank zero capital gain and ROC do not invalidate EUR subtraction or comparison. | **PASS** |
3570| | Cumulative distribution multipliers | Unavailable theoretical links break the theoretical chain. Dropped price endpoints break both chains. | **PASS**, source inspection |
3571| | Session aggregation | Dropped daily conflict and missing middle intraday bar independently yield `INDETERMINATE` and identify the drop. | **PASS** within supported schema |
3572| 
3573| ### Important distinctions
3574| 
3575| **Split-factor stripping.** `distribution-audit.ts:614–655, 850–874` computes the observed adjustment factors from same-row `AdjClose/Close` ratios. The split ratio is dimensionless. Retaining the observed stripped multiplier is appropriate when amount-to-price comparisons are unavailable.
3576| 
3577| The gate for the theoretical calculation is separately enforced at `distribution-audit.ts:659–681`.
3578| 
3579| **Session aggregation.** The documented `IntradayBar` schema has no currency field (`types.ts:72–85`, `docs/DATA_DICTIONARY.md:165–182`). Its supported controls are price basis, volume basis, session labels and dropped-row attribution.
3580| 
3581| I tested daily currency declarations and missing daily currency, along with dropped daily conflicts. A conflicting currency on an individual parsed intraday bar cannot be represented under the current schema. Consequently, the tests establish session behavior under the existing schema, without establishing independent intraday currency provenance.
3582| 
3583| **Overall gate result.** I found no surviving omission of a participating currency-bearing row from the judged split ratios or theoretical distribution products under the documented input model. The remaining defects concern evidence attribution and disclosure.
3584| 
3585| ## 3. New findings
3586| 
3587| ### E-01 — Recorded split misstates the first trading day after a currency-conflict drop
3588| 
3589| **Severity: P1**
3590| 
3591| **Location:** `src/core/split-audit.ts:472–480`, `src/core/evidence.ts:90–103`.
3592| 
3593| **Trigger**
3594| 
3595| Use these daily prices with a recorded 4:1 split dated March 10.
3596| 
3597| | Date | Close | Currency |
3598| |---|---:|---|
3599| | March 7–9 | 100 | EUR |
3600| | March 10 | 50 | USD |
3601| | March 11–13 | 25 | EUR |
3602| 
3603| Worker validation drops the March 10 price for `CURRENCY_CONFLICT`.
3604| 
3605| **Observed**
3606| 
3607| The split finding correctly becomes `INDETERMINATE` and identifies the dropped price. Its `SPLIT.ACTION_RECORD` evidence nevertheless states:
3608| 
3609| > The first trading day on or after the ex-date in the price data is 2026-03-11.
3610| 
3611| The March 10 observation exists in the supplied price data. Its currency conflict prevents using it for the comparison.
3612| 
3613| **Expected**
3614| 
3615| Under PROJECT_BOOK §§6.2, 6.5 and 7.4, and the currency contract at `DATA_DICTIONARY.md:163`, distinguish the first usable observation from the first trading day represented in the supplied data.
3616| 
3617| The supporting evidence should identify March 11 as the first surviving usable price and acknowledge the earlier rejected observation.
3618| 
3619| **Reproduction:** `evidence/review/r10.test.ts:151–156`, test `recorded gap`.
3620| 
3621| **Why P1:** The status is conservative, but the supporting evidence makes a factual claim that the supplied observations contradict.
3622| 
3623| ---
3624| 
3625| ### E-02 — A joint distribution finding claims completeness despite a known unknown-category input
3626| 
3627| **Severity: P1**
3628| 
3629| **Location:** `src/core/distribution-audit.ts:461–463, 599–604, 691–694, 1188–1193`.
3630| 
3631| **Trigger**
3632| 
3633| - EUR prices on March 9 and March 13.
3634| - March 10 cash dividend of EUR 2.
3635| - March 11 `unknown_cash_distribution` of EUR 1.
3636| - Declared total-return and dividend-field semantics.
3637| 
3638| Both events share one observation interval.
3639| 
3640| **Observed**
3641| 
3642| The March 10 finding correctly receives `INDETERMINATE`. Its hypothesis explicitly cites the unknown cash distribution.
3643| 
3644| The same finding's missing evidence says:
3645| 
3646| > The distribution inputs and semantics declarations are complete.
3647| 
3648| The conclusion uses `clusterHasUnknown`, while the missing-evidence check uses the current event's `hasUnknownDistribution`.
3649| 
3650| **Expected**
3651| 
3652| PROJECT_BOOK §§6.3, 6.5 and 7.4 require a jointly judged conclusion to identify the missing evidence affecting that judgment.
3653| 
3654| Every affected finding should identify the unknown category on March 11. The completeness fallback should be suppressed.
3655| 
3656| **Reproduction:** `evidence/review/r10.test.ts:157–163`, test `unknown sibling fallback`. This uses the Worker CSV path.
3657| 
3658| The neighboring negative-semantics case at probe line 108 also reaches the completeness fallback on the unaffected sibling, although complete declarations can themselves be contradictory. I count the directly contradictory unknown-category case as the blocking finding.
3659| 
3660| **Why P1:** The report simultaneously acknowledges an essential unknown input and declares its inputs and semantics complete.
3661| 
3662| ---
3663| 
3664| ### E-03 — Joint per-event multiplier relies on an undisclosed common currency assumption
3665| 
3666| **Severity: P2**
3667| 
3668| **Location:** `src/core/distribution-audit.ts:682–690, 888–895`, `src/core/audit.ts:216–223`.
3669| 
3670| **Trigger**
3671| 
3672| - Both endpoint prices have undeclared currency.
3673| - Previous close is 100.
3674| - March 10 cash dividend is 2, currency undeclared.
3675| - March 11 cash dividend has a missing amount, currency undeclared.
3676| - Both events share one observation interval.
3677| - No other findings trigger currency-assumption disclosure.
3678| 
3679| **Observed**
3680| 
3681| The missing amount prevents complete interpretations. Nevertheless, `DIST.INTERVAL_JOINT` reports the valid event's calculation:
3682| 
3683| ```text
3684| 2026-03-10: D=2, multiplier=0.98
3685| ```
3686| 
3687| The report contains neither the common-currency limitation nor a finding-level assumption sentence.
3688| 
3689| The current reliance predicate checks completed interpretations, negative contradictions, multirow subtotals and cross-category subtraction. It omits independently displayed joint-event multipliers.
3690| 
3691| **Expected**
3692| 
3693| PROJECT_BOOK §§7.4 and 11, the fix-9 ruling in `BUILD_LOG.md:182`, and `DATA_DICTIONARY.md:157` require disclosure whenever a presented calculation relies on the assumption.
3694| 
3695| The report should disclose the assumption even though the complete joint product is unavailable.
3696| 
3697| **Reproduction:** `evidence/review/r10.test.ts:94–102`, test `joint partial reliance`.
3698| 
3699| **Why P2:** The calculated value is permitted under the documented assumption, and the conclusion remains conservative. The assumption is undisclosed.
3700| 
3701| ---
3702| 
3703| ### E-04 — Declared distribution currency conflicts do not identify the conflicting participants
3704| 
3705| **Severity: P2**
3706| 
3707| **Location:** `src/core/distribution-audit.ts:508–512, 1129–1149`.
3708| 
3709| **Trigger**
3710| 
3711| Compare these two otherwise identical audits.
3712| 
3713| | Input | Audit A | Audit B |
3714| |---|---|---|
3715| | Previous price | EUR | EUR |
3716| | Endpoint price | EUR | USD |
3717| | Cash dividend | USD | EUR |
3718| 
3719| **Observed**
3720| 
3721| Both audits correctly downgrade the distribution finding. Their complete finding arrays are identical.
3722| 
3723| The missing evidence reports:
3724| 
3725| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
3726| 
3727| The report cannot establish which source row carries which currency. The undeclared-currency branch provides row identities, but the declared-conflict branch reports only the currency set.
3728| 
3729| **Expected**
3730| 
3731| Under PROJECT_BOOK §7.4 and this review's explicit row-naming requirement, identify the source rows and their respective declared currencies.
3732| 
3733| For example, distinguish the USD action in Audit A from the USD endpoint price in Audit B.
3734| 
3735| **Reproduction:** `evidence/review/r10.test.ts:187–191`, test `conflicting price versus action cannot be located from the finding`.
3736| 
3737| **Why P2:** The currency gate and conclusion are correct. The disclosure does not provide sufficient attribution to locate the discrepancy.
3738| 
3739| ## 4. Disclosure self-consistency
3740| 
3741| ### Common-basis reliance
3742| 
3743| The fix-9 deviation permitting a nonempty `missingEvidence` array without a separate local assumption sentence is acceptable **provided the report limitation is emitted**.
3744| 
3745| The single-event incomplete-input control at probe line 103 confirms that intended behavior. E-03 demonstrates that the report-level guarantee currently has a gap.
3746| 
3747| ### Completeness fallback
3748| 
3749| The distribution fallback appears when `missingEvidence.length === 0` at `distribution-audit.ts:1191–1193`.
3750| 
3751| The preceding checks cover:
3752| 
3753| - Missing price endpoints, unavailable price files and absent adjusted closes.
3754| - Missing cash amounts and relevant dropped rows.
3755| - Currency conflicts and partial declarations.
3756| - Unknown adjustment, dividend-field or price semantics.
3757| - Current-event negative ordinary amounts or incomplete subtraction components.
3758| - Current-event unknown cash distributions.
3759| 
3760| When currency is assumed, `distributionCompletenessText` qualifies the sentence at lines 169–173.
3761| 
3762| The split equivalent is at `split-audit.ts:513–547`, with qualification at lines 433–437.
3763| 
3764| The residual problem is **scope**. A distribution's conclusion can depend on a sibling event whose missing semantics are absent from the current finding's fallback checks, as demonstrated by E-02.
3765| 
3766| ### Other disclosure checks
3767| 
3768| | Check | Result |
3769| |---|---|
3770| | Internal EUR negative subtraction with USD prices | Correct. Proven contradiction retained, price comparison withheld. |
3771| | TOTAL independent of undeclared ROC/unknown currency | Correct. |
3772| | Zero-amount currency participation | Correct for the tested arithmetic cases. |
3773| | Singular session dropped-row wording | Correct. |
3774| | Unproven split hypothesis wording | Correct. |
3775| | Literal plural `price row(s)` | Acceptable compatibility wording. No defect assigned. |
3776| 
3777| The plural label at `distribution-audit.ts:1140–1142` is stylistically awkward but accurate. It is explicitly pinned by the migrated R9 control at `repro-r9-coordinator.test.ts:173–181`. I would treat changing it as optional editorial cleanup.
3778| 
3779| ## 5. Regression verification
3780| 
3781| | Check | Result |
3782| |---|---|
3783| | Full existing unit suite | **554/554 passed**, 50 files |
3784| | Migrated R9 reproductions | **14/14 passed** |
3785| | Fix-9 regressions | **27/27 passed** |
3786| | Independent fixture verification | **PASS** |
3787| | Additional local behavioral probes | **17/17 observed behaviors verified** |
3788| | Deterministic serialization | **PASS** |
3789| | Performance assertion inspection | **PASS**, with qualification below |
3790| 
3791| The initial sandboxed test run encountered `spawnSync python3 EPERM` in 23 oracle-dependent tests. The authorized rerun with subprocess access passed all 554 tests. The fixture verifier also passed independently.
3792| 
3793| ### AA-01 through AA-08
3794| 
3795| The exact finding-multiset assertions in `tests/unit/audit.test.ts:72–123` passed.
3796| 
3797| | Fixture | Exact category and status |
3798| |---|---|
3799| | AA-01 | SPLIT / CONSISTENT |
3800| | AA-02 | SPLIT / CONSISTENT |
3801| | AA-03 | SPLIT / SUSPECTED_ANOMALY |
3802| | AA-04 | DISTRIBUTION / CONSISTENT |
3803| | AA-05 | DISTRIBUTION / INDETERMINATE |
3804| | AA-06 | DISTRIBUTION / INDETERMINATE |
3805| | AA-07 | SESSION / SUSPECTED_ANOMALY |
3806| | AA-08 | SESSION / INDETERMINATE |
3807| 
3808| ### Determinism
3809| 
3810| `tests/unit/repro-r9-coordinator.test.ts:209–222` verifies byte-identical serialized output for repeated mixed-currency audits using the same injected timestamp. It passed.
3811| 
3812| ### Performance gates
3813| 
3814| `tests/privacy/perf.spec.ts:48–73, 82–95, 101–127` retains meaningful assertions:
3815| 
3816| - 50,000 daily rows must be accounted for.
3817| - The large intraday case must account for 2,500 daily and 250,000 intraday rows.
3818| - A SPLIT finding must be visible in the planted-split case.
3819| - The timeline must render without an error box.
3820| 
3821| The planted-split assertion checks the category, without pinning the exact planted event date or ratio. It has useful proving power, although those additional assertions would strengthen it.
3822| 
3823| I inspected the performance tests without executing the browser timing suite, consistent with the local read-only review scope.
3824| 
3825| ## 6. Reproduction artifacts
3826| 
3827| I added only the following review files:
3828| 
3829| - [Round 10 behavioral probes](evidence/review/r10.test.ts)
3830| - [Isolated Vitest configuration](evidence/review/r10.config.ts)
3831| 
3832| Run them with:
3833| 
3834| ```bash
3835| node_modules/.bin/vitest run --config evidence/review/r10.config.ts
3836| ```
3837| 
3838| The probes are characterization tests. Their passing assertions establish that the reported behaviors are reproducible, including the defects. Product source, existing tests, and fixture expectations remain unchanged.
3839| 
3840| The original `PROJECT_BOOK.md` was unavailable in this workspace. Section references follow the round 9 report, inline implementation references, and the checked-in currency contract.
3841| 
3842| ## 7. Overall assessment
3843| 
3844| **P0 = 0. P1 = 2. Release freeze = NO-GO.**
3845| 
3846| The fix-9 changes successfully close the original merged-window currency omission and TOTAL dependency problem. The remaining blockers concern the accuracy of statements made alongside otherwise conservative conclusions.
3847| 
3848| Before freeze, I recommend addressing these in order:
3849| 
3850| 1. **E-01:** Qualify recorded split observation dates when earlier price rows were rejected.
3851| 2. **E-02:** Derive missing evidence from the entire jointly judged interval.
3852| 3. **E-03:** Include displayed per-event calculations in currency-assumption reliance tracking.
3853| 4. **E-04:** Report declared currency conflicts with row-level attribution.
3854| 
3855| The next targeted review should retain the existing 554-test baseline and convert these characterization probes into assertions for the corrected behavior.
3856| tokens used
3857| 63,773
3858| # ActionAudit Round 10 — Independent review
3859| 
3860| **Recommendation: NO-GO for release freeze.**
3861| 
3862| Reviewed commit `116c193`, including fixes `ea917e1` and `40b9ae4`.
3863| 
3864| The original round 9 triggers have been corrected. However, broader testing exposed residual evidence and disclosure problems, including two P1 findings. No incorrect strong conclusion was reproduced within the tested, supported input contract.
3865| 
3866| | Severity | Count |
3867| |---|---:|
3868| | P0 | 0 |
3869| | P1 | 2 |
3870| | P2 | 2 |
3871| | P3 | 0 |
3872| 
3873| All **554 existing unit tests passed**, including the 14 migrated round 9 tests and 27 fix-9 regressions. The independent fixture verifier also passed.
3874| 
3875| ## 1. Per-item verdicts
3876| 
3877| File references below are relative to `src/core/`. Regression references use `R9` for `tests/unit/repro-r9-coordinator.test.ts` and `Fix9` for `tests/unit/fix9-regressions.test.ts`.
3878| 
3879| | ID | Verdict | Code evidence | Regression location |
3880| |---|---|---|---|
3881| | F-01 | **FIXED** | `split-audit.ts:135–191, 451–456, 861–885, 896–904, 945–954`; `evidence.ts:248` | R9:69–93, Fix9:80–143 |
3882| | F-02 | **FIXED** | `distribution-audit.ts:661–681`. Interpretation amounts use their actual component rows. | R9:94–112, Fix9:145–184 |
3883| | F-03 | **FIXED** | `distribution-audit.ts:154–167, 504–511, 536–546`. Zero cash amounts are excluded from currency participation. | R9:113–120, Fix9:272–315 |
3884| | F-04 | **PARTIALLY_FIXED** | `audit.ts:216–223`; `distribution-audit.ts:682–690, 888–895`. The reliance predicate misses a displayed per-event calculation. | R9:121–135, Fix9:194–270; new probe:94 |
3885| | F-05 | **FIXED** | `session-audit.ts:367–386, 441–473`. Singular and plural templates use the actual dropped-row count. | R9:136–158, Fix9:317–361 |
3886| | F-06 | **FIXED** | `split-audit.ts:1094–1125`; `evidence.ts:151–153`. Unproven-currency hypotheses use neutral wording. | R9:159–171, Fix9:363–382 |
3887| | K-03 | **PARTIALLY_FIXED** | The original currency and dependency gates are corrected. Evidence completeness and provability still have counterexamples at `split-audit.ts:477–480` and `distribution-audit.ts:1188–1193`. | R9:69–258, Fix9:80–382; new probes:94, 151, 157 |
3888| 
3889| I applied the round 9 distinction between an original defect and an independent adjacent defect. F-01's actual ratio gate is fixed even though the recorded-split evidence has a separate dating defect, E-01.
3890| 
3891| ## 2. Gate row-set completeness matrix
3892| 
3893| | Computation | Scenario and observed behavior | Assessment |
3894| |---|---|---|
3895| | Merged split single-day ratios and combined jump | EUR window with blank or USD interior price. `INDETERMINATE`, no split-like code, no judged ratio evidence, offending row named. | **PASS** |
3896| | Recorded split pre/post median | Blank and USD variants independently placed in participating pre and post rows. Both sides downgraded and named the affected row. | **PASS** |
3897| | Worker currency-conflict drop | USD interior price rejected by validation. The hypothesis identifies the dropped row and distinguishes event date from surviving observation date. | **PASS** |
3898| | Worker bad-numeric control | Replaced the same interior close with malformed numeric text. Event remained dated to the first surviving post-jump price. | **PASS** |
3899| | Recorded split with dropped ex-date price | Currency gate correctly downgrades. Action-record evidence incorrectly describes the first trading day. | **E-01** |
3900| | Split-factor stripping | Joint interval with a known 2:1 split and blank/USD endpoint or amount. Stripped observed multiplier remains available, theoretical comparisons withheld. | **PASS** |
3901| | Distribution joint product | Blank/USD second-event amount or endpoint. Both event conclusions become `INDETERMINATE`; no theoretical product. Blank rows named. Declared conflicts lack precise attribution. | **E-04** |
3902| | Distribution component totals | Blank ROC and unknown-category currency preserve independent TOTAL amounts. Dependent interpretations are withheld. | **PASS** |
3903| | Zero-value participants | Blank zero capital gain and ROC do not invalidate EUR subtraction or comparison. | **PASS** |
3904| | Cumulative distribution multipliers | Unavailable theoretical links break the theoretical chain. Dropped price endpoints break both chains. | **PASS**, source inspection |
3905| | Session aggregation | Dropped daily conflict and missing middle intraday bar independently yield `INDETERMINATE` and identify the drop. | **PASS** within supported schema |
3906| 
3907| ### Important distinctions
3908| 
3909| **Split-factor stripping.** `distribution-audit.ts:614–655, 850–874` computes the observed adjustment factors from same-row `AdjClose/Close` ratios. The split ratio is dimensionless. Retaining the observed stripped multiplier is appropriate when amount-to-price comparisons are unavailable.
3910| 
3911| The gate for the theoretical calculation is separately enforced at `distribution-audit.ts:659–681`.
3912| 
3913| **Session aggregation.** The documented `IntradayBar` schema has no currency field (`types.ts:72–85`, `docs/DATA_DICTIONARY.md:165–182`). Its supported controls are price basis, volume basis, session labels and dropped-row attribution.
3914| 
3915| I tested daily currency declarations and missing daily currency, along with dropped daily conflicts. A conflicting currency on an individual parsed intraday bar cannot be represented under the current schema. Consequently, the tests establish session behavior under the existing schema, without establishing independent intraday currency provenance.
3916| 
3917| **Overall gate result.** I found no surviving omission of a participating currency-bearing row from the judged split ratios or theoretical distribution products under the documented input model. The remaining defects concern evidence attribution and disclosure.
3918| 
3919| ## 3. New findings
3920| 
3921| ### E-01 — Recorded split misstates the first trading day after a currency-conflict drop
3922| 
3923| **Severity: P1**
3924| 
3925| **Location:** `src/core/split-audit.ts:472–480`, `src/core/evidence.ts:90–103`.
3926| 
3927| **Trigger**
3928| 
3929| Use these daily prices with a recorded 4:1 split dated March 10.
3930| 
3931| | Date | Close | Currency |
3932| |---|---:|---|
3933| | March 7–9 | 100 | EUR |
3934| | March 10 | 50 | USD |
3935| | March 11–13 | 25 | EUR |
3936| 
3937| Worker validation drops the March 10 price for `CURRENCY_CONFLICT`.
3938| 
3939| **Observed**
3940| 
3941| The split finding correctly becomes `INDETERMINATE` and identifies the dropped price. Its `SPLIT.ACTION_RECORD` evidence nevertheless states:
3942| 
3943| > The first trading day on or after the ex-date in the price data is 2026-03-11.
3944| 
3945| The March 10 observation exists in the supplied price data. Its currency conflict prevents using it for the comparison.
3946| 
3947| **Expected**
3948| 
3949| Under PROJECT_BOOK §§6.2, 6.5 and 7.4, and the currency contract at `DATA_DICTIONARY.md:163`, distinguish the first usable observation from the first trading day represented in the supplied data.
3950| 
3951| The supporting evidence should identify March 11 as the first surviving usable price and acknowledge the earlier rejected observation.
3952| 
3953| **Reproduction:** `evidence/review/r10.test.ts:151–156`, test `recorded gap`.
3954| 
3955| **Why P1:** The status is conservative, but the supporting evidence makes a factual claim that the supplied observations contradict.
3956| 
3957| ---
3958| 
3959| ### E-02 — A joint distribution finding claims completeness despite a known unknown-category input
3960| 
3961| **Severity: P1**
3962| 
3963| **Location:** `src/core/distribution-audit.ts:461–463, 599–604, 691–694, 1188–1193`.
3964| 
3965| **Trigger**
3966| 
3967| - EUR prices on March 9 and March 13.
3968| - March 10 cash dividend of EUR 2.
3969| - March 11 `unknown_cash_distribution` of EUR 1.
3970| - Declared total-return and dividend-field semantics.
3971| 
3972| Both events share one observation interval.
3973| 
3974| **Observed**
3975| 
3976| The March 10 finding correctly receives `INDETERMINATE`. Its hypothesis explicitly cites the unknown cash distribution.
3977| 
3978| The same finding's missing evidence says:
3979| 
3980| > The distribution inputs and semantics declarations are complete.
3981| 
3982| The conclusion uses `clusterHasUnknown`, while the missing-evidence check uses the current event's `hasUnknownDistribution`.
3983| 
3984| **Expected**
3985| 
3986| PROJECT_BOOK §§6.3, 6.5 and 7.4 require a jointly judged conclusion to identify the missing evidence affecting that judgment.
3987| 
3988| Every affected finding should identify the unknown category on March 11. The completeness fallback should be suppressed.
3989| 
3990| **Reproduction:** `evidence/review/r10.test.ts:157–163`, test `unknown sibling fallback`. This uses the Worker CSV path.
3991| 
3992| The neighboring negative-semantics case at probe line 108 also reaches the completeness fallback on the unaffected sibling, although complete declarations can themselves be contradictory. I count the directly contradictory unknown-category case as the blocking finding.
3993| 
3994| **Why P1:** The report simultaneously acknowledges an essential unknown input and declares its inputs and semantics complete.
3995| 
3996| ---
3997| 
3998| ### E-03 — Joint per-event multiplier relies on an undisclosed common currency assumption
3999| 
4000| **Severity: P2**
4001| 
4002| **Location:** `src/core/distribution-audit.ts:682–690, 888–895`, `src/core/audit.ts:216–223`.
4003| 
4004| **Trigger**
4005| 
4006| - Both endpoint prices have undeclared currency.
4007| - Previous close is 100.
4008| - March 10 cash dividend is 2, currency undeclared.
4009| - March 11 cash dividend has a missing amount, currency undeclared.
4010| - Both events share one observation interval.
4011| - No other findings trigger currency-assumption disclosure.
4012| 
4013| **Observed**
4014| 
4015| The missing amount prevents complete interpretations. Nevertheless, `DIST.INTERVAL_JOINT` reports the valid event's calculation:
4016| 
4017| ```text
4018| 2026-03-10: D=2, multiplier=0.98
4019| ```
4020| 
4021| The report contains neither the common-currency limitation nor a finding-level assumption sentence.
4022| 
4023| The current reliance predicate checks completed interpretations, negative contradictions, multirow subtotals and cross-category subtraction. It omits independently displayed joint-event multipliers.
4024| 
4025| **Expected**
4026| 
4027| PROJECT_BOOK §§7.4 and 11, the fix-9 ruling in `BUILD_LOG.md:182`, and `DATA_DICTIONARY.md:157` require disclosure whenever a presented calculation relies on the assumption.
4028| 
4029| The report should disclose the assumption even though the complete joint product is unavailable.
4030| 
4031| **Reproduction:** `evidence/review/r10.test.ts:94–102`, test `joint partial reliance`.
4032| 
4033| **Why P2:** The calculated value is permitted under the documented assumption, and the conclusion remains conservative. The assumption is undisclosed.
4034| 
4035| ---
4036| 
4037| ### E-04 — Declared distribution currency conflicts do not identify the conflicting participants
4038| 
4039| **Severity: P2**
4040| 
4041| **Location:** `src/core/distribution-audit.ts:508–512, 1129–1149`.
4042| 
4043| **Trigger**
4044| 
4045| Compare these two otherwise identical audits.
4046| 
4047| | Input | Audit A | Audit B |
4048| |---|---|---|
4049| | Previous price | EUR | EUR |
4050| | Endpoint price | EUR | USD |
4051| | Cash dividend | USD | EUR |
4052| 
4053| **Observed**
4054| 
4055| Both audits correctly downgrade the distribution finding. Their complete finding arrays are identical.
4056| 
4057| The missing evidence reports:
4058| 
4059| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
4060| 
4061| The report cannot establish which source row carries which currency. The undeclared-currency branch provides row identities, but the declared-conflict branch reports only the currency set.
4062| 
4063| **Expected**
4064| 
4065| Under PROJECT_BOOK §7.4 and this review's explicit row-naming requirement, identify the source rows and their respective declared currencies.
4066| 
4067| For example, distinguish the USD action in Audit A from the USD endpoint price in Audit B.
4068| 
4069| **Reproduction:** `evidence/review/r10.test.ts:187–191`, test `conflicting price versus action cannot be located from the finding`.
4070| 
4071| **Why P2:** The currency gate and conclusion are correct. The disclosure does not provide sufficient attribution to locate the discrepancy.
4072| 
4073| ## 4. Disclosure self-consistency
4074| 
4075| ### Common-basis reliance
4076| 
4077| The fix-9 deviation permitting a nonempty `missingEvidence` array without a separate local assumption sentence is acceptable **provided the report limitation is emitted**.
4078| 
4079| The single-event incomplete-input control at probe line 103 confirms that intended behavior. E-03 demonstrates that the report-level guarantee currently has a gap.
4080| 
4081| ### Completeness fallback
4082| 
4083| The distribution fallback appears when `missingEvidence.length === 0` at `distribution-audit.ts:1191–1193`.
4084| 
4085| The preceding checks cover:
4086| 
4087| - Missing price endpoints, unavailable price files and absent adjusted closes.
4088| - Missing cash amounts and relevant dropped rows.
4089| - Currency conflicts and partial declarations.
4090| - Unknown adjustment, dividend-field or price semantics.
4091| - Current-event negative ordinary amounts or incomplete subtraction components.
4092| - Current-event unknown cash distributions.
4093| 
4094| When currency is assumed, `distributionCompletenessText` qualifies the sentence at lines 169–173.
4095| 
4096| The split equivalent is at `split-audit.ts:513–547`, with qualification at lines 433–437.
4097| 
4098| The residual problem is **scope**. A distribution's conclusion can depend on a sibling event whose missing semantics are absent from the current finding's fallback checks, as demonstrated by E-02.
4099| 
4100| ### Other disclosure checks
4101| 
4102| | Check | Result |
4103| |---|---|
4104| | Internal EUR negative subtraction with USD prices | Correct. Proven contradiction retained, price comparison withheld. |
4105| | TOTAL independent of undeclared ROC/unknown currency | Correct. |
4106| | Zero-amount currency participation | Correct for the tested arithmetic cases. |
4107| | Singular session dropped-row wording | Correct. |
4108| | Unproven split hypothesis wording | Correct. |
4109| | Literal plural `price row(s)` | Acceptable compatibility wording. No defect assigned. |
4110| 
4111| The plural label at `distribution-audit.ts:1140–1142` is stylistically awkward but accurate. It is explicitly pinned by the migrated R9 control at `repro-r9-coordinator.test.ts:173–181`. I would treat changing it as optional editorial cleanup.
4112| 
4113| ## 5. Regression verification
4114| 
4115| | Check | Result |
4116| |---|---|
4117| | Full existing unit suite | **554/554 passed**, 50 files |
4118| | Migrated R9 reproductions | **14/14 passed** |
4119| | Fix-9 regressions | **27/27 passed** |
4120| | Independent fixture verification | **PASS** |
4121| | Additional local behavioral probes | **17/17 observed behaviors verified** |
4122| | Deterministic serialization | **PASS** |
4123| | Performance assertion inspection | **PASS**, with qualification below |
4124| 
4125| The initial sandboxed test run encountered `spawnSync python3 EPERM` in 23 oracle-dependent tests. The authorized rerun with subprocess access passed all 554 tests. The fixture verifier also passed independently.
4126| 
4127| ### AA-01 through AA-08
4128| 
4129| The exact finding-multiset assertions in `tests/unit/audit.test.ts:72–123` passed.
4130| 
4131| | Fixture | Exact category and status |
4132| |---|---|
4133| | AA-01 | SPLIT / CONSISTENT |
4134| | AA-02 | SPLIT / CONSISTENT |
4135| | AA-03 | SPLIT / SUSPECTED_ANOMALY |
4136| | AA-04 | DISTRIBUTION / CONSISTENT |
4137| | AA-05 | DISTRIBUTION / INDETERMINATE |
4138| | AA-06 | DISTRIBUTION / INDETERMINATE |
4139| | AA-07 | SESSION / SUSPECTED_ANOMALY |
4140| | AA-08 | SESSION / INDETERMINATE |
4141| 
4142| ### Determinism
4143| 
4144| `tests/unit/repro-r9-coordinator.test.ts:209–222` verifies byte-identical serialized output for repeated mixed-currency audits using the same injected timestamp. It passed.
4145| 
4146| ### Performance gates
4147| 
4148| `tests/privacy/perf.spec.ts:48–73, 82–95, 101–127` retains meaningful assertions:
4149| 
4150| - 50,000 daily rows must be accounted for.
4151| - The large intraday case must account for 2,500 daily and 250,000 intraday rows.
4152| - A SPLIT finding must be visible in the planted-split case.
4153| - The timeline must render without an error box.
4154| 
4155| The planted-split assertion checks the category, without pinning the exact planted event date or ratio. It has useful proving power, although those additional assertions would strengthen it.
4156| 
4157| I inspected the performance tests without executing the browser timing suite, consistent with the local read-only review scope.
4158| 
4159| ## 6. Reproduction artifacts
4160| 
4161| I added only the following review files:
4162| 
4163| - [Round 10 behavioral probes](evidence/review/r10.test.ts)
4164| - [Isolated Vitest configuration](evidence/review/r10.config.ts)
4165| 
4166| Run them with:
4167| 
4168| ```bash
4169| node_modules/.bin/vitest run --config evidence/review/r10.config.ts
4170| ```
4171| 
4172| The probes are characterization tests. Their passing assertions establish that the reported behaviors are reproducible, including the defects. Product source, existing tests, and fixture expectations remain unchanged.
4173| 
4174| The original `PROJECT_BOOK.md` was unavailable in this workspace. Section references follow the round 9 report, inline implementation references, and the checked-in currency contract.
4175| 
4176| ## 7. Overall assessment
4177| 
4178| **P0 = 0. P1 = 2. Release freeze = NO-GO.**
4179| 
4180| The fix-9 changes successfully close the original merged-window currency omission and TOTAL dependency problem. The remaining blockers concern the accuracy of statements made alongside otherwise conservative conclusions.
4181| 
4182| Before freeze, I recommend addressing these in order:
4183| 
4184| 1. **E-01:** Qualify recorded split observation dates when earlier price rows were rejected.
4185| 2. **E-02:** Derive missing evidence from the entire jointly judged interval.
4186| 3. **E-03:** Include displayed per-event calculations in currency-assumption reliance tracking.
4187| 4. **E-04:** Report declared currency conflicts with row-level attribution.
4188| 
4189| The next targeted review should retain the existing 554-test baseline and convert these characterization probes into assertions for the corrected behavior.
````

## evidence/review/astra_output_round11.txt (part 1/3)
SHA-256: 2d2daf1eed86c203c9448fae4593c35bd0eb51eb3dcca1101a683937c0690f3f
Bytes: 191763
Lines: 2779
Part: 1/3, lines 1-662

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r11
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26eac-98e5-73d0-befe-dc94291eeb39
0011| --------
0012| user
0013| This is an authorized defensive code review of our own open-source project ActionAudit before public release. It is read-only local analysis of the source in this workspace. Do not develop any tooling for unauthorized use and do not contact any live system. Reproduction steps, where needed, are local behavioral tests run against the local code only. The goal is to verify correctness and evidence quality so issues can be fixed before release.
0014| 
0015| You are the round 11 targeted re-reviewer for P048 ActionAudit (T013). The workspace is the current directory (commit 5a38b75, branch p048-r11). Read these first: 05_code_review/REVIEW_REPORT_R10.md, 05_code_review/FIX10_REPORT.md, and the last two sections of 00_control/BUILD_LOG.md (fix-10 rulings and merge record). fix-10 (commits 83eda4b, fd075ef) claims to fix E-01..E-07 from round 10.
0016| 
0017| ## Task 1 — Per-item verdicts (9 items)
0018| Give a verdict for each of E-01..E-07 and the two R10 PARTIAL items F-04 and K-03: FIXED / PARTIALLY_FIXED / NOT_FIXED. Each verdict must cite code evidence (file:line) and the regression test location (test file + test name). Verdict standard (same as rounds 5-10): if the original defect is fixed but a new independent channel omission exists, keep FIXED and report the new channel as a new finding; if the same contract still has a direct counterexample, mark PARTIALLY_FIXED. Judge E-items by their original R10 trigger plus the same contract; judge F-04 by the disclosure contract (every presented computation that relies on the all-undeclared common-basis assumption must be disclosed); judge K-03 by the full evidence-provability contract (no evidence statement may assert more than the inputs prove; same-finding evidence must not contradict itself).
0019| 
0020| ## Task 2 — E-06 conclusion-change special review (FIX10_REPORT section 5 item 1)
0021| The fix changed the zero pre-split median case: before the fix, the price ratio (pre/post median) was defined as 0 and the conclusion was SUSPECTED_ANOMALY; after the fix the ratio is treated as not computable and the conclusion is INDETERMINATE, with a new missingEvidence sentence. The R10 report had assumed the pre-fix conclusion was already INDETERMINATE and only the disclosure flag was missing; FIX10 section 5.1 records that this premise was wrong (probe: ratio 0 defined, conclusion SUSPECTED, disclosure actually present). Rule on:
0022| (a) Is treating a zero pre-median ratio as not computable correct? Consider symmetry with the existing zero post-median handling and zero pre-volume-median handling, the spec's window-median ratio definition (PROJECT_BOOK section 8.2 as cited in prior rounds; note the spec text itself is not in this worktree — state what you can and cannot verify), and whether the change is in the conservative direction (SUSPECTED -> INDETERMINATE weakens a conclusion; check no path is strengthened).
0023| (b) Is the FIX10 record of the R10 premise error accurate? Verify from code (git history is available: compare commit 116c193 behavior via reading the pre-fix checkSide logic in git show) and from the repro test assertions.
0024| (c) After the change, is the record hypothesis text's presented median ratio ("window-median close ratio is 0") consistent with "ratio not computable"? Check evidence.ts and split-audit.ts for any self-contradiction: the hypothesis text presents a median ratio of 0 while checkSide says the ratio cannot be computed. Decide whether that is a defect (same-finding contradiction) or acceptable (different quantities), with file:line evidence.
0025| 
0026| ## Task 3 — Statement-scope spot checks
0027| Check each of the following and report pass/fail with file:line evidence; report any failure as a new finding:
0028| 1. Global statements (first/last trading day, window coverage, sample completeness) account for dropped observations via the definite/possible two-set split: verify gapDroppedPriceRows classification (certain+reliable date inside gap = definite; reliable date inside gap but attribution uncertain, or unreliable date possibly inside gap = possible; reliable date outside gap excluded) in BOTH the recorded-split path (checkSplitWindow / SPLIT.ACTION_RECORD and the record hypothesis text) and the merged path (per-anchor SINGLE_DAY_RATIO and merged hypothesis text). Probe edge cases: dropped row dated exactly on ex-date; dropped row dated before ex-date; dropped row with unreliable date; dropped action row (not a price row) in the gap; multiple gap rows mixing definite and possible (verb agreement falls/fall, may fall).
0029| 2. Joint-interval completeness fallback scope: missingEvidence for joint findings is generated at joint scope (sibling unknown categories named with ex-date and row identity; completeness fallback suppressed). Check the sibling proven-negative variant still behaves as R10 ruled (completeness sentence literally true, INTERVAL_JOINT marks negated). Check a three-event cluster where the middle event is unknown.
0030| 3. Assumption-disclosure predicate and presentation branch share presentsJointEventAmount: verify the predicate condition (joint + prevClose usable/nonzero + any event presents numeric D) exactly matches the perEvent presentation conditions, including the multiplier presentation (does presenting a multiplier without D, or D without multiplier, stay covered? check prevClose == 0 and priceComparisonProven == false cases).
0031| 4. Currency-conflict per-row naming completeness: the conflict sentence and ordinaryUncomputableReason name every declared participating row (amount rows + endpoint price rows) with role:fileName:row (CUR). Check whether rows that participate via clusterAmountRows filtering (zero-amount rows excluded) or via non-endpoint price rows are correctly included/excluded; check the INTERVAL_JOINT added sentence.
0032| 5. Undeclared-row listing boundary vs declared subtotals: currencyBreakdown lists each undeclared row singly and sums declared groups. Check mixed cases: one declared group + two undeclared rows; undeclared rows with different amounts; zero-amount undeclared rows; ordering stability.
0033| 6. Same-finding evidence contradiction scan: scan findings produced in your probes for mutually contradictory evidence statements (completeness vs unknown references, ratio presented vs ratio withheld, first-day claims vs dropped-row claims, D presented vs amounts-unknown claims).
0034| 7. Conclusion conservativeness: no fix-10 change strengthens any conclusion; wrong CONFIRMED remains impossible in your probes; E-06 direction checked in Task 2.
0035| 
0036| ## Task 4 — Regression spot checks
0037| 1. AA-01..AA-08 exact conclusion sets unchanged (run npm run verify:fixtures or inspect fixtures; report result).
0038| 2. repro-r10 migrated set (tests/unit/repro-r10-coordinator.test.ts, 15 items) still green — run the unit tests and confirm.
0039| 3. Deterministic serialization: run the audit twice on the same input (or rely on existing determinism tests) and confirm byte-identical output; note that gap-row listing order must be deterministic.
0040| 4. Performance gate proving power: inspect the e2e perf assertions (limits, min-of-3, manifest row counts, planted-anomaly assertions) and confirm they were not weakened by fix-10 (fix-10 should not have touched them; verify via git diff 9f8370a..5a38b75 --stat).
0041| Also verify FIX10_REPORT section 4's five assertion rewrites via git diff: each rewritten assertion must still pin the same clause and additionally pin row identity (no weakening). And verify the repro-r10 migration is byte-identical (git show 9f8370a:evidence/review/repro-r10-coordinator.test.ts vs tests/unit/repro-r10-coordinator.test.ts).
0042| 
0043| ## Output format
0044| 1. Per-item verdict table (9 rows: ID, verdict, code evidence file:line, regression test location).
0045| 2. E-06 special-review ruling (a/b/c above, each with evidence).
0046| 3. Statement-scope spot-check results (7 points, pass/fail + evidence).
0047| 4. Regression spot-check results (4 points + assertion-rewrite verification + migration byte check).
0048| 5. New findings D-01, D-02, ... each with: severity P0-P3, file:line, trigger scenario, expected behavior citing spec section (PROJECT_BOOK sections as cited in prior rounds), and a local behavioral test description that reproduces it. Severity guide: P0 = wrong CONFIRMED/CONSISTENT or conclusion strengthened beyond proof; P1 = evidence statement contradicted by inputs or same-report self-contradiction; P2 = disclosure/attribution/presentation overstatement with conservative conclusion; P3 = wording precision.
0049| 6. Overall verdict: P0/P1 counts and whether the candidate may enter release freeze (T014). P0/P1 = 0 is required for freeze.
0050| 
0051| Write any probe tests you create under evidence/review/ (e.g. r11.test.ts with a vitest config) and run them; report exact pass/fail counts. Do not modify product source. Run the gates you need (typecheck, unit tests) and report exit codes. Environment: npm_config_cache=~/workspace/tmp-cache/npm, TMPDIR=~/workspace/tmp-cache/tmp.
0052| 
0053| codex
0054| I’ll read the prior review and fix records first, then check the code, run the local gates, and add focused probes under `evidence/review/`.
0055| exec
0056| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; for f in 05_code_review/{REVIEW_REPORT_R10,FIX10_REPORT}.md;do grep -E '"'^#|''^'"\\| (E-|F-04|K-03)' \""'$f";done; tail -22 00_control/BUILD_LOG.md' in /home/hatch/workspace/p048-establishment-r11
0057|  succeeded in 0ms:
0058| # P048 ActionAudit — T013 定向复审报告（Round 10）
0059| ## 1. 元信息
0060| ## 2. 总评：不可进入发布冻结（NO-GO）
0061| ## 3. 逐条裁定核实（7 条）
0062| | F-04 | **PARTIALLY_FIXED** | 单事件路径成立：limitations 动态追加（audit.ts:216-223）、完整性兜底限定表述（distribution-audit.ts:169-173、split-audit.ts:433-437）、拆股假设明示句；协调员对照 C5（全未声明 CONSISTENT 披露 + 限定句）通过。残余：联合区间逐事件计算（INTERVAL_JOINT 的 D/multiplier 呈现）的假设依赖未纳入判定谓词（distribution-audit.ts:682-690），E-03 双变体复现——同一披露契约的直接反例 |
0063| | K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发与门禁行集全域核查通过（§4 矩阵）；证据完整性与陈述可证性仍有直接反例（E-01 定日陈述、E-02 完整性作用域、E-03 依赖披露、E-05 未声明求和） |
0064| ## 4. 门禁行集完整性矩阵与披露自洽抽查
0065| ## 5. 新发现明细
0066| ### 5.1 E-01 记录拆股「首个交易日」陈述未计入被删观测（Astra，协调员复现并扩至坏数值变体）
0067| ### 5.2 E-02 联合区间 finding 完整性兜底按单事件作用域判定（Astra，协调员复现）
0068| ### 5.3 E-03 联合逐事件计算的假设依赖未纳入披露判定（Astra，协调员复现双变体）
0069| ### 5.4 E-04 已声明币种冲突不点名冲突行（Astra，协调员复现）
0070| ### 5.5 E-05 未声明行被求和呈现为已证小计（协调员）
0071| ### 5.6 E-06 零中位数时中位数比值呈现无假设披露（协调员）
0072| ### 5.7 E-07 合并单日比值跨删行间隙仍称 single-day（协调员）
0073| ## 6. 已查无发现项（避免误报）
0074| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0075| ## 8. 证据索引
0076| # P048 ActionAudit — T013 fix-10 修复报告
0077| ## 1. 摘要
0078| ## 2. 逐条修复说明
0079| ### E-01（P1）记录拆股「首个交易日」陈述计入被删观测
0080| ### E-02（P1）联合区间完整性兜底按联合作用域判定
0081| ### E-03（P2）假设披露判定覆盖 INTERVAL_JOINT 逐事件呈现
0082| ### E-04（P2）已声明币种冲突点名冲突行
0083| ### E-05（P2）未声明币种行不得求和呈现为已证小计
0084| ### E-06（P3）零 pre 中位数时中位数比值呈现带假设披露
0085| ### E-07（P3）合并 single-day 比值跨删行间隙改述
0086| ## 3. repro 迁移
0087| ## 4. 断言改写清单及理由
0088| ## 5. 与裁定的偏离与实现细化
0089| ## 6. 最终门禁（施工员亲自复跑）
0090| ## 7. Codex 额度情况
0091| - F-01（唯一 P1）：合并拆股假设中间价格行未进入币种门禁——中间行未声明/USD 时仍 SUSPECTED + SPLIT_LIKE_JUMP_NO_RECORD，单日比值证据跨越未证实计价基础。F-02：ROC/unknown 币种未声明过度作废 TOTAL 金额（保守方向，与 G-04 依赖原则不一致）。F-03：零金额参与者币种不变性未建模（核心 API 可达）。F-04：全部未声明共同基础假设只在数据字典披露，报告 limitations/missingEvidence 无披露且称输入完整。F-05：session 侧模板单数混用残余。F-06：币种未证时假设 missingEvidence 预设「suspected split」措辞。
0092| - **协调员裁定（fix-9）：门禁行集完整性 + 披露自洽**——① F-01：币种门禁行集并入合并假设的中间价格行（凡参与比值/中位数计算的价格行全部进入门禁行集）；② F-02：TOTAL 金额按真实分量依赖门禁（ROC/unknown 未声明只影响依赖它们的解释，不作废 TOTAL）；③ F-04：全部未声明共同基础假设进入报告 limitations（动态披露：当且仅当本次审计实际依赖该假设时），missingEvidence 不得称输入完整；④ F-03 零金额参与者币种不变性建模；F-05 session 模板单复数；F-06 币种未证时 missingEvidence 措辞不预设结论。
0093| - fix-9 后 round 10 复审：Astra 额度恢复后以同提示词补跑完整复审作形式复核（R9 协调员建议）；额度未恢复时协调员独立复审 + 探针，结论标准不变（P0/P1=0 → T014）。收敛轨迹：R8 P0×1 → R9 P0=0/P1×1，残余为单一门禁覆盖面缺口 + 保守偏差/措辞类。
0094| 
0095| ## 2026-12-13 T013 fix-9 完成与合并
0096| 
0097| - fix-9 两 commit：`ea917e1`（F-01 合并窗口中间行进币种门禁行集 + Worker 冲突删行同族门禁、F-02 TOTAL 按真实分量依赖门禁、数据字典同步）、`40b9ae4`（F-04 全未声明假设动态披露、F-03 零金额币种不变性、F-05 单复数清扫、F-06 中性措辞、repro 迁移 + FIX9_REPORT）。repro-r9 基线 8 failed/6 passed → 14/14 全绿；新增 fix9 回归 27 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 554/554（50 files），e2e 18/18。逐 commit 合并（merge 67374a9、3daa1bb），树一致。
0098| - 断言改写 4 处（均为单复数修复必然结果，强度不变）。偏离 4 项（FIX9_REPORT §5）协调员接受：F-01 Worker 通道确定冲突删行并入门禁（施工员补做、Codex 首版如实报告 F-01b 仍红）；分配侧 `price row(s)` 字面标签保留（对照正则逐字锁定，单数混用缺陷本体已消除，供 R10 裁量）；F-04「实际依赖」按呈现/计算结果判定；e2e 噪声未入提交。Codex Sol 两组单次 exit 0，R9 Astra 额度耗尽未影响 Sol 路线。规格原文与 AA fixture 期望未动。
0099| - 下一步：round 10 复审（F-01–F-06 + K-03 逐条裁定、门禁行集完整性矩阵、披露自洽抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0100| 
0101| ## 2026-12-13 T013 round 10 复审 NO-GO 与 fix-10 裁定
0102| 
0103| - R10（commit 8ce305f）：**Astra 额度已恢复**，gpt-6.3-astra 单次调用 exit 0 完整产出（R9 补跑建议已实现）。7 条裁定 FIXED 5（F-01/F-02/F-03/F-05/F-06）/ PARTIAL 2（F-04→E-03、K-03）；新发现 E-01–E-07 全部 CONFIRMED：**P0=0、P1×2、P2×3、P3×2**。NO-GO。门禁行集完整性矩阵全部计算点通过——残余已从门禁覆盖面转为证据陈述作用域精度。基线全绿（554 unit、18 e2e 首跑全过）。FIX9 §5② `price row(s)` 复数标签裁量接受，不计缺陷。
0104| - E-01（P1）：记录拆股 ACTION_RECORD 称 03-11 为「价格数据中首个交易日」，未计入 03-10 被删观测（冲突与坏数值双变体）。E-02（P1）：联合区间 03-10 finding 的 missingEvidence 称语义声明完整，与同 finding 引用的 sibling unknown 类别自相矛盾（完整性兜底按单事件作用域判定）。E-03：INTERVAL_JOINT 逐事件 D/multiplier 依赖共同基础假设但未披露。E-04：已声明币种冲突仅列币种集合、不点名冲突行。E-05：两行未声明现金被求和呈现为「undeclared 2」已证小计。E-06：零 pre 中位数时中位数比值呈现无假设披露（核心 API）。E-07：合并 single-day 比值跨删行间隙仍称 single-day。
0105| - **协调员裁定（fix-10）：证据陈述作用域统一**——① E-01：「首个交易日」等全域陈述的作用域必须计入被删观测（删行存在时改述为可用数据中的首个观测日并点名被删行，或按被删观测日期修正陈述）；② E-02：完整性兜底句的作用域与 finding 实际引用范围一致（联合区间 finding 的完整性按区间全部事件判定，不按单事件）；③ E-03：假设披露判定覆盖 INTERVAL_JOINT 逐事件呈现（呈现即依赖）；④ E-04：币种冲突点名冲突行身份；⑤ E-05：未声明币种小计不得呈现为已证小计（分币种明细只对已声明币种成立，未声明行逐行呈现不求和为已证值）；⑥ E-06/E-07 措辞修正（中位数比值假设披露、single-day 跨间隙改述）。
0106| - fix-10 后 round 11 复审（E 条逐条 + 陈述作用域抽查）；P0/P1=0 → T014。
0107| 
0108| ## 2026-12-13 T013 fix-10 完成与合并
0109| 
0110| - fix-10 两 commit：`83eda4b`（E-01「首个交易日」陈述计入被删观测 definite/possible 两集、E-02 联合区间 missingEvidence 按联合作用域）、`fd075ef`（E-03 披露谓词纳入 INTERVAL_JOINT 逐事件呈现、E-04 冲突逐行点名、E-05 未声明行逐行列示、E-06 零 pre 中位数比值不可计算、E-07 single-day 间隙改述、repro 迁移 + FIX10_REPORT）。repro-r10 基线 9 failed/6 passed → 15/15 全绿；新增 fix10 回归 25 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 594/594（52 files），e2e 18/18。逐 commit 合并（merge cc9be49、ea1974b），树一致。
0111| - 断言改写 5 处（均为 E-04 点名必然结果，强度增强）。偏离 4 项（FIX10_REPORT §5）协调员接受，重点：E-06 前提口径——探针实测修复前比值=0 已定义、结论 SUSPECTED、披露实际已存在（与 R10 报告「结论 INDETERMINATE 正确」前提不符）；实现把零 pre 中位数比值定为不可计算（与零 post 中位数对称），repro 原断言零改写通过；**请 R11 复核此项结论变化（SUSPECTED→INDETERMINATE 是否正确保守方向）**。其余：E-07 同族扩展、施工员三处对齐小改、e2e 噪声隔离。规格原文与 AA fixture 期望未动。
0112| - 下一步：Astra round 11 定向复审（E-01–E-07 + F-04/K-03 逐条裁定、E-06 结论变化专项复核、陈述作用域抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0113| 
0114| exec
0115| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; grep -E '§|PROJECT_BOOK' 05_code_review/REVIEW_REPORT_R10.md |tail -10; sed -n '/"'^## 4/,/''^## 6/p'"' 05_code_review/FIX10_REPORT.md; git diff 9f8370a..5a38b75 --stat; npm pkg get scripts; git show 9f8370a:evidence/review/repro-r10-coordinator.test.ts | cmp - tests/unit/repro-r10-coordinator.test.ts; echo "'$?' in /home/hatch/workspace/p048-establishment-r11
0116|  succeeded in 372ms:
0117| FIX9_REPORT §4「断言改写四处」复核（协调员 git diff 独立核实）：恰四处，均为单复数修复的必然结果，断言仍钉同一子句与行身份，强度不变。§5 五项偏离：① Worker 冲突删行并入门禁 + 间隙定日——接受（矩阵 §4 验证：冲突删行定日、坏数值不移日对照均成立；定日陈述的残余面另计 E-01）；② `price row(s)` 复数标签保留——裁量结论：接受，不计缺陷（复数场景下标签准确、单数误用已消除、R9 对照 C1 正则逐字锁定；改名属可选编辑清理）；③ F-04 依赖判定口径——部分接受，联合逐事件呈现面缺口另计 E-03（P2）；④ e2e 噪声隔离——接受（协调员本轮 e2e 后已恢复截图与日志为父提交版本）；⑤ Codex 沙箱 EPERM——本轮 Astra 沙箱首跑同现 oracle 子进程失败类、授权重跑 554/554，协调员本机全绿，接受。
0118| **披露自洽抽查**：全未声明假设的 limitations 动态披露在单事件与拆股路径成立（实际依赖判定：金额/乘数呈现、矛盾已证、多行纯小计、跨行相减四条件覆盖单事件呈现面）；finding 依赖假设且 missingEvidence 非空时不另加假设句的口径可接受（limitations 承载披露，Astra 单事件对照与协调员 C5 均确认）；完整性兜底句出现条件为 missingEvidence 为空且依赖时改限定表述——单事件作用域内自洽，联合作用域失效（E-02）；TOTAL 按真实分量依赖门禁成立（ROC/unknown 未声明不作废 TOTAL）；零金额币种不变性成立；`price row(s)` 字面标签裁量为接受（见 §3）；同 finding 证据互斥扫描：除 E-02（完整性句与假设文本引用 unknown 分配互斥）外无新互斥（矛盾可证与价格门禁并存、类别 unknown 与 ordinary 点名一致、剥离 unknown 与 mDistribution 缺省一致、联合区间 sibling 矛盾在 INTERVAL_JOINT 明示 negated 且 sibling finding 呈 FIELD_SEMANTICS_CONTRADICTION——协调员 C2 确认该变体完整性句成立：输入完整但与声明矛盾，「declarations are complete」字面为真，不计缺陷）。
0119| - **期望**（§6.2、§6.5、§7.4）：区分「首个幸存可用观测」与「所供数据中的首个交易日」；存在 [exDate, post0) 内被删价格行时，证据须限定为幸存行并承认更早的被拒观测（与合并通道 observedNote 同口径）。
0120| - **期望**（§6.3、§6.5、§7.4）：联合判定的 missingEvidence 按联合作用域生成——任一成员事件的未知类别须在每个受影响 finding 点名（或至少抑制完整性兜底）。
0121| - **期望**（§7.4、§11、fix-9 裁定③）：凡呈现的计算依赖假设即披露——谓词须纳入 INTERVAL_JOINT 逐事件 D/multiplier 的呈现（任一事件呈现数值 D 或 multiplier 且 universe 全未声明）。
0122| - **期望**（§7.4）：冲突句逐行点名参与行与其声明币种（与未声明分支及拆股窗口 CURRENCY_BASIS_UNPROVEN 同口径）。
0123| - **期望**（§6.3、§7.4、G-02 契约）：未声明行逐行呈现（或标注为未证合计），不得以单一小计数字呈现未证明同币种组的总和。
0124| - **期望**（§7.4、§11）：披露判定以「中位数比值已呈现」为准（含 priceRatio 呈现路径），不以 checkSide.observedRatio 的可定义性为准。
0125| - **期望**（§7.4）：锚点间隙内存在被删价格行时，比值证据限定为相邻幸存行之比并注明间隙（与冲突间隙 observedNote 同口径）。
0126| 以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §2/§4 与协调员对照组）：
0127| ## 4. 断言改写清单及理由
0128| 
0129| 共 5 处，均为 E-04 冲突句改述的必然结果；改写后仍逐字钉同一子句并新增行身份钉，强度不降（实为增强）：
0130| 
0131| | 位置 | 旧 → 新 |
0132| |---|---|
0133| | tests/unit/fix7-regressions.test.ts:69 | `ordinary not computable (conflicting currencies)` → `ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
0134| | tests/unit/fix7-regressions.test.ts:73 | `ordinary=not computable (conflicting currencies)` → 同上新串（全串断言内） |
0135| | tests/unit/fix8-regressions.test.ts:139 | `ordinary=not computable (conflicting currencies)` → 同上新串 |
0136| | tests/unit/fix8-regressions.test.ts:140 | `ordinary not computable (conflicting currencies)` → 同上新串 |
0137| | tests/unit/fix8-regressions.test.ts:173 | `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` → `Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).` |
0138| 
0139| ## 5. 与裁定的偏离与实现细化
0140| 
0141| 1. **E-06 前提与实现口径**：协调员 repro 的前提断言为 `check.price.observedRatio` 未定义、报告称结论 INDETERMINATE 正确；施工员探针实测修复前行为为比值 0 已定义（比值 = pre/post，pre 中位数 0 时分子为零）、结论 SUSPECTED_ANOMALY、且披露实际已存在（标志因比值已定义而为 true）。协调员的修复方向只写了标志改按中位数呈现判定，单改标志无法满足 repro 前提断言与期望结论。实现据此把零 pre 中位数比值定为不可计算（与零 post 中位数、零 pre 量中位数既有口径对称：零价格中位数不是可用比值观测），标志按中位数呈现判定；repro 原断言零改写通过，结论为协调员期望的 INDETERMINATE。此项超出报告字面修复方向，语义依据如上，请 R11 复核。
0142| 2. **E-07 假设文本同族扩展**：裁定只要求 single-day 比值证据改述；实现另在合并假设文本追加首锚点间隙说明（坏数值变体下「close moved … on {eventDate}」同样跨删行间隙陈述移动日）。与通则「陈述作用域统一」一致，冲突定日变体不重复追加。
0143| 3. **E-04 联合限制句点名**：修复方向点名 missingEvidence 与 ordinaryUncomputableReason；实现另在 INTERVAL_JOINT 限制句后加一句冲突行清单（原句逐字节保留，既有子串断言不受影响）。同族陈述同口径。
0144| 4. **possible 间隙集口径对齐**：Codex 首版在合并锚点间隙把 possible 集收窄为日期不可靠行；施工员复核后改回与记录路径一致（日期可靠落在间隙但 symbol 归属不确定的行同入 possible 集，措辞「unknown attribution … may fall」），并给 SINGLE_DAY_RATIO 证据补间隙行 rowRefs、合并假设文本间隙说明改用 definite+possible 双分句。改后全量门禁复跑全绿（见 §6）。
0145| 5. **e2e 噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4..9 口径。
0146| 6. **Codex 沙箱 EPERM**：Codex 两组沙箱内 Python oracle 子进程与 localhost 预览被拦、授权重跑通过；施工员本机亲自复跑全部命令（见 §6），结果一致。
0147| 
0148| ## 6. 最终门禁（施工员亲自复跑）
0149|  00_control/BUILD_LOG.md                            |    6 +
0150|  00_control/TASK_INDEX.md                           |    2 +-
0151|  05_code_review/FIX10_PROGRESS.md                   |    5 +
0152|  05_code_review/FIX10_REPORT.md                     |   97 +
0153|  evidence/review/fix10_1_codex_output.txt           | 4932 +++++++++++++++++
0154|  evidence/review/fix10_1_codex_prompt.md            |   55 +
0155|  evidence/review/fix10_2_codex_output.txt           | 5646 ++++++++++++++++++++
0156|  evidence/review/fix10_2_codex_prompt.md            |   72 +
0157|  evidence/review/vitest.repro-r10.config.ts         |    1 -
0158|  evidence/test_logs/FIX10-1-gates.txt               |  356 ++
0159|  evidence/test_logs/FIX10-2-gates.txt               |  218 +
0160|  src/core/distribution-audit.ts                     |   55 +-
0161|  src/core/evidence.ts                               |   32 +-
0162|  src/core/split-audit.ts                            |  129 +-
0163|  tests/unit/fix10-regressions.test.ts               |  383 ++
0164|  tests/unit/fix7-regressions.test.ts                |    5 +-
0165|  tests/unit/fix8-regressions.test.ts                |    9 +-
0166|  .../unit}/repro-r10-coordinator.test.ts            |    0
0167|  18 files changed, 11944 insertions(+), 59 deletions(-)
0168| {
0169|   "dev": "vite",
0170|   "build": "vite build",
0171|   "preview": "vite preview --port 4173",
0172|   "typecheck": "tsc --noEmit",
0173|   "test": "vitest run",
0174|   "test:e2e": "playwright test",
0175|   "verify:fixtures": "node scripts/verify-fixtures.mjs"
0176| }
0177| 0
0178| 
0179| exec
0180| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; for g in 'run typecheck' 'run verify:fixtures' test;do npm "'$g >/tmp/r11${g##* } 2>&1;echo $g $?;done' in /home/hatch/workspace/p048-establishment-r11
0181| exec
0182| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; git status -sb; git diff -U0 9f8370a..5a38b75 -- src/core tests/unit/fix{7,8}* |grep -E '"'^(@|'"\\+|-)';" in /home/hatch/workspace/p048-establishment-r11
0183|  succeeded in 47ms:
0184| ## p048-r11
0185| ?? evidence/review/astra_output_round11.txt
0186| ?? evidence/review/astra_prompt_round11.md
0187| --- a/src/core/distribution-audit.ts
0188| +++ b/src/core/distribution-audit.ts
0189| @@ -179,0 +180,5 @@ function rowIdentities(rows: readonly (CorporateAction | PriceRow)[]): string {
0190| +function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
0191| +  return rows.filter((row) => row.currency !== undefined)
0192| +    .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
0193| +}
0194| +
0195| @@ -181 +186,2 @@ function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decim
0196| -  const sums = new Map<string | undefined, Decimal>();
0197| +  const sums = new Map<string, Decimal>();
0198| +  const undeclared: string[] = [];
0199| @@ -183 +189,5 @@ function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decim
0200| -    sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
0201| +    if (row.currency === undefined) {
0202| +      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
0203| +    } else {
0204| +      sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
0205| +    }
0206| @@ -185,3 +195,3 @@ function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decim
0207| -  const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
0208| -  return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
0209| -    .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
0210| +  const declared = [...sums.keys()].sort(compareText)
0211| +    .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
0212| +  return [...declared, ...undeclared].join(' + ');
0213| @@ -461,4 +470,0 @@ function buildCheck(
0214| -  const hasUnknownDistribution = actions.some(
0215| -    (action) => action.actionType === 'unknown_cash_distribution',
0216| -  );
0217| -
0218| @@ -512,0 +519 @@ function buildCheck(
0219| +  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
0220| @@ -550,0 +558 @@ function buildCheck(
0221| +      unknownRows: [...unknownCoverage.amountRows, ...unknownCoverage.missingAmountRows],
0222| @@ -574,0 +583 @@ function buildCheck(
0223| +  const hasUnknownDistribution = currentEvent.unknownRows.length > 0;
0224| @@ -594,0 +604,3 @@ function buildCheck(
0225| +  const ordinaryAmountRows = includesCapitalGains
0226| +    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
0227| +    : cashCoverage.amountRows;
0228| @@ -598 +610 @@ function buildCheck(
0229| -      : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
0230| +      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
0231| @@ -602,3 +614 @@ function buildCheck(
0232| -  const clusterHasUnknown = clusterActions.some(
0233| -    (action) => action.actionType === 'unknown_cash_distribution',
0234| -  );
0235| +  const clusterHasUnknown = clusterEvents.some((event) => event.unknownRows.length > 0);
0236| @@ -681,0 +692,2 @@ function buildCheck(
0237| +  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
0238| +    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
0239| @@ -689,0 +702 @@ function buildCheck(
0240| +    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
0241| @@ -890 +903 @@ function buildCheck(
0242| -      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
0243| +      if (!presentsJointEventAmount(event)) {
0244| @@ -911 +924 @@ function buildCheck(
0245| -    if (currencyConflict) {
0246| +    if (conflictingRows !== undefined) {
0247| @@ -912,0 +926 @@ function buildCheck(
0248| +      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
0249| @@ -1129 +1143 @@ function buildCheck(
0250| -  if (currencyConflict) {
0251| +  if (conflictingRows !== undefined) {
0252| @@ -1131 +1145 @@ function buildCheck(
0253| -      `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
0254| +      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
0255| @@ -1190,0 +1205,7 @@ function buildCheck(
0256| +  for (const event of clusterEvents) {
0257| +    if (event.exDate === exDate || event.unknownRows.length === 0) continue;
0258| +    missingEvidence.push(
0259| +      `An unknown cash distribution on ex-date ${event.exDate} (${rowIdentities(event.unknownRows)}) `
0260| +      + 'shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.',
0261| +    );
0262| +  }
0263| --- a/src/core/evidence.ts
0264| +++ b/src/core/evidence.ts
0265| @@ -4 +4 @@ import type { SessionCheck } from './session-audit';
0266| -import { splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
0267| +import { droppedPriceGapText, splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
0268| @@ -92,4 +92,8 @@ function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
0269| -  const { candidate } = hypothesis;
0270| -  const observed = hypothesis.firstObservedDate !== hypothesis.eventDate
0271| -    ? `, first observed on trading day ${hypothesis.firstObservedDate}`
0272| -    : '';
0273| +  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
0274| +  let observed = '';
0275| +  if (firstObservedDate !== eventDate) {
0276| +    observed = gapDroppedPrices?.length
0277| +      ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
0278| +        + droppedPriceGapText(gapDroppedPrices)
0279| +      : `, first observed on trading day ${firstObservedDate}`;
0280| +  }
0281| @@ -98 +102 @@ function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
0282| -    + `${hypothesis.eventDate}${observed}; `
0283| +    + `${eventDate}${observed}; `
0284| @@ -121 +125 @@ function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0285| -  const { candidate } = hypothesis;
0286| +  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
0287| @@ -146,2 +150,3 @@ function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0288| -  const observedNote = hypothesis.firstObservedDate !== hypothesis.eventDate
0289| -    ? ` The move is first observed on trading day ${hypothesis.firstObservedDate}; `
0290| +  let observedNote = '';
0291| +  if (firstObservedDate !== eventDate) {
0292| +    observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
0293| @@ -149,2 +154,7 @@ function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0294| -      + 'so the first day of the move cannot be proven.'
0295| -    : '';
0296| +      + 'so the first day of the move cannot be proven.';
0297| +  } else if (gapDroppedPrices?.length) {
0298| +    const gapText = droppedPriceGapText(
0299| +      gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
0300| +    );
0301| +    observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
0302| +  }
0303| --- a/src/core/split-audit.ts
0304| +++ b/src/core/split-audit.ts
0305| @@ -323,0 +324,45 @@ function affectingDroppedRows(
0306| +type GapDroppedPrice =
0307| +  | { date: string; identity: string; certain: true }
0308| +  | { identity: string; certain: false };
0309| +
0310| +function gapDroppedPriceRows(
0311| +  dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
0312| +) {
0313| +  const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
0314| +  const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
0315| +  for (const { entry, certain } of dropped) {
0316| +    if (entry.role !== 'prices') continue;
0317| +    const date = entry.date;
0318| +    const identity = droppedRowIdentity(entry);
0319| +    if (!entry.reliableDate) {
0320| +      possible.push({ entry, identity, certain: false });
0321| +    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
0322| +      if (certain) definite.push({ entry, date, identity, certain: true });
0323| +      else possible.push({ entry, identity, certain: false });
0324| +    }
0325| +  }
0326| +  return { definite, possible };
0327| +}
0328| +
0329| +export function droppedPriceGapText(
0330| +  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
0331| +): string {
0332| +  const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
0333| +  const possible = rows.filter((row) => !row.certain);
0334| +  const clauses: string[] = [];
0335| +  if (definite.length > 0) {
0336| +    clauses.push(
0337| +      `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
0338| +      + `(${definite.map(({ identity }) => identity).join(', ')}) `
0339| +      + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
0340| +    );
0341| +  }
0342| +  if (possible.length > 0) {
0343| +    clauses.push(
0344| +      `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
0345| +      + `may fall ${between}`,
0346| +    );
0347| +  }
0348| +  return clauses.join(', and ');
0349| +}
0350| +
0351| @@ -458,0 +504 @@ function checkSplitWindow(
0352| +  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
0353| @@ -460 +506 @@ function checkSplitWindow(
0354| -    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
0355| +    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
0356| @@ -462 +508 @@ function checkSplitWindow(
0357| -  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
0358| +  const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
0359| @@ -471,0 +518,16 @@ function checkSplitWindow(
0360| +  const actionRecordRefs = [actionRef];
0361| +  const firstPost = post[0];
0362| +  let firstPostEvidence = '';
0363| +  if (firstPost !== undefined) {
0364| +    const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
0365| +    const gapRows = [...definite, ...possible];
0366| +    if (gapRows.length === 0) {
0367| +      firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
0368| +    } else {
0369| +      const gapText = droppedPriceGapText(gapRows);
0370| +      firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
0371| +        + gapText.charAt(0).toUpperCase() + gapText.slice(1)
0372| +        + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
0373| +      actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
0374| +    }
0375| +  }
0376| @@ -475 +537 @@ function checkSplitWindow(
0377| -    rowRefs: [actionRef],
0378| +    rowRefs: actionRecordRefs,
0379| @@ -478,3 +540 @@ function checkSplitWindow(
0380| -      + (post[0] !== undefined
0381| -        ? ` The first trading day on or after the ex-date in the price data is ${post[0].date}.`
0382| -        : ''),
0383| +      + firstPostEvidence,
0384| @@ -539,0 +600 @@ function checkSplitWindow(
0385| +  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
0386| @@ -656 +717 @@ export interface SplitHypothesis {
0387| -  /** First trading day on/after the ex-date where the jump is observed. */
0388| +  /** Date of the surviving price row where the jump is first observed. */
0389| @@ -657,0 +719 @@ export interface SplitHypothesis {
0390| +  gapDroppedPrices?: readonly GapDroppedPrice[];
0391| @@ -811,5 +873,2 @@ function buildRecordedHypothesis(
0392| -  const check = checkSplitWindow(
0393| -    { pre, post }, record, config,
0394| -    affectingDroppedRows(
0395| -      current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
0396| -    ),
0397| +  const dropped = affectingDroppedRows(
0398| +    current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
0399| @@ -816,0 +876,3 @@ function buildRecordedHypothesis(
0400| +  const check = checkSplitWindow({ pre, post }, record, config, dropped);
0401| +  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
0402| +  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
0403| @@ -821,0 +884 @@ function buildRecordedHypothesis(
0404| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0405| @@ -886,0 +950,9 @@ function buildMergedHypothesis(
0406| +  const anchorGap = (start: string, end: string) => {
0407| +    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
0408| +    return {
0409| +      definite: definite.sort((a, b) => compareText(a.date, b.date)),
0410| +      possible,
0411| +    };
0412| +  };
0413| +  const firstGap = anchorGap(previous.date, current.date);
0414| +  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
0415| @@ -896,8 +968 @@ function buildMergedHypothesis(
0416| -  const gapDroppedDates = dropped
0417| -    .filter(({ entry, certain }) =>
0418| -      certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
0419| -      && entry.reliableDate && entry.date !== undefined
0420| -      && entry.date > previous.date && entry.date < current.date)
0421| -    .map(({ entry }) => entry.date!)
0422| -    .sort();
0423| -  const eventDate = gapDroppedDates[0] ?? current.date;
0424| +  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
0425| @@ -955,0 +1021,14 @@ function buildMergedHypothesis(
0426| +      const previousRow = rows[anchor.index - 1]!;
0427| +      const anchorRow = rows[anchor.index]!;
0428| +      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
0429| +      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
0430| +      const ratioInto = `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`;
0431| +      let explanation = `Single-day close ratio into ${anchorRow.date}; adjacent ${mergeNote}`;
0432| +      if (definite.length > 0) {
0433| +        explanation = `${ratioInto}, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
0434| +          + `(${definite.map(({ identity }) => identity).join(', ')}); adjacent ${mergeNote}`;
0435| +      } else if (possible.length > 0) {
0436| +        explanation = `${ratioInto}; dropped price data with unknown attribution `
0437| +          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap. `
0438| +          + `Adjacent ${mergeNote}`;
0439| +      }
0440| @@ -959,4 +1038,5 @@ function buildMergedHypothesis(
0441| -        rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
0442| -        explanation:
0443| -          `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
0444| -          + 'within one window are reported as one hypothesis (combined window ratio above).',
0445| +        rowRefs: [
0446| +          rowRef(previousRow), rowRef(anchorRow),
0447| +          ...[...definite, ...possible].map(({ entry }) => ({ file: entry.file, row: entry.row })),
0448| +        ],
0449| +        explanation,
0450| @@ -1188,0 +1269 @@ function buildMergedHypothesis(
0451| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0452| --- a/tests/unit/fix7-regressions.test.ts
0453| +++ b/tests/unit/fix7-regressions.test.ts
0454| @@ -69 +69 @@ describe('fix7-1 distribution evidence', () => {
0455| -    expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies)');
0456| +    expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
0457| @@ -73 +73,2 @@ describe('fix7-1 distribution evidence', () => {
0458| -      'cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0',
0459| +      'cashDividend=2, ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), '
0460| +      + 'actions:actions.csv:3 (EUR)), capitalGain=3, returnOfCapital=0, unknown=0',
0461| --- a/tests/unit/fix8-regressions.test.ts
0462| +++ b/tests/unit/fix8-regressions.test.ts
0463| @@ -139,2 +139,2 @@ describe('fix8-1 distribution currency basis', () => {
0464| -      expect(record?.observed).toContain('ordinary=not computable (conflicting currencies)');
0465| -      expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies)');
0466| +      expect(record?.observed).toContain('ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
0467| +      expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
0468| @@ -173 +173,4 @@ describe('fix8-1 distribution currency basis', () => {
0469| -    expect(finding.missingEvidence).toContain('Conflicting currencies (EUR, USD) prevent comparing amounts with prices.');
0470| +    expect(finding.missingEvidence).toContain(
0471| +      'Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), '
0472| +      + 'actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).',
0473| +    );
0474| 
0475| exec
0476| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; f=tests/unit/fix10-regressions.test.ts; head -85 $f; grep -n '"'it(' "'$f; grep -nE '"'ratio|Ratio|median|window|first observed' src/core/evidence.ts; grep -nE 'Ratio|median|complete|trading day' src/core/split-audit.ts |head -65; grep -nE 'zero|E-06|observedRatio' tests/unit/repro-r10*; tail -6 /tmp/r11test" in /home/hatch/workspace/p048-establishment-r11
0477|  exited 1 in 58ms:
0478| import { describe, expect, it } from 'vitest';
0479| import Decimal from 'decimal.js';
0480| import { runAudit } from '../../src/core/audit';
0481| import { checkSplitEvent } from '../../src/core/split-audit';
0482| import {
0483|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
0484|   type DroppedRow, type PriceRow,
0485| } from '../../src/core/types';
0486| import { handleAuditRequest } from '../../src/worker/audit.worker';
0487| import type { WorkerResponse } from '../../src/worker/protocol';
0488| 
0489| const CONFIG: AuditConfig = {
0490|   ...DEFAULT_AUDIT_CONFIG,
0491|   priceBasis: 'UNADJUSTED',
0492|   volumeBasis: 'UNADJUSTED',
0493|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0494|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0495| };
0496| const EVENT_DATE = '2026-03-10';
0497| const SIBLING_DATE = '2026-03-11';
0498| const PRICE_FILE = 'prices:prices.csv';
0499| const ACTION_FILE = 'actions:actions.csv';
0500| const OWN_UNKNOWN = 'The type of the unknown cash distribution is undeclared.';
0501| const COMPLETE = 'The distribution inputs and semantics declarations are complete.';
0502| 
0503| async function workerReport(prices: string[], actions: string[]) {
0504|   const encoder = new TextEncoder();
0505|   const responses: WorkerResponse[] = [];
0506|   await handleAuditRequest({
0507|     type: 'AUDIT', requestId: 'fix10-evidence', config: CONFIG,
0508|     files: [
0509|       {
0510|         role: 'prices', fileName: 'prices.csv',
0511|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0512|       },
0513|       {
0514|         role: 'actions', fileName: 'actions.csv',
0515|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0516|       },
0517|     ],
0518|   }, (response) => responses.push(response));
0519|   const result = responses.find((response) => response.type === 'RESULT');
0520|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0521|   return result.report;
0522| }
0523| 
0524| function price(date: string, close: number, sourceRow: number, adjClose = close): PriceRow {
0525|   const value = new Decimal(close);
0526|   return {
0527|     symbol: 'X', date, currency: 'EUR', open: value, high: value, low: value, close: value,
0528|     adjClose: new Decimal(adjClose), volume: BigInt(10_000 / close), sourceFile: PRICE_FILE, sourceRow,
0529|   };
0530| }
0531| 
0532| function action(
0533|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, exDate = EVENT_DATE,
0534| ): CorporateAction {
0535|   return {
0536|     symbol: 'X', exDate, actionType, currency: 'EUR',
0537|     cashAmount: amount === undefined ? undefined : new Decimal(amount), sourceFile: ACTION_FILE, sourceRow,
0538|   };
0539| }
0540| 
0541| function coreReport(prices: PriceRow[], actions: CorporateAction[]): AuditReport {
0542|   return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
0543| }
0544| 
0545| function finding(report: AuditReport, category: 'SPLIT' | 'DISTRIBUTION', date = EVENT_DATE) {
0546|   const matches = report.findings.filter((entry) => entry.category === category && entry.eventDate === date);
0547|   expect(matches).toHaveLength(1);
0548|   return matches[0]!;
0549| }
0550| 
0551| function splitPrices(exDateRow: string) {
0552|   return [
0553|     'X,2026-03-07,100,100,100,100,100,100,EUR',
0554|     'X,2026-03-08,100,100,100,100,100,100,EUR',
0555|     'X,2026-03-09,100,100,100,100,100,100,EUR',
0556|     exDateRow,
0557|     'X,2026-03-11,25,25,25,25,25,400,EUR',
0558|     'X,2026-03-12,25,25,25,25,25,400,EUR',
0559|     'X,2026-03-13,25,25,25,25,25,400,EUR',
0560|   ];
0561| }
0562| 
0563| 65:  return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
0564| 119:  it('preserves the original action record sentence when no rows were dropped', async () => {
0565| 128:  it('qualifies the core action record for a certain price drop in the gap', () => {
0566| 137:  it('qualifies the core action record when the gap has only a possible price drop', () => {
0567| 147:  it('names definite and possible price drops together and excludes reliably out-of-gap rows', () => {
0568| 169:  it('names a sibling unknown in Worker findings and preserves its own unknown sentence', async () => {
0569| 184:  it('identifies a sibling unknown row even when its amount is missing', () => {
0570| 194:  it('keeps only the original unknown-category sentence for a non-joint finding', () => {
0571| 200:  it('keeps complete inputs and names a sibling proven-negative contradiction in joint evidence', () => {
0572| 229:    const report = runAudit(
0573| 245:  it('distinguishes a conflicting action currency from a conflicting endpoint price currency', () => {
0574| 259:  it('lists only ordinary component rows in the ordinary reason and lists all participants in the joint evidence', () => {
0575| 345:  it('names the bad-numeric drop in both the first ratio and the hypothesis', async () => {
0576| 360:  it('qualifies the ratio and hypothesis when a dropped price row has no reliable date', async () => {
0577| 375:  it('keeps both original ratio explanations and omits a gap note when there are no drops', async () => {
0578| 89:  'the window price currency basis is unproven, so the window price ratios cannot be judged.';
0579| 96:      ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
0580| 98:      : `, first observed on trading day ${firstObservedDate}`;
0581| 104:      ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
0582| 105:        + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
0583| 112:  const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
0584| 113:  if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
0585| 115:  const observed = check.price.observedRatio !== undefined
0586| 116:    ? decimalToString(check.price.observedRatio)
0587| 119:    ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
0588| 121:  return declaration + `the window-median close ratio is ${observed}${expected}.`;
0589| 126:  const volume = hypothesis.volumeRatio !== undefined
0590| 127:    ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
0591| 149:  // row, say so; the move is first observed on firstObservedDate.
0592| 152:    observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
0593| 162:    return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
0594| 166:    `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
0595| 214:        'Market price movement during the window can affect the median ratios.',
0596| 244:        'Market price movement during the window can affect the median ratios.',
0597| 266:        'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
0598| 270:        'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
0599| 274:        'A genuine market price shock can move the price by a split-like ratio.',
0600| 469: * direction/ratio contradictions, currency conflicts) — confirm an
0601| 3:  decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
0602| 74:  // from another split's segment never enter this event's medians, so two
0603| 91:  expectedRatio?: Decimal;
0604| 92:  observedRatio?: Decimal;
0605| 195:  basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
0606| 199:  if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
0607| 200:  if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
0608| 202:    const observedRatio = ratioOrUndefined(numerator, denominator);
0609| 203:    if (observedRatio !== undefined) side.observedRatio = observedRatio;
0610| 205:  const { observedRatio, expectedRatio } = side;
0611| 206:  if (observedRatio !== undefined && expectedRatio !== undefined) {
0612| 207:    side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
0613| 208:    side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
0614| 215: * fix-2 N-08 ruling): a median-ratio deviation is heuristic evidence
0615| 402:    const priceInput = certain ? 'The window price input is incomplete.' : 'The window price input may be incomplete.';
0616| 405:        ? 'The dropped price input means the window medians were computed from incomplete input.'
0617| 406:        : 'The dropped price input means the window medians may rest on incomplete input.'
0618| 412:      ? 'The corporate-action input for the window is incomplete.'
0619| 413:      : 'The corporate-action input for the window may be incomplete.';
0620| 432:    const { observedRatio, expectedRatio } = price;
0621| 433:    if (observedRatio !== undefined && expectedRatio !== undefined
0622| 434:      && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
0623| 450:  const { observedRatio, expectedRatio, supported } = side;
0624| 454:  if (observedRatio !== undefined && (expectedRatio === undefined || supported === undefined)) {
0625| 457:      observed: decimalToString(observedRatio),
0626| 460:        `The observed median ${label} ratio across the split window; the ${label} basis is `
0627| 465:  if (observedRatio === undefined || expectedRatio === undefined || supported === undefined) return;
0628| 468:    observed: decimalToString(observedRatio),
0629| 469:    expected: decimalToString(expectedRatio),
0630| 472:      ? `The median ${label} ratio is within tolerance for the declared ${side.basis} basis.`
0631| 473:      : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0632| 480:    ? 'The window and basis declarations are complete apart from currency declarations: '
0633| 482:    : 'The window and basis declarations are complete.';
0634| 500:  const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
0635| 501:  const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
0636| 502:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0637| 503:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0638| 525:      firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
0639| 530:        + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
0640| 546:  if (price.supported === false && price.observedRatio !== undefined && price.expectedRatio !== undefined) {
0641| 548:      price.observedRatio, price.expectedRatio, config.priceTolerancePct,
0642| 553:        observed: decimalToString(price.observedRatio),
0643| 558:          + `within tolerance while refuting the recorded factor ${decimalToString(price.expectedRatio)}; `
0644| 563:        observed: decimalToString(price.observedRatio),
0645| 564:        expected: decimalToString(price.expectedRatio),
0646| 567:          'The median price ratio deviates from the recorded factor but matches no other concrete '
0647| 600:  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
0648| 601:  if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
0649| 606:    missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
0650| 617:    alternatives: ['Market price movement or trading activity during the window can affect the median ratios.'],
0651| 675:// Book §6.2: a split-like jump is scored from window medians, volume is only
0652| 689:export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
0653| 693:    const residual = logResidual(priceRatio, factor.ratio);
0654| 698:        relativeResidual: relativeResidual(priceRatio, factor.ratio),
0655| 712:   * else the first trading day on/after the suspected ex-date.
0656| 724:  singleDayRatio: Decimal;
0657| 726:  singleDayRatios: Decimal[];
0658| 728:  priceRatio: Decimal;
0659| 731:  volumeRatio?: Decimal;
0660| 777:  volumeRatio: Decimal | undefined, candidateRatio: Decimal, config: AuditConfig,
0661| 779:  if (volumeRatio === undefined) return 'MISSING';
0662| 781:  const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
````

