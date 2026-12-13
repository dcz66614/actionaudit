## evidence/review/astra_output_round11.txt (part 2/3)
SHA-256: 2d2daf1eed86c203c9448fae4593c35bd0eb51eb3dcca1101a683937c0690f3f
Bytes: 191763
Lines: 2779
Part: 2/3, lines 663-2422

````text
0663| 782:  return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
0664| 790:  singleDayRatio: Decimal;
0665| 802:    const singleDayRatio = previous.close.div(current.close);
0666| 177:  it('X-02 a zero pre-split median still discloses common-basis reliance (core API)', () => {
0667| 189:    expect(check.price.observedRatio).toBeUndefined();
0668| tail: cannot open '/tmp/r11test' for reading: No such file or directory
0669| 
0670| exec
0671| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; tail -5 /tmp/r11* 2>/dev/null; sed -n '177,202p' tests/unit/repro-r10*; sed -n '214,245p;280,353p' tests/unit/fix10*; nl -ba src/core/split-audit.ts|sed -n '222,247p;848,891p'; git show 116c193:src/core/split-audit.ts|nl -ba|sed -n '199,208p;457,468p'; ls tests/e2e; git rev-parse --short HEAD" in /home/hatch/workspace/p048-establishment-r11
0672|  succeeded in 91ms:
0673|   it('X-02 a zero pre-split median still discloses common-basis reliance (core API)', () => {
0674|     const prices = [
0675|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0676|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
0677|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0678|     ];
0679|     const split: CorporateAction = {
0680|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', splitNum: 2n, splitDen: 1n,
0681|       sourceFile: 'actions:actions.csv', sourceRow: 2,
0682|     };
0683|     const check = checkSplitEvent(prices, split, CONFIG);
0684|     expect(check.expectedPostClose).toBeDefined();
0685|     expect(check.price.observedRatio).toBeUndefined();
0686|     const report = coreReport(prices, [split]);
0687|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0688|     // The hypothesis presents the median ratio computed from the undeclared
0689|     // window rows, so the report must disclose the common-basis assumption.
0690|     expect(finding.hypothesis).toContain('window-median close ratio is 0');
0691|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
0692|       || finding.missingEvidence.join(' ').includes('common currency basis');
0693|     expect(disclosed).toBe(true);
0694|   });
0695| 
0696|   it('X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day', async () => {
0697|     const prices = [
0698|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0699| 
0700| const ASSUMPTION = 'assumes a common currency basis';
0701| const undeclaredDistributionPrices = distributionPrices.map((row) => ({ ...row, currency: undefined }));
0702| 
0703| describe('fix10-2 E-03 joint per-event currency assumption', () => {
0704|   it.each([
0705|     { semantics: 'INCLUDES_CAPITAL_GAINS', completeAmount: 'D=2, multiplier=0.98' },
0706|     { semantics: 'UNKNOWN', completeAmount: 'D=3, multiplier=0.97' },
0707|     { semantics: 'INCLUDES_CAPITAL_GAINS', completeAmount: undefined },
0708|   ] as const)('reports joint amounts and reliance under $semantics ($completeAmount)', ({ semantics, completeAmount }) => {
0709|     const actions = [
0710|       action('cash_dividend', completeAmount === undefined ? undefined : 2, 2),
0711|       action('cash_dividend', undefined, 3, SIBLING_DATE),
0712|       ...(semantics === 'UNKNOWN' ? [action('capital_gain_distribution', 1, 4)] : []),
0713|     ].map((row) => ({ ...row, currency: undefined }));
0714|     const report = runAudit(
0715|       { prices: undeclaredDistributionPrices, actions, intraday: [], manifest: [] },
0716|       { ...CONFIG, dividendsFieldSemantics: semantics }, [], { createdAt: '2026-01-01T00:00:00Z' },
0717|     );
0718|     const joint = finding(report, 'DISTRIBUTION').supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.INTERVAL_JOINT');
0719|     const unknown = 'D=unknown, multiplier=unknown';
0720|     expect(joint?.observed).toBe(`${EVENT_DATE}: ${completeAmount ?? unknown}; ${SIBLING_DATE}: ${unknown}`);
0721|     if (completeAmount === undefined) {
0722|       expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0723|     } else {
0724|       expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0725|     }
0726|   });
0727| });
0728| 
0729| describe('fix10-2 E-04 currency conflict identities', () => {
0730|   it('distinguishes a conflicting action currency from a conflicting endpoint price currency', () => {
0731| describe('fix10-2 E-05 category currency breakdown', () => {
0732|   it.each([
0733|     { components: [[1, undefined], [1, undefined]], breakdown: 'EUR 2 + undeclared 1 + undeclared 1' },
0734|     { components: [[1, 'USD'], [2, 'USD']], breakdown: 'EUR 2 + USD 3' },
0735|     { components: [[1, undefined]], breakdown: 'EUR 2 + undeclared 1' },
0736|     { components: [[2, undefined], [1, undefined]], breakdown: 'EUR 2 + undeclared 2 + undeclared 1' },
0737|   ] as const)('presents $breakdown', ({ components, breakdown }) => {
0738|     const report = coreReport(distributionPrices, [
0739|       action('cash_dividend', 2, 2),
0740|       ...components.map(([amount, currency], index) => ({ ...action('cash_dividend', amount, index + 3), currency })),
0741|     ]);
0742|     const record = finding(report, 'DISTRIBUTION').supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.ACTION_RECORD');
0743|     expect(record?.observed).toContain(`cashDividend=${breakdown}, ordinary=`);
0744|     if (breakdown === 'EUR 2 + undeclared 1 + undeclared 1') {
0745|       expect(record?.observed).not.toContain('undeclared 2');
0746|     }
0747|   });
0748| });
0749| 
0750| describe('fix10-2 E-06 unusable recorded split medians', () => {
0751|   it.each([
0752|     { zeroSide: 'pre', currency: undefined, closes: [0, 0, 100, 50, 50, 50] },
0753|     { zeroSide: 'post', currency: undefined, closes: [100, 100, 100, 50, 0, 0] },
0754|     { zeroSide: 'pre', currency: 'EUR', closes: [0, 0, 100, 50, 50, 50] },
0755|   ] as const)('withholds the price check for a zero $zeroSide median ($currency)', ({ zeroSide, currency, closes }) => {
0756|     const prices = closes.map((close, index) => ({
0757|       ...price(`2026-03-${String(index + 7).padStart(2, '0')}`, 100, index + 2),
0758|       close: new Decimal(close), currency,
0759|     }));
0760|     const record = { ...splitRecord, splitNum: 2n, currency };
0761|     const check = checkSplitEvent(prices, record, CONFIG);
0762|     const report = coreReport(prices, [record]);
0763|     const split = finding(report, 'SPLIT');
0764| 
0765|     expect(check.price.observedRatio).toBeUndefined();
0766|     expect(check.price.supported).toBeUndefined();
0767|     expect(check.expectedPostClose?.toString()).toBe(zeroSide === 'pre' ? '0' : '50');
0768|     expect(check.conclusion).toBe('INDETERMINATE');
0769|     expect(split.status).toBe('INDETERMINATE');
0770|     expect(split.missingEvidence).toContain(`A zero ${zeroSide}-split median close prevents computing the price ratio.`);
0771|     expect(check.commonCurrencyBasisAssumed).toBe(currency === undefined);
0772|     if (currency === undefined) {
0773|       expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0774|     } else {
0775|       expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0776|     }
0777|     if (zeroSide === 'pre') expect(split.hypothesis).toContain('window-median close ratio is 0');
0778|   });
0779| });
0780| 
0781| describe('fix10-2 E-07 merged split anchor gaps', () => {
0782|   const mergedPrices = [
0783|     'X,2026-03-07,100,100,100,100,100,100,EUR',
0784|     'X,2026-03-08,100,100,100,100,100,100,EUR',
0785|     'X,2026-03-09,100,100,100,100,100,100,EUR',
0786|     'X,2026-03-11,50,50,50,50,50,200,EUR',
0787|     'X,2026-03-12,25,25,25,25,25,400,EUR',
0788|     'X,2026-03-13,25,25,25,25,25,400,EUR',
0789|     'X,2026-03-14,25,25,25,25,25,400,EUR',
0790|   ];
0791|   const mergeNote = 'adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
0792|   const ratios = (split: ReturnType<typeof finding>) => split.supportingEvidence
0793|     .filter(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')
0794|     .map(({ explanation }) => explanation);
0795| 
0796|   it('names the bad-numeric drop in both the first ratio and the hypothesis', async () => {
0797|     const prices = [...mergedPrices];
0798|     prices.splice(3, 0, 'X,2026-03-10,50,50,50,bad,50,200,EUR');
0799|     const split = finding(await workerReport(prices, []), 'SPLIT', SIBLING_DATE);
0800|     expect(ratios(split)).toEqual([
0801|       'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, '
0802|       + `spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); ${mergeNote}`,
0803|       `Single-day close ratio into 2026-03-12; ${mergeNote}`,
0804|     ]);
0805|    222	 * matters: when the candidate and the recorded factor are within
0806|    223	 * tolerance of each other, an observation matching the candidate
0807|    224	 * cannot deterministically distinguish "candidate factor" from
0808|    225	 * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
0809|    226	 * A deviation matching no concrete alternative also stays
0810|    227	 * SUSPECTED_ANOMALY.
0811|    228	 */
0812|    229	function matchedAlternativeCandidate(
0813|    230	  observed: Decimal, expected: Decimal, tolerancePct: number,
0814|    231	): Decimal | undefined {
0815|    232	  const candidates = [
0816|    233	    ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
0817|    234	    new Decimal(1),
0818|    235	  ];
0819|    236	  return candidates.find((candidate) =>
0820|    237	    withinRelativeTolerance(observed, candidate, tolerancePct)
0821|    238	    && !withinRelativeTolerance(candidate, expected, tolerancePct));
0822|    239	}
0823|    240	
0824|    241	const CASH_ACTION_TYPES = new Set([
0825|    242	  'cash_dividend', 'capital_gain_distribution', 'return_of_capital', 'unknown_cash_distribution',
0826|    243	]);
0827|    244	
0828|    245	/**
0829|    246	 * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
0830|    247	 * whose judged window or interval lost input rows cannot stay CONSISTENT
0831|    848	  let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
0832|    849	  // Neighboring recorded splits bound the window as well (R-01).
0833|    850	  const position = splitExDates.indexOf(record.exDate);
0834|    851	  const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
0835|    852	  const nextExDate = position >= 0 && position < splitExDates.length - 1
0836|    853	    ? splitExDates[position + 1]
0837|    854	    : undefined;
0838|    855	  if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
0839|    856	  if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
0840|    857	
0841|    858	  const preMedianClose = medianDecimal(pre.map((row) => row.close));
0842|    859	  const postMedianClose = medianDecimal(post.map((row) => row.close));
0843|    860	  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0844|    861	  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0845|    862	  if (priceRatio === undefined) return undefined;
0846|    863	
0847|    864	  const windowCandidate = selectSplitCandidate(priceRatio);
0848|    865	  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0849|    866	  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0850|    867	  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
0851|    868	    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
0852|    869	    : undefined;
0853|    870	  const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
0854|    871	  const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
0855|    872	
0856|    873	  const dropped = affectingDroppedRows(
0857|    874	    current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
0858|    875	  );
0859|    876	  const check = checkSplitWindow({ pre, post }, record, config, dropped);
0860|    877	  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
0861|    878	  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
0862|    879	  return {
0863|    880	    symbol: current.symbol,
0864|    881	    eventDate: record.exDate,
0865|    882	    declaredExDate: record.exDate,
0866|    883	    firstObservedDate: current.date,
0867|    884	    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0868|    885	    fromDate: previous.date,
0869|    886	    candidate: check.factor,
0870|    887	    windowCandidate,
0871|    888	    singleDayRatio: anchor.singleDayRatio,
0872|    889	    singleDayRatios: [anchor.singleDayRatio],
0873|    890	    priceRatio,
0874|    891	    priceCurrencyBasisProven: check.priceCurrencyBasisProven,
0875|    199	  if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
0876|    200	  if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
0877|    201	  if (numerator !== undefined && denominator !== undefined) {
0878|    202	    const observedRatio = ratioOrUndefined(numerator, denominator);
0879|    203	    if (observedRatio !== undefined) side.observedRatio = observedRatio;
0880|    204	  }
0881|    205	  const { observedRatio, expectedRatio } = side;
0882|    206	  if (observedRatio !== undefined && expectedRatio !== undefined) {
0883|    207	    side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
0884|    208	    side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
0885|    457	  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0886|    458	  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0887|    459	  const price = priceCurrencyBasisProven
0888|    460	    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
0889|    461	    : { basis: config.priceBasis };
0890|    462	  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
0891|    463	    && windowRows.every((row) => row.currency === undefined);
0892|    464	  const volume = checkSide(
0893|    465	    config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
0894|    466	  );
0895|    467	
0896|    468	  let expectedPostClose: Decimal | undefined;
0897| audit-flow.spec.ts
0898| helpers.ts
0899| 5a38b75
0900| 
0901| exec
0902| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; ls -l /tmp/r11*; tail /tmp/r11verify*; sed -n '295,359p' tests/unit/fix10*; nl -ba src/core/distribution-audit.ts|sed -n '499,520p;688,707p;896,916p'; grep -nE 'min\\(|manifest|planted|PERF|[0-9]_000' tests/e2e/audit*; sed -n '219,243p;350,368p' src/core/split-audit.ts; grep -nE 'zero|isZero|currencyBreakdown' src/core/distribution-audit.ts" in /home/hatch/workspace/p048-establishment-r11
0903|  succeeded in 175ms:
0904| -rw-rw---- 1 root root  100 Dec 13 09:12 /tmp/r11test
0905| -rw-rw---- 1 root root   47 Dec 13 09:12 /tmp/r11typecheck
0906| -rw-rw---- 1 root root 2552 Dec 13 09:12 /tmp/r11verify:fixtures
0907| PASS types.ts LIMITS maxSymbols 20
0908| PASS types.ts LIMITS maxPriceRows 100000
0909| PASS types.ts LIMITS maxActionRows 10000
0910| PASS types.ts LIMITS maxIntradayRows 250000
0911| PASS types.ts LIMITS maxFileBytes 25 MiB
0912| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
0913| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
0914| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
0915| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
0916| verify:fixtures FAILED (8 check(s))
0917|     }
0918|   });
0919| });
0920| 
0921| describe('fix10-2 E-06 unusable recorded split medians', () => {
0922|   it.each([
0923|     { zeroSide: 'pre', currency: undefined, closes: [0, 0, 100, 50, 50, 50] },
0924|     { zeroSide: 'post', currency: undefined, closes: [100, 100, 100, 50, 0, 0] },
0925|     { zeroSide: 'pre', currency: 'EUR', closes: [0, 0, 100, 50, 50, 50] },
0926|   ] as const)('withholds the price check for a zero $zeroSide median ($currency)', ({ zeroSide, currency, closes }) => {
0927|     const prices = closes.map((close, index) => ({
0928|       ...price(`2026-03-${String(index + 7).padStart(2, '0')}`, 100, index + 2),
0929|       close: new Decimal(close), currency,
0930|     }));
0931|     const record = { ...splitRecord, splitNum: 2n, currency };
0932|     const check = checkSplitEvent(prices, record, CONFIG);
0933|     const report = coreReport(prices, [record]);
0934|     const split = finding(report, 'SPLIT');
0935| 
0936|     expect(check.price.observedRatio).toBeUndefined();
0937|     expect(check.price.supported).toBeUndefined();
0938|     expect(check.expectedPostClose?.toString()).toBe(zeroSide === 'pre' ? '0' : '50');
0939|     expect(check.conclusion).toBe('INDETERMINATE');
0940|     expect(split.status).toBe('INDETERMINATE');
0941|     expect(split.missingEvidence).toContain(`A zero ${zeroSide}-split median close prevents computing the price ratio.`);
0942|     expect(check.commonCurrencyBasisAssumed).toBe(currency === undefined);
0943|     if (currency === undefined) {
0944|       expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0945|     } else {
0946|       expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0947|     }
0948|     if (zeroSide === 'pre') expect(split.hypothesis).toContain('window-median close ratio is 0');
0949|   });
0950| });
0951| 
0952| describe('fix10-2 E-07 merged split anchor gaps', () => {
0953|   const mergedPrices = [
0954|     'X,2026-03-07,100,100,100,100,100,100,EUR',
0955|     'X,2026-03-08,100,100,100,100,100,100,EUR',
0956|     'X,2026-03-09,100,100,100,100,100,100,EUR',
0957|     'X,2026-03-11,50,50,50,50,50,200,EUR',
0958|     'X,2026-03-12,25,25,25,25,25,400,EUR',
0959|     'X,2026-03-13,25,25,25,25,25,400,EUR',
0960|     'X,2026-03-14,25,25,25,25,25,400,EUR',
0961|   ];
0962|   const mergeNote = 'adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
0963|   const ratios = (split: ReturnType<typeof finding>) => split.supportingEvidence
0964|     .filter(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')
0965|     .map(({ explanation }) => explanation);
0966| 
0967|   it('names the bad-numeric drop in both the first ratio and the hypothesis', async () => {
0968|     const prices = [...mergedPrices];
0969|     prices.splice(3, 0, 'X,2026-03-10,50,50,50,bad,50,200,EUR');
0970|     const split = finding(await workerReport(prices, []), 'SPLIT', SIBLING_DATE);
0971|     expect(ratios(split)).toEqual([
0972|       'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, '
0973|       + `spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); ${mergeNote}`,
0974|       `Single-day close ratio into 2026-03-12; ${mergeNote}`,
0975|     ]);
0976|     expect(split.hypothesis).toContain(
0977|       'Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the previous surviving row '
0978|       + 'and 2026-03-11, so the first day of the move cannot be proven.',
0979|     );
0980|   });
0981| 
0982|    499	    return {
0983|    500	      certainCashDropped, otherDateProvenCash, attributionUnknownCash,
0984|    501	      unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
0985|    502	    };
0986|    503	  };
0987|    504	  const currentDroppedCash = classifyDroppedCash(exDate);
0988|    505	
0989|    506	  // Interval-level aggregates: ex-dates sharing one (prevRow, exRow)
0990|    507	  // observation interval are judged jointly (R-03), so the conclusion
0991|    508	  // inputs come from the whole cluster, not this ex-date alone.
0992|    509	  const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
0993|    510	  // Missing amounts, zero amounts, and absent categories add no currency participant.
0994|    511	  const clusterAmountRows = clusterActions.filter(
0995|    512	    (action) => action.cashAmount !== undefined && participatesInCurrencyBasis(action),
0996|    513	  );
0997|    514	  const priceRows = [prevRow, exRow].filter((row) => row !== undefined);
0998|    515	  const universe = [...clusterAmountRows, ...priceRows];
0999|    516	  const universeUndeclared = universe.every((row) => row.currency === undefined);
1000|    517	  const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
1001|    518	  const currencyConflict = currencies.size > 1;
1002|    519	  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
1003|    520	  const clusterEvents = cluster.groups.map((entry) => {
1004|    688	      computableKinds.add('UNKNOWN_COUNTED');
1005|    689	    }
1006|    690	  }
1007|    691	  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
1008|    692	  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
1009|    693	    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
1010|    694	  const commonCurrencyBasisAssumed = universeUndeclared && (
1011|    695	    interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
1012|    696	    || provenNegativeDates.length > 0
1013|    697	    || [cashCoverage, capGainCoverage, rocCoverage, unknownCoverage].some(
1014|    698	      ({ basis, amountRows }) => basis.comparable && amountRows.length >= 2,
1015|    699	    )
1016|    700	    || (includesCapitalGains && ordinaryComputable
1017|    701	      && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
1018|    702	    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
1019|    703	  );
1020|    704	  const outcome = distributionConclusion(
1021|    705	    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
1022|    706	    interpretations, config, provenNegativeDates,
1023|    707	  );
1024|    896	        `The known split factor product ${decimalToString(splitFactorProduct)} is not provably complete because `
1025|    897	        + `dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
1026|    898	        + `(${droppedIdentities(droppedPossibleSplits)}) may be further split records, so the stripped multiplier is unknown.`,
1027|    899	    });
1028|    900	  }
1029|    901	  if (joint && prevClose !== undefined && !prevClose.isZero()) {
1030|    902	    const perEvent = clusterEvents.map((event) => {
1031|    903	      if (!presentsJointEventAmount(event)) {
1032|    904	        return `${event.exDate}: D=unknown, multiplier=unknown`;
1033|    905	      }
1034|    906	      const total = kindAmount('TOTAL', event);
1035|    907	      const multiplier = priceComparisonProven ? decimalToString(new Decimal(1).minus(total.div(prevClose))) : 'unknown';
1036|    908	      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${multiplier}`;
1037|    909	    });
1038|    910	    const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
1039|    911	    // theoryBroken covers missing amounts (including categories outside D),
1040|    912	    // an unproven currency basis, and negated theories.
1041|    913	    const jointComparable = !theoryBroken && mDistribution !== undefined;
1042|    914	    const jointLimitations = [
1043|    915	      unknownEventAmounts
1044|    916	        ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
1045| 82:    for (let i = 0; i < 20_000; i += 1) {
1046| 83:      const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
1047| 96:      .poll(async () => page.getByTestId('progress-stage').textContent().catch(() => null), { timeout: 15_000 })
1048| 99:    await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 30_000 });
1049| 137:      input_manifest: { role: string; sha256: string }[];
1050| 141:    const pricesEntry = report.input_manifest.find((entry) => entry.role === 'prices');
1051| 186:    await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 30_000 });
1052| 224:    await runAudit(page, 60_000);
1053| 233:  // the final manifest must contain both files.
1054| 234:  test('flow 10: import race — large then small file, manifest keeps both', async ({ page }) => {
1055| 247:    await runAudit(page, 60_000);
1056| 250:    await screenshot(page, 'T013-10-import-race-manifest.png');
1057| 286:    await expect(page.getByTestId('slot-prices')).toContainText('demo-aa05-prices.csv', { timeout: 10_000 });
1058| 297:      days.push(new Date(start + i * 86_400_000).toISOString().slice(0, 10));
1059| 316:    await runAudit(page, 60_000);
1060| 338:    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
1061|  * split effect) — within tolerance, refutes the recorded factor beyond
1062|  * tolerance, and the alternative candidate is itself separated from
1063|  * the recorded factor beyond tolerance. The separation condition
1064|  * matters: when the candidate and the recorded factor are within
1065|  * tolerance of each other, an observation matching the candidate
1066|  * cannot deterministically distinguish "candidate factor" from
1067|  * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
1068|  * A deviation matching no concrete alternative also stays
1069|  * SUSPECTED_ANOMALY.
1070|  */
1071| function matchedAlternativeCandidate(
1072|   observed: Decimal, expected: Decimal, tolerancePct: number,
1073| ): Decimal | undefined {
1074|   const candidates = [
1075|     ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
1076|     new Decimal(1),
1077|   ];
1078|   return candidates.find((candidate) =>
1079|     withinRelativeTolerance(observed, candidate, tolerancePct)
1080|     && !withinRelativeTolerance(candidate, expected, tolerancePct));
1081| }
1082| 
1083| const CASH_ACTION_TYPES = new Set([
1084|   'cash_dividend', 'capital_gain_distribution', 'return_of_capital', 'unknown_cash_distribution',
1085| ]);
1086|   const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
1087|   const possible = rows.filter((row) => !row.certain);
1088|   const clauses: string[] = [];
1089|   if (definite.length > 0) {
1090|     clauses.push(
1091|       `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
1092|       + `(${definite.map(({ identity }) => identity).join(', ')}) `
1093|       + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
1094|     );
1095|   }
1096|   if (possible.length > 0) {
1097|     clauses.push(
1098|       `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
1099|       + `may fall ${between}`,
1100|     );
1101|   }
1102|   return clauses.join(', and ');
1103| }
1104| 
1105| 75:   * K-03). The amount fields then hold zero placeholders that must
1106| 155:  return !('cashAmount' in row && row.cashAmount?.isZero());
1107| 185:function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
1108| 248:    if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
1109| 510:  // Missing amounts, zero amounts, and absent categories add no currency participant.
1110| 589:    const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
1111| 702:    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
1112| 901:  if (joint && prevClose !== undefined && !prevClose.isZero()) {
1113| 
1114| exec
1115| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; head -17 /tmp/r11verify*; tail -10 /tmp/r11test; git ls-files '*perf*ts'; nl -ba src/core/distribution-audit.ts|sed -n '510,520p;585,610p;692,705p;901,911p'; sed -n '86,98p;147,169p' tests/unit/fix10*; sed -n '420,445p' src/core/split-audit.ts" in /home/hatch/workspace/p048-establishment-r11
1116|  succeeded in 297ms:
1117| 
1118| > actionaudit@0.1.0 verify:fixtures
1119| > node scripts/verify-fixtures.mjs
1120| 
1121| PASS AA-01 fixture.json id
1122| PASS AA-01 fixture.json config complete
1123| PASS AA-01 fixture.json expectedStatus in four states
1124| PASS AA-01 fixture.json derivation present
1125| FAIL AA-01 oracle run — Error: spawnSync python3 EPERM
1126| PASS AA-02 fixture.json id
1127| PASS AA-02 fixture.json config complete
1128| PASS AA-02 fixture.json expectedStatus in four states
1129| PASS AA-02 fixture.json derivation present
1130| FAIL AA-02 oracle run — Error: spawnSync python3 EPERM
1131| PASS AA-03 fixture.json id
1132| PASS AA-03 fixture.json config complete
1133| PASS AA-03 fixture.json expectedStatus in four states
1134|      × keeps file order for bars sharing the same instant 203ms
1135|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 214ms
1136|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 217ms
1137|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 192ms
1138|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 271ms
1139|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 139ms
1140|      × never confirms a split without an action record (AA-03 guard) 175ms
1141|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 7550ms
1142|    ❯ split-like hypotheses (T006) (10)
1143|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 393ms
1144| tests/privacy/perf.spec.ts
1145|    510	  // Missing amounts, zero amounts, and absent categories add no currency participant.
1146|    511	  const clusterAmountRows = clusterActions.filter(
1147|    512	    (action) => action.cashAmount !== undefined && participatesInCurrencyBasis(action),
1148|    513	  );
1149|    514	  const priceRows = [prevRow, exRow].filter((row) => row !== undefined);
1150|    515	  const universe = [...clusterAmountRows, ...priceRows];
1151|    516	  const universeUndeclared = universe.every((row) => row.currency === undefined);
1152|    517	  const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
1153|    518	  const currencyConflict = currencies.size > 1;
1154|    519	  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
1155|    520	  const clusterEvents = cluster.groups.map((entry) => {
1156|    585	    cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
1157|    586	    ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
1158|    587	  } = currentEvent;
1159|    588	  const presentCategory = ({ amountRows, amount, basis, missingAmountRows }: typeof cashCoverage) => {
1160|    589	    const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
1161|    590	    if (missingAmountRows.length === 0) return subtotal;
1162|    591	    return amountRows.length === 0 ? 'unknown' : `unknown (usable subtotal ${subtotal})`;
1163|    592	  };
1164|    593	  const categoryPresentations = {
1165|    594	    cashDividend: presentCategory(cashCoverage),
1166|    595	    capitalGain: presentCategory(capGainCoverage),
1167|    596	    returnOfCapital: presentCategory(rocCoverage),
1168|    597	    unknown: presentCategory(unknownCoverage),
1169|    598	  };
1170|    599	  const cashDividendAmount = cashCoverage.amount;
1171|    600	  const capitalGainAmount = capGainCoverage.amount;
1172|    601	  const returnOfCapitalAmount = rocCoverage.amount;
1173|    602	  const unknownAmount = unknownCoverage.amount;
1174|    603	  const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
1175|    604	  const ordinaryAmountRows = includesCapitalGains
1176|    605	    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
1177|    606	    : cashCoverage.amountRows;
1178|    607	  const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
1179|    608	  const ordinaryUncomputableReason = ordinaryComputable ? undefined
1180|    609	    : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
1181|    610	      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
1182|    692	  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
1183|    693	    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
1184|    694	  const commonCurrencyBasisAssumed = universeUndeclared && (
1185|    695	    interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
1186|    696	    || provenNegativeDates.length > 0
1187|    697	    || [cashCoverage, capGainCoverage, rocCoverage, unknownCoverage].some(
1188|    698	      ({ basis, amountRows }) => basis.comparable && amountRows.length >= 2,
1189|    699	    )
1190|    700	    || (includesCapitalGains && ordinaryComputable
1191|    701	      && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
1192|    702	    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
1193|    703	  );
1194|    704	  const outcome = distributionConclusion(
1195|    705	    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
1196|    901	  if (joint && prevClose !== undefined && !prevClose.isZero()) {
1197|    902	    const perEvent = clusterEvents.map((event) => {
1198|    903	      if (!presentsJointEventAmount(event)) {
1199|    904	        return `${event.exDate}: D=unknown, multiplier=unknown`;
1200|    905	      }
1201|    906	      const total = kindAmount('TOTAL', event);
1202|    907	      const multiplier = priceComparisonProven ? decimalToString(new Decimal(1).minus(total.div(prevClose))) : 'unknown';
1203|    908	      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${multiplier}`;
1204|    909	    });
1205|    910	    const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
1206|    911	    // theoryBroken covers missing amounts (including categories outside D),
1207| const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
1208| const splitRecord: CorporateAction = { ...action('stock_split', undefined, 2), splitNum: 4n, splitDen: 1n };
1209| const droppedPrice: DroppedRow = {
1210|   role: 'prices', file: PRICE_FILE, row: 5, code: 'INVALID_NUMBER', symbol: 'X', date: EVENT_DATE,
1211|   reliableSymbol: true, reliableDate: true, reliableActionType: false,
1212| };
1213| 
1214| function actionRecord({ supportingEvidence }: Pick<ReturnType<typeof checkSplitEvent>, 'supportingEvidence'>) {
1215|   const evidence = supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.ACTION_RECORD');
1216|   expect(evidence).toBeDefined();
1217|   return evidence!;
1218| }
1219| 
1220|   it('names definite and possible price drops together and excludes reliably out-of-gap rows', () => {
1221|     const prices = [price('2026-03-09', 100, 4), price('2026-03-12', 25, 8)];
1222|     const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [
1223|       { ...droppedPrice, date: SIBLING_DATE, row: 6 },
1224|       { ...droppedPrice, date: '2026-03-13', row: 9, reliableSymbol: false },
1225|       droppedPrice,
1226|       { ...droppedPrice, date: undefined, row: 7, reliableDate: false },
1227|     ]));
1228| 
1229|     expect(record.explanation).toContain(
1230|       'Dropped price data dated 2026-03-10, 2026-03-11 (prices:prices.csv:5, prices:prices.csv:6) '
1231|       + 'fall between the ex-date and that row, and dropped price data with unknown attribution (prices:prices.csv:7) '
1232|       + 'may fall between the ex-date and that row',
1233|     );
1234|     expect(record.rowRefs).toHaveLength(4);
1235|     expect(record.rowRefs).not.toContainEqual({ file: PRICE_FILE, row: 9 });
1236|   });
1237| });
1238| 
1239| const distributionPrices = [price('2026-03-09', 100, 2, 98), price('2026-03-13', 100, 3)];
1240| 
1241| describe('fix10-1 E-02 joint distribution completeness', () => {
1242|   it('names a sibling unknown in Worker findings and preserves its own unknown sentence', async () => {
1243|       observed: droppedEvidenceText(dropped),
1244|       rowRefs,
1245|       explanation: explanation.join(' '),
1246|     },
1247|     missing: missing.join(' '),
1248|   };
1249| }
1250| 
1251| function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
1252|   // Price support requires usable windows and proven price and currency bases.
1253|   if (price.supported === undefined) return 'INDETERMINATE';
1254|   if (!price.supported) {
1255|     const { observedRatio, expectedRatio } = price;
1256|     if (observedRatio !== undefined && expectedRatio !== undefined
1257|       && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
1258|       return 'CONFIRMED_INCONSISTENCY';
1259|     }
1260|     return 'SUSPECTED_ANOMALY';
1261|   }
1262|   // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
1263|   // never be reported as CONSISTENT, even when the price factor checks out.
1264|   if (volume.supported === undefined) return 'INDETERMINATE';
1265|   if (volume.supported === false) return 'SUSPECTED_ANOMALY';
1266|   return 'CONSISTENT';
1267| }
1268| 
1269| 
1270| exec
1271| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; npm run verify:fixtures >/tmp/r11f 2>&1; echo fixtures $?; npm test >/tmp/r11u 2>&1; echo tests $?' in /home/hatch/workspace/p048-establishment-r11
1272| exec
1273| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; grep -nE 'amountRows|participates' src/core/distribution-audit.ts|head -21; grep -nE 'expect|Math.min|LIMIT|attempt' tests/privacy/perf.spec.ts; sed -n '149,174p' src/core/evidence.ts; tail -4 /tmp/r11f; grep -n 'it(' tests/unit/repro-r10*|tail -15; grep -nE 'dropped' src/core/audit.ts|head; grep -n 'ratioOrUndefined' src/core/*.ts|grep function" in /home/hatch/workspace/p048-establishment-r11
1274|  succeeded in 207ms:
1275| 154:function participatesInCurrencyBasis(row: CorporateAction | PriceRow): boolean {
1276| 162:    if (!participatesInCurrencyBasis(row)) continue;
1277| 512:    (action) => action.cashAmount !== undefined && participatesInCurrencyBasis(action),
1278| 527:      const amountRows = rows.filter(
1279| 531:      const basis = currencyBasis(amountRows, universeUndeclared);
1280| 532:      const amount = sumDecimals(amountRows.map((action) => action.cashAmount));
1281| 533:      return { droppedUnknown, amountRows, missingAmountRows, basis, amount };
1282| 544:      [...cashCoverage.amountRows, ...capGainCoverage.amountRows], universeUndeclared,
1283| 558:      unknownRows: [...unknownCoverage.amountRows, ...unknownCoverage.missingAmountRows],
1284| 588:  const presentCategory = ({ amountRows, amount, basis, missingAmountRows }: typeof cashCoverage) => {
1285| 589:    const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
1286| 591:    return amountRows.length === 0 ? 'unknown' : `unknown (usable subtotal ${subtotal})`;
1287| 605:    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
1288| 606:    : cashCoverage.amountRows;
1289| 673:    const cashRows = clusterEvents.flatMap((event) => event.cashCoverage.amountRows);
1290| 674:    const totalRows = [...cashRows, ...clusterEvents.flatMap((event) => event.capGainCoverage.amountRows)];
1291| 675:    const unknownCountedRows = [...totalRows, ...clusterEvents.flatMap((event) => event.unknownCoverage.amountRows)];
1292| 698:      ({ basis, amountRows }) => basis.comparable && amountRows.length >= 2,
1293| 701:      && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
1294| 973:  if (rocCoverage.amountRows.some((action) => action.cashAmount.gt(0))) {
1295| 5:import { expect, test, type Page } from '@playwright/test';
1296| 20:// Each case therefore runs three timed attempts and asserts the minimum
1297| 22:// Book's limit unchanged. Every attempt's milliseconds and the load
1298| 30:  writeFileSync(PERF_LOG, 'T012 performance measurements (click Run -> results rendered, min of 3 attempts)\n');
1299| 45:  expectSplitFinding?: boolean;
1300| 48:async function timedAttempt(page: Page, files: Record<string, string>, expectation: PerfExpectation): Promise<number> {
1301| 55:    // prices-only audit (observed: a bogus 320 ms "250k" attempt).
1302| 56:    await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
1303| 57:    await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
1304| 59:  await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
1305| 63:  await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
1306| 65:  await expect(page.getByTestId('error-box')).toHaveCount(0);
1307| 68:  for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1308| 69:    await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1309| 71:  if (expectation.expectSplitFinding) {
1310| 72:    await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
1311| 82:  expectation: PerfExpectation,
1312| 84:  const attempts: number[] = [];
1313| 86:    const elapsed = await timedAttempt(page, files, expectation);
1314| 87:    attempts.push(elapsed);
1315| 88:    appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
1316| 90:  const best = Math.min(...attempts);
1317| 93:    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1318| 95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1319| 110:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1320| 124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1321| 127:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1322|   // row, say so; the move is first observed on firstObservedDate.
1323|   let observedNote = '';
1324|   if (firstObservedDate !== eventDate) {
1325|     observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
1326|       + 'the audit dropped price data dated in between, '
1327|       + 'so the first day of the move cannot be proven.';
1328|   } else if (gapDroppedPrices?.length) {
1329|     const gapText = droppedPriceGapText(
1330|       gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
1331|     );
1332|     observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
1333|   }
1334|   if (!hypothesis.priceCurrencyBasisProven) {
1335|     return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
1336|       + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
1337|   }
1338|   return (
1339|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
1340|     + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
1341|     + recordNote + observedNote
1342|   );
1343| }
1344| 
1345| function splitCode(status: AuditStatus): string | undefined {
1346|   return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
1347| }
1348| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
1349| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
1350| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
1351| verify:fixtures OK (all checks passed)
1352| 87:  it('E-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop', async () => {
1353| 100:  it('E-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop', async () => {
1354| 110:  it('E-02 a joint finding names the sibling unknown category instead of claiming completeness', async () => {
1355| 122:  it('E-03 a displayed joint per-event multiplier discloses the common-basis assumption', () => {
1356| 135:  it('E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption', () => {
1357| 150:  it('E-04 a declared currency conflict identifies the conflicting rows', () => {
1358| 162:  it('X-01 two undeclared cash rows are not summed into a proven undeclared subtotal', () => {
1359| 177:  it('X-02 a zero pre-split median still discloses common-basis reliance (core API)', () => {
1360| 200:  it('X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day', async () => {
1361| 223:  it('C1 Worker conflict interior drop gates the merged hypothesis and dates the event to the drop', async () => {
1362| 235:  it('C2 a sibling proven-negative contradiction is named in the joint evidence', () => {
1363| 250:  it('C3 a currency-conflict price drop inside the distribution interval downgrades and is named', async () => {
1364| 265:  it('C4 a reliably typed split dropped for a bad ratio makes the stripped factor unknown', () => {
1365| 281:  it('C5 an all-undeclared CONSISTENT distribution discloses the assumption and qualifies completeness', () => {
1366| 290:  it('C6 serialization is byte-identical across runs on the joint-unknown scenario', () => {
1367| 189:    input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
1368| 193:    input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
1369| 197:    input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
1370| 205:        input.prices, input.intraday, config, input.droppedIntraday ?? [],
1371| 206:        input.droppedPrices ?? [], unavailableFiles,
1372| src/core/decimal.ts:49:export function ratioOrUndefined(numerator: Decimal, denominator: Decimal): Decimal | undefined {
1373| 
1374| codex
1375| I found a same-finding contradiction in the zero-median case. The hypothesis reports a ratio of 0 while missing evidence says it can’t be computed. I’ll test that alongside mixed dropped rows and zero-amount currency rows. The fixture gate passed after I reran it with permission to launch the local Python oracle.
1376| exec
1377| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; sed -n '523,532p' src/core/distribution-audit.ts; sed -n '98,126p' tests/privacy/perf.spec.ts; tail -7 /tmp/r11u; cat /tmp/r11f |grep oracle|head; git show 9f8370a:evidence/review/vitest.repro-r10.config.ts; sed -n '289,300p' tests/unit/repro-r10*; sed -n '49,53p' src/core/decimal.ts; grep -n 'first\\|last\\|complete' src/core/split-audit.ts|tail -25" in /home/hatch/workspace/p048-establishment-r11
1378|  succeeded in 493ms:
1379|     const category = (actionType: string) => {
1380|       const droppedUnknown = possibleDropped.some(({ entry: row }) =>
1381|         !row.reliableActionType || row.actionType === actionType);
1382|       const rows = entry.actions.filter((action) => action.actionType === actionType);
1383|       const amountRows = rows.filter(
1384|         (action): action is CorporateAction & { cashAmount: Decimal } => action.cashAmount !== undefined,
1385|       );
1386|       const missingAmountRows = rows.filter((action) => action.cashAmount === undefined);
1387|       const basis = currencyBasis(amountRows, universeUndeclared);
1388|       const amount = sumDecimals(amountRows.map((action) => action.cashAmount));
1389| 
1390| test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
1391|   test.setTimeout(300_000);
1392|   const consoleErrors = watchConsoleErrors(page);
1393|   await perfGate(
1394|     page,
1395|     { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1396|     5_000,
1397|     '50000 daily rows',
1398|     { rowCounts: { prices: '50000' } },
1399|   );
1400|   await screenshot(page, 'T012-perf-50000-daily.png');
1401|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1402| });
1403| 
1404| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
1405|   test.setTimeout(300_000);
1406|   const consoleErrors = watchConsoleErrors(page);
1407|   await perfGate(
1408|     page,
1409|     {
1410|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1411|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1412|     },
1413|     8_000,
1414|     '250000 intraday rows',
1415|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1416|   );
1417|   await screenshot(page, 'T012-perf-250000-intraday.png');
1418| 
1419| > actionaudit@0.1.0 test
1420| > vitest run
1421| 
1422| 
1423|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r11
1424| 
1425| PASS AA-01 expected.json == oracle (field for field)
1426| PASS AA-02 expected.json == oracle (field for field)
1427| PASS AA-03 expected.json == oracle (field for field)
1428| PASS AA-04 expected.json == oracle (field for field)
1429| PASS AA-05 expected.json == oracle (field for field)
1430| PASS AA-06 expected.json == oracle (field for field)
1431| PASS AA-07 expected.json == oracle (field for field)
1432| PASS AA-08 expected.json == oracle (field for field)
1433| export default { test: { include: ['evidence/review/repro-r10-coordinator.test.ts'] } };
1434| 
1435|   it('C6 serialization is byte-identical across runs on the joint-unknown scenario', () => {
1436|     const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
1437|     const actions = [
1438|       action('cash_dividend', 2, 2, 'EUR'),
1439|       action('unknown_cash_distribution', 1, 3, 'EUR', '2026-03-11'),
1440|     ];
1441|     const a = serializeReport(coreReport(prices, actions));
1442|     const b = serializeReport(coreReport(prices, actions));
1443|     expect(a).toBe(b);
1444|   });
1445| });
1446| export function ratioOrUndefined(numerator: Decimal, denominator: Decimal): Decimal | undefined {
1447|   return denominator.isZero() ? undefined : numerator.div(denominator);
1448| }
1449| 
1450| export function sumDecimals(values: readonly Decimal[]): Decimal {
1451| 832:  return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
1452| 883:    firstObservedDate: current.date,
1453| 920:  const first = cluster[0]!;
1454| 921:  const last = cluster[cluster.length - 1]!;
1455| 922:  const previous = rows[first.index - 1]!;
1456| 923:  const current = rows[first.index]!;
1457| 924:  const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
1458| 925:  const interior = rows.slice(first.index, last.index);
1459| 957:  const firstGap = anchorGap(previous.date, current.date);
1460| 958:  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
1461| 959:  // Fix-9 F-01: a certain price row dropped inside the first anchor
1462| 960:  // gap (between the last pre-jump row and the first post-jump row)
1463| 961:  // for a currency conflict is a complete price observation rejected
1464| 963:  // observation on that day, so the move's first leg is dated there.
1465| 964:  // The event is dated to the earliest such day; firstObservedDate
1466| 965:  // keeps the first surviving post-jump row, and the hypothesis text
1467| 968:  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
1468| 1023:      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
1469| 1050:  // window input for this symbol incomplete.
1470| 1268:    firstObservedDate: current.date,
1471| 1273:    singleDayRatio: first.singleDayRatio,
1472| 1334:      const firstPosition = anchors.indexOf(cluster[0]!);
1473| 1335:      const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
1474| 1361:      const lastInCluster = cluster[cluster.length - 1];
1475| 1362:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
1476| 
1477|  succeeded in 54626ms:
1478| run typecheck 0
1479| run verify:fixtures 1
1480| test 1
1481| 
1482| exec
1483| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; sed -n '928,949p;978,1019p' src/core/split-audit.ts; sed -n '100,109p' src/core/evidence.ts; grep serializeReport tests/unit/repro-r10*|head -1; tail -6 /tmp/r11{test,u}; grep -nE 'exact|AA-0' tests/unit/*fixture*|head" in /home/hatch/workspace/p048-establishment-r11
1484|  succeeded in 402ms:
1485|   // SUSPECTED or below, so the downgrade is recorded as evidence and
1486|   // missing input). Computed before the currency gate and the
1487|   // record-existence evidence: fix-4 K-02 five-tier wording needs
1488|   // the dropped action rows, and fix-9 F-01 puts certain
1489|   // currency-conflict price drops inside the gate set.
1490|   const dropped = affectingDroppedRows(
1491|     current.symbol, pre, post,
1492|     {
1493|       prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
1494|       nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
1495|     },
1496|     droppedPrices, droppedActions,
1497|   );
1498|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1499|   const gateRows = [...pre, ...interior, ...post];
1500|   const currencyEvidence = unprovenWindowCurrencyEvidence(
1501|     gateRows, 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
1502|     droppedCurrencyConflictRows(dropped),
1503|   );
1504|   const priceCurrencyBasisProven = currencyEvidence === undefined;
1505|   const commonCurrencyBasisAssumed = priceCurrencyBasisProven
1506|     && gateRows.every((row) => row.currency === undefined);
1507|   const windowCandidate = selectSplitCandidate(priceRatio);
1508|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
1509|     return undefined;
1510|   }
1511|   // The anchoring jump itself must sit closer to the candidate than to no
1512|   // jump. For a merged cluster the relevant jump is the combined overnight
1513|   // move (product of the single-day ratios): one leg of a two-day move can
1514|   // sit marginally closer to no-jump while the combined move is split-like.
1515|   const combinedJump = cluster.reduce(
1516|     (product, anchor) => product.mul(anchor.singleDayRatio),
1517|     new Decimal(1),
1518|   );
1519|   if (
1520|     logResidual(combinedJump, windowCandidate.factor.ratio)
1521|       .gt(logResidual(combinedJump, new Decimal(1)))
1522|   ) {
1523|     return undefined;
1524|   }
1525| 
1526|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1527|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1528|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1529|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1530|     : undefined;
1531|   const volumeSupport = priceCurrencyBasisProven
1532|     ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
1533|     : 'UNPROVEN_PRICE_CURRENCY';
1534| 
1535|   const preRowRefs = pre.map(rowRef);
1536|   const postRowRefs = post.map(rowRef);
1537|   const windowRefs = [...preRowRefs, ...postRowRefs];
1538| 
1539|   const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
1540|     formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
1541|     observed: decimalToString(priceRatio),
1542|     expected: decimalToString(windowCandidate.factor.ratio),
1543|     rowRefs: windowRefs,
1544|     explanation:
1545|       'The window-median price ratio is within tolerance of the candidate split ratio; '
1546|       + 'a price ratio alone can never confirm a split.',
1547|   }] : [];
1548|   if (priceCurrencyBasisProven && cluster.length > 1) {
1549|   return (
1550|     `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
1551|     + `${eventDate}${observed}; `
1552|     + (hypothesis.priceCurrencyBasisProven
1553|       ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
1554|         + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
1555|       : UNPROVEN_SPLIT_CURRENCY_TEXT)
1556|   );
1557| }
1558| 
1559| import { serializeReport } from '../../src/io/export';
1560| tail: option used in invalid context -- 6
1561| 59:// exactly the same 1000 cases.
1562| 
1563|  succeeded in 38922ms:
1564| fixtures 0
1565| tests 0
1566| 
1567| exec
1568| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; f=evidence/review/r11.test.ts
1569| sed -n '1,98p;166p' tests/unit/fix10-regressions.test.ts >"'$f
1570| tail -4 $f; tail -6 /tmp/r11u; tail -6 /tmp/r11test
1571| echo "export default {test:{include:['"'evidence/review/r11.test.ts','tests/unit/repro-r10-coordinator.test.ts']}}\" > evidence/review/vitest.r11.config.ts
1572| cat >>"'$f <<'"'EOF'
1573| import { serializeReport } from '../../src/io/export'
1574| const day=(n:number)=>'2026-03-'+String(n).padStart(2,'0')
1575| const series=(values:number[])=>values.map((v,i)=>({...price(day(i+7),100,i+2),close:new Decimal(v),currency:undefined}))
1576| const rows=[7,8,9,11,12,13,14].map((n,i)=>price(day(n),n<10?100:n===11?50:25,i+2))
1577| function audit(actions:CorporateAction[],drops:DroppedRow[]){
1578|  return runAudit({prices:rows,actions,droppedPrices:drops,intraday:[],manifest:[]},CONFIG,[],{createdAt:'2026-01-01T00:00:00Z'})
1579| }
1580| const mixed=[droppedPrice,{...droppedPrice,row:20,reliableSymbol:false,symbol:undefined},{...droppedPrice,row:21,reliableDate:false,date:undefined}]
1581| it('zero pre evidence agrees',()=>{
1582|  const f=finding(coreReport(series([0,0,100,50,50,50]),[{...splitRecord,splitNum:2n}]),'SPLIT')
1583|  expect(f.status).toBe('INDETERMINATE')
1584|  expect(f.hypothesis).toContain('window-median close ratio is 0')
1585|  expect(f.missingEvidence.join(' ')).not.toContain('prevents computing the price ratio')
1586| })
1587| it('recorded gap avoids single-day claim',()=>{
1588|  const f=finding(audit([splitRecord],mixed),'SPLIT')
1589|  expect(f.hypothesis).toContain('may fall')
1590|  expect(f.hypothesis).not.toContain('single-day ratio')
1591| })
1592| it('mixed merged gap explains possible too',()=>{
1593|  const f=finding(audit([],mixed),'SPLIT',day(11))
1594|  const e=f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))"'!
1595|  expect(e.rowRefs.map(r=>r.row)).toEqual(expect.arrayContaining([20,21]))
1596|  expect(e.explanation).toContain('"'may fall')
1597| })
1598| it('mixed gap deterministic',()=>{
1599|  for(const a of [[],[splitRecord]])expect(serializeReport(audit(a,mixed))).toBe(serializeReport(audit(a,mixed)))
1600| })
1601| it('before and action excluded',()=>{
1602|  const e=actionRecord(checkSplitEvent(rows,splitRecord,CONFIG,[{...droppedPrice,date:day(8)}],[{...droppedPrice,role:'actions',file:ACTION_FILE}]))
1603|  expect(e.rowRefs).toHaveLength(1)
1604| })
1605| const endpoints=[price(day(9),100,2,98),price(day(13),100,3)]
1606| const cash=(n:number,r:number,d=10)=>action('cash_dividend',n,r,day(d))
1607| it('middle unknown',()=>{
1608|  const report=coreReport(endpoints,[cash(1,2),action('unknown_cash_distribution',1,3,day(11)),cash(1,4,12)])
1609|  for(const n of [10,11,12]){
1610|  const f=finding(report,'DISTRIBUTION',day(n))
1611|  expect(f.missingEvidence).not.toContain(COMPLETE)
1612|  expect(f.status).toBe('INDETERMINATE')
1613|  if(n"'!==11)expect(f.missingEvidence.join('"' ')).toContain(day(11)+' (actions:actions.csv:3)')
1614|  }
1615| })
1616| it('ordinary excludes zero',()=>{
1617|  const f=finding(coreReport(endpoints,[cash(2,2),{...cash(1,3),currency:'USD'},{...cash(0,4),currency:'GBP'}]),'DISTRIBUTION')
1618|  expect(f.missingEvidence.join(' ')).not.toContain('GBP')
1619|  expect(f.hypothesis).not.toContain('GBP')
1620| })
1621| it('undeclared zeros listed',()=>{
1622|  const f=finding(coreReport(endpoints,[cash(2,2),...[3,0,1].map((v,i)=>({...cash(v,i+3),currency:undefined}))]),'DISTRIBUTION')
1623|  expect(JSON.stringify(f)).toContain('EUR 2 + undeclared 3 + undeclared 0 + undeclared 1')
1624| })
1625| it('zero previous close suppresses joint',()=>{
1626|  const f=finding(coreReport([{...endpoints[0],close:new Decimal(0)},endpoints[1]],[cash(2,2),cash(1,3,11)]),'DISTRIBUTION')
1627|  expect(JSON.stringify(f)).not.toContain('INTERVAL_JOINT')
1628| })
1629| it('D without multiplier and endpoint scope',()=>{
1630|  const f=finding(coreReport([{...price(day(8),100,5),currency:'GBP'},...endpoints],[cash(2,2),{...cash(1,3,11),currency:'USD'}]),'DISTRIBUTION')
1631|  const e=f.supportingEvidence.find(e=>e.formulaId==='DIST.INTERVAL_JOINT')"'!
1632|  expect(e.observed).toContain('"'D=2, multiplier=unknown')
1633|  expect(e.explanation).not.toContain('GBP')
1634| })
1635| EOF
1636| node_modules/.bin/vitest run --config evidence/review/vitest.r11.config.ts >/tmp/r11p 2>&1; echo "'$?; head -36 /tmp/r11p' in /home/hatch/workspace/p048-establishment-r11
1637|  succeeded in 2122ms:
1638|   return evidence!;
1639| }
1640| 
1641| const distributionPrices = [price('2026-03-09', 100, 2, 98), price('2026-03-13', 100, 3)];
1642|    Start at  09:13:23
1643|    Duration  33.09s (tests 81%, import 14%, transform 3%, worker 2%)
1644| 
1645|     Isolate  52 workers spawned · ~733ms startup each (spawn + environment, per file)
1646|              at least ~11.97s faster with isolate: false — reuses workers across files instead of one per file
1647| 
1648|    Start at  09:12:58
1649|    Duration  34.43s (tests 68%, import 16%, transform 13%, worker 3%)
1650| 
1651|     Isolate  52 workers spawned · ~818ms startup each (spawn + environment, per file)
1652|              at least ~13.35s faster with isolate: false — reuses workers across files instead of one per file
1653| 
1654| 1
1655| 
1656|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r11
1657| 
1658|  ❯ evidence/review/r11.test.ts (10 tests | 4 failed) 206ms
1659|    × zero pre evidence agrees 19ms
1660|    × recorded gap avoids single-day claim 62ms
1661|    × mixed merged gap explains possible too 14ms
1662|    × ordinary excludes zero 3ms
1663| 
1664| ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯
1665| 
1666|  FAIL  evidence/review/r11.test.ts > zero pre evidence agrees
1667| AssertionError: expected 'A zero pre-split median close prevent…' not to contain 'prevents computing the price ratio'
1668| 
1669| Expected: "prevents computing the price ratio"
1670| Received: "A zero pre-split median close prevents computing the price ratio."
1671| 
1672|  ❯ evidence/review/r11.test.ts:112:42
1673|     110|  expect(f.status).toBe('INDETERMINATE')
1674|     111|  expect(f.hypothesis).toContain('window-median close ratio is 0')
1675|     112|  expect(f.missingEvidence.join(' ')).not.toContain('prevents computing…
1676|        |                                          ^
1677|     113| })
1678|     114| it('recorded gap avoids single-day claim',()=>{
1679| 
1680| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯
1681| 
1682|  FAIL  evidence/review/r11.test.ts > recorded gap avoids single-day claim
1683| AssertionError: expected 'X declares a 4:1 split ex-date 2026-0…' not to contain 'single-day ratio'
1684| 
1685| Expected: "single-day ratio"
1686| Received: "X declares a 4:1 split ex-date 2026-03-10, first observed in the surviving price rows on trading day 2026-03-11; dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row, and dropped price data with unknown attribution (prices:prices.csv:20, prices:prices.csv:21) may fall between the ex-date and that row; the window-median close ratio is 2 (single-day ratio 2)."
1687| 
1688|  ❯ evidence/review/r11.test.ts:117:27
1689|     115|  const f=finding(audit([splitRecord],mixed),'SPLIT')
1690|     116|  expect(f.hypothesis).toContain('may fall')
1691| 
1692| exec
1693| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; grep -E 'Received:|Tests  ' /tmp/r11p; grep -E 'Tests  |Test Files' /tmp/r11{test,u}; sed -n '690,704p;915,944p' src/core/distribution-audit.ts; sed -n '282,323p;334,345p;502,515p' src/core/split-audit.ts; grep -nE 'exact|expectedStatus' tests/unit/*test.ts|grep -Ei 'fixture|oracle|audit'|head; grep -n 'commonCurrency' src/core/audit.ts; git status --short" in /home/hatch/workspace/p048-establishment-r11
1694|  succeeded in 0ms:
1695| Received: "A zero pre-split median close prevents computing the price ratio."
1696| Received: "X declares a 4:1 split ex-date 2026-03-10, first observed in the surviving price rows on trading day 2026-03-11; dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row, and dropped price data with unknown attribution (prices:prices.csv:20, prices:prices.csv:21) may fall between the ex-date and that row; the window-median close ratio is 2 (single-day ratio 2)."
1697| Received: "Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
1698| Received: "X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary not computable (conflicting currencies: actions:actions.csv:2 (EUR), actions:actions.csv:3 (USD), actions:actions.csv:4 (GBP)), capital gain 0)."
1699|       Tests  4 failed | 21 passed (25)
1700| /tmp/r11test: Test Files  4 failed | 48 passed (52)
1701| /tmp/r11test:      Tests  23 failed | 571 passed (594)
1702| /tmp/r11u: Test Files  52 passed (52)
1703| /tmp/r11u:      Tests  594 passed (594)
1704|   }
1705|   const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
1706|   const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
1707|     !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
1708|   const commonCurrencyBasisAssumed = universeUndeclared && (
1709|     interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
1710|     || provenNegativeDates.length > 0
1711|     || [cashCoverage, capGainCoverage, rocCoverage, unknownCoverage].some(
1712|       ({ basis, amountRows }) => basis.comparable && amountRows.length >= 2,
1713|     )
1714|     || (includesCapitalGains && ordinaryComputable
1715|       && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
1716|     || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
1717|   );
1718|   const outcome = distributionConclusion(
1719|       unknownEventAmounts
1720|         ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
1721|         : 'The joint comparison cannot be completed.',
1722|     ];
1723|     if (!unknownEventAmounts && missingAmount) {
1724|       jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
1725|         ? 'Other distribution amounts are unknown.'
1726|         : 'Dropped distribution records leave the interval incomplete.');
1727|     }
1728|     if (conflictingRows !== undefined) {
1729|       jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
1730|       jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
1731|     } else if (!priceComparisonProven) {
1732|       jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
1733|     }
1734|     if (provenNegativeDates.length > 0) {
1735|       const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
1736|       jointLimitations.push(
1737|         `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
1738|         + 'because the records contradict the declared semantics.',
1739|       );
1740|     }
1741|     if (mDistribution === undefined) {
1742|       jointLimitations.push('The observed distribution multiplier is unavailable.');
1743|     }
1744|     supportingEvidence.push({
1745|       formulaId: 'DIST.INTERVAL_JOINT',
1746|       observed: perEvent.join('; '),
1747|       rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
1748|       explanation:
1749|  * unreliable type (N-14 — possibly splits; the window-coverage test
1750|  * includes the same-exDate case). Reliably-known cash rows cannot
1751|  * affect a split factor and are excluded. Scoping uses reliable
1752|  * fields only: a reliable symbol different from the check's excludes
1753|  * the row, a reliable date outside the window excludes it, and an
1754|  * unreliable field is treated as unknown (the row may belong to the
1755|  * window). Each result records whether attribution to this window is
1756|  * certain, for evidence wording (fix-3 ruling 5).
1757|  */
1758| function affectingDroppedRows(
1759|   symbol: string,
1760|   pre: readonly PriceRow[],
1761|   post: readonly PriceRow[],
1762|   bounds: WindowBounds,
1763|   droppedPrices: readonly DroppedRow[],
1764|   droppedActions: readonly DroppedRow[],
1765| ): AffectingDroppedRow[] {
1766|   const affecting: AffectingDroppedRow[] = [];
1767|   for (const entry of droppedPrices) {
1768|     if (droppedSymbolExcluded(entry, symbol)) continue;
1769|     const inScope = entry.reliableDate && entry.date !== undefined
1770|       ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
1771|       : undefined;
1772|     if (inScope === false) continue;
1773|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1774|   }
1775|   for (const entry of droppedActions) {
1776|     // Reliably-known cash rows cannot affect a split factor; split
1777|     // records and rows whose type is unrecognized or unreliable
1778|     // (possibly splits) can.
1779|     if (entry.reliableActionType && entry.actionType !== undefined
1780|       && CASH_ACTION_TYPES.has(entry.actionType)) continue;
1781|     if (droppedSymbolExcluded(entry, symbol)) continue;
1782|     const inScope = entry.reliableDate && entry.exDate !== undefined
1783|       ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
1784|       : undefined;
1785|     if (inScope === false) continue;
1786|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1787|   }
1788|   return affecting;
1789| }
1790| 
1791|     if (entry.role !== 'prices') continue;
1792|     const date = entry.date;
1793|     const identity = droppedRowIdentity(entry);
1794|     if (!entry.reliableDate) {
1795|       possible.push({ entry, identity, certain: false });
1796|     } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
1797|       if (certain) definite.push({ entry, date, identity, certain: true });
1798|       else possible.push({ entry, identity, certain: false });
1799|     }
1800|   }
1801|   return { definite, possible };
1802| }
1803|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1804|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1805|   const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
1806|   const price = priceCurrencyBasisProven
1807|     ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
1808|     : { basis: config.priceBasis };
1809|   const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
1810|     && windowRows.every((row) => row.currency === undefined);
1811|   const volume = checkSide(
1812|     config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
1813|   );
1814| 
1815|   let expectedPostClose: Decimal | undefined;
1816|   if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
1817| tests/unit/audit.test.ts:28:  expectedStatus: string;
1818| tests/unit/audit.test.ts:32:    expectedStatus: string;
1819| tests/unit/audit.test.ts:63:    expectedStatus: fixture.expectedStatus,
1820| tests/unit/audit.test.ts:72:// R-19: exact expected finding multisets (category:status), hand-checked
1821| tests/unit/audit.test.ts:87:  it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
1822| tests/unit/audit.test.ts:88:    const { expectedStatus } = await loadAuditFixture(id);
1823| tests/unit/audit.test.ts:118:    expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
1824| tests/unit/audit.test.ts:160:  it('a recorded split with no price jump yields exactly one CONFIRMED split finding', async () => {
1825| tests/unit/oracle-parity.test.ts:25:  it('ships exactly the eight frozen fixtures with hand-written expectations', () => {
1826| tests/unit/oracle-parity.test.ts:32:        expectedStatus: string;
1827| 216:  if (splitHypotheses.some((check) => check.commonCurrencyBasisAssumed)
1828| 217:    || splitChecks.some((check) => check.commonCurrencyBasisAssumed)
1829| 218:    || distributionChecks.some((check) => check.commonCurrencyBasisAssumed)) {
1830| ?? evidence/review/astra_output_round11.txt
1831| ?? evidence/review/astra_prompt_round11.md
1832| ?? evidence/review/r11.test.ts
1833| ?? evidence/review/vitest.r11.config.ts
1834| 
1835| exec
1836| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; grep -n 'expectedPostClose\\|preMedianClose' src/core/{split-audit,evidence}.ts; sed -n '72,86p' tests/unit/audit.test.ts; sed -n '100,120p' src/core/evidence.ts; grep -n 'checkSplitEvent(' -A8 src/core/split-audit.ts; grep -n '§8.2' 05_code_review/REVIEW_REPORT_R*.md|cut -c1-145|head" in /home/hatch/workspace/p048-establishment-r11
1837|  succeeded in 0ms:
1838| src/core/split-audit.ts:106:  preMedianClose?: Decimal;
1839| src/core/split-audit.ts:114:  expectedPostClose?: Decimal;
1840| src/core/split-audit.ts:500:  const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
1841| src/core/split-audit.ts:504:  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
1842| src/core/split-audit.ts:508:  const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
1843| src/core/split-audit.ts:514:  let expectedPostClose: Decimal | undefined;
1844| src/core/split-audit.ts:515:  if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
1845| src/core/split-audit.ts:516:  if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
1846| src/core/split-audit.ts:600:  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
1847| src/core/split-audit.ts:613:    preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
1848| src/core/split-audit.ts:614:    price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
1849| src/core/split-audit.ts:858:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
1850| src/core/split-audit.ts:860:  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1851| src/core/split-audit.ts:861:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1852| src/core/split-audit.ts:972:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
1853| src/core/split-audit.ts:974:  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1854| src/core/split-audit.ts:975:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1855| src/core/evidence.ts:118:  const expected = check.expectedPostClose !== undefined
1856| src/core/evidence.ts:119:    ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
1857| // R-19: exact expected finding multisets (category:status), hand-checked
1858| // against each fixture's derivation. A weaker "expected status present"
1859| // assertion let an extra erroneous CONFIRMED finding pass unnoticed.
1860| const EXPECTED_FINDING_MULTISETS: Record<string, string[]> = {
1861|   'AA-01': ['SPLIT:CONSISTENT'],
1862|   'AA-02': ['SPLIT:CONSISTENT'],
1863|   'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
1864|   'AA-04': ['DISTRIBUTION:CONSISTENT'],
1865|   'AA-05': ['DISTRIBUTION:INDETERMINATE'],
1866|   'AA-06': ['DISTRIBUTION:INDETERMINATE'],
1867|   'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
1868|   'AA-08': ['SESSION:INDETERMINATE'],
1869| };
1870| 
1871| describe('runAudit fixture end-to-end (T009)', () => {
1872|   return (
1873|     `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
1874|     + `${eventDate}${observed}; `
1875|     + (hypothesis.priceCurrencyBasisProven
1876|       ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
1877|         + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
1878|       : UNPROVEN_SPLIT_CURRENCY_TEXT)
1879|   );
1880| }
1881| 
1882| function splitCheckHypothesisText(check: SplitEventCheck): string {
1883|   const { factor } = check;
1884|   const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
1885|   if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
1886| 
1887|   const observed = check.price.observedRatio !== undefined
1888|     ? decimalToString(check.price.observedRatio)
1889|     : 'unavailable';
1890|   const expected = check.expectedPostClose !== undefined
1891|     ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
1892|     : '';
1893| 622:export function checkSplitEvent(
1894| 623-  prices: readonly PriceRow[], action: CorporateAction, config: AuditConfig,
1895| 624-  droppedPrices: readonly DroppedRow[] = [],
1896| 625-  droppedActions: readonly DroppedRow[] = [],
1897| 626-): SplitEventCheck {
1898| 627-  if (!isValidSplitAction(action)) throw new RangeError('The action must declare a valid stock or reverse split ratio.');
1899| 628-  const window = priceWindows(prices.filter((row) => row.symbol === action.symbol), action.exDate);
1900| 629-  return checkSplitWindow(
1901| 630-    window, action, config,
1902| 
1903| codex
1904| All 594 unit tests passed, including the 15 migrated cases. The new probes exposed additional wording and attribution issues. I’ll check two more cases before giving the freeze verdict, including whether a split with only pre-event prices discloses its currency assumption.
1905| exec
1906| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; f=evidence/review/r11.test.ts
1907| sed -i 's/n===11?50:25,i+2/n===11?50:25,n-5/;s/role:\\x27actions\\x27,file:ACTION_FILE/role:\\x27actions\\x27,file:ACTION_FILE,exDate:EVENT_DATE/' "'$f
1908| cat >>$f <<'"'EOF'
1909| it('pre-only expected median discloses basis',()=>{
1910|  const report=coreReport(series([80,100,120]),[splitRecord])
1911|  const f=finding(report,'SPLIT')
1912|  expect(f.status).toBe('INDETERMINATE')
1913|  expect(f.hypothesis).toContain('expected post-split median close 25')
1914|  expect([...report.limitations,...f.missingEvidence].join(' ')).toContain('common currency basis')
1915| })
1916| it('combined move is not dated to first leg',()=>{
1917|  const f=finding(audit([],[]),'SPLIT',day(11))
1918|  expect(f.supportingEvidence.filter(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')).map(e=>e.observed)).toEqual(['2','2'])
1919|  expect(f.hypothesis).not.toContain('ratio of 4 on 2026-03-11')
1920| })
1921| EOF
1922| node_modules/.bin/vitest run --config evidence/review/vitest.r11.config.ts >/tmp/r11p 2>&1; echo "'$?; grep -E '"'Received:|Tests  | × ' /tmp/r11p; nl -ba src/core/evidence.ts|sed -n '118,123p;162,170p'; grep -n 'it(' "'$f|tail -12; grep -n '"'complete\\|Completeness' src/core/distribution-audit.ts|tail -6" in /home/hatch/workspace/p048-establishment-r11
1923|  succeeded in 1273ms:
1924| 1
1925|    × zero pre evidence agrees 55ms
1926|    × recorded gap avoids single-day claim 22ms
1927|    × mixed merged gap explains possible too 9ms
1928|    × ordinary excludes zero 3ms
1929|    × pre-only expected median discloses basis 8ms
1930|    × combined move is not dated to first leg 62ms
1931| Received: "A zero pre-split median close prevents computing the price ratio."
1932| Received: "X declares a 4:1 split ex-date 2026-03-10, first observed in the surviving price rows on trading day 2026-03-11; dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row, and dropped price data with unknown attribution (prices:prices.csv:20, prices:prices.csv:21) may fall between the ex-date and that row; the window-median close ratio is 2 (single-day ratio 2)."
1933| Received: "Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
1934| Received: "X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary not computable (conflicting currencies: actions:actions.csv:2 (EUR), actions:actions.csv:3 (USD), actions:actions.csv:4 (GBP)), capital gain 0)."
1935| Received: "Session labels are taken as given in the input and are never inferred. Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split. Distribution multiplier matching uses a fixed 0.1% relative tolerance. Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified. No external data is fetched; the audit uses only the supplied files. Raw input data is not modified; the report only describes the supplied rows. The price window needs rows both before and on or after the ex-date."
1936| Received: "X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 4) with no split action record."
1937|       Tests  6 failed | 21 passed (27)
1938|    118	  const expected = check.expectedPostClose !== undefined
1939|    119	    ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
1940|    120	    : '';
1941|    121	  return declaration + `the window-median close ratio is ${observed}${expected}.`;
1942|    122	}
1943|    123	
1944|    162	    return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
1945|    163	      + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
1946|    164	  }
1947|    165	  return (
1948|    166	    `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
1949|    167	    + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
1950|    168	    + recordNote + observedNote
1951|    169	  );
1952|    170	}
1953| 120: const f=finding(audit([],mixed),'SPLIT',day(11))
1954| 125:it('mixed gap deterministic',()=>{
1955| 126: for(const a of [[],[splitRecord]])expect(serializeReport(audit(a,mixed))).toBe(serializeReport(audit(a,mixed)))
1956| 128:it('before and action excluded',()=>{
1957| 134:it('middle unknown',()=>{
1958| 143:it('ordinary excludes zero',()=>{
1959| 148:it('undeclared zeros listed',()=>{
1960| 152:it('zero previous close suppresses joint',()=>{
1961| 156:it('D without multiplier and endpoint scope',()=>{
1962| 162:it('pre-only expected median discloses basis',()=>{
1963| 169:it('combined move is not dated to first leg',()=>{
1964| 170: const f=finding(audit([],[]),'SPLIT',day(11))
1965| 1012:        + 'across the observation interval is unknown and the interval comparison cannot be completed.',
1966| 1034:        + 'factors rest on incomplete input.',
1967| 1140:      + 'the interval input is incomplete.',
1968| 1209:      + 'shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.',
1969| 1213:    missingEvidence.push(distributionCompletenessText(commonCurrencyBasisAssumed));
1970| 1372:  // interval input is incomplete.
1971| 
1972| exec
1973| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; git show 116c193:src/core/split-audit.ts|grep -nE 'function splitConclusion|return .SUSPECTED|commonCurrencyBasisAssumed = price.observed'; git show 116c193:src/core/decimal.ts|grep -n 'denominator.isZero'; git show 116c193:src/core/audit.ts|grep -n commonCurrency; nl -ba src/core/split-audit.ts|sed -n '1018,1045p'; sed -n '84,87p' tests/privacy/perf.spec.ts; grep -n 'it.each\\|as const)(' tests/unit/fix10*; grep -n 'E-06\\|INDETERMINATE 正确' 05_code_review/REVIEW_REPORT_R10.md|tail -3" in /home/hatch/workspace/p048-establishment-r11
1974|  succeeded in 17ms:
1975| 253:  if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
1976| 383:function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
1977| 392:    return 'SUSPECTED_ANOMALY';
1978| 397:  if (volume.supported === false) return 'SUSPECTED_ANOMALY';
1979| 462:  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
1980| 50:  return denominator.isZero() ? undefined : numerator.div(denominator);
1981| 216:  if (splitHypotheses.some((check) => check.commonCurrencyBasisAssumed)
1982| 217:    || splitChecks.some((check) => check.commonCurrencyBasisAssumed)
1983| 218:    || distributionChecks.some((check) => check.commonCurrencyBasisAssumed)) {
1984|   1018	  }] : [];
1985|   1019	  if (priceCurrencyBasisProven && cluster.length > 1) {
1986|   1020	    for (const anchor of cluster) {
1987|   1021	      const previousRow = rows[anchor.index - 1]!;
1988|   1022	      const anchorRow = rows[anchor.index]!;
1989|   1023	      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
1990|   1024	      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
1991|   1025	      const ratioInto = `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`;
1992|   1026	      let explanation = `Single-day close ratio into ${anchorRow.date}; adjacent ${mergeNote}`;
1993|   1027	      if (definite.length > 0) {
1994|   1028	        explanation = `${ratioInto}, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
1995|   1029	          + `(${definite.map(({ identity }) => identity).join(', ')}); adjacent ${mergeNote}`;
1996|   1030	      } else if (possible.length > 0) {
1997|   1031	        explanation = `${ratioInto}; dropped price data with unknown attribution `
1998|   1032	          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap. `
1999|   1033	          + `Adjacent ${mergeNote}`;
2000|   1034	      }
2001|   1035	      supportingEvidence.push({
2002|   1036	        formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
2003|   1037	        observed: decimalToString(anchor.singleDayRatio),
2004|   1038	        rowRefs: [
2005|   1039	          rowRef(previousRow), rowRef(anchorRow),
2006|   1040	          ...[...definite, ...possible].map(({ entry }) => ({ file: entry.file, row: entry.row })),
2007|   1041	        ],
2008|   1042	        explanation,
2009|   1043	      });
2010|   1044	    }
2011|   1045	  }
2012|   const attempts: number[] = [];
2013|   for (let i = 0; i < 3; i += 1) {
2014|     const elapsed = await timedAttempt(page, files, expectation);
2015|     attempts.push(elapsed);
2016| 100:  it.each([
2017| 219:  it.each([
2018| 223:  ] as const)('reports joint amounts and reliance under $semantics ($completeAmount)', ({ semantics, completeAmount }) => {
2019| 281:  it.each([
2020| 286:  ] as const)('presents $breakdown', ({ components, breakdown }) => {
2021| 300:  it.each([
2022| 304:  ] as const)('withholds the price check for a zero $zeroSide median ($currency)', ({ zeroSide, currency, closes }) => {
2023| 147:3. **措辞精度（E-06、E-07，P3）**：披露标志以中位数呈现为准；single-day 比值跨间隙时限定措辞。
2024| 158:| `evidence/review/repro-r10-coordinator.test.ts` | 协调员复现与对照（E-01a/b、E-02、E-03、E-03b、E-04、X-01=E-05、X-02=E-06、X-03=E-07、C1–C6） |
2025| 163:未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 E-01–E-04 经协调员读码 + 复现独立成立，E-05–E-07 为协调员独立发现；Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R9 报告与历史章节引用）；E-06 可达性限核心 API（Worker 经 validate 删行）；E-01 的坏数值变体为协调员扩围（Astra 触发为冲突变体，同一文本同根因）；协调员单测运行与 Astra 调用时段重叠，554/554 全过无负载 flake，e2e 在 Astra 结束后空闲运行首跑全过。
2026| 
2027| codex
2028| # ActionAudit T013 — Round 11 targeted re-review
2029| 
2030| **Overall verdict: NO-GO for T014 release freeze.**
2031| 
2032| Reviewed commit `5a38b75` on `p048-r11`, including the fix-10 changes and the historical implementation at `116c193`.
2033| 
2034| | Result | Count |
2035| |---|---:|
2036| | FIXED | 6 |
2037| | PARTIALLY_FIXED | 3 |
2038| | NOT_FIXED | 0 |
2039| | New P0 | 0 |
2040| | New P1 | **2** |
2041| | New P2 | 2 |
2042| | New P3 | 2 |
2043| 
2044| The existing 594 unit tests pass. Six additional behavioral probes expose remaining evidence defects, including two release blockers. I found no strengthened conclusion or incorrect `CONFIRMED_INCONSISTENCY` in the targeted review.
2045| 
2046| Product source remains unchanged. I created only the local review probes and their Vitest configuration.
2047| 
2048| ## 1. Per-item verdicts
2049| 
2050| Code references below are relative to `src/core/`. The regression test abbreviations refer to these files.
2051| 
2052| - **R10** — `tests/unit/repro-r10-coordinator.test.ts`
2053| - **F10** — `tests/unit/fix10-regressions.test.ts`
2054| - **R11** — `evidence/review/r11.test.ts`
2055| 
2056| | ID | Verdict | Code evidence | Regression test location |
2057| |---|---|---|---|
2058| | E-01 | **FIXED** | `split-audit.ts:324–367,518–540,873–884`; `evidence.ts:92–102` | R10:87 `E-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop`; R10:100 `E-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop`; F10:147 `names definite and possible price drops together and excludes reliably out-of-gap rows` |
2059| | E-02 | **FIXED** | `distribution-audit.ts:558,583,614,1205–1213` | R10:110 `E-02 a joint finding names the sibling unknown category instead of claiming completeness`; F10:200 `keeps complete inputs and names a sibling proven-negative contradiction in joint evidence` |
2060| | E-03 | **FIXED** | `distribution-audit.ts:692–703,901–909`; `audit.ts:216–223` | R10:122 `E-03 a displayed joint per-event multiplier discloses the common-basis assumption`; R10:135 `E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption`; F10:223 `reports joint amounts and reliance under $semantics ($completeAmount)` |
2061| | E-04 | **PARTIALLY_FIXED** | `distribution-audit.ts:154–162,180–183,510–519,604–610,924–926,1143–1146` | R10:150 `E-04 a declared currency conflict identifies the conflicting rows`; F10:259 `lists only ordinary component rows in the ordinary reason and lists all participants in the joint evidence`; failing R11:143 `ordinary excludes zero` |
2062| | E-05 | **FIXED** | `distribution-audit.ts:185–197,527–533,588–597` | R10:162 `X-01 two undeclared cash rows are not summed into a proven undeclared subtotal`; F10:286 `presents $breakdown` |
2063| | E-06 | **FIXED** | `split-audit.ts:500–515,600–606,858–862`; `audit.ts:216–223` | R10:177 `X-02 a zero pre-split median still discloses common-basis reliance (core API)`; F10:304 `withholds the price check for a zero $zeroSide median ($currency)` |
2064| | E-07 | **FIXED** | `split-audit.ts:950–968,1019–1043`; `evidence.ts:150–160` | R10:200 `X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day`; F10:345 `names the bad-numeric drop in both the first ratio and the hypothesis`; F10:360 `qualifies the ratio and hypothesis when a dropped price row has no reliable date` |
2065| | F-04 | **PARTIALLY_FIXED** | `distribution-audit.ts:692–703`; `split-audit.ts:508–515`; `evidence.ts:118–121`; `audit.ts:216–223` | R10:281 `C5 an all-undeclared CONSISTENT distribution discloses the assumption and qualifies completeness`; F10:223 joint-amount suite; failing R11:162 `pre-only expected median discloses basis` |
2066| | K-03 | **PARTIALLY_FIXED** | `split-audit.ts:504–509,600,858–862,1019–1043`; `evidence.ts:103–105,165–168` | R10:110 joint-completeness regression; F10:304 zero-median suite; failing R11:108 `zero pre evidence agrees` and R11:169 `combined move is not dated to first leg` |
2067| 
2068| ### Verdict boundaries
2069| 
2070| - E-06 satisfies the original disclosure requirement. The newly introduced contradiction concerning computability is separately recorded as D-01 under K-03.
2071| - E-07 satisfies the original merged-anchor requirement to avoid calling a gap-spanning observation a single-day ratio. The recorded-hypothesis channel and mixed-gap explanation have separate findings.
2072| - E-04 remains partial because the conflict attribution itself includes a demonstrably nonparticipating row.
2073| - F-04 remains partial because the disclosure requirement covers every presented computation that depends on the assumption, including a pre-window-only expected price.
2074| 
2075| ## 2. E-06 special-review ruling
2076| 
2077| ### (a) Zero pre-median handling — accept the conservative conclusion change, with a qualification
2078| 
2079| The current implementation contains the following logic.
2080| 
2081| | Operation | Evidence | Result |
2082| |---|---|---|
2083| | Calculate pre/post close medians | `split-audit.ts:500–501` | A zero median is retained as a numeric median. |
2084| | Prepare the price-check numerator | `split-audit.ts:504–506` | A zero pre-median becomes unavailable to `checkSide`. |
2085| | Divide numerator by denominator | `decimal.ts:49–50` | Only a zero denominator prevents arithmetic division. |
2086| | Determine split conclusion | `split-audit.ts:428–444` | Undefined price support returns `INDETERMINATE`. |
2087| | Calculate volume ratio | `split-audit.ts:510–512,606` | Zero pre-volume median prevents division. |
2088| | Explain unavailable price checks | `split-audit.ts:600–601` | Both zero pre- and post-price medians receive missing-evidence sentences. |
2089| 
2090| There is an important mathematical distinction. With a pre-median of zero and post-median of 50, the arithmetic ratio is defined as `0 / 50 = 0`. A zero post-median or zero pre-volume median instead creates a zero denominator.
2091| 
2092| I accept treating a zero price median as **unusable for split-factor inference**. This is a defensible validity rule for a multiplicative price comparison and produces the conservative result.
2093| 
2094| I do not accept describing the underlying arithmetic as impossible while simultaneously presenting its result.
2095| 
2096| The cited PROJECT_BOOK §8.2 window-median definition supports reviewing the pre/post calculation. The specification itself is absent from this worktree, so I cannot independently establish whether it expressly requires rejecting a zero numerator. The conservative conclusion change should therefore be understood as an implementation validity decision.
2097| 
2098| **Conclusion direction verified.** Removing the observed ratio prevents entry into the supported or refuted price branches. The resulting price support is undefined and `splitConclusion` returns `INDETERMINATE`. No strengthened conclusion follows from this change.
2099| 
2100| ### (b) FIX10's correction of the R10 premise — accurate
2101| 
2102| Historical source at `116c193` establishes the behavior.
2103| 
2104| | Historical evidence | Implication |
2105| |---|---|
2106| | `src/core/split-audit.ts:459–460` | The unmodified pre-median was passed to `checkSide`. |
2107| | `src/core/split-audit.ts:201–208` | A defined numerator of zero was accepted and its ratio evaluated. |
2108| | `src/core/decimal.ts:49–50` | The calculation rejected only zero denominators. |
2109| | `src/core/split-audit.ts:383–392` | Unsupported price evidence without a matching concrete alternative returned `SUSPECTED_ANOMALY`. |
2110| | `src/core/split-audit.ts:462–463` | The disclosure predicate was true for a defined zero ratio with entirely undeclared currencies. |
2111| | `src/core/audit.ts:216–223` | The assumption was propagated into report limitations. |
2112| 
2113| The original repro at `tests/unit/repro-r10-coordinator.test.ts:177–198` supplies `[0, 0, 100]` before the split and `[50, 50, 50]` afterward. It asserts that `observedRatio` is undefined at line 189.
2114| 
2115| That assertion was incompatible with the historical implementation. It failed before the later disclosure assertion could establish an omission.
2116| 
2117| The historical outcome was therefore:
2118| 
2119| - Arithmetic price ratio `0`
2120| - Unsupported recorded factor
2121| - `SUSPECTED_ANOMALY`
2122| - Common currency basis disclosed
2123| 
2124| **FIX10_REPORT §5.1 accurately corrects the R10 premise.** I verified the historical behavior from source and the migrated assertions. I did not execute a separate historical checkout.
2125| 
2126| ### (c) Presented ratio versus withheld ratio — P1 contradiction
2127| 
2128| **Defect confirmed, D-01.**
2129| 
2130| The recorded-hypothesis builder calculates a quotient from the same window medians at `split-audit.ts:858–862`. It records the calculated ratio and invokes the window check at lines 876–890.
2131| 
2132| The hypothesis renders that number at `evidence.ts:103–105`.
2133| 
2134| The same finding consequently contains both statements:
2135| 
2136| > the window-median close ratio is 0
2137| 
2138| > A zero pre-split median close prevents computing the price ratio.
2139| 
2140| These refer to the same pre/post medians and the same quotient. There is no indication that the second sentence means a distinct quantity or merely the suitability of the ratio for inference.
2141| 
2142| The existing F10 test at `tests/unit/fix10-regressions.test.ts:304–327` explicitly accepts both statements. Its passing result consequently preserves this contradiction.
2143| 
2144| The appropriate repair is to distinguish arithmetic availability from inferential validity throughout the finding, or consistently withhold the ratio.
2145| 
2146| ## 3. Statement-scope spot checks
2147| 
2148| | # | Result | Evidence and ruling |
2149| |---|---|---|
2150| | 1. Dropped observations and global claims | **FAIL** | The classifier at `split-audit.ts:290–322,324–345` correctly separates definite and possible rows. Recorded first-day evidence uses both sets at lines 518–540 and `evidence.ts:92–102`. However, the recorded hypothesis still labels its anchor ratio single-day at `evidence.ts:105`. The merged mixed-gap explanation drops the possible clause at `split-audit.ts:1027–1034`. See D-05 and D-06. |
2151| | 2. Joint completeness fallback | **PASS** | `distribution-audit.ts:558,614,1205–1213` includes sibling unknown rows by date and identity and suppresses the completeness fallback. The three-event middle-unknown probe passes. The proven-negative variant preserves the literally true declarations-complete sentence and identifies the negated theory at lines 930–936. |
2152| | 3. Joint presentation and disclosure predicate | **PASS** | `distribution-audit.ts:692–703,901–909` uses the same eligibility predicate and usable nonzero `prevClose` guard. A multiplier cannot be presented without D. When `priceComparisonProven` is false, numeric D can appear with an unknown multiplier. The zero-previous-close and D-only probes pass. |
2153| | 4. Per-row currency-conflict attribution | **FAIL** | The main universe correctly excludes zero amounts and non-endpoint prices at `distribution-audit.ts:510–519`. Joint evidence uses that universe at lines 924–926. The ordinary conflict reason instead uses unfiltered amount rows at lines 604–610, introducing a false GBP participant in D-04. |
2154| | 5. Undeclared-row boundary | **PASS** | `distribution-audit.ts:185–197,588–597` sorts declared currency groups and appends each undeclared amount separately in input order. Existing tests cover unequal undeclared amounts and declared subtotals. The additional zero-amount probe produced `EUR 2 + undeclared 3 + undeclared 0 + undeclared 1`. |
2155| | 6. Same-finding evidence consistency | **FAIL** | The joint unknown/completeness and numeric-D checks passed. The zero-median hypothesis contradicts missing evidence, and a merged two-leg jump attributes its combined ratio to the first leg's date. See D-01 and D-02. |
2156| | 7. Conclusion conservativeness | **PASS** | The fix-10 diff changes the price-check input at `split-audit.ts:504–506`, which leads to the conservative branch at lines 428–430. The other reviewed changes affect disclosure or evidence presentation. No newly strengthened conclusion was identified. |
2157| 
2158| ### Dropped-row edge-case details
2159| 
2160| | Scenario | Observed behavior |
2161| |---|---|
2162| | Reliable, certain date exactly on the recorded ex-date | Included as definite when before the first surviving post row. |
2163| | Reliable date before the ex-date | Excluded from the recorded first-post gap. |
2164| | Reliable date outside the gap | Excluded even when symbol attribution is uncertain. |
2165| | Reliable in-gap date with uncertain symbol | Included as possible. |
2166| | Unreliable date | Included as possible when the row remains potentially applicable. |
2167| | Dropped action in the gap | Excluded from the price-gap classification. |
2168| | Multiple definite rows | Sorted by date and rendered with `fall`. |
2169| | One definite row | Rendered with `falls`. |
2170| | Possible rows | Rendered with `may fall` by the shared formatter. |
2171| | Both sets in recorded first-day evidence | Both clauses included. |
2172| | Both sets in merged anchor evidence | Both sets enter `rowRefs`, but only the definite set is described. |
2173| 
2174| The relevant shared formatting implementation is `split-audit.ts:350–367`. The merged anchor branch independently constructs its explanation at lines 1025–1034, which accounts for the divergence.
2175| 
2176| ## 4. Regression spot checks
2177| 
2178| ### 4.1 Gates and exact results
2179| 
2180| | Gate | Result | Exit code |
2181| |---|---|---:|
2182| | `npm run typecheck` | PASS | 0 |
2183| | `npm run verify:fixtures` | PASS, all eight fixtures | 0 |
2184| | `npm test` | PASS, 594/594 tests, 52/52 files | 0 |
2185| | Migrated R10 suite | PASS, 15/15 | 0 within full unit gate |
2186| | R11 probes | 6 passed, 6 failed | 1 |
2187| | Combined targeted R10 + R11 run | 21 passed, 6 failed, 27 total | 1 |
2188| 
2189| The initial sandboxed fixture check exited 1 because all eight Python oracle launches encountered `EPERM`. The initial sandboxed unit run similarly produced 571 passes and 23 failures. The authorized local reruns completed successfully with the results above.
2190| 
2191| No live system was contacted. I inspected the performance gate without launching a browser or running the end-to-end suite.
2192| 
2193| ### 4.2 AA-01 through AA-08 exact conclusion sets
2194| 
2195| The hand-checked expected finding multisets are in `tests/unit/audit.test.ts:72–87`, with the fixture assertions beginning at line 87. The unit suite passed, and `verify:fixtures` reported all eight expected JSON files equal to their oracle results field for field.
2196| 
2197| | Fixture | Exact finding multiset |
2198| |---|---|
2199| | AA-01 | `SPLIT:CONSISTENT` |
2200| | AA-02 | `SPLIT:CONSISTENT` |
2201| | AA-03 | `SPLIT:SUSPECTED_ANOMALY` |
2202| | AA-04 | `DISTRIBUTION:CONSISTENT` |
2203| | AA-05 | `DISTRIBUTION:INDETERMINATE` |
2204| | AA-06 | `DISTRIBUTION:INDETERMINATE` |
2205| | AA-07 | `SESSION:SUSPECTED_ANOMALY` |
2206| | AA-08 | `SESSION:INDETERMINATE` |
2207| 
2208| **PASS.** The fixture expectations and their multiset assertions were unchanged by fix-10.
2209| 
2210| ### 4.3 Deterministic serialization
2211| 
2212| **PASS.**
2213| 
2214| - `tests/unit/repro-r10-coordinator.test.ts:290–300` compares serialized joint-unknown reports from two executions.
2215| - `evidence/review/r11.test.ts:125–127` separately compares serialized reports from repeated recorded and merged mixed-gap audits.
2216| - Both report pairs were byte-identical.
2217| - `split-audit.ts:350–367,950–958` uses deterministic date ordering for definite rows and preserves possible-row traversal order.
2218| 
2219| This establishes repeatability for identical input ordering.
2220| 
2221| ### 4.4 Performance gate proving power
2222| 
2223| **PASS for unchanged gate strength.**
2224| 
2225| `git diff 9f8370a..5a38b75 --stat` showed 18 changed files. Neither `tests/privacy/perf.spec.ts` nor the e2e flow tests were changed.
2226| 
2227| | Assertion | Location in `tests/privacy/perf.spec.ts` |
2228| |---|---|
2229| | Wait for each imported file and mapping | 55–59 |
2230| | Require rendered results and no error box | 63–65 |
2231| | Exact manifest row counts | 68–69 |
2232| | Planted split finding must be visible | 71–72 |
2233| | Three timed attempts | 84–88 |
2234| | Minimum elapsed time compared with limit | 90–96 |
2235| | 50,000 daily rows, 5,000 ms limit | 99–108 |
2236| | 2,500 daily and 250,000 intraday rows, 8,000 ms limit | 113–125 |
2237| | Console-error checks | 110,127 |
2238| 
2239| The planted-anomaly assertion requires a visible split finding. It does not independently verify the exact planted event's identity or status. That existing limitation remains unchanged.
2240| 
2241| This is a source-level ruling on the gate's proving power. I obtained no new timing measurements.
2242| 
2243| ### 4.5 FIX10_REPORT §4 assertion rewrites
2244| 
2245| **PASS.** The diff contains exactly five rewritten assertions.
2246| 
2247| | Test location | Preserved assertion | Additional evidence pinned |
2248| |---|---|---|
2249| | `tests/unit/fix7-regressions.test.ts:69` | Ordinary uncomputable because of conflicting currencies | Action rows 2 USD and 3 EUR |
2250| | `tests/unit/fix7-regressions.test.ts:73–74` | Full observed category and ordinary presentation | Same two action identities and currencies |
2251| | `tests/unit/fix8-regressions.test.ts:139` | Ordinary conflict in record evidence | Action rows 2 USD and 3 EUR |
2252| | `tests/unit/fix8-regressions.test.ts:140` | Ordinary conflict in hypothesis | Same two action identities and currencies |
2253| | `tests/unit/fix8-regressions.test.ts:173–176` | Currency conflict prevents comparison with prices | Three EUR action rows and two USD price endpoints |
2254| 
2255| No assertion was deleted or changed to a less-specific matcher. Each replacement retains the original substantive clause and adds row identity.
2256| 
2257| ### 4.6 Repro migration byte check
2258| 
2259| **PASS.** Direct comparison of the historical and migrated files returned exit code 0.
2260| 
2261| ```bash
2262| git show 9f8370a:evidence/review/repro-r10-coordinator.test.ts \
2263|   | cmp - tests/unit/repro-r10-coordinator.test.ts
2264| ```
2265| 
2266| The migration is byte-identical.
2267| 
2268| ## 5. New findings
2269| 
2270| Specification references below follow the prior review reports and coordinator rulings. The PROJECT_BOOK text itself was unavailable for independent verification.
2271| 
2272| ### D-01 — P1 — Recorded zero-median finding contradicts itself
2273| 
2274| **Location:** `src/core/split-audit.ts:504–506,600,858–862,876–890`; `src/core/evidence.ts:103–105`.
2275| 
2276| **Trigger:** A recorded 2:1 split with pre-window closes `[0,0,100]` and post-window closes `[50,50,50]`, supplied through the core API.
2277| 
2278| **Observed:** The finding correctly receives `INDETERMINATE`. Its hypothesis presents a window-median close ratio of zero while its missing evidence says the price ratio cannot be computed.
2279| 
2280| **Expected:** Under PROJECT_BOOK §§7.4 and 8.2 and the K-03 provability contract, the report must consistently describe the same quotient. It may state that zero is the arithmetic ratio but unusable for split-factor inference, or withhold its numerical presentation consistently.
2281| 
2282| **Local regression:** `evidence/review/r11.test.ts:108–113`, `zero pre evidence agrees` — **FAIL**.
2283| 
2284| **Release impact:** Blocking. The evidence contradicts itself even though its conclusion is conservative.
2285| 
2286| ---
2287| 
2288| ### D-02 — P1 — Merged hypothesis attributes a combined move to the first leg's date
2289| 
2290| **Location:** `src/core/split-audit.ts:920–925,968–988,1019–1043`; `src/core/evidence.ts:165–168`.
2291| 
2292| **Trigger:** Supply an unrecorded split-like series with closes of 100 through March 9, 50 on March 11, and 25 from March 12 onward. No dropped row is needed.
2293| 
2294| **Observed:** The two individual anchor ratios are both 2. The combined window ratio is 4. The hypothesis nevertheless states:
2295| 
2296| > X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 4) with no split action record.
2297| 
2298| On March 11 the supplied close moved from 100 to 50. The second factor-of-two movement occurred on March 12. The accompanying per-anchor evidence establishes these two separate movements.
2299| 
2300| **Expected:** PROJECT_BOOK §§6.2 and 7.4 require attributing the combined window result to the observation interval or merged hypothesis. The first anchor may identify the event for indexing purposes, but it cannot establish that the full combined movement occurred on that date.
2301| 
2302| **Local regression:** `evidence/review/r11.test.ts:169–173`, `combined move is not dated to first leg` — **FAIL**.
2303| 
2304| **Release impact:** Blocking. The finding makes a temporal claim contradicted by its own supplied observations and individual anchor evidence.
2305| 
2306| ---
2307| 
2308| ### D-03 — P2 — Expected post-split median lacks assumption disclosure when only pre-event prices exist
2309| 
2310| **Location:** `src/core/split-audit.ts:500–515`; `src/core/evidence.ts:115–121`; `src/core/audit.ts:216–223`.
2311| 
2312| **Trigger:** Supply three undeclared-currency pre-event prices `[80,100,120]`, a recorded 4:1 split, and no post-event prices.
2313| 
2314| **Observed:** The finding presents an expected post-split median close of 25. The report has neither a common-basis limitation nor an equivalent missing-evidence disclosure. The status remains `INDETERMINATE`.
2315| 
2316| The disclosure predicate requires both close medians to exist at `split-audit.ts:508`, while the expected post-split median at line 515 depends only on the pre-median.
2317| 
2318| **Expected:** PROJECT_BOOK §§7.4 and 11 and the F-04 coordinator ruling require disclosure for every presented computation relying on the all-undeclared common currency basis. Computing a median from three undeclared price observations and deriving a numerical expected price qualifies.
2319| 
2320| **Local regression:** `evidence/review/r11.test.ts:162–168`, `pre-only expected median discloses basis` — **FAIL**.
2321| 
2322| ---
2323| 
2324| ### D-04 — P2 — Ordinary conflict explanation falsely includes a zero-amount currency participant
2325| 
2326| **Location:** `src/core/distribution-audit.ts:154–162,180–183,510–519,527–533,604–610`.
2327| 
2328| **Trigger:** Supply cash dividends of EUR 2, USD 1 and GBP 0 with EUR price endpoints.
2329| 
2330| **Observed:** The main conflict sentence excludes the zero GBP row correctly. The ordinary calculation's hypothesis identifies all three rows as conflicting, including `actions:actions.csv:4 (GBP)`.
2331| 
2332| The basis calculation excludes zero amounts. The ordinary conflict explanation subsequently enumerates unfiltered `amountRows`.
2333| 
2334| **Expected:** PROJECT_BOOK §§6.3 and 7.4 and the prior F-03 zero-amount invariance ruling require conflict attribution to identify the rows that participate in the failed currency comparison. The GBP zero amount cannot contribute to that failure.
2335| 
2336| **Local regression:** `evidence/review/r11.test.ts:143–147`, `ordinary excludes zero` — **FAIL**.
2337| 
2338| ---
2339| 
2340| ### D-05 — P3 — Recorded hypothesis still calls a gap-spanning ratio single-day
2341| 
2342| **Location:** `src/core/evidence.ts:92–105`; `src/core/split-audit.ts:873–890`.
2343| 
2344| **Trigger:** Supply a March 10 split record, surviving prices on March 9 and March 11, and a dropped March 10 price row.
2345| 
2346| **Observed:** The recorded hypothesis qualifies the first surviving observation and identifies the dropped price row. It then describes the March 9 to March 11 anchor as a `single-day ratio`.
2347| 
2348| **Expected:** PROJECT_BOOK §§6.2 and 7.4 and the E-07 wording ruling require qualifying gap-spanning ratios as ratios between surviving observations. The same terminology should apply to this recorded-hypothesis channel.
2349| 
2350| **Local regression:** `evidence/review/r11.test.ts:114–118`, `recorded gap avoids single-day claim` — **FAIL**.
2351| 
2352| The nearby gap disclosure mitigates this wording defect. I retain E-07 as fixed for its original merged-evidence channel.
2353| 
2354| ---
2355| 
2356| ### D-06 — P3 — Mixed merged-anchor explanation omits possible dropped observations
2357| 
2358| **Location:** `src/core/split-audit.ts:1023–1042`.
2359| 
2360| **Trigger:** Supply a merged split-like jump whose first anchor gap contains one definite dropped price observation, one uncertain-symbol row dated within the gap, and one unreliable-date row.
2361| 
2362| **Observed:** All three dropped rows appear in `rowRefs`. The anchor explanation describes only the definite row because the possible-row branch is an `else if`.
2363| 
2364| The recorded formatter already supports both clauses at `split-audit.ts:350–367`.
2365| 
2366| **Expected:** PROJECT_BOOK §§6.2 and 7.4 and the fix-10 two-set ruling require preserving the distinction between definite and possible observations when describing mixed gaps. The explanatory text should acknowledge both classifications consistently with its row references.
2367| 
2368| **Local regression:** `evidence/review/r11.test.ts:119–124`, `mixed merged gap explains possible too` — **FAIL**.
2369| 
2370| The definite-row statement remains true, and the possible rows remain referenced. I classify the missing explanation as wording precision.
2371| 
2372| ## 6. Overall verdict and freeze decision
2373| 
2374| | Severity | Count | Findings |
2375| |---|---:|---|
2376| | P0 | 0 | None |
2377| | P1 | **2** | D-01, D-02 |
2378| | P2 | 2 | D-03, D-04 |
2379| | P3 | 2 | D-05, D-06 |
2380| 
2381| **T014 release freeze: NO-GO.**
2382| 
2383| The required zero-P0/P1 threshold is unmet. D-01 and D-02 should be corrected before freeze. The conservative E-06 status change can remain, provided its explanation consistently distinguishes the arithmetic result from its suitability for inference.
2384| 
2385| The remaining P2/P3 findings should be addressed in the same evidence-scope correction where practical.
2386| 
2387| ### Review artifacts
2388| 
2389| - [Round 11 behavioral probes](evidence/review/r11.test.ts)
2390| - [Round 11 Vitest configuration](evidence/review/vitest.r11.config.ts)
2391| 
2392| Reproduce the targeted review locally with:
2393| 
2394| ```bash
2395| export npm_config_cache=~/workspace/tmp-cache/npm
2396| export TMPDIR=~/workspace/tmp-cache/tmp
2397| 
2398| node_modules/.bin/vitest run \
2399|   --config evidence/review/vitest.r11.config.ts
2400| ```
2401| 
2402| Expected result on `5a38b75` is **21 passed and 6 failed**, comprising all 15 migrated regressions and 12 new probes. The six failing assertions correspond to D-01 through D-06.
2403| tokens used
2404| 47,496
2405| # ActionAudit T013 — Round 11 targeted re-review
2406| 
2407| **Overall verdict: NO-GO for T014 release freeze.**
2408| 
2409| Reviewed commit `5a38b75` on `p048-r11`, including the fix-10 changes and the historical implementation at `116c193`.
2410| 
2411| | Result | Count |
2412| |---|---:|
2413| | FIXED | 6 |
2414| | PARTIALLY_FIXED | 3 |
2415| | NOT_FIXED | 0 |
2416| | New P0 | 0 |
2417| | New P1 | **2** |
2418| | New P2 | 2 |
2419| | New P3 | 2 |
2420| 
2421| The existing 594 unit tests pass. Six additional behavioral probes expose remaining evidence defects, including two release blockers. I found no strengthened conclusion or incorrect `CONFIRMED_INCONSISTENCY` in the targeted review.
2422| 
````

